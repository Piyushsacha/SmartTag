# SmartTag – AI-Powered Vehicle Communication System

A secure full-stack MERN platform that lets anyone contact a vehicle owner **anonymously** by scanning a QR code or entering a SmartTag ID — without revealing the owner's personal contact information.

![Tech Stack](https://img.shields.io/badge/React-Vite-61DAFB?style=flat&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat&logo=mongodb)
![AI](https://img.shields.io/badge/AI-Google_Gemini-4285F4?style=flat&logo=google)

---

## Features

### Authentication & Security
- JWT authentication with bcrypt password hashing
- Email verification & forgot/reset password via Nodemailer
- Two-Factor Authentication (OTP via email)
- Profile management with Cloudinary avatar upload
- Rate limiting, Helmet, CORS, XSS & MongoDB injection protection

### Vehicle Management
- Add/edit/delete multiple vehicles per user
- Auto-generated SmartTag ID & QR codes
- Vehicle image upload, QR download, PDF vehicle card

### Anonymous Communication
- Public contact page via QR scan or SmartTag ID
- Message categories: Parking Issue, Lights On, Window Open, Accident, Emergency, Other
- Voice-to-text input & AI message suggestions

### AI Features (Google Gemini)
- Polite message generation & rude message rewriting
- Multi-language translation, spam detection, emergency detection
- Message summarization & reply suggestions

### Real-Time & Dashboard
- Socket.IO real-time notifications with unread counter
- Analytics dashboard with charts (Recharts)
- Message & vehicle statistics, activity logs

### Maps & Emergency
- Google Maps parking location & history
- SOS button, breakdown requests, live location sharing

### Admin Panel
- User/vehicle/message management, block users, delete spam
- Analytics, CSV export, activity logs

### Extra
- Dark/light mode, responsive UI, PWA with offline support
- QR scanner, search, filters, pagination

---

## Project Structure

```
SmartTag/
├── backend/
│   ├── server.js                 # Entry point
│   ├── src/
│   │   ├── config/               # DB, Cloudinary, Gemini, Email
│   │   ├── controllers/          # Route handlers
│   │   ├── middleware/           # Auth, validation, rate limiting
│   │   ├── models/               # Mongoose schemas
│   │   ├── routes/               # Express routes
│   │   ├── services/             # AI, QR, notifications, PDF
│   │   ├── sockets/              # Socket.IO handlers
│   │   └── utils/                # Helpers, JWT, tokens
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/           # UI, layout components
│   │   ├── contexts/             # Auth, Theme, Socket
│   │   ├── pages/                # Route pages
│   │   └── services/             # API layer (Axios)
│   └── vercel.json
├── docs/
│   └── API_DOCUMENTATION.md
└── README.md
```

---

## Installation

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Google Gemini API key
- Cloudinary account
- SMTP credentials (Gmail App Password recommended)
- Google Maps API key (optional, for maps)

### 1. Clone & Install

```bash
git clone <repository-url>
cd SmartTag

# Backend
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install

# Frontend
cd ../frontend
cp .env.example .env
npm install
```

### 2. Configure Environment Variables

**Backend (`backend/.env`):**
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/smarttag
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
CLIENT_URL=http://localhost:5173
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_MAPS_API_KEY=your_maps_key
```

### 3. Seed Admin User

```bash
cd backend
npm run seed
# Default: admin@smarttag.app / Admin@123456
```

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

---

## Deployment

### Frontend → Vercel
1. Push to GitHub
2. Import project in Vercel, set root to `frontend`
3. Add environment variables (`VITE_API_URL`, `VITE_SOCKET_URL`, `VITE_GOOGLE_MAPS_API_KEY`)
4. Deploy

### Backend → Render
1. Create Web Service on Render
2. Connect repo, set root to `backend`
3. Build: `npm install` | Start: `npm start`
4. Add all environment variables from `.env.example`
5. Set `CLIENT_URL` to your Vercel frontend URL

### Database → MongoDB Atlas
1. Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create database user & whitelist IP `0.0.0.0/0`
3. Copy connection string to `MONGODB_URI`

---

## API Documentation

See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for the complete API reference.

### Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/vehicles` | Get user vehicles |
| POST | `/api/vehicles` | Add vehicle |
| GET | `/api/vehicles/public/:smartTagId` | Public vehicle lookup |
| POST | `/api/messages/anonymous` | Send anonymous message |
| POST | `/api/ai/suggestions` | AI message suggestions |
| GET | `/api/dashboard/stats` | Dashboard analytics |

---

## Testing with Postman

Import the following base URL and test endpoints:

```
Base URL: http://localhost:5000/api
Authorization: Bearer <token>
```

1. Register → Login → Copy JWT token
2. Add vehicle → Get SmartTag ID & QR code
3. Send anonymous message to SmartTag ID (no auth required)
4. Check messages & notifications in dashboard

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router 7 |
| Backend | Node.js, Express.js, Socket.IO |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcrypt |
| AI | Google Gemini API |
| Storage | Cloudinary |
| Email | Nodemailer |
| Charts | Recharts |
| QR | qrcode, html5-qrcode |
| PDF | PDFKit |

---

## License

MIT License — free to use for personal and commercial projects.

---

Built with ❤️ using the MERN stack and Google Gemini AI.
