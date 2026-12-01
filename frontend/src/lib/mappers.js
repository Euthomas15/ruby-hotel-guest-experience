import { formatTime, koboToNaira, slugify } from './format.js';

const DEFAULT_ROOM_IMAGE = '/images/standardroom.jpg';

export const REQUEST_STATUS = {
  received: 'received',
  inProgress: 'in_progress',
  completed: 'completed',
};

export const REQUEST_STATUS_LABEL = {
  [REQUEST_STATUS.received]: 'Received',
  [REQUEST_STATUS.inProgress]: 'In progress',
  [REQUEST_STATUS.completed]: 'Completed',
};

export const toRoom = (room, pricePerNightKobo = room.pricePerNight) => ({
  ...room,
  slug: slugify(room.name),
  image: room.imageUrl || DEFAULT_ROOM_IMAGE,
  imageAlt: room.imageAlt || room.name,
  pricePerNight: koboToNaira(pricePerNightKobo),
  features: room.features || [],
});

export const toServiceRequest = (item) => ({
  id: item.id,
  service: item.category,
  note: item.description,
  status: item.status in REQUEST_STATUS_LABEL ? item.status : REQUEST_STATUS.received,
  time: formatTime(item.createdAt ?? Date.now()),
});

export const toStay = (booking) => ({
  checkIn: String(booking.checkIn).slice(0, 10),
  checkOut: String(booking.checkOut).slice(0, 10),
  guests: booking.guests,
});

export const toGuest = (booking) => ({
  name: booking.guestName,
  email: booking.guestEmail,
  phone: booking.guestPhone || '',
});
