# 📷 SnapCentral — Cinematic Photography Studio CRM & CMS

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![NodeJS](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![ExpressJS](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)

**SnapCentral** is a production-grade, full-stack Photography Studio CRM, Content Management System (CMS), and Interactive Client Booking Platform. Built with **TypeScript**, **Node.js/Express**, **MongoDB Atlas**, **Nodemailer**, and **Bootstrap 5**.

🔗 **GitHub Repository**: [https://github.com/im-harshad/SnapCentral](https://github.com/im-harshad/SnapCentral)

---

## 📋 Table of Contents
- [✨ Key Features](#-key-features)
  - [🌐 Public Client Website](#-public-client-website)
  - [🔐 Photographer Admin Portal](#-photographer-admin-portal)
  - [📧 Automated Email Notifications](#-automated-email-notifications)
- [🛠️ Tech Stack](#️-tech-stack)
- [🗄️ Database Architecture](#️-database-architecture)
- [⚙️ Environment Configuration](#️-environment-configuration)
- [🚀 Getting Started](#-getting-started)
- [📡 API Endpoints Summary](#-api-endpoints-summary)
- [📁 Project Structure](#-project-structure)
- [🛡️ License & Author](#️-license--author)

---

## ✨ Key Features

### 🌐 Public Client Website
* **Cinematic Visual Branding**: Dark-mode luxury photography studio UI featuring camera-focus reveal animations and custom styling.
* **Interactive Multi-Day Booking Engine**:
  * Multi-day shoot duration selector (`1 Day` to `5 Days`).
  * Timezone-safe start and end date calculation (e.g. 3 Days starting `08/28/2026` = `August 28, 2026 to August 30, 2026`).
  * Real-time advance notice & maximum booking window validation rules.
* **10-Digit Booking Status Tracker (`/booking-status`)**:
  * Instant lookup enabling clients to check their shoot status using their unique 10-digit Booking ID.
* **Dynamic Portfolio & Services Showcase**: Live gallery grid with media type filtering (Editorial, Wedding, Commercial, Portraits) and interactive lightboxes.

### 🔐 Photographer Admin Portal (`/admin`)
* **Dashboard Overview (`/admin/dashboard`)**: KPI metrics, total revenue analytics, recent bookings table, and quick action shortcuts.
* **Real-Time Notification Bell**: Live polling header bell drawer updating unread counts and notifications for new booking requests and inquiry messages.
* **Interactive Shoot Calendar (`/admin/calendar`)**:
  * 7-column responsive calendar grid displaying approved shoots, pending requests, and blocked dates.
  * Ability to block specific dates/ranges with custom studio notes.
* **Bookings Management (`/admin/bookings`)**:
  * Search by 10-digit ID, client name, email, phone, or location.
  * Filter by status (`Pending`, `Approved`, `Rejected`, `Cancelled`) or photography service.
  * One-click WhatsApp integration for instant client messaging.
* **Studio Settings & Profile Synchronization (`/admin/settings`)**:
  * Dynamic Social Profiles Manager: Add, edit icons, set platform names, target URLs, and manage links.
  * Admin Profile Security: Update admin name, email, and password with permanent bcrypt hashing and instant topbar sync.

### 📧 Automated Email Notifications (Nodemailer SMTP)
Styled HTML transactional email system notifying both client and admin across key lifecycle events:
1. **Client Booking Confirmation**: Sent to client upon submission containing their unique **10-Digit Booking ID** and full shoot details.
2. **Admin Booking Alert**: Instant email notification dispatched to studio admin (`ADMIN_EMAIL`) whenever a new booking request is submitted.
3. **Booking Approved**: Sent when admin approves a booking with confirmed dates and shoot guidelines.
4. **Booking Rejected**: Sent when admin rejects a request with reason and studio notes.
5. **Booking Cancelled**: Sent when a booking is marked as cancelled.

---

## 🛠️ Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | HTML5, Vanilla JavaScript (ES6+), Vanilla CSS3, Bootstrap 5, Bootstrap Icons |
| **Backend API** | Node.js, Express.js, TypeScript (`tsx`) |
| **Database** | MongoDB Atlas, Mongoose ORM, JSON Fail-safe Local Store |
| **Email Transporter** | Nodemailer (Gmail SMTP) |
| **Authentication & Security** | Express Sessions, bcryptjs password hashing, Rate Limiting, CORS |

---

## 🗄️ Database Architecture

* **Primary Cloud Database**: **MongoDB Atlas** (`snapcentral`) via Mongoose schema models.
* **Fail-Safe Local Persistence**: Automatic JSON snapshot (`data/snapcentral_db.json`) ensuring continuous availability if cloud connection drops.

---

## ⚙️ Environment Configuration

Create a `.env` file in the project root directory (refer to `.env.example`):

```env
# Server Configuration
PORT=3030
CLIENT_URL=http://localhost:3030
SERVER_URL=http://localhost:3030
SESSION_SECRET=snapcentral_super_secure_session_secret_2026_key

# Admin Default Credentials
ADMIN_EMAIL=admin@snapcentral.com
ADMIN_PASSWORD=Admin@12345

# Database & Mailer Credentials
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/snapcentral?retryWrites=true&w=majority
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18.0.0 or higher)
* **npm** (v9.0.0 or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/im-harshad/SnapCentral.git
cd SnapCentral
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
```bash
cp .env.example .env
```

### 4. Run the Development Server
```bash
npm run dev
```

The application will start on **`http://localhost:3030`**:
* **Public Site**: [http://localhost:3030/](http://localhost:3030/)
* **Track Booking Status**: [http://localhost:3030/booking-status](http://localhost:3030/booking-status)
* **Admin Portal**: [http://localhost:3030/admin](http://localhost:3030/admin) *(Default Login: `admin@snapcentral.com` / `Admin@12345`)*

---

## 📡 API Endpoints Summary

### Public Routes (`/api/public/*`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/public/content` | Fetch site content, services, portfolio, and settings |
| `POST` | `/api/public/bookings` | Create a new client booking request |
| `GET` | `/api/public/bookings/:bookingId` | Lookup booking by 10-digit Booking ID |
| `POST` | `/api/public/contact` | Submit a public contact message inquiry |

### Admin Routes (`/api/admin/*`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/admin/auth/login` | Authenticate admin session |
| `GET` | `/api/admin/auth/me` | Fetch active admin session profile |
| `PUT` | `/api/admin/auth/profile` | Update admin profile name and password |
| `GET` | `/api/admin/bookings` | Fetch all studio bookings |
| `PATCH` | `/api/admin/bookings/:id/status` | Update booking status (`Approved`, `Rejected`, `Cancelled`) |
| `GET` | `/api/admin/notifications` | Fetch real-time admin notification drawer items |
| `PATCH` | `/api/admin/notifications/:id/read` | Mark individual notification as read |
| `PATCH` | `/api/admin/notifications/mark-all-read` | Mark all notifications as read |

---

## 📁 Project Structure

```text
SnapCentral/
├── admin/                 # Admin Portal HTML Pages (index, bookings, calendar, settings, etc.)
├── admin-js/              # Admin client-side controllers (notifications, bookings, settings)
├── css/                   # Global stylesheets (style.css, components.css, admin.css, responsive.css)
├── data/                  # Fail-safe local data store (snapcentral_db.json)
├── js/                    # Public client-side scripts (booking.js, booking-status.js, cms.js)
├── public/                # Public HTML templates & static upload directories
├── server/
│   ├── config/            # Database connection & URL configuration
│   ├── controllers/       # Express Controllers (adminAuth, adminBooking, public, notification)
│   ├── middlewares/       # Auth, Upload, and Error handling middlewares
│   ├── models/            # 14 Mongoose Schema Models
│   ├── routes/            # Express Admin & Public router definitions
│   ├── services/          # Data persistence layer & Nodemailer emailService
│   ├── utils/             # Formatters, ID generators, initial seed data
│   └── validators/        # Booking payload validators
├── .env.example           # Example environment template
├── .gitignore             # Git ignore file rules
├── package.json           # Node project manifest
├── README.md              # Project documentation
├── server.ts              # Express application entrypoint
└── tsconfig.json          # TypeScript compilation configuration
```

---

## 🛡️ License & Author

Developed with ❤️ by **[Harshad Girkar](https://github.com/im-harshad)** for **SnapCentral Photography Studio**.

* **GitHub Profile**: [@im-harshad](https://github.com/im-harshad)
* **Repository**: [https://github.com/im-harshad/SnapCentral](https://github.com/im-harshad/SnapCentral)

© 2026 **SnapCentral Photography Studio**. All Rights Reserved.
