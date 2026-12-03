# Smart Campus Room Availability Checker

A small check-only web application built with **Vite** and **TypeScript**. It allows users to check whether a campus room is available for a selected time slot.

The application is read-only: it does not create, modify, or delete bookings. All room and booking data is fictional and stored locally.

## Features

- Select a campus room.
- Enter a start time in `HH:MM` format (default: `11:00`).
- Enter a duration in minutes (default: `60`).
- Check room availability with one button.
- View a color-coded result:
  - **Green** — the room is available.
  - **Red** — the room is unavailable because it is blocked or has an overlapping booking.
  - **Yellow** — the input is invalid and cannot be checked.
- View existing bookings for the selected room.

The application uses a fixed current time of **08:00**. Therefore, the requested start time must be strictly later than 08:00.

## Room Data

The application uses fictional, fixed room data:

| Room | Status | Existing bookings |
|---|---|---|
| A101 | Open | 09:00–10:00, 13:00–14:00 |
| A102 | Blocked | 10:00–11:00 |

## Availability Rules

All availability checks are handled by one pure function, `check`, in `src/rules.ts`.

The function applies the following rules in order:

1. **Unknown room** — returns `UNKNOWN_ROOM` if the selected room does not exist.
2. **Invalid start time** — returns `BAD_START` if the time does not match the `HH:MM` format or is outside `00:00–23:59`.
3. **Start time is not in the future** — returns `START_NOT_FUTURE` if the start time is not strictly later than 08:00.
4. **Invalid duration** — returns `BAD_DURATION` if the duration is not a whole number containing digits only.
5. **Non-positive duration** — returns `DURATION_NOT_POSITIVE` if the duration is zero or less.
6. **Duration exceeds the limit** — returns `DURATION_TOO_LONG` if the duration is greater than 120 minutes.

   Error message: `Cannot check yet: {d} minutes is too long. A booking can last at most 120 minutes (2 hours); enter 120 or less.`

7. **Blocked room** — returns `ROOM_BLOCKED` if the selected room is blocked.
8. **Overlapping booking** — returns `OVERLAP` if the requested time slot overlaps an existing booking. The result identifies the conflicting time interval.
9. **Available room** — returns `AVAILABLE` if none of the previous rules prevents the check.

Time intervals that touch but do not overlap are allowed. For example, a request starting at 10:00 is allowed when an existing booking ends at 10:00.

## Safety and Scope

- The application only checks room availability.
- It never creates or changes bookings.
- All room and booking data is fictional.
- User-provided text is rendered using `textContent`.
- The application does not use `innerHTML`, `eval`, or `new Function`.
- Availability validation and decision-making are kept in the `check` function in `src/rules.ts`.

## Requirements

- Node.js
- npm

## Installation

Clone the repository and open the project directory:

```bash
git clone https://github.com/bekbossynminsiz/smart-campus-room-checker.git
cd smart-campus-room-checker
```

Install the dependencies:

```bash
npm install
```

## Run the Application

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Run Tests

Run the automated tests:

```bash
npm test
```

## Build

Create a production build:

```bash
npm run build
```

## Project Scope

This project demonstrates basic availability-checking logic, input validation, time-interval overlap detection, and automated testing using a simple frontend application.

It is intended for demonstration and educational purposes only. It is not connected to a real university scheduling system.
