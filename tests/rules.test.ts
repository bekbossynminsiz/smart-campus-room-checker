import { describe, it, expect } from 'vitest'
import { check, type CheckInput, type Room } from '../src/rules'
import { ROOMS } from '../src/rooms'

const frozenRooms: Record<string, Room> = {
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

function run(roomId: unknown, start: unknown, duration: unknown) {
  return check({ roomId, start, duration } as CheckInput, frozenRooms)
}

describe('check', () => {
  it('T1: A101 11:00 60 is available', () => {
    expect(run('A101', '11:00', '60')).toMatchObject({
      status: 'available',
      code: 'AVAILABLE',
    })
  })

  it('T2: A101 09:30 60 overlaps an existing booking', () => {
    const result = run('A101', '09:30', '60')
    expect(result).toMatchObject({ status: 'unavailable', code: 'OVERLAP' })
    expect(result.message).toContain('(09:00-10:00)')
  })

  it('T3: A102 14:00 60 is blocked', () => {
    expect(run('A102', '14:00', '60')).toMatchObject({
      status: 'unavailable',
      code: 'ROOM_BLOCKED',
    })
  })

  it('T4: A101 11:00 0 is a validation error', () => {
    expect(run('A101', '11:00', '0')).toMatchObject({
      status: 'validation',
      code: 'DURATION_NOT_POSITIVE',
    })
  })

  it('T5: A101 11:00 121 is too long', () => {
    const result = run('A101', '11:00', '121')
    expect(result).toMatchObject({
      status: 'validation',
      code: 'DURATION_TOO_LONG',
    })
    expect(result.message).toBe(
      'Cannot check yet: 121 minutes is too long. A booking can last at most 120 minutes (2 hours); enter 120 or less.'
    )
  })

  it('duration over 120 mentions the entered number for reasonable values', () => {
    const result = run('A101', '11:00', '121')
    expect(result).toMatchObject({
      status: 'validation',
      code: 'DURATION_TOO_LONG',
    })
    expect(result.message).toContain('121 minutes')
    expect(result.message).toContain('at most 120 minutes')
    expect(result.message).toContain('enter 120 or less')
  })

  it('duration over 9999 never renders exponent or Infinity', () => {
    const result = run('A101', '11:00', '99999999999999999999999')
    expect(result).toMatchObject({
      status: 'validation',
      code: 'DURATION_TOO_LONG',
    })
    expect(result.message).not.toContain('e+')
    expect(result.message).not.toContain('Infinity')
    expect(result.message).toContain('that duration')
    expect(result.message).toContain('enter 120 or less')
  })

  it('T6: A101 07:00 30 is in the past', () => {
    expect(run('A101', '07:00', '30')).toMatchObject({
      status: 'validation',
      code: 'START_NOT_FUTURE',
    })
  })

  it('T7: A101 10:00 60 is available (adjacent to 09:00-10:00)', () => {
    expect(run('A101', '10:00', '60')).toMatchObject({
      status: 'available',
      code: 'AVAILABLE',
    })
  })

  it('T8: booking data is unchanged after all checks', () => {
    expect(frozenRooms).toEqual(ROOMS)
    expect(Object.isFrozen(ROOMS)).toBe(true)
    expect(Object.isFrozen(ROOMS.A101.bookings)).toBe(true)
  })

  it('accepts duration boundaries 1 and 120', () => {
    expect(run('A101', '11:00', '1')).toMatchObject({ code: 'AVAILABLE' })
    expect(run('A101', '11:00', '120')).toMatchObject({ code: 'AVAILABLE' })
  })

  it('rejects start exactly at 08:00', () => {
    expect(run('A101', '08:00', '60')).toMatchObject({
      code: 'START_NOT_FUTURE',
    })
  })

  it('rejects unknown and hostile room ids', () => {
    expect(run('B999', '11:00', '60')).toMatchObject({ code: 'UNKNOWN_ROOM' })
    expect(run('__proto__', '11:00', '60')).toMatchObject({
      code: 'UNKNOWN_ROOM',
    })
    expect(run('constructor', '11:00', '60')).toMatchObject({
      code: 'UNKNOWN_ROOM',
    })
  })

  it('rejects malformed start times', () => {
    expect(run('A101', 'abc', '60')).toMatchObject({ code: 'BAD_START' })
    expect(run('A101', '', '60')).toMatchObject({ code: 'BAD_START' })
    expect(run('A101', '24:00', '60')).toMatchObject({ code: 'BAD_START' })
  })

  it('rejects hostile durations as validation errors', () => {
    expect(run('A101', '11:00', 'abc')).toMatchObject({ code: 'BAD_DURATION' })
    expect(run('A101', '11:00', '12.5')).toMatchObject({ code: 'BAD_DURATION' })
    expect(run('A101', '11:00', '-5')).toMatchObject({ code: 'BAD_DURATION' })
    expect(run('A101', '11:00', '<img onerror=x>')).toMatchObject({
      code: 'BAD_DURATION',
    })
    expect(run('A101', '11:00', '1e2')).toMatchObject({ code: 'BAD_DURATION' })
    expect(run('A101', '11:00', '')).toMatchObject({ code: 'BAD_DURATION' })
  })
})
