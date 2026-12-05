# EventHive -- Event & Ticket Booking Platform

EventHive is a RESTful backend application for managing community events
and ticket reservations. It provides user authentication, role-based
access control, event management, seat inventory management, and booking
history with cancellation support.

The project is built with a modular, layered architecture and uses
PostgreSQL for relational data storage.

## Author

**Monir Hossen**\

Interview Video (Public): [https://canva.link/n6y2h4oe7ia2dih](https://canva.link/n6y2h4oe7ia2dih)\
Live Link for EventHive (Public): [EventHive](https://event-hive-two-blush.vercel.app/)\
GitHub: [CodeByMonir](https://github.com/CodeByMonir)\
Portfolio: [codebymonir.vercel.app](https://codebymonir.vercel.app)

## Features

### Authentication

-   User registration with `attendee` as the default role.
-   Support for `attendee` and `organizer` roles.
-   Secure password hashing with bcrypt.
-   JWT-based authentication.
-   Protected routes accept both `Authorization: Bearer <token>` and
    `Authorization: <token>`.

### Event Management

-   Public event listing.
-   Case-insensitive event search by title or description.
-   Public event details, including organizer information.
-   Organizers can create, update, and delete only their own events.
-   Available seats are initialized from the total seat count.
-   Seat availability is recalculated when an organizer changes an
    event's capacity.
-   Events with confirmed bookings cannot be deleted.

### Ticket Booking

-   Authenticated users can book tickets.
-   Organizers cannot book tickets for their own events.
-   Booking is rejected if the event has already started or does not
    have enough available seats.
-   Booking totals are calculated from the event price and requested
    ticket quantity.
-   Seat inventory is updated when a booking is confirmed.
-   Users can view their own booking history.
-   Users can cancel only their own bookings.
-   Cancelling a booking restores the reserved seats to the event's
    available inventory.

### Validation and Error Handling

-   Centralized error handling with a custom `AppError` class.
-   Consistent success and error response formats.
-   Input validation and appropriate HTTP status codes.
-   Parameterized SQL queries to protect against SQL injection.
-   Database constraints to help maintain data integrity.

## Technology Stack

  Technology     Purpose
  -------------- ------------------------------------------------------
  Node.js        JavaScript runtime
  TypeScript     Strictly typed application development
  Express.js 5   REST API framework
  PostgreSQL     Relational database
  `pg`           Native PostgreSQL driver and connection pool
  bcrypt         Password hashing
  jsonwebtoken   JWT creation and verification
  Zod            Request validation, if enabled in the implementation
  Postman        API testing
  Neon           Hosted PostgreSQL database

### Installed Dependencies

The project uses the following dependencies from `package.json`:

| Package | Purpose |
|---|---|
| `express` (`^5.3.0`) | Express 5 web framework |
| `pg` (`^8.23.1`) | PostgreSQL connection pool and queries |
| `bcryptjs` (`^3.0.3`) | Password hashing |
| `jsonwebtoken` (`^9.0.3`) | JWT generation and verification |
| `dotenv` (`^18.0.10`) | Environment variable loading |
| `zod` (`^4.6.7`) | Request data validation |
| `tsx` (`^4.23.15`) | TypeScript execution and development watch mode |
| `@types/express` (`^5.0.6`) | Express type definitions |
| `@types/jsonwebtoken` (`^9.0.10`) | JWT type definitions |
| `@types/pg` (`^8.23.1`) | PostgreSQL type definitions |

## Project Architecture

The application follows a feature-based, layered architecture:


```text
B8A2/
├── .env
├── .git/
├── .gitignore
├── dist/
├── node_modules/
├── package-lock.json
├── package.json
├── README.md
│
├── src/
│   ├── app.ts
│   │
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   │
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── authorize.ts
│   │   ├── globalErrorHandler.ts
│   │   ├── notFound.ts
│   │   └── validateRequest.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.interface.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   │
│   │   ├── booking/
│   │   │   ├── booking.controller.ts
│   │   │   ├── booking.interface.ts
│   │   │   ├── booking.route.ts
│   │   │   ├── booking.service.ts
│   │   │
│   │   └── event/
│   │       ├── events.controller.ts
│   │       ├── events.interface.ts
│   │       ├── events.route.ts
│   │       └── events.service.ts
│   │
│   ├── types/
│   │   ├── index.d.ts
│   │   ├── roles.ts
│   │   ├── user.ts
│   │   └── userRole.ts
│   │
│   ├── utils/
│   │   ├── AppError.ts
│   │   └── sendResponse.ts
│   │
│   └── server.ts
│
├── tsconfig.json
├── tsup.config.ts
└── vercel.json
```


Each feature is separated into clear responsibilities:

-   **Routes:** Define API endpoints and attach middleware.
-   **Controllers:** Handle HTTP requests and responses.
-   **Services:** Implement business rules and coordinate application
    operations.
-   **Repositories (if used):** Encapsulate database queries.
-   **Middleware:** Handle authentication, validation, and centralized
    errors.

> The tree above illustrates the intended structure. Keep the file names
> and optional repository layer aligned with the actual project source.

## Database Design

EventHive uses three relational tables.

### `users`

Stores account and authentication information.

  Column         Description
  -------------- ----------------------------
  `id`           Primary key
  `name`         User's display name
  `email`        Unique email address
  `password`     bcrypt password hash
  `role`         `attendee` or `organizer`
  `created_at`   Account creation timestamp
  `updated_at`   Last update timestamp

### `events`

Stores event details and ticket inventory.

  Column              Description
  ------------------- ------------------------------------
  `id`                Primary key
  `title`             Event title
  `description`       Event description
  `category`          Event category
  `date`              Event date and time
  `location`          Venue or online location
  `total_seats`       Maximum ticket capacity
  `available_seats`   Current available ticket count
  `price`             Price per ticket
  `organizer_id`      Foreign key referencing `users.id`
  `created_at`        Event creation timestamp
  `updated_at`        Last update timestamp

### `bookings`

Stores ticket reservations.

  Column             Description
  ------------------ -------------------------------------
  `id`               Primary key
  `event_id`         Foreign key referencing `events.id`
  `attendee_id`      Foreign key referencing `users.id`
  `tickets_booked`   Number of tickets reserved
  `total_price`      Calculated booking total
  `status`           `confirmed` or `cancelled`
  `created_at`       Booking creation timestamp
  `updated_at`       Last update timestamp

Database constraints should enforce required values, unique email
addresses, valid roles and booking statuses, positive ticket counts and
seat capacity, non-negative prices and available seats, and foreign-key
relationships.

## API Base URL

``` text
/api/v1
```

Configure your local or deployed server URL when testing the endpoints.

## API Endpoints

All endpoints below use the exact paths and HTTP methods specified for
the assignment.

### Authentication

  Method   Endpoint         Access   Description
  -------- ---------------- -------- --------------------------
  `POST`   `/auth/signup`   Public   Register a user
  `POST`   `/auth/login`    Public   Log in and receive a JWT

**Signup request body**

``` json
{
  "name": "Monir Hossen",
  "email": "monir@hossen.com",
  "password": "Monir Hossen",
  "role": "organizer"
}
```

The `role` field is optional and defaults to `attendee`. Accepted roles
are `attendee` and `organizer`.

**Login request body**

``` json
{
  "email": "monir@hossen.com",
  "password": "Monir Hossen"
}
```

### Events

  -----------------------------------------------------------------------------------
  Method            Endpoint                      Access            Description
  ----------------- ----------------------------- ----------------- -----------------
  `POST`            `/events`                     Organizer         Create an event

  `GET`             `/events`                     Public            Retrieve all
                                                                    events

  `GET`             `/events?search=TypeScript`   Public            Search events by
                                                                    title or
                                                                    description

  `GET`             `/events/:id`                 Public            Retrieve one
                                                                    event with
                                                                    organizer details

  `PATCH`           `/events/:id`                 Event owner       Update an event
                                                  (organizer)       

  `DELETE`          `/events/:id`                 Event owner       Delete an event
                                                  (organizer)       if it has no
                                                                    confirmed
                                                                    bookings
  -----------------------------------------------------------------------------------

**Create event request body**

``` json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TypeScript patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

The organizer ID is taken from the authenticated user's JWT, not from
the request body. `available_seats` is initialized to `total_seats`.

**Update event request body**

Send at least one supported field. Only supplied fields are updated.

``` json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

When capacity changes, the API calculates available seats by subtracting
confirmed tickets already sold from the new total capacity. An update is
rejected if the new capacity is lower than the number of confirmed
tickets.

### Bookings

  ------------------------------------------------------------------------------
  Method            Endpoint                 Access            Description
  ----------------- ------------------------ ----------------- -----------------
  `POST`            `/bookings`              Authenticated     Book event
                                             user              tickets

  `GET`             `/bookings`              Authenticated     Retrieve the
                                             user              current user's
                                                               bookings

  `PATCH`           `/bookings/:id/cancel`   Booking owner     Cancel a booking
  ------------------------------------------------------------------------------

**Create booking request body**

``` json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API checks event existence, ownership restrictions, event date, and
seat availability before confirming a booking. The total price is
calculated on the server.

## Authentication

After a successful login, use the returned JWT for protected endpoints.

``` http
Authorization: Bearer <JWT_TOKEN>
```

The API also accepts the token without the `Bearer` prefix:

``` http
Authorization: <JWT_TOKEN>
```

The JWT payload contains the authenticated user's `id` and `role`.

### Role permissions

  Action                       Attendee                       Organizer
  -------------------------- ---------- -------------------------------
  Register and log in               Yes                             Yes
  Browse and search events          Yes                             Yes
  View event details                Yes                             Yes
  Create events                      No                             Yes
  Update own events                  No                             Yes
  Delete own events                  No   Yes, subject to booking rules
  Book tickets                      Yes      Yes, except for own events
  View own bookings                 Yes                             Yes
  Cancel own bookings               Yes                             Yes

## Business Rules

-   All events are publicly visible.
-   Only organizers can create events.
-   Organizers can update or delete only events they own.
-   An organizer cannot book tickets for their own event.
-   Events that have already started cannot be booked.
-   A booking must not exceed the event's available seat count.
-   Booking totals are calculated using the current event price.
-   Updating an event's price does not change existing booking totals.
-   Reducing event capacity cannot make available seats negative.
-   Events with confirmed bookings cannot be deleted.
-   A user can view and cancel only their own bookings.
-   A booking cannot be cancelled more than once.
-   A booking cannot be cancelled after its event has started.
-   Cancelling a confirmed booking restores its tickets to event
    availability.

## Standard API Responses

**Success response**

``` json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

**Error response**

``` json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

The `errors` array is optional for business-rule failures. Unexpected
errors should be handled centrally without exposing stack traces or raw
database errors.

## Environment Variables

Create a `.env` file in the project root and configure the following
variables:

``` env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=7d
```

Use the connection string supplied by your PostgreSQL provider, such as
Neon. Keep `.env` out of version control and never publish real
credentials.

## Installation and Local Setup

### 1. Clone the repository

``` bash
git clone <your-repository-url>
cd <your-project-folder>
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Configure environment variables

Create `.env` in the project root and add the required values shown
above.

### 4. Set up the database

Create a PostgreSQL database and execute the SQL schema or migration
scripts included in the project. Ensure that the required tables,
constraints, and foreign keys are created before starting the API.

### 5. Run the development server

Use the development command defined in your `package.json`. A common
setup is:

``` bash
npm run dev
```

### 6. Build and run the production version

If your project defines the standard TypeScript build and start scripts:

``` bash
npm run build
npm start
```

The available commands depend on the scripts configured in your
`package.json`.

## Testing with Postman

The API endpoints can be tested using Postman.

Suggested testing sequence:

1.  Register an organizer account.
2.  Log in as the organizer and copy the JWT.
3.  Create an event using the organizer token.
4.  Retrieve all events and retrieve the event by ID.
5.  Register and log in as an attendee.
6.  Book tickets for the event using the attendee token.
7.  Retrieve the attendee's bookings.
8.  Verify that the event's available seat count has decreased.
9.  Cancel the booking.
10. Verify that the booking status is `cancelled` and the seats have
    been restored.
11. Test validation errors, invalid tokens, role restrictions, ownership
    restrictions, insufficient seats, and deletion restrictions.

For protected endpoints, add the JWT to the `Authorization` header.

## Security and Data Integrity

-   Passwords are stored as `bcryptjs` hashes, never as plain text.
-   JWT secrets and database credentials are provided through
    environment variables.
-   Protected routes verify JWTs before accessing user-specific
    resources.
-   Role and ownership checks are enforced by the API.
-   SQL statements use parameterized values.
-   Database constraints reinforce application-level validation.
-   Booking and seat-inventory changes should use database transactions
    to keep related updates consistent.
-   Centralized error handling prevents internal stack traces and raw
    SQL errors from being returned to clients.

## Project Status

EventHive was developed as an assignment project implementing the
specified authentication, event management, booking, and cancellation
workflows.

-   **Database:** PostgreSQL (Neon)
-   **API testing:** Postman


------------------------------------------------------------------------

If you find an issue or have a suggestion, feel free to open an issue in
the repository.
