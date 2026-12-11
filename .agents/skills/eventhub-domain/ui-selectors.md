# EventHub UI Selectors Reference

> Prefer `getByTestId`, `getByRole`, and `getByLabel` over IDs or CSS classes.

## Navigation Bar
- Home link: `getByTestId('nav-home')` (`#nav-home`)
- Events link: `getByTestId('nav-events')` (`#nav-events`)
- My Bookings link: `getByTestId('nav-bookings')` (`#nav-bookings`)
- Logged-in user email: `getByTestId('user-email-display')` (`#user-email-display`)
- Logout button: `getByTestId('logout-btn')` (`#logout-btn`)

## Login Page (`/login`)
- Email input: `getByPlaceholder('you@email.com')` or `getByLabel('Email')` (`#email`)
- Password input: `getByLabel('Password')` (`#password`)
- Login button: `#login-btn` (`.login-submit-btn`)

## Home Page (`/`)
- Browse Events link: `getByRole('link', { name: /Browse Events/i })` (actual text is `Browse Events →`)
- My Bookings button/link: `getByRole('link', { name: 'My Bookings' })`

## Events Page (`/events`)
- Event cards: `getByTestId('event-card')` (`#event-card`)
- Book Now button: `getByTestId('book-now-btn')` (`#book-now-btn`, inside card)
- Sandbox banner: `getByText(/sandbox holds up to/i)`
- Search input: `getByPlaceholder('Search events, venues…')` (note Unicode ellipsis `…`)
- Category/City dropdowns: `<select>` controls inside filter bar

## Event Detail / Booking Form (`/events/:id`)
- Ticket count display: `locator('#ticket-count')` (`.ticket-count`)
- Increment / Decrement: `getByRole('button', { name: '+' })` / `getByRole('button', { name: '−' })` (note Unicode minus `−`)
- Full Name: `getByLabel('Full Name')` (`#customerName`)
- Email: `getByTestId('customer-email')` (`#customer-email`)
- Phone: `getByPlaceholder('+91 98765 43210')` (`#phone`)
- Confirm: `locator('#confirm-booking')` / `locator('.confirm-booking-btn')` / `getByRole('button', { name: /Confirm Booking/i })`
- Booking Ref (confirmation card): `locator('.booking-ref')`

## Admin Event Form (`/admin/events`)
- Form container: `getByTestId('admin-event-form')` (`#admin-event-form`)
- Title: `getByTestId('event-title-input')` (`#event-title-input`)
- Description: `locator('#admin-event-form textarea')`
- Category: `getByLabel('Category')`
- City: `getByLabel('City')`
- Venue: `getByLabel('Venue')`
- Date: `getByLabel('Event Date & Time')`
- Price: `getByLabel('Price ($)')`
- Total Seats: `getByLabel('Total Seats')`
- Add / Update button: `getByTestId('add-event-btn')` (`#add-event-btn`)
- Table rows: `getByTestId('event-table-row')` (`#event-table-row`)

## Bookings Page (`/bookings`)
- Booking cards: `getByTestId('booking-card')` (`#booking-card`)
- Booking ID badge: `getByTestId('booking-id')` (`#booking-id`)
- Booking Ref badge: `locator('.booking-ref')`
- View Details link: `getByRole('link', { name: 'View Details' })`
- Cancel Booking button (in card): `getByTestId('cancel-booking-btn')` (`#cancel-booking-btn`)
- Clear all button: `getByRole('button', { name: /clear all bookings/i })` (triggers native `window.confirm()` dialog)

## Booking Detail Page (`/bookings/:id`)
- Booking ref: `locator('span.font-mono.font-bold')`
- Event title: `locator('h1')`
- Check refund: `getByTestId('check-refund-btn')` (`#check-refund-btn`)
- Refund spinner: `getByTestId('refund-spinner')` (`#refund-spinner`)
- Refund result: `getByTestId('refund-result')` (`#refund-result`)
- Cancel button: visible on detail page (opens `ConfirmDialog`)
