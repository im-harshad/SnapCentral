# 📷 SnapCentral — Cinematic Photography Studio CRM & CMS

**SnapCentral** is a production-grade, full-stack Photography Studio CRM, CMS, and Interactive Booking Management Platform built with **TypeScript**, **Node.js/Express**, **MongoDB Atlas**, **Nodemailer (Gmail SMTP)**, and **Bootstrap 5**.

---

## ✨ Key Features

### 🌐 Public Client Website
- **Cinematic Visual Experience**: Dark mode luxury photography studio branding with smooth camera focus reveal animations and sleek custom dark scrollbars.
- **Interactive Multi-Day Booking Engine**:
  - Continuous shoot duration selector (`1 Day` to `5 Days`).
  - Timezone-safe start and end date calculation (e.g. 3 Days starting `08/28/2026` = `August 28, 2026 to August 30, 2026`).
  - Real-time studio advance notice & maximum booking window validations.
- **10-Digit Booking Status Tracker (`/booking-status`)**:
  - Unified search bar allowing clients to look up shoot status using their unique 10-digit Booking ID.
- **Dynamic Portfolio & Services Showcase**: Live gallery grid with media type filtering (Editorial, Wedding, Commercial, Portraits) and modal lightboxes.

### 🔐 Photographer Admin Portal (`/admin`)
- **Dashboard Overview (`/admin/dashboard`)**: Production KPI metrics, revenue totals, recent bookings table, and quick studio action shortcuts.
- **Interactive Shoot Calendar (`/admin/calendar`)**:
  - 7-column responsive calendar grid (`repeat(7, minmax(0, 1fr))`) displaying approved shoots, pending requests, and blocked schedule ranges.
  - Ability to block specific studio dates/ranges with notes.
- **Bookings Management (`/admin/bookings`)**:
  - Search by 10-digit ID, client name, email, phone, or location.
  - Filter by status (`Pending`, `Approved`, `Rejected`, `Cancelled`) or photography service.
  - One-click WhatsApp deep-linking for direct client messaging.
- **Studio Settings & Dynamic Social Profiles (`/admin/settings`)**:
  - Dynamic Social Profiles Manager: Add, edit icons, set platform names, target URLs, and delete rows with single-line horizontal alignment.
  - Profile Security: Update admin name, email, and password with permanent bcrypt hashing persistence.

### 📧 Automated Email Notification System (Gmail SMTP)
Powered by Nodemailer and Gmail SMTP (`ironmanuser18@gmail.com`), sending styled HTML emails for 4 core lifecycle triggers:
1. **Booking Request Received**: Sent to client upon submission containing their unique **10-Digit Booking ID** and full shoot details.
2. **Booking Approved**: Sent when admin approves a booking with confirmed dates and production instructions.
3. **Booking Rejected**: Sent when admin rejects a request with reason and studio notes.
4. **Booking Cancelled**: Sent when a booking is marked as cancelled.

---

## 🗄️ Database Architecture

- **Primary Database (Cloud)**: **MongoDB Atlas** (`cluster0.bj4uzu5.mongodb.net/snapcentral`) via Mongoose ORM.
- **Fail-Safe Local Storage**: Automatic fallback snapshot (`data/snapcentral_db.json`) ensuring 100% continuous uptime if cloud network connectivity drops.

---

## ⚙️ Environment Configuration (`.env`)

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=3030
CLIENT_URL=http://localhost:3030
SERVER_URL=http://localhost:3030
SESSION_SECRET=snapcentral_super_secure_session_secret_2026_key

# Admin Default Credentials
ADMIN_EMAIL=admin@snapcentral.com
ADMIN_PASSWORD=Admin@12345

---

## 🚀 Running Locally

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm** (Package Manager)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

The application will start on **`http://localhost:3030`**:
- **Public Site**: `http://localhost:3030/`
- **Track Booking**: `http://localhost:3030/booking-status`
- **Admin Portal**: `http://localhost:3030/admin` (Default Login: `admin@snapcentral.com` / `Admin@12345`)

---

## 📁 Project Structure

```text
SnapCentral/
├── admin/                 # HTML templates for Admin Portal pages
├── admin-js/              # Client-side scripts for Admin views
├── css/                   # Stylesheets (style.css, components.css, admin.css, responsive.css)
├── data/                  # Local JSON fail-safe data store (snapcentral_db.json)
├── js/                    # Client-side scripts for Public pages (booking.js, booking-status.js, cms.js)
├── public/                # Public HTML templates & uploaded media assets
├── server/
│   ├── config/            # DB connection & URL configuration
│   ├── controllers/       # API Controllers (adminAuth, adminBooking, adminCms, public)
│   ├── middlewares/       # Auth, Upload, and Error handling middlewares
│   ├── models/            # 14 Mongoose Schema Models
│   ├── routes/            # Admin & Public API express routers
│   ├── services/          # dbStore data layer & Nodemailer emailService
│   ├── utils/             # Date formatters, ID generators, initial data seeder
│   └── validators/        # Timezone-safe booking payload validator
├── .env                   # Environment secrets
├── package.json           # Node project manifest
├── server.ts              # Express application bootstrap
└── tsconfig.json          # TypeScript configuration
```

---

## 🛡️ License & Credits
Developed for **SnapCentral Photography Studio**. All rights reserved.
