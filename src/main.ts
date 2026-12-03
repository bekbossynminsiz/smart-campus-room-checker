import './style.css'
import { check, CURRENT_TIME, MAX_DURATION } from './rules'
import { ROOMS, ROOM_IDS } from './rooms'

const app = document.querySelector<HTMLDivElement>('#app')!

const form = document.createElement('form')
form.className = 'checker'
form.setAttribute('novalidate', '')

function makeLabel(text: string, htmlFor: string): HTMLLabelElement {
  const label = document.createElement('label')
  label.textContent = text
  label.htmlFor = htmlFor
  return label
}

const roomSelect = document.createElement('select')
roomSelect.id = 'room'
roomSelect.name = 'room'
for (const id of ROOM_IDS) {
  const option = document.createElement('option')
  option.value = id
  option.textContent = ROOMS[id].label
  roomSelect.appendChild(option)
}

const startInput = document.createElement('input')
startInput.id = 'start'
startInput.name = 'start'
startInput.type = 'time'
startInput.value = '11:00'

const durationInput = document.createElement('input')
durationInput.id = 'duration'
durationInput.name = 'duration'
durationInput.type = 'input'
durationInput.inputMode = 'numeric'
durationInput.value = '60'

const checkButton = document.createElement('button')
checkButton.type = 'submit'
checkButton.textContent = 'Check availability'

const resultBox = document.createElement('div')
resultBox.className = 'result result--empty'
resultBox.setAttribute('role', 'status')
resultBox.textContent = `Fixed current time: ${CURRENT_TIME}. All data is fictional.`
resultBox.hidden = true

const bookingsCard = document.createElement('section')
bookingsCard.className = 'bookings'
const bookingsTitle = document.createElement('h2')
bookingsTitle.textContent = 'Existing bookings'
const bookingsList = document.createElement('ul')
bookingsList.className = 'bookings__list'
bookingsCard.append(bookingsTitle, bookingsList)

function renderBookings(roomId: string) {
  bookingsList.replaceChildren()
  const room = ROOMS[roomId]
  if (room.bookings.length === 0) {
    const item = document.createElement('li')
    item.className = 'bookings__empty'
    item.textContent = 'No existing bookings for this room.'
    bookingsList.appendChild(item)
    return
  }
  for (const booking of room.bookings) {
    const item = document.createElement('li')
    const badge = document.createElement('span')
    badge.className = room.blocked
      ? 'bookings__badge bookings__badge--blocked'
      : 'bookings__badge'
    badge.textContent = room.blocked ? 'room blocked' : 'booked'
    const time = document.createElement('span')
    time.textContent = `${booking.start}-${booking.end}`
    item.append(badge, time)
    bookingsList.appendChild(item)
  }
}

function renderRoom() {
  renderBookings(roomSelect.value)
  resultBox.hidden = true
  resultBox.className = 'result result--empty'
}

function renderResult() {
  const result = check({
    roomId: roomSelect.value,
    start: startInput.value,
    duration: durationInput.value,
  }, ROOMS)

  resultBox.hidden = false
  resultBox.className = `result result--${result.status}`
  resultBox.replaceChildren()

  const title = document.createElement('strong')
  title.textContent =
    result.status === 'available'
      ? 'Available'
      : result.status === 'unavailable'
        ? 'Not available'
        : 'Check the input'
  const message = document.createElement('span')
  message.textContent = result.message
  resultBox.append(title, message)
}

roomSelect.addEventListener('change', renderRoom)
form.addEventListener('submit', (event) => {
  event.preventDefault()
  renderResult()
})

const heading = document.createElement('h1')
heading.textContent = 'Smart Campus Room Availability Checker'

const intro = document.createElement('p')
intro.className = 'intro'
intro.textContent = `Check-only tool: nothing is ever booked or changed. Fixed current time is ${CURRENT_TIME}. Maximum duration is ${MAX_DURATION} minutes.`

const roomGroup = document.createElement('div')
roomGroup.className = 'field'
roomGroup.append(makeLabel('Room', 'room'), roomSelect)

const startGroup = document.createElement('div')
startGroup.className = 'field'
startGroup.append(makeLabel('Start time (HH:MM)', 'start'), startInput)

const durationGroup = document.createElement('div')
durationGroup.className = 'field'
durationGroup.append(makeLabel('Duration in minutes', 'duration'), durationInput)

form.append(roomGroup, startGroup, durationGroup, checkButton)
app.append(heading, intro, form, resultBox, bookingsCard)

renderRoom()
