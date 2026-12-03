export type CheckStatus = 'available' | 'unavailable' | 'validation'

export type ReasonCode =
  | 'UNKNOWN_ROOM'
  | 'BAD_START'
  | 'START_NOT_FUTURE'
  | 'BAD_DURATION'
  | 'DURATION_NOT_POSITIVE'
  | 'DURATION_TOO_LONG'
  | 'ROOM_BLOCKED'
  | 'OVERLAP'
  | 'AVAILABLE'

export interface CheckInput {
  roomId: unknown
  start: unknown
  duration: unknown
} 

export interface CheckResult {
  status: CheckStatus
  code: ReasonCode
  message: string
}

export const CURRENT_TIME = '08:00'
export const MAX_DURATION = 120

const START_RE = /^([01]\d|2[0-3]):([0-5]\d)$/
const DURATION_RE = /^\d+$/

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export interface Booking {
  start: string
  end: string
}

export interface Room {
  label: string
  blocked: boolean
  bookings: Booking[]
}

export function check(
  input: CheckInput,
  rooms: Record<string, Room>
): CheckResult {
  const { roomId, start, duration } = input

  // 1. Unknown room
  if (
    typeof roomId !== 'string' ||
    roomId === '__proto__' ||
    roomId === 'constructor' ||
    !Object.hasOwn(rooms, roomId)
  ) {
    return {
      status: 'validation',
      code: 'UNKNOWN_ROOM',
      message: 'Please choose a valid room.',
    }
  }
  const room = rooms[roomId]

  // 2. Start must match HH:MM
  if (typeof start !== 'string' || !START_RE.test(start)) {
    return {
      status: 'validation',
      code: 'BAD_START',
      message: 'Please enter a start time as HH:MM (for example 11:00).',
    }
  }

  // 3. Start strictly after 08:00
  if (toMinutes(start) <= toMinutes(CURRENT_TIME)) {
    return {
      status: 'validation',
      code: 'START_NOT_FUTURE',
      message: 'Please choose a start time after 08:00.',
    }
  }

  // 4. Duration must be a whole number (digits only)
  if (typeof duration !== 'string' || !DURATION_RE.test(duration)) {
    return {
      status: 'validation',
      code: 'BAD_DURATION',
      message: 'Please enter the duration in minutes as a whole number.',
    }
  }
  const durationMinutes = Number(duration)

  // 5. Duration > 0
  if (durationMinutes <= 0) {
    return {
      status: 'validation',
      code: 'DURATION_NOT_POSITIVE',
      message: 'Duration must be greater than 0 minutes.',
    }
  }

  // 6. Duration <= 120
  if (durationMinutes > MAX_DURATION) {
    return {
      status: 'validation',
      code: 'DURATION_TOO_LONG',
      message:
        durationMinutes > 9999
          ? 'Cannot check yet: that duration is too long. A booking can last at most 120 minutes (2 hours); enter 120 or less.'
          : `Cannot check yet: ${duration} minutes is too long. A booking can last at most 120 minutes (2 hours); enter 120 or less.`,
    }
  }

  // 7. Blocked room
  if (room.blocked) {
    return {
      status: 'unavailable',
      code: 'ROOM_BLOCKED',
      message: `${room.label} is unavailable: this room is blocked.`,
    }
  }

  // 8. Overlap with a booking (touching intervals allowed)
  const startMin = toMinutes(start)
  const endMin = startMin + durationMinutes
  for (const booking of room.bookings) {
    const bStart = toMinutes(booking.start)
    const bEnd = toMinutes(booking.end)
    if (startMin < bEnd && bStart < endMin) {
      return {
        status: 'unavailable',
        code: 'OVERLAP',
        message: `${room.label} is unavailable: it overlaps an existing booking (${booking.start}-${booking.end}).`,
      }
    }
  }

  // 9. Available
  return {
    status: 'available',
    code: 'AVAILABLE',
    message: `${room.label} is available from ${start} to ${formatMinutes(endMin)}.`,
  }
}
