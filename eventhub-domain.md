# EventHub Domain Knowledge

> **Application under test:** https://eventhub.rahulshettyacademy.com
> EventHub is a practice ticket-booking app by Rahul Shetty Academy. Its source code is **not** part of this repo. These notes describe how the hosted app behaves and are used by the test-scenario agents and skills. Items marked **(verify)** have not been confirmed on the live site.

## Overview
EventHub is an event ticket booking platform. Users browse events, book tickets and manage bookings. Each user works in an isolated sandbox with limits on events and bookings.

## Tech Stack (as reported for the app)
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, React Query v5
- **Backend:** Express.js, Prisma ORM, MySQL
- **Auth:** JWT (7-day expiry), bcrypt password hashing
- **API docs:** Swagger UI at `/api/docs` **(verify)**

## Main Pages
| Route | Purpose |
|---|---|
| `/` | Home |
| `/login`, `/register` | Authentication |
| `/events` | Event list, search and filters |
| `/events/:id` | Event detail and booking form |
| `/bookings` | My bookings list |
| `/bookings/:id` | Booking detail, refund check, cancel |
| `/admin/events` | Create, edit and delete own events |
| `/admin/bookings` | View all bookings |

## Data Models

### User
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | Auto-increment |
| email | String | Unique |
| password | String | Hashed |

### Event
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | Auto-increment |
| title | String | Required |
| description | Text | Optional |
| category | String | Conference / Concert / Sports / Workshop / Festival |
| venue | String | Required |
| city | String | Bangalore / Mumbai / Hyderabad / Delhi / Chennai |
| eventDate | DateTime | Must be a future date |
| price | Decimal | Per ticket, >= 0 |
| totalSeats | Int | >= 1 |
| availableSeats | Int | Dynamic for user events |
| isStatic | Boolean | true = seeded event, immutable |
| userId | Int? | null for static events |

### Booking
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | Auto-increment |
| eventId | Int (FK) | Cascade delete with event |
| userId | Int (FK) | Cascade delete with user |
| customerName | String | Min 2 characters |
| customerEmail | String | Valid email format |
| customerPhone | String | Min 10 digits |
| quantity | Int | 1 to 10 tickets |
| totalPrice | Decimal | price x quantity |
| status | String | Always "confirmed" |
| bookingRef | String | Unique, format `[FIRST_LETTER]-[6_RANDOM]` |

## Business Rules

### 1. User journey
- User registers or logs in, browses events, selects an event and books tickets.
- On booking, the seat count drops immediately and a booking reference is generated.
- The first character of the booking reference MUST match the first letter of the event title (event "Tech Summit" gives a reference starting with `T`).
- After booking, the user can open "View My Bookings" or "View Details".
- The user can cancel a single booking or use "Clear all bookings".
- Users can also create events from the Admin UI or via the API.

### 2. User sandbox isolation
- Each user sees only their own dynamic events and bookings.
- Static (seeded) events are shared by all users.
- Accessing another user's booking returns 403 ("Access Denied").
- Deleting a user cascades to their events and bookings.

### 3. Event limits (FIFO pruning)
- Max **6 user-created events** per account.
- When the limit is reached, the OLDEST event is deleted automatically.
- Static events do not count toward the limit and cannot be edited or deleted.

### 4. Booking limits (FIFO pruning)
- Max **9 bookings** per user.
- When the limit is reached, the OLDEST booking is deleted automatically.
- Cancelling a booking frees its seats immediately.
- "Clear all bookings" removes every booking in one action.

### 5. Pagination
- **Open question (verify):** the source notes say both "9 events at a time" and "12 events per page" for the events list. Check the live site and keep one value here.
- The bookings page shows a maximum of 9 bookings.

### 6. Sandbox warning banners
- Events page: a banner warns about sandbox limits ("sandbox holds up to 6 events and 9 bookings") when the user is close to or over 6 events.
- Bookings page: a similar banner appears near the booking limit.
- Banners are hidden when counts are low (for example, fewer than 5 events).

### 7. Seat availability
- Static events: `availableSeats` is a fixed database field.
- User-created events: `totalSeats - sum(user's booking quantities for that event)`.
- The same user can book the same event multiple times.

### 8. Booking reference format
- Pattern: `[FIRST_LETTER]-[6_RANDOM_ALPHANUMERIC]`, with the first letter in uppercase from the event title.
- Example: "Tech Summit" gives `T-A3B2C1`.
- Unique per booking (collision retry).

### 9. Refund eligibility (client-side logic)
- Quantity = 1: eligible, message "Single-ticket bookings qualify for a full refund".
- Quantity > 1: not eligible, message "Group bookings (N tickets) are non-refundable".
- A 4-second spinner is shown before the result.
- Frontend only, with no backend API. Available through "Check Refund Eligibility" on the booking detail page.

### 10. Price calculation
- `totalPrice = event.price x quantity` (price is per ticket).

## User Flows

1. **Register and login:** `/register` with a unique email and a password of at least 6 characters, which issues a token and redirects home. Or `/login` with existing credentials.
2. **Browse and filter:** `/events`, search by title, description or venue, filter by category and city, paginate, click "Book Now".
3. **Book an event:** event card to `/events/:id`, check the details, choose quantity (1 to 10), fill name, email and phone, click "Confirm Booking", then read the reference on the confirmation card and go to "View My Bookings".
4. **Manage bookings:** `/bookings` to "View Details" at `/bookings/:id`, check refund eligibility, cancel, or "Clear all bookings".
5. **Admin events:** `/admin/events`, fill the creation form, see the "Event created!" toast, edit or delete events (deleting cascades to bookings).
6. **Cross-user security:** user A creates a booking and notes its ID, then user B logs in and opens `/bookings/:A_booking_id` and sees "Access Denied".

## API Reference

### Authentication (no token required)
| Method | Endpoint | Body | Response |
|---|---|---|---|
| POST | /api/auth/register | { email, password } | { token, user } |
| POST | /api/auth/login | { email, password } | { token, user } |
| GET | /api/auth/me | - | { user } |

### Events (Bearer token required)
| Method | Endpoint | Query / Body | Response |
|---|---|---|---|
| GET | /api/events | ?search, category, city, page, limit | { data, pagination } |
| GET | /api/events/:id | - | { data } |
| POST | /api/events | CreateEventInput | { data } |
| PUT | /api/events/:id | UpdateEventInput | { data } |
| DELETE | /api/events/:id | - | { message } |

### Bookings (Bearer token required)
| Method | Endpoint | Query / Body | Response |
|---|---|---|---|
| GET | /api/bookings | ?eventId, status, page, limit | { data, pagination } |
| GET | /api/bookings/:id | - | { data } |
| GET | /api/bookings/ref/:ref | - | { data } |
| POST | /api/bookings | CreateBookingInput | { data } |
| DELETE | /api/bookings | - | Clears all of the user's bookings |
| DELETE | /api/bookings/:id | - | Cancels one booking |

### Error scenarios
| Scenario | HTTP code | Message |
|---|---|---|
| Invalid login credentials | 401 | Invalid credentials |
| Duplicate email on register | 409 | Email already registered |
| Missing auth token | 401 | Unauthorized |
| Cross-user booking access | 403 | Forbidden / Access Denied |
| Edit a static event | 403 | Cannot modify static events |
| Insufficient seats | 400 | Insufficient seats available |
| Event date in the past | 400 | Event date must be in the future |
| Missing required fields | 400 | Validation error details |

## UI Selectors (confirmed by the passing Playwright suite)
| Element | Locator |
|---|---|
| Email field (login) | `getByPlaceholder('you@email.com')` |
| Password field | `getByLabel('Password')` |
| Login button | `#login-btn` |
| Event card / Book Now | `getByTestId('event-card')` / `getByTestId('book-now-btn')` |
| Full name | `getByLabel('Full Name')` |
| Customer email | `#customer-email` |
| Phone | `getByPlaceholder('+91 98765 43210')` |
| Confirm booking | `.confirm-booking-btn` |
| Booking reference | `.booking-ref` |
| Booking card | `getByTestId('booking-card')` |
| Refund check button | `#check-refund-btn` |
| Cancel confirmation | `#confirm-dialog-yes` |
| Empty state text | "No bookings yet" |
| Cancel toast | "Booking cancelled successfully" |

## Test Data

### Seeded static events (10)
Tech Conference Bangalore (Conference, 500 seats, 1499), Bollywood Night Mumbai (Concert, 1000, 999), IPL Cricket Finals (Sports, 40000, 2499), Digital Marketing Workshop (Workshop, 100, 299), Holi Festival Delhi (Festival, 5000, 199), AI Summit Hyderabad (Conference, 300, 1999), Classical Music Evening (Concert, 200, 799), Marathon Chennai (Sports, 10000, 49), Photography Workshop (Workshop, 50, 399), Food Festival Bangalore (Festival, 2000, 149).
The live site also showed other events (for example "Dilli Diwali Mela"), so this list may be outdated **(verify)**.

### Test accounts
Credentials are not stored in this repo. Tests read `rahulshetty1@gmail.com` and `Magiclife1!` from the environment (GitHub Actions secrets in CI).
