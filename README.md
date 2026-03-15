# 🎓 ScholarPak v3.0 — Pakistan's Scholarship Finder

Full-stack MERN app with Spotify dark UI. Now with Admin Panel, Google Login & WhatsApp Notifications.

## ✨ What's New in v3

- **Admin Panel** — Add/edit/delete scholarships, manage users, view analytics
- **Google Login** — One-click signup with Google account
- **WhatsApp Notifications** — Deadline reminders on WhatsApp (via Twilio)
- **Spotify Dark UI** — Figtree font, green accent, music-app feel
- **Custom Alerts** — Set personal reminder dates on any scholarship
- **Application Tracker** — Track status with auto-generated checklist

## 🚀 Quick Start

### Step 1 — Install

```
cd backend
npm install

cd ../frontend
npm install
```

### Step 2 — Setup .env

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/scholarship_finder
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d
NODE_ENV=development

# Optional — Email reminders
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password

# Optional — Google Login (console.cloud.google.com)
GOOGLE_CLIENT_ID=your_google_client_id

# Optional — WhatsApp (twilio.com)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_WHATSAPP_FROM=+14155238886
```

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### Step 3 — Seed Database

```
cd backend
node data/seeder.js
```

### Step 4 — Run

Terminal 1 (Backend):
```
cd backend
npm run dev
```

Terminal 2 (Frontend):
```
cd frontend
npm run dev
```

Open: http://localhost:3000

---

## 👑 Admin Panel Setup

1. Register an account at http://localhost:3000/register
2. Run this command (replace with your email):
```
cd backend
node make-admin.js your@email.com
```
3. Login and go to http://localhost:3000/admin

Admin can:
- Add / Edit / Delete scholarships
- Toggle featured and active status
- View all users and change roles
- See analytics (views, signups, top scholarships)

---

## 🔑 Google Login Setup

1. Go to https://console.cloud.google.com
2. Create new project → APIs & Services → Credentials
3. Create OAuth 2.0 Client ID (Web application)
4. Add http://localhost:3000 to Authorized origins
5. Copy Client ID to both `.env` files

---

## 📱 WhatsApp Setup (Twilio)

1. Sign up free at https://www.twilio.com
2. Get Account SID and Auth Token from dashboard
3. Enable WhatsApp Sandbox in Twilio console
4. Add credentials to `backend/.env`
5. Users enable WhatsApp in their Profile settings

---

## 📁 Project Structure

```
scholarship-finder/
├── backend/
│   ├── controllers/
│   │   ├── adminController.js       ← NEW: admin CRUD
│   │   ├── alertController.js
│   │   ├── applicationController.js
│   │   ├── authController.js        ← UPDATED: Google OAuth
│   │   ├── notificationController.js
│   │   ├── scholarshipController.js
│   │   ├── userController.js        ← UPDATED: WhatsApp
│   │   └── whatsappController.js    ← NEW: WhatsApp via Twilio
│   ├── models/
│   │   ├── Alert.js
│   │   ├── Application.js
│   │   ├── Scholarship.js
│   │   └── User.js                  ← UPDATED: googleId, whatsapp fields
│   ├── routes/
│   │   ├── adminRoutes.js           ← NEW
│   │   ├── alertRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js            ← UPDATED: /google endpoint
│   │   ├── scholarshipRoutes.js
│   │   ├── userRoutes.js
│   │   └── whatsappRoutes.js        ← NEW
│   ├── middleware/auth.js
│   ├── data/seeder.js
│   ├── make-admin.js                ← NEW: admin setup script
│   └── server.js
│
└── frontend/src/
    ├── components/
    │   ├── Footer.jsx
    │   ├── Navbar.jsx
    │   └── ScholarshipCard.jsx
    ├── context/AuthContext.jsx      ← UPDATED: googleLogin
    ├── pages/
    │   ├── AdminPage.jsx            ← NEW: full admin panel
    │   ├── AlertsPage.jsx
    │   ├── AuthPages.jsx            ← UPDATED: Google button
    │   ├── DashboardPage.jsx
    │   ├── EligibilityCheckerPage.jsx
    │   ├── HomePage.jsx
    │   ├── ProfilePage.jsx          ← UPDATED: WhatsApp settings
    │   ├── ScholarshipDetailPage.jsx
    │   └── ScholarshipsPage.jsx
    └── utils/api.js
```

---

## 🔌 API Endpoints

### Public
- GET /api/scholarships — Browse with filters
- GET /api/scholarships/:id — Single scholarship
- GET /api/scholarships/stats — Counts
- POST /api/scholarships/:id/check-eligibility — Eligibility check
- POST /api/auth/register — Register
- POST /api/auth/login — Login
- POST /api/auth/google — Google OAuth login

### Protected (Bearer token)
- GET/PUT /api/users/profile — Profile management
- POST /api/users/save-scholarship/:id — Save/unsave
- GET /api/users/recommendations — Personalized picks
- GET/POST/PUT/DELETE /api/applications — Application tracker
- GET/POST/DELETE /api/alerts — Custom reminders
- PUT /api/whatsapp/subscribe — Enable WhatsApp
- POST /api/whatsapp/test — Send test message

### Admin only
- GET /api/admin/stats — Dashboard analytics
- GET/PUT/DELETE /api/admin/users — User management
- GET/POST/PUT/DELETE /api/admin/scholarships — Scholarship CRUD
- PUT /api/admin/scholarships/:id/featured — Toggle featured
- PUT /api/admin/scholarships/:id/active — Toggle active

---

Made with ♥ for Pakistani Students 🇵🇰
