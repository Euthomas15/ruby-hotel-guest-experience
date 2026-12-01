import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { bookingsApi, paymentsApi, roomsApi, staffApi, tokenStores } from '../api/index.js';
import { daysFromToday, nightsBetween } from '../lib/dates.js';
import { koboToNaira } from '../lib/format.js';
import { toGuest, toRoom, toServiceRequest, toStay } from '../lib/mappers.js';
import { useUi } from './UiContext.jsx';

const VAT_RATE = 0.075;
const CHECKOUT_STORAGE_KEY = 'ruby-checkout';

const BookingContext = createContext(null);

const isVerified = (result) => result.payment?.status === 'verified' && result.booking?.status === 'confirmed';

const initialStay = { checkIn: daysFromToday(0), checkOut: daysFromToday(2), guests: 2 };

function readPaymentCallback() {
  const reference = new URLSearchParams(window.location.search).get('reference');
  if (!reference) return null;
  const saved = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
  return { reference, checkout: saved ? JSON.parse(saved) : null };
}

export function BookingProvider({ children }) {
  const { navigate, setNotice, run } = useUi();
  const [stay, setStay] = useState(initialStay);
  const [room, setRoom] = useState(null);
  const [guest, setGuest] = useState({ name: '', email: '', phone: '' });
  const [booking, setBooking] = useState(null);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [paymentReference, setPaymentReference] = useState('');
  const [arrivalSubmitted, setArrivalSubmitted] = useState(false);
  const [checkInApproved, setCheckInApproved] = useState(false);
  const callbackHandled = useRef(false);

  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  const subtotal = room ? room.pricePerNight * nights : 0;
  const total = booking ? koboToNaira(booking.totalAmount) : subtotal + Math.round(subtotal * VAT_RATE);
  const isPaid = booking?.status === 'confirmed';
  const bookingReference = booking?.bookingReference ?? '—';

  const applyVerification = useCallback((result) => {
    if (result.booking) setBooking(result.booking);
    navigate(isVerified(result) ? 'confirmed' : 'failed');
  }, [navigate]);

  useEffect(() => {
    if (callbackHandled.current) return;
    callbackHandled.current = true;
    const callback = readPaymentCallback();
    if (!callback) return;
    if (callback.checkout) {
      setBooking(callback.checkout.booking);
      setRoom(callback.checkout.room);
      setGuest(callback.checkout.guest);
      setStay(callback.checkout.stay);
    }
    setPaymentReference(callback.reference);
    navigate('verifying', { replace: true });
    run(async () => {
      applyVerification(await paymentsApi.verify(callback.reference));
      sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
    });
  }, [navigate, run, applyVerification]);

  const updateStay = useCallback((field, value) => setStay((current) => ({ ...current, [field]: value })), []);
  const updateGuest = useCallback((field, value) => setGuest((current) => ({ ...current, [field]: value })), []);

  const loadRooms = useCallback(async (query) => {
    setRoomsLoading(true);
    const result = await run(() => roomsApi.getAvailable(query));
    if (result) setAvailableRooms(result.map((item) => toRoom(item)));
    setRoomsLoading(false);
    return Boolean(result);
  }, [run]);

  useEffect(() => {
    loadRooms(initialStay);
  }, [loadRooms]);

  const searchRooms = useCallback(() => {
    if (stay.checkOut <= stay.checkIn) {
      setNotice('Check-out must be after check-in. Please choose new dates.');
      return Promise.resolve(false);
    }
    return loadRooms(stay);
  }, [stay, loadRooms, setNotice]);

  const createBooking = useCallback(() => run(async () => {
    const created = await bookingsApi.create({
      roomId: room.id,
      guestName: guest.name,
      guestEmail: guest.email,
      guestPhone: guest.phone,
      ...stay,
    });
    setBooking(created);
    navigate('payment');
  }), [run, navigate, room, guest, stay]);

  const startCheckout = useCallback(() => {
    if (!booking?.id) {
      setNotice('Create the booking first, then continue to Paystack.');
      return undefined;
    }
    return run(async () => {
      const payment = await paymentsApi.initializePaystack(booking.id);
      setPaymentReference(payment.paymentReference);
      sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify({ booking, room, guest, stay }));
      window.location.assign(payment.authorizationUrl);
    });
  }, [run, setNotice, booking, room, guest, stay]);

  const verifyPayment = useCallback(() => {
    if (!paymentReference) {
      setNotice('No payment reference is available to verify.');
      return undefined;
    }
    return run(async () => applyVerification(await paymentsApi.verify(paymentReference)));
  }, [run, setNotice, paymentReference, applyVerification]);

  const lookupBooking = useCallback(async (credentials) => {
    const result = await run(() => bookingsApi.lookup(credentials));
    if (!result) return false;
    const found = result.booking;
    tokenStores.guest.set(result.guestAccessToken);
    setBooking(found);
    setGuest(toGuest(found));
    setStay(toStay(found));
    if (found.room) setRoom(toRoom({ ...found.room, id: found.roomId }, found.nightlyRate));
    navigate('booking');
    return true;
  }, [run, navigate]);

  const requireGuestAccess = useCallback(() => {
    if (booking?.id && tokenStores.guest.get()) return true;
    setNotice('Look up your booking with its reference and email before requesting a service.');
    return false;
  }, [booking, setNotice]);

  const submitServiceRequest = useCallback(({ category, description }) => {
    if (!requireGuestAccess()) return undefined;
    return run(async () => {
      const created = await bookingsApi.createServiceRequest(booking.id, { category, description });
      setRequests((current) => [toServiceRequest({ category, description, ...created }), ...current]);
      navigate('tracking');
    });
  }, [requireGuestAccess, run, navigate, booking]);

  const refreshRequests = useCallback(() => {
    if (!booking?.id || !tokenStores.guest.get()) return undefined;
    return run(async () => {
      const result = await bookingsApi.getServiceRequests(booking.id);
      setRequests(result.map(toServiceRequest));
    });
  }, [run, booking]);

  const updateRequestStatus = useCallback((requestId, status) => run(async () => {
    await staffApi.updateRequestStatus(requestId, status);
    setRequests((current) => current.map((item) => (item.id === requestId ? { ...item, status } : item)));
  }), [run]);

  const value = useMemo(() => ({
    stay, room, guest, booking, availableRooms, roomsLoading, requests, nights, total, isPaid, bookingReference,
    arrivalSubmitted, checkInApproved,
    updateStay, updateGuest, searchRooms, selectRoom: setRoom, createBooking, startCheckout, verifyPayment,
    lookupBooking, submitServiceRequest, refreshRequests, updateRequestStatus,
    submitArrival: () => setArrivalSubmitted(true),
    approveCheckIn: () => setCheckInApproved(true),
  }), [
    stay, room, guest, booking, availableRooms, roomsLoading, requests, nights, total, isPaid, bookingReference,
    arrivalSubmitted, checkInApproved,
    updateStay, updateGuest, searchRooms, createBooking, startCheckout, verifyPayment,
    lookupBooking, submitServiceRequest, refreshRequests, updateRequestStatus,
  ]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used inside BookingProvider');
  return context;
}
