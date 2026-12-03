# Smart Campus Room Availability Checker

A small check-only web app built with Vite and TypeScript. It tells you whether a campus room is free for a proposed time slot. It never creates or changes bookings, and all data is fictional.

## Features

- Choose a room, a start time (HH:MM, defaults to 11:00), and a duration in minutes (defaults to 60).
- One "Check availability" button and a color-coded result box:
  - Green: the room is available.
  - Red: the room is unavailable (blocked, or overlaps an existing booking).
  - Yellow: the input could not be validated.
- A list of existing bookings for the selected room.
- The "current time" is fixed at 08:00, so start times must be after 08:00.

## Rooms (fictional, frozen)

- A101 (open): bookings 09:00-10:00 and 13:00-14:00
- A102 (blocked): room is blocked; booking 10:00-11:00

## Rules

1. Unknown room -> `UNKNOWN_ROOM`.
2. Start must match HH:MM (00:00-23:59) -> `BAD_START`.
3. Start must be strictly after 08:00 -> `START_NOT_FUTURE`.
4. Duration must be a whole number, digits only -> `BAD_DURATION`.
5. Duration must be greater than 0 -> `DURATION_NOT_POSITIVE`.
6. Duration must be at most 120 -> `DURATION_TOO_LONG` ("Cannot check yet: duration must be at most 120 minutes.").
7. A blocked room is unavailable -> `ROOM_BLOCKED`.
8. An overlap with an existing booking is unavailable -> `OVERLAP` (the message names the clashing interval). Touching intervals, e.g. 10:00-11:00 next to a 09:00-10:00 booking, are allowed.
9. Otherwise the room is available -> `AVAILABLE`.

All validation and decisions live in one pure function, `check`, in `src/rules.ts`. All text is rendered with `textContent`; no `innerHTML`, `eval`, or `new Function` is used.

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

## Test

```bash
npm test
```
