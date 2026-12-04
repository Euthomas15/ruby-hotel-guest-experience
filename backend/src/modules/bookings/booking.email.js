import transporter from "../../config/mailer.js";

export const sendBookingConfirmationEmail = async ({ booking, payment }) => {
  const checkIn = new Date(booking.checkIn).toDateString();
  const checkOut = new Date(booking.checkOut).toDateString();

  const amount = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: booking.currency || "NGN",
  }).format(booking.totalAmount / 100);

  const mailOptions = {
    from: `"Ruby Hotel" <${process.env.EMAIL_USER}>`,
    to: booking.guestEmail,
    subject: "Your Ruby Hotel Booking Is Confirmed!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
        <h2 style="color: #8B6B45;">Booking Confirmed!</h2>

        <p>Hello ${booking.guestName},</p>

        <p>
          Thank you for choosing Ruby Hotel.
          Your payment was successful and your booking is confirmed.
        </p>

        <div style="background: #f7f5f1; padding: 20px; border-radius: 8px;">
          <h3>Your Booking Details</h3>

          <p><strong>Booking Reference:</strong> ${booking.bookingReference}</p>
          <p><strong>Room:</strong> ${booking.room?.name || "Ruby Hotel Room"}</p>
          <p><strong>Check-in:</strong> ${checkIn}</p>
          <p><strong>Check-out:</strong> ${checkOut}</p>
          <p><strong>Guests:</strong> ${booking.guests}</p>
          <p><strong>Amount Paid:</strong> ${amount}</p>
          <p><strong>Payment Reference:</strong> ${payment.providerReference}</p>
          <p><strong>Payment Status:</strong> Successful</p>
        </div>

        <p>
          Please keep your booking reference safe.
          You will need it, together with your email address,
          to retrieve your booking.
        </p>

        <p>We look forward to welcoming you!</p>

        <p><strong>Ruby Hotel Team</strong></p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};