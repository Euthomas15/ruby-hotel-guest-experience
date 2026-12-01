import { useCallback, useEffect, useState } from 'react';
import { roomsApi } from '../api/index.js';
import { useBooking } from '../context/BookingContext.jsx';

export function useRoomDetails(slug) {
  const { availableRooms, stay } = useBooking();
  const cached = availableRooms.find((room) => room.slug === slug) ?? null;
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const { checkIn, checkOut, guests } = stay;

  useEffect(() => {
    const controller = new AbortController();
    roomsApi.getBySlug(slug, { checkIn, checkOut, guests }, { signal: controller.signal })
      .then((room) => setResult({ slug, room, status: room ? 'ready' : 'not-found' }))
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ slug, room: null, status: 'error', error: error.message });
      });
    return () => controller.abort();
  }, [slug, checkIn, checkOut, guests, attempt]);

  const retry = useCallback(() => {
    setResult(null);
    setAttempt((count) => count + 1);
  }, []);

  const current = result?.slug === slug ? result : null;
  if (current?.status === 'ready') return { ...current, retry };
  if (cached && current?.status !== 'not-found') return { room: cached, status: 'ready', retry };
  return current ? { ...current, retry } : { room: null, status: 'loading', retry };
}
