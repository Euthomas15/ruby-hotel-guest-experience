import { toRoom } from '../lib/mappers.js';
import { http } from './http.js';

const getAvailable = ({ checkIn, checkOut, guests }, config) =>
  http.get(`/rooms?${new URLSearchParams({ checkIn, checkOut, guests: String(guests) })}`, config);

export const roomsApi = {
  getAvailable,
  async getBySlug(slug, stay, config) {
    const rooms = await getAvailable(stay, config);
    return rooms.map((room) => toRoom(room)).find((room) => room.slug === slug) ?? null;
  },
};
