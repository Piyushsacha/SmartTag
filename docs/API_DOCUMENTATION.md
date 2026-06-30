# SmartTag API Documentation

**Base URL:** `http://localhost:5000/api` (development)  
**Production:** `https://your-render-app.onrender.com/api`

**Authentication:** Bearer token in header  
```
Authorization: Bearer <jwt_token>
```

---

## Health Check

### GET `/health`
Check API status.

**Response:**
```json
{
  "success": true,
  "message": "SmartTag API is running",
  "timestamp": "2026-06-29T12:00:00.000Z"
}
```

---

## Authentication

### POST `/auth/register`
Register a new user.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "+1234567890"
}
```

**Response:** `201` — Returns JWT token and user object.

---

### POST `/auth/login`
Login with email and password.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response:** JWT token, or `{ requires2FA: true, userId }` if 2FA enabled.

---

### POST `/auth/verify-2fa`
Verify OTP for two-factor authentication.

**Body:**
```json
{
  "userId": "user_id",
  "otp": "123456"
}
```

---

### POST `/auth/forgot-password`
Send password reset email.

**Body:** `{ "email": "john@example.com" }`

---

### PUT `/auth/reset-password/:token`
Reset password with token from email.

**Body:** `{ "password": "NewPassword123" }`

---

### GET `/auth/verify-email/:token`
Verify email address.

---

### POST `/auth/resend-verification`
Resend verification email. **Auth required.**

---

### POST `/auth/logout`
Logout user. **Auth required.**

---

### GET `/auth/me`
Get current user profile. **Auth required.**

---

## Users

All routes require authentication.

### PUT `/users/profile`
Update profile.

**Body:**
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "emergencyContact": {
    "name": "Jane Doe",
    "phone": "+0987654321",
    "relationship": "Spouse"
  },
  "preferences": {
    "darkMode": true,
    "emailNotifications": true
  }
}
```

---

### POST `/users/avatar`
Upload profile picture. **Multipart form:** `avatar` (image file)

---

### PUT `/users/change-password`
Change password.

**Body:**
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123"
}
```

---

### POST `/users/2fa/enable`
Send OTP to enable 2FA setup.

---

### POST `/users/2fa/confirm`
Confirm 2FA setup/disable.

**Body:** `{ "otp": "123456", "enable": true }`

---

### POST `/users/favorites/:vehicleId`
Toggle vehicle favorite.

---

## Vehicles

### GET `/vehicles/public/:smartTagId`
**Public** — Get vehicle info by SmartTag ID (masked plate number).

---

### POST `/vehicles`
Add vehicle. **Auth required.** **Multipart form.**

| Field | Type | Required |
|-------|------|----------|
| vehicleNumber | string | Yes |
| brand | string | Yes |
| model | string | Yes |
| color | string | Yes |
| fuelType | enum | Yes |
| registrationYear | number | Yes |
| vehicleType | enum | Yes |
| image | file | No |

**Response:** Vehicle with auto-generated `smartTagId` and QR code.

---

### GET `/vehicles`
Get user's vehicles. **Auth required.**

**Query params:** `page`, `limit`, `search`, `vehicleType`, `fuelType`

---

### GET `/vehicles/:id`
Get single vehicle. **Auth required.**

---

### PUT `/vehicles/:id`
Update vehicle. **Auth required.** **Multipart form.**

---

### DELETE `/vehicles/:id`
Soft-delete vehicle. **Auth required.**

---

### PUT `/vehicles/:id/parking`
Update parking location. **Auth required.**

**Body:**
```json
{
  "lat": 28.6139,
  "lng": 77.2090,
  "address": "Connaught Place, New Delhi"
}
```

---

### GET `/vehicles/:id/parking-history`
Get parking history. **Auth required.**

---

### GET `/vehicles/:id/qr-download`
Download QR code PNG. **Auth required.**

---

### GET `/vehicles/:id/card-download`
Download vehicle card PDF. **Auth required.**

---

### POST `/vehicles/:id/regenerate-qr`
Regenerate QR code. **Auth required.**

---

## Messages

### POST `/messages/anonymous`
**Public** — Send anonymous message to vehicle owner.

**Body:**
```json
{
  "smartTagId": "ST-A1B2C3D4-X9Y8",
  "content": "Your headlights are on!",
  "category": "Lights On",
  "location": {
    "lat": 28.6139,
    "lng": 77.2090,
    "address": "Parking Lot B"
  }
}
```

**Categories:** `Parking Issue`, `Lights On`, `Window Open`, `Accident`, `Emergency`, `Other`

**Rate limit:** 20 messages/hour per IP.

---

### GET `/messages`
Get received messages. **Auth required.**

**Query params:** `page`, `limit`, `category`, `isRead`, `isEmergency`, `search`, `vehicleId`

---

### GET `/messages/:id`
Get message details (marks as read). **Auth required.**

---

### POST `/messages/:id/reply`
Save reply note. **Auth required.**

**Body:** `{ "content": "Thank you for letting me know!" }`

---

### PUT `/messages/:id/favorite`
Toggle message favorite. **Auth required.**

---

### DELETE `/messages/:id`
Delete message. **Auth required.**

---

### PUT `/messages/mark-all-read`
Mark all messages as read. **Auth required.**

---

### POST `/messages/sos`
Send SOS emergency alert. **Auth required.**

**Body:**
```json
{
  "vehicleId": "vehicle_id",
  "location": { "lat": 28.6139, "lng": 77.2090 },
  "message": "Emergency assistance needed"
}
```

---

### POST `/messages/breakdown`
Log breakdown request. **Auth required.**

---

## Notifications

All routes require authentication.

### GET `/notifications`
Get notifications. **Query:** `page`, `limit`, `isRead`

### GET `/notifications/unread-count`
Get unread notification count.

### PUT `/notifications/:id/read`
Mark notification as read.

### PUT `/notifications/mark-all-read`
Mark all as read.

### DELETE `/notifications/:id`
Delete notification.

---

## AI

**Rate limit:** 50 requests/hour.

### POST `/ai/suggestions`
Generate message suggestions. **Public.**

**Body:** `{ "category": "Parking Issue", "context": "blocking driveway" }`

**Response:** `{ "suggestions": ["...", "...", "..."] }`

---

### POST `/ai/rewrite`
Rewrite message politely. **Public.**

**Body:** `{ "message": "Move your car now!" }`

---

### POST `/ai/translate`
Translate message. **Public.**

**Body:** `{ "message": "Your lights are on", "language": "Hindi" }`

---

### POST `/ai/check-spam`
Check if message is spam. **Public.**

---

### POST `/ai/check-emergency`
Detect emergency message. **Public.**

---

### POST `/ai/summarize`
Summarize message. **Public.**

---

### POST `/ai/reply-suggestions`
Generate reply suggestions. **Auth required.**

**Body:** `{ "message": "Your car is blocking me", "category": "Parking Issue" }`

---

## Dashboard

All routes require authentication.

### GET `/dashboard/stats`
User dashboard analytics — vehicles, messages, charts, recent activity.

### GET `/dashboard/vehicle/:id`
Vehicle-specific dashboard with message stats.

---

## Admin (Admin role required)

### GET `/dashboard/admin/stats`
Admin dashboard statistics.

### GET `/dashboard/admin/users`
List all users. **Query:** `page`, `limit`, `search`, `isBlocked`

### PUT `/dashboard/admin/users/:id/block`
Block/unblock user.

### DELETE `/dashboard/admin/users/:id`
Delete user.

### GET `/dashboard/admin/vehicles`
List all vehicles.

### GET `/dashboard/admin/messages`
List all messages. **Query:** `isSpam`, `isEmergency`

### DELETE `/dashboard/admin/messages/:id`
Delete spam message.

### GET `/dashboard/admin/export/users`
Export users as CSV.

### GET `/dashboard/admin/export/messages`
Export messages as CSV.

### GET `/dashboard/admin/activity`
Get activity logs.

---

## WebSocket (Socket.IO)

**URL:** `http://localhost:5000`  
**Auth:** Pass JWT in handshake: `{ auth: { token: '<jwt>' } }`

### Events (Server → Client)

| Event | Payload | Description |
|-------|---------|-------------|
| `notification` | Notification object | New notification |
| `notificationCount` | number | Updated unread count |

### Events (Client → Server)

| Event | Description |
|-------|-------------|
| `ping` | Connection health check |

---

## Error Responses

```json
{
  "success": false,
  "message": "Error description"
}
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request / validation error |
| 401 | Unauthorized |
| 403 | Forbidden / blocked |
| 404 | Not found |
| 429 | Rate limit exceeded |
| 500 | Server error |
| 503 | AI service unavailable |

---

## Postman Collection Tips

1. Create environment variables: `baseUrl`, `token`
2. Set collection auth to Bearer `{{token}}`
3. After login, save token: `pm.environment.set("token", pm.response.json().token)`
4. Test anonymous flow without auth token
5. Use form-data for vehicle/avatar uploads
