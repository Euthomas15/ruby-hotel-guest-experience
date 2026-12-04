import prisma from "../../config/prisma.js";
import {sendBookingConfirmationEmail } from "../bookings/booking.email.js";
import { randomUUID } from "crypto";

export const initializePayment = async (bookingId) => {
    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
    });

    if (!booking) {
        const error = new Error("Booking not found");
        error.statusCode = 404;
        throw error;
    }

    if (booking.status !== "pending_payment") {
        const error = new Error("This booking is not awaiting payment");
        error.statusCode = 400;
        throw error;
    }

    if (!booking.expiresAt || booking.expiresAt <= new Date()) {
        const error = new Error("This booking has expired");
        error.statusCode = 400;
        throw error;
    }

    // Check whether an existing pending payment can be reused.
    const existingPayment = await prisma.payment.findFirst({
        where: {
            bookingId: booking.id,
            status: "pending",
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    if (existingPayment?.authorizationUrl) {
        return {
            paymentId: existingPayment.id,
            bookingReference: booking.bookingReference,
            paymentReference: existingPayment.providerReference,
            authorizationUrl: existingPayment.authorizationUrl,
        };
    }

    // Don't create another attempt if an earlier attempt
    // exists but its initialization result is unknown.
    if (existingPayment) {
        const error = new Error(
            "An existing payment attempt needs to be checked before retrying"
        );
        error.statusCode = 409;
        throw error;
    }

    const reference = `RUBY-PAY-${randomUUID()}`;

    const payment = await prisma.payment.create({
        data: {
            bookingId: booking.id,
            provider: "paystack",
            providerReference: reference,
            amount: booking.totalAmount,
            currency: booking.currency,
            status: "pending",
        },
    });

    let response;

    try {
        response = await fetch(
            "https://api.paystack.co/transaction/initialize",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: booking.guestEmail,
                    amount: booking.totalAmount,
                    reference,
                    currency: booking.currency,
                    callback_url: process.env.PAYSTACK_CALLBACK_URL,
                }),
            }
        );
    } catch (error) {
        // Keep the payment pending because we don't know
        // whether Paystack received the initialization request.
        const networkError = new Error(
            "Unable to reach Paystack. Check the payment reference before retrying."
        );
        networkError.statusCode = 502;
        throw networkError;
    }

    const result = await response.json();

    if (!response.ok || !result.status) {
        await prisma.payment.update({
            where: { id: payment.id },
            data: { status: "failed" },
        });

        const error = new Error(
            result.message || "Unable to initialize payment"
        );
        error.statusCode = 502;
        throw error;
    }

    const updatedPayment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
            authorizationUrl: result.data.authorization_url,
        },
    });

    return {
        paymentId: updatedPayment.id,
        bookingReference: booking.bookingReference,
        paymentReference: reference,
        authorizationUrl: result.data.authorization_url,
        accessCode: result.data.access_code,
    };
};
    

const sendConfirmationIfNeeded = async (payment) => {
    try {
        // Get the latest booking and its room details.
        const booking = await prisma.booking.findUnique({
            where: { id: payment.bookingId },
            include: { room: true },
        });

        // Never email an unconfirmed booking.
        if (!booking || booking.status !== "confirmed") {
            return;
        }

        // Prevent sending an email that was already delivered.
        if (booking.confirmationEmailSentAt) {
            return;
        }

        // Atomically claim the email notification.
        const claim = await prisma.booking.updateMany({
            where: {
                id: booking.id,
                status: "confirmed",
                confirmationEmailSentAt: null,
                confirmationEmailStatus: {
                    in: ["pending", "failed"],
                },
            },
            data: {
                confirmationEmailStatus: "sending",
            },
        });

        // Another request may already be processing this email.
        if (claim.count === 0) {
            return;
        }

        try {
            await sendBookingConfirmationEmail({
                booking,
                payment,
            });

            // Record successful delivery.
            await prisma.booking.update({
                where: { id: booking.id },
                data: {
                    confirmationEmailSentAt: new Date(),
                    confirmationEmailStatus: "sent",
                },
            });

            console.log(
                `Booking confirmation email sent: ${booking.bookingReference}`
            );

        } catch (emailError) {
            // Allow another verification request to retry.
            await prisma.booking.update({
                where: { id: booking.id },
                data: {
                    confirmationEmailStatus: "failed",
                },
            });

            console.error("Booking confirmation email failed:", emailError);
        }

    } catch (error) {
        // Email notification errors must not invalidate payment.
        console.error("Email notification processing failed:", error);
    }
};


const reconcileSuccessfulPayment = async (paymentId) => {
    return await prisma.$transaction(
        async (tx) => {
            // Get the latest payment, booking, and room information.
            const payment = await tx.payment.findUnique({
                where: { id: paymentId },
                include: {
                    booking: {
                        include: {
                            room: true,
                        },
                    },
                },
            });

            if (!payment) {
                throw new Error("Payment record not found");
            }

            const booking = payment.booking;

            // A cancelled booking must never be automatically reopened.
            if (booking.status === "cancelled") {
                const updatedBooking = await tx.booking.update({
                    where: { id: booking.id },
                    data: {
                        status: "payment_resolution_required",
                    },
                    include: { room: true },
                });

                return {
                    payment,
                    booking: updatedBooking,
                    confirmed: false,
                };
            }

            // Already confirmed? Nothing else needs to be changed.
            if (booking.status === "confirmed") {
                return {
                    payment,
                    booking,
                    confirmed: true,
                };
            }

            // Only these booking states are eligible for automatic reconciliation.
            if (
                !["pending_payment", "expired"].includes(booking.status)
            ) {
                return {
                    payment,
                    booking,
                    confirmed: false,
                };
            }

            const room = booking.room;

            // Check whether the room is still active.
            if (!room || !room.isActive) {
                const updatedBooking = await tx.booking.update({
                    where: { id: booking.id },
                    data: {
                        status: "payment_resolution_required",
                    },
                    include: { room: true },
                });

                return {
                    payment,
                    booking: updatedBooking,
                    confirmed: false,
                };
            }

            // Check whether another booking has taken the available inventory.
            const overlappingBookings = await tx.booking.count({
                where: {
                    roomId: booking.roomId,

                    // Exclude the booking whose payment is being reconciled.
                    id: {
                        not: booking.id,
                    },

                    OR: [
                        { status: "confirmed" },
                        {
                            status: "pending_payment",
                            expiresAt: {
                                gt: new Date(),
                            },
                        },
                    ],

                    checkIn: {
                        lt: booking.checkOut,
                    },
                    checkOut: {
                        gt: booking.checkIn,
                    },
                },
            });

            // If all room units are occupied, manual resolution is required.
            if (overlappingBookings >= room.totalUnits) {
                const updatedBooking = await tx.booking.update({
                    where: { id: booking.id },
                    data: {
                        status: "payment_resolution_required",
                    },
                    include: { room: true },
                });

                return {
                    payment,
                    booking: updatedBooking,
                    confirmed: false,
                };
            }

            // Payment succeeded and inventory is still available.
            const updatedBooking = await tx.booking.update({
                where: { id: booking.id },
                data: {
                    status: "confirmed",
                },
                include: { room: true },
            });

            return {
                payment,
                booking: updatedBooking,
                confirmed: true,
            };
        },
        {
            isolationLevel: "Serializable",
        }
    );
};


const reconcileWithRetry = async (paymentId, retries = 3) => {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await reconcileSuccessfulPayment(paymentId);
        } catch (error) {
            if (error.code === "P2034" && attempt < retries) {
                console.log(
                    `Booking reconciliation conflict. Retrying attempt ${attempt + 1}...`
                );

                continue;
            }

            throw error;
        }
    }
};

export const verifyPayment = async (providerReference) => {
    // Find the payment record and its booking.
    const payment = await prisma.payment.findUnique({
        where: {
            providerReference,
        },
        include: {
            booking: true,
        },
    });

    if (!payment) {
        throw new Error("Payment record not found");
    }

    // If already verified, still attempt booking reconciliation.
    // This allows a previously unresolved booking to be checked again.
    if (payment.status === "verified") {
        const reconciled = await reconcileWithRetry(payment.id);

        if (reconciled.confirmed) {
            await sendConfirmationIfNeeded(reconciled.payment);
        }

        return {
            payment: reconciled.payment,
            booking: reconciled.booking,
            message: reconciled.confirmed
                ? "Payment has already been verified and booking is confirmed"
                : "Payment has already been verified, but the booking requires manual resolution",
        };
    }

    // Verify the transaction directly with Paystack.
    const response = await fetch(
        `https://api.paystack.co/transaction/verify/${providerReference}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                "Content-Type": "application/json",
            },
        }
    );

    const result = await response.json();

    if (!response.ok || !result.status) {
        throw new Error(result.message || "Payment verification failed");
    }

    const transaction = result.data;

    // Validate the transaction reference.
    if (transaction.reference !== providerReference) {
        throw new Error("Payment reference mismatch");
    }

    // Validate the amount.
    if (transaction.amount !== payment.amount) {
        throw new Error("Payment amount mismatch");
    }

    // Validate the currency.
    if (transaction.currency !== payment.currency) {
        throw new Error("Payment currency mismatch");
    }

    // Check whether Paystack actually received successful payment.
    if (transaction.status !== "success") {
        await prisma.payment.update({
            where: {
                id: payment.id,
            },
            data: {
                status: "failed",
            },
        });

        return {
            payment: {
                ...payment,
                status: "failed",
            },
            booking: payment.booking,
            message: "Payment was not successful",
        };
    }

    // Record the successful payment first.
    // Booking expiry must not cause us to lose a successful payment.
    const verifiedPayment = await prisma.payment.update({
        where: {
            id: payment.id,
        },
        data: {
            status: "verified",
            paidAt: transaction.paid_at
                ? new Date(transaction.paid_at)
                : new Date(),
        },
    });

    // Reconcile the booking against the latest room availability.
    const reconciled = await reconcileWithRetry(
        verifiedPayment.id
    );

    // Send the email only when the booking is confirmed.
    if (reconciled.confirmed) {
        await sendConfirmationIfNeeded(reconciled.payment);
    }

    return {
        payment: reconciled.payment,
        booking: reconciled.booking,
        message: reconciled.confirmed
            ? "Payment verified and booking confirmed successfully"
            : "Payment was successful, but the booking requires manual resolution",
    };
};

