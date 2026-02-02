# Pastebin Lite

A simple Pastebin-like application built with Next.js App Router, MongoDB, and Mongoose that allows users to create and share text pastes with optional time-based expiry and view-count limits.

## Features

- ✨ Create text pastes with arbitrary content
- ⏱️ Optional time-to-live (TTL) expiry in seconds
- 👁️ Optional maximum view count limit
- 🔗 Shareable URLs for each paste
- 🗑️ Automatic paste deletion when constraints are met
- 🧪 Deterministic time support for automated testing
- 🎨 Clean, responsive UI

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: MongoDB
- **ORM**: Mongoose
- **Deployment**: Vercel
- **ID Generation**: nanoid
- **Language**: JavaScript

## Persistence Layer

This application uses **MongoDB** with **Mongoose ORM** for data persistence. MongoDB provides:

- Flexible document-based storage
- Built-in TTL indexes for automatic expiration
- Excellent performance for read-heavy workloads
- Easy horizontal scaling
- Native JSON-like document structure

### Data Model

```javascript
{
  pasteId: String (unique, indexed),
  content: String (required),
  createdAt: Date (indexed),
  expiresAt: Date (indexed, TTL),
  maxViews: Number (nullable),
  remainingViews: Number (nullable)
}

Indexes
pasteId: Unique index for fast lookups

expiresAt: TTL index for automatic deletion of expired pastes

createdAt: TTL index (30 days) for pastes without explicit expiry

```

## Local Development Setup

### Prerequisites

- Node.js 18+ installed

- MongoDB Atlas account (free tier) OR local MongoDB installation

- Git

---

## Installation Steps

Clone the repository:

```
git clone https://github.com/sushilkrg/pastebin.git
cd pastebin
```

Install dependencies:

```
npm install
```

Set up MongoDB:

Option A: MongoDB Atlas (Recommended)

Sign up at MongoDB Atlas

Create a new cluster (free M0 tier available)

Create a database user

Whitelist your IP address (or use 0.0.0.0/0 for development)

Get your connection string from "Connect" → "Connect your application"

---

### Configure environment variables:

Create .env.local in the project root:

```
# for mongodb atlas
MONGODB_URI="mongodb+srv://username:password@cluster.xxxxx.mongodb.net/pastebin?retryWrites=true&w=majority"
TEST_MODE=0

# For local MongoDB
MONGODB_URI="mongodb://localhost:27017/pastebin"
TEST_MODE=0
```

### Run the development server:

```
npm run dev
```

Open your browser:
Navigate to http://localhost:3000

## API Endpoints

Health Check

```
GET /api/healthz
Response: { "ok": true }
```

Create Paste

```
POST /api/pastes
Content-Type: application/json

Body:
{
  "content": "string",
  "ttl_seconds": 60,     // optional
  "max_views": 5         // optional
}

Response (201):
{
  "id": "abc123xyz",
  "url": "https://your-app.vercel.app/p/abc123xyz"
}

```

Fetch Paste (API)

```
GET /api/pastes/:id

Response (200):
{
  "content": "string",
  "remaining_views": 4,  // null if unlimited
  "expires_at": "2026-01-01T00:00:00.000Z"  // null if no TTL
}

Error (404):
{
  "error": "Paste not found" | "Paste has expired" | "View limit exceeded"
}
```

View Paste (HTML)

```
GET /p/:id

Returns: HTML page with paste content
Error: 404 page if paste not found/expired/view limit exceeded
```

## Deployment

### Deploy to Vercel

First push your code to GitHub:

```
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

Deploy on Vercel:

- Go to vercel.com/new

- Import your GitHub repository

- Vercel will auto-detect Next.js

- Click "Deploy"

Add environment variables in Vercel:

- Go to Project Settings → Environment Variables

- Add MONGODB_URI with your MongoDB connection string

- Add TEST_MODE=0 (optional)

Redeploy

Your app is live! 🎉

### Design Decisions

1. MongoDB + Mongoose
- Why MongoDB: Document-based storage is perfect for pastes (single entity queries)

- Why Mongoose: Provides schema validation, middleware, and cleaner async/await syntax

- TTL Indexes: MongoDB's native TTL indexes automatically delete expired documents

- Connection Pooling: Global caching prevents connection exhaustion in serverless


2. Next.js App Router
- Server Components: Better performance for data fetching (no client-side hydration)

- Route Handlers: Clean API route structure with proper HTTP method handling

- Streaming: Faster page loads with progressive rendering

3. View Count Management
- Both API and HTML routes decrement view count to prevent circumventing limits

- Atomic MongoDB operations ensure consistency under concurrent access

- Delete paste immediately when view count reaches 0

4. Time-Based Expiry
- Dual approach: MongoDB TTL indexes + application-level checks

- TTL indexes provide automatic cleanup (runs every 60 seconds)

- Application checks ensure immediate unavailability

- Deterministic time testing via custom header

5. Security

- Input Validation: Strict validation on all API inputs

- No Injection: Mongoose handles query sanitization

- Environment Variables: Secrets kept in .env.local (not committed)

6. Error Handling
- Consistent 404 responses for all unavailable paste scenarios

- Descriptive error messages for invalid inputs

- Proper HTTP status codes (200, 201, 400, 404, 500)

7. Performance
- MongoDB indexes on pasteId, expiresAt, and createdAt

- Global Mongoose connection caching for serverless

- Lean queries (.lean()) for better performance in read-only operations

### Project Structure Explained
```
app/ # Next.js App Router
├── api/ # API routes
│ ├── healthz/ # Health check endpoint
│ └── pastes/ # Paste CRUD endpoints
├── p/[id]/ # Dynamic paste view pages
├── layout.js # Root layout
├── page.js # Homepage
└── globals.css # Global styles
│
components/ 
└── PasteForm.js 
│
lib/ # Utilities and database
├── mongodb.js # MongoDB connection
├── models/ 
│ └── Paste.js # Paste schema
└── timeUtils.js # Time handling utilities
```


License
```
MIT
```

Author - Sushil Kumar

Built with ❤️ using Next.js, MongoDB, and Mongoose


