# First Stay — HOTELPMS Product Requirements Document

**Product:** First Stay / HOTELPMS  
**Document type:** Complete Product Requirements Document (PRD)  
**Version:** 1.0  
**Status:** Implemented with selected features marked as in development  
**Target users:** Hotel guests, administrators, front-office staff, housekeeping staff, and managers  
**Repository:** React/TypeScript frontend, Express/TypeScript backend, MySQL/Prisma database

---

## 1. Executive Summary

First Stay is a full-stack hotel property management system that combines a guest-facing hotel website with role-based hotel operations workspaces.

The product enables guests to:

- discover rooms, facilities, venues, and gallery content;
- create and verify accounts;
- search and book rooms;
- complete supported payment flows;
- manage their profile and view stay information;
- submit guest reviews.

The product enables hotel staff to:

- manage room inventory and room types;
- manage bookings and guest records;
- create walk-in/offline reservations;
- complete check-in and check-out procedures;
- manage guest folios and payments;
- sell extra services;
- coordinate room and housekeeping status;
- assign housekeeping staff and review cleaning history;
- manage users, gallery venues, and extra-service offerings;
- receive operational updates through Socket.IO.

## 2. Product Goals

1. Provide a responsive, polished public hotel booking experience.
2. Centralize room availability, booking, guest, payment, and housekeeping information.
3. Support role-specific operational workflows.
4. Reduce front-desk data entry through unified search and booking-related actions.
5. Keep room status and staff dashboards synchronized with operational events.
6. Support optional third-party integrations without preventing core local operation.
7. Provide a maintainable TypeScript, Prisma, and React architecture.

## 3. Success Criteria

- Guests can search rooms, open room details, authenticate, and submit a booking.
- Staff can log in according to their assigned role.
- Front-office staff can check guests in and out and update room occupancy.
- Room, booking, payment, guest, and housekeeping changes persist in MySQL.
- The public UI displays content maintained through backend APIs.
- Real-time room and booking events are emitted through Socket.IO.
- The frontend builds successfully and the backend validates configuration for its runtime environment.

## 4. User Roles and Permissions

| Role | Primary access | Key responsibilities |
|---|---|---|
| Guest | Public site and authenticated guest account | Browse rooms, reserve, verify account, manage profile/bookings, submit reviews |
| Super Admin | `/admin` and operational workspaces | Full administrative access |
| Admin | `/admin` | Inventory, users, bookings, guests, content, settings |
| Manager | `/admin` plus permitted operational areas | Operational oversight and administration |
| Front Office | `/frontoffice` | Arrivals, departures, check-in/out, rooms, payments, folios, service POS |
| Housekeeping | `/housekeeping` | Room status, cleaning tasks, staff assignment, room detail/history |

Frontend route guards allow:

- Admin, manager, and superadmin for `/admin`.
- Front-office, admin, manager, and superadmin for `/frontoffice`.
- Housekeeping, admin, manager, and superadmin for `/housekeeping`.

Production deployments must enforce authorization at the API boundary as well as in the frontend.

## 5. Public Guest Experience

### 5.1 Homepage

The homepage must present:

- hotel branding and hero content;
- booking call-to-actions;
- featured rooms;
- room categories;
- facilities;
- venues;
- guest favorites;
- guest reviews/testimonials;
- offers;
- property information;
- public navigation and footer content.

### 5.2 Property Information

Public pages include:

- Home `/`
- About `/about`
- Contact `/contact`
- Privacy Policy `/privacy-policy`
- Terms of Service `/terms-of-service`
- Rooms `/rooms`
- Room details `/rooms/:slug`
- Facilities `/facilities`
- Gallery `/gallery`
- Payment success `/payment/success`
- Payment failure `/payment/failure`

### 5.3 Room Browsing

Rooms must expose:

- name and room number;
- room type;
- slug-based public URL;
- capacity;
- base price;
- floor;
- physical size;
- bed type;
- view;
- status;
- featured status;
- images and primary image;
- videos;
- amenities;
- description.

The room-list API supports pagination and filtering for:

- room status;
- room type;
- minimum and maximum price;
- adult and child capacity;
- stay date availability;
- sort mode.

The public room detail flow must show price, amenities, gallery, capacity, and a booking action.

### 5.4 Booking Flow

A guest may start a booking from a room or booking route.

The booking process collects:

- check-in date;
- check-out date;
- adult count;
- child count;
- first name;
- last name;
- email;
- phone number;
- nationality/country;
- identity type;
- identity number;
- identity document image;
- special requests;
- payment method.

Supported payment choices:

- Cash
- eSewa
- Khalti

Booking creation must:

- validate dates and guest details;
- prevent overlapping confirmed or active reservations;
- calculate and persist the total amount;
- create or reuse the guest record;
- associate the booking with a room;
- create the initial payment record when applicable;
- return a booking identifier and payment outcome.

Booking status values:

- pending
- confirmed
- checked_in
- checked_out
- cancelled
- no_show

Booking sources include:

- direct
- OTA
- walk-in
- corporate

### 5.5 Guest Authentication

Public guest authentication routes include:

- Sign up `/signup`
- Login `/login`
- OTP verification `/verify-otp`
- Forgot password `/forgot-password`
- Reset password `/reset-password`
- Google login success `/login-success`
- Guest profile `/profile`

Authentication capabilities:

- guest registration;
- email/password login;
- OTP generation and verification;
- OTP resend;
- password reset token flow;
- Google OAuth sign-in when configured;
- profile retrieval and updates;
- profile image upload;
- JWT-based authenticated requests;
- guest verification state.

Authentication is rate-limited at the API layer. Development-only authentication helpers are opt-in and must remain disabled in production.

### 5.6 Guest Profile and Bookings

Authenticated guests can:

- view profile information;
- update personal and contact details;
- upload a profile image;
- view their booking history;
- view identity and booking-related details;
- access payment outcomes and stay details.

### 5.7 Reviews

Guests may submit reviews that include:

- rating;
- comment;
- optional booking number;
- optional room type;
- optional proof image;

Review records support moderation and staff replies. Public pages should display approved reviews only.

### 5.8 Facilities, Venues, and Gallery

Facility content may include:

- name and slug;
- description;
- category;
- status;
- opening hours;
- location;
- planned upgrades;
- images and videos.

Gallery venues may include:

- title and slug;
- description;
- image;
- icon;
- layout;
- sort order;
- active status.

## 6. Administration Workspace

### 6.1 Admin Login

Staff log in through `/admin/login`.

Staff accounts support:

- name;
- email;
- phone number;
- avatar;
- role;
- active/inactive state;
- forced password-change state;
- login auditing fields;
- account lock state.

Admin roles:

- superadmin
- admin
- manager
- front_office
- housekeeping

Staff login and account management should never rely only on frontend route restrictions.

### 6.2 Admin Dashboard

The admin dashboard presents operational metrics and management actions, including:

- booking counts;
- guest counts;
- room inventory and status;
- recent bookings;
- service and system information;
- links to operational workspaces.

### 6.3 Room and Room-Type Management

Administrators can:

- list, create, update, and delete room types;
- maintain room-type names, descriptions, and images;
- list, create, update, and view rooms;
- maintain room number, slug, type, capacity, price, floor, status, size, bed type, view, amenities, media, and featured status;
- upload room images and videos;
- mark rooms as featured;
- change room operational status.

Room status values:

- available
- occupied
- reserved
- cleaning
- maintenance
- out_of_service

### 6.4 Booking and Guest Management

Administrators can:

- list and filter bookings;
- view booking details;
- update booking details and status;
- create offline/walk-in reservations;
- list and search guest profiles;
- create, update, and remove guest records;
- view guest booking history and activity;
- access guest identity-document information according to authorization.

### 6.5 Staff User Management

Administrators can:

- create staff users;
- assign staff roles;
- activate or deactivate staff;
- update staff information;
- reset staff passwords;
- require password changes;
- update staff avatars.

### 6.6 Extra-Service Management

Administrators can manage extra-service offerings with:

- name;
- description;
- price;
- category;
- image;
- discount eligibility;
- discount percentage;
- active status.

They can also manage service categories and individual catalog services.

### 6.7 Gallery Management

Administrators can:

- list active and inactive venues;
- create venues;
- update venue content and layout;
- reorder venues;
- delete venues.

### 6.8 Settings

Staff settings include product configuration concepts such as:

- profile and avatar settings;
- password management;
- application settings;
- operational configuration.

## 7. Front-Office Workspace

### 7.1 Dashboard

The front-office dashboard must provide:

- arrivals today;
- departures today;
- stay-overs;
- pending service orders;
- revenue recorded today;
- cancellations;
- room counts by status;
- room grid with occupancy state;
- quick access to bookings, rooms, payments, and guests.

### 7.2 Unified Search

Front-office staff can search across:

- booking number;
- guest first and last name;
- room number;
- guest email;
- guest phone.

### 7.3 Arrivals and Departures

The arrivals workflow identifies bookings arriving or already expected today. The departures workflow identifies occupied and completing stays.

### 7.4 Check-In

Check-in must:

- verify the booking exists;
- support guest identity verification;
- update the booking to `checked_in`;
- mark the room as `occupied`;
- record a workflow log;
- emit a real-time update.

### 7.5 Check-Out

Check-out must:

- verify the booking exists;
- update the booking to `checked_out`;
- mark the room as `available` or the next configured cleaning state;
- complete folio settlement actions;
- record a workflow log;
- emit a real-time update.

### 7.6 No-Show Handling

Front-office staff can mark an eligible booking as `no_show` and record the workflow action.

### 7.7 Room Board and Room Changes

Front-office staff can:

- view room grid/availability;
- view current guest and booking on each room;
- update housekeeping/status fields;
- find alternatives of the same room type;
- check overlapping bookings before a room change;
- associate active bookings with a guest.

### 7.8 Guest Folio

A guest folio includes:

- booking information;
- guest information;
- room charges;
- extra-service charges;
- service charges;
- discounts;
- completed and pending payments;
- balance due;
- checkout/settlement details.

The system should support folio viewing and printable professional invoices and thermal receipts.

### 7.9 Payment Recording

Front-office staff can view and record payments against:

- bookings;
- service orders.

Payment methods:

- cash;
- eSewa;
- Khalti.

Payment statuses:

- pending;
- completed;
- failed;
- refunded.

### 7.10 Service POS

The front-office service POS must:

- locate or create a guest;
- select an active booking or service context;
- browse extra services;
- add quantities;
- calculate line totals;
- apply eligible discounts;
- calculate configured service charges;
- add items to a guest folio;
- print or present a receipt.

### 7.11 Reports and Notifications

Front-office reports and notification screens are present. Reporting should remain clearly separate from admin reports and financial ledger placeholders.

## 8. Housekeeping Workspace

### 8.1 Room Status Board

The housekeeping board shows every room with:

- room number;
- name;
- floor;
- current status;
- latest housekeeping log.

Room filters and visual indicators support room operations.

### 8.2 Cleaning Workflow

A room status update can include:

- room ID;
- status;
- assigned housekeeping staff ID;
- task type;
- notes.

The housekeeping workflow records a log transactionally with the room status update.

Housekeeping log types and activities are stored for history and reporting.

### 8.3 Cleaning Tasks

The cleaning task UI presents:

- room;
- staff assignment;
- status;
- search and filtering;
- progress updates.

### 8.4 Staff Assignment

Housekeeping staff records include:

- staff identifier;
- name;
- role;
- phone;
- duty status.

Authorized users can view, create, and update housekeeping staff records.

### 8.5 Operational Statistics

The housekeeping dashboard should show:

- total rooms;
- available rooms;
- occupied rooms;
- cleaning/dirty rooms;
- maintenance rooms.

## 9. Data and Database Requirements

The data layer uses MySQL through Prisma.

Primary entities:

- RoomType
- Room
- Amenity
- Image
- Video
- Booking
- BookingExtraService
- ExtraService
- AppSetting
- Guest
- Admin
- Payment
- BookingWorkflowLog
- Facility
- FacilityImage
- FacilityVideo
- ServiceCategory
- Service
- ServiceOrder
- ServiceOrderItem
- Review
- GalleryVenue
- HousekeepingStaff
- HousekeepingLog

Referential requirements:

- Room belongs to one RoomType.
- Booking belongs to one Guest and one Room.
- Payment may belong to a Booking or ServiceOrder.
- ServiceOrder may reference a Booking, Guest, and Room.
- Booking extra-service lines store quantity, price, discount, service charge, and total.
- Housekeeping logs reference rooms and optional staff identifiers.
- Reviews reference guests and may reference room types/bookings.

## 10. REST API Requirements

The backend exposes Express REST routes under `/api`.

| Area | Base path |
|---|---|
| Health | `/health` |
| Room types | `/api/room-types` |
| Rooms | `/api/rooms` |
| Bookings | `/api/bookings` |
| Payments | `/api/payments` |
| Offline reservations | `/api/offline-reservations` |
| Service categories | `/api/service-categories` |
| Service orders | `/api/service-orders` |
| Front office | `/api/frontoffice` and `/api/frontoffice` check-in/out routes |
| Housekeeping | `/api/housekeeping` |
| Reviews | `/api/reviews` |
| Guests | `/api/guests` |
| Guest authentication | `/api/auth` |
| Staff authentication | `/api/admin/auth` |
| Staff management | `/api/admin/staff` |
| Extra services | `/api/extra-services` |
| Gallery | `/api/gallery` |

API behavior requirements:

- JSON request and response bodies;
- Zod validation on covered write and filter routes;
- consistent API success/error response helpers;
- 404 and centralized error middleware;
- Helmet, CORS, compression, and request logging;
- request body limits;
- static serving for local uploads;
- JWT authentication for guest/staff sessions where applicable;
- role authorization for staff operations;
- live Socket.IO events for operational changes.

## 11. Real-Time Requirements

Socket.IO must support:

- room-specific status channels;
- booking-specific channels;
- housekeeping dashboard updates;
- front-office dashboard updates;
- cleaning task updates;
- guest requests;
- inventory updates;
- booking events;
- room status updates.

The frontend includes a Socket context and notification management. Connection behavior must handle reconnection and unavailable backend environments gracefully.

## 12. Integrations

### 12.1 Google OAuth

Optional Google sign-in requires:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_CALLBACK_URL`

The backend exposes Google login initiation and callback routes.

### 12.2 Email

Email delivery is used for OTP and password-reset flows.

Supported providers:

- SMTP
- Resend
- automatic selection/fallback

Relevant variables:

- `EMAIL_PROVIDER`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`
- `RESEND_API_KEY`

Production startup requires configured email delivery.

### 12.3 Cloudinary

Cloudinary may be used for media storage.

Relevant variables:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_URL`

### 12.4 eSewa

Optional eSewa initiation and callback verification require:

- `ESEWA_MERCHANT_CODE` or `ESEWA_MERCHANT_ID`
- `ESEWA_SECRET_KEY`

### 12.5 Khalti

Optional Khalti verification requires:

- `KHALTI_SECRET_KEY`

### 12.6 Document Storage and Encryption

Sensitive identity-document uploads are stored locally or through configured upload handling. `DOCUMENT_ENCRYPTION_KEY` is used by document encryption utilities. Do not use placeholder secrets in production.

## 13. Non-Functional Requirements

### 13.1 Usability

- Responsive experience for desktop and mobile screens.
- Consistent navigation within public and staff layouts.
- Loading, empty, error, and fallback states.
- Clear confirmation for destructive or financial actions.
- Printable invoice and thermal receipt layouts.

### 13.2 Performance

- Paginated list endpoints.
- Database indexes on common booking, room, guest, payment, and status fields.
- Frontend lazy loading for route-heavy modules.
- API response compression.
- Efficient room search and availability queries.

### 13.3 Security

- Helmet security headers.
- CORS allowlist configuration.
- Password hashing with bcrypt.
- JWT signing and expiration settings.
- Login rate limits.
- Zod validation.
- Production validation for database, JWT secret, and email configuration.
- ID proof handling restricted to authorized workflows.
- Strong secrets and provider credentials from environment variables.
- API-level authorization as a required production control.

### 13.4 Reliability

- Centralized API error handling.
- Database transactions for multi-record housekeeping and workflow operations.
- Socket.IO reconnection behavior.
- Graceful provider configuration failures.
- Migration and seed scripts for repeatable setup.

### 13.5 Maintainability

- TypeScript on frontend and backend.
- Separation of routes, controllers, services, validation, middleware, and configuration.
- Prisma schema as the database contract.
- Environment-based configuration.
- Modular public, admin, front-office, and housekeeping pages.

### 13.6 Accessibility

- Semantic form labels and inputs.
- Keyboard-accessible dialogs and navigation.
- Visible focus states.
- Meaningful labels and status text.
- Color should not be the only indicator of room or payment status.

## 14. Environment Configuration

### Frontend

Create `frontend/.env.local`:

```env
VITE_BACKEND_URL=http://localhost:5000
```

The frontend defaults to `http://localhost:5000` when `VITE_BACKEND_URL` is absent.

### Backend

```env
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DATABASE
NODE_ENV=development
PORT=5000
JWT_SECRET=<replace-with-at-least-32-random-characters>
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173
UPLOAD_DIR=uploads
DOCUMENT_ENCRYPTION_KEY=<replace-with-a-long-random-key>

EMAIL_PROVIDER=auto
SMTP_HOST=
SMTP_PORT=465
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
RESEND_API_KEY=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

ESEWA_MERCHANT_CODE=
ESEWA_SECRET_KEY=
KHALTI_SECRET_KEY=
```

Development-only variables:

- `ENABLE_DEV_AUTH_HELPERS=true`
- `DEV_AUTO_VERIFY_GUEST=false|true`
- `DEV_EXPOSE_OTP=true|false`
- `DEV_BYPASS_OTP=000000`
- `DEV_GUEST_EMAIL`
- `DEV_GUEST_PASSWORD`
- `DEV_ADMIN_EMAIL`
- `DEV_ADMIN_PASSWORD`

Do not enable development-only account helpers in production.

## 15. Local Setup

### Prerequisites

- Node.js
- npm
- MySQL
- Optional provider accounts for email, OAuth, Cloudinary, eSewa, and Khalti

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Default URL: `http://localhost:5173`

### Backend

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Default API URL: `http://localhost:5000`

Backend health endpoint: `GET http://localhost:5000/health`

### Quality Checks

Frontend:

```bash
cd frontend
npm run lint
npm run build
npm run preview
```

Backend:

```bash
cd backend
npm run type-check
npm run build
```

## 16. Seed Data

The seed process includes representative data for:

- superadmin account;
- room types;
- room inventory;
- amenities;
- gallery venues;
- facilities;
- service categories;
- catalog services;
- extra services;
- housekeeping staff;
- guest profiles;
- reviews;
- bookings;
- app settings.

Default development/admin credentials may be created by seed or development helpers. Credentials must be changed before deployment.

## 17. Testing and Acceptance

TestSprite plans cover high-priority scenarios including:

- guest check-in;
- guest check-out;
- guest signup and verification;
- admin login and dashboard access;
- existing guest login;
- homepage room browsing;
- front-office dashboard summary;
- housekeeping room status grid;
- booking from room details;
- room filters;
- cleaning task completion;
- room-type creation;
- payment recording;
- room update persistence.

### Acceptance checks

- A guest can register and authenticate.
- A guest can browse and filter rooms.
- A guest can create a reservation.
- A booking remains conflict-free for overlapping dates.
- Staff can log in and reach only authorized workspaces.
- Front office can check in and out guests.
- Check-in/out changes booking and room status correctly.
- Housekeeping can change room status and produce history.
- Staff can add extra services and record folio payments.
- Admin can maintain rooms, room types, users, services, and gallery venues.
- Production rejects unsafe JWT/database/email configuration.

## 18. Known Scope and Implementation Notes

The repository contains the following implementation considerations:

- Admin financial-ledger and system-analytics pages are currently placeholders marked for further development.
- Public facilities content may be static or seed-backed depending on deployment data.
- Some API routes are more complete than their corresponding frontend screens.
- Payment, email, OAuth, and Cloudinary behavior depends on valid provider configuration.
- Some frontend routes reuse administrative services or pages across staff workspaces.
- Development fallback data and API placeholder behavior should be removed or audited before a production-only deployment.
- API authorization should be reviewed across every route; frontend role guards alone are insufficient for security.

## 19. Out-of-Scope or Future Enhancements

- Full channel-manager integrations.
- OTA inventory synchronization.
- Automated nightly audit workflows.
- Tax-region configuration.
- Multi-property support.
- Housekeeping inventory/linens management.
- Automated demand-based pricing.
- Mobile-native guest/staff applications.
- Full accounting ledger and reconciliation.
- Advanced reporting and BI exports.
- AI-assisted forecasting or guest support.

## 20. Product Architecture

```text
Browser / React SPA
  ├── Public website
  ├── Guest account
  ├── Admin workspace
  ├── Front-office workspace
  └── Housekeeping workspace
        │
        │ REST + Socket.IO
        ▼
Express / TypeScript API
  ├── Authentication and role middleware
  ├── Zod validation
  ├── Controllers
  ├── Service layer
  └── Prisma ORM
        │
        ▼
MySQL Database

Optional integrations:
  ├── Google OAuth
  ├── SMTP/Resend
  ├── Cloudinary
  ├── eSewa
  └── Khalti
```

## 21. Project Structure

```text
HOTELPMS/
├── README.md
├── backend/
│   ├── package.json
│   ├── prisma.config.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       ├── constants/
│       ├── controllers/
│       ├── middlewares/
│       ├── routes/
│       ├── services/
│       ├── types/
│       ├── utils/
│       └── validation/
├── frontend/
│   ├── package.json
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   └── public/
├── docs/
├── scripts/
└── testsprite_tests/
```

## 22. Deployment Requirements

- Build frontend assets with Vite.
- Set `VITE_BACKEND_URL` at frontend build/deployment time.
- Build backend with Prisma generation, migration, and TypeScript compilation.
- Deploy MySQL and run migrations.
- Configure secure CORS origins and frontend URL.
- Configure HTTPS and proxy trust.
- Set a strong JWT secret and document encryption key.
- Configure email before production startup.
- Configure provider credentials only for enabled integrations.
- Remove or disable development authentication helpers.
- Restrict storage and document access.
- Ensure backend and Socket.IO origins allow the deployed frontend domain.

---

## 23. Glossary

| Term | Meaning |
|---|---|
| Booking | A reservation connecting a guest to a room and stay dates |
| Check-in | Workflow that activates a confirmed/pending stay as occupied |
| Check-out | Workflow that completes an active stay |
| Folio | Guest billing statement for room and service charges |
| OTA | Online Travel Agency |
| POS | Point-of-sale interface for extra services |
| Room status | Operational room state such as available, occupied, or cleaning |
| Housekeeping log | Historical record of a room-status or cleaning action |
| Service order | Ordered extra service or catalog item |
| Walk-in/Offline reservation | A booking created directly by hotel staff |
