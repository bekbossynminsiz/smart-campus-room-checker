import type { Room } from './rules'

const rooms: Record<string, Room> = {
  A101: {
    label: 'A101 (open)',
    blocked: false,
    bookings: [
      { start: '09:00', end: '10:00' },
      { start: '13:00', end: '14:00' },
    ],
  },
  A102: {
    label: 'A102 (blocked)',
    blocked: true,
    bookings: [{ start: '10:00', end: '11:00' }],
  },
}

function deepFreeze<T>(value: T): Readonly<T> {
  if (value !== null && typeof value === 'object') {
    Object.values(value as Record<string, unknown>).forEach(deepFreeze)
    Object.freeze(value)
  }
  return value as Readonly<T>
}

export const ROOMS: Record<string, Room> = deepFreeze(rooms)

export const ROOM_IDS = Object.keys(ROOMS)
