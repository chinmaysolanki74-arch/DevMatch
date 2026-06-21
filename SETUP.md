# DevMatch — Local Development Setup Guide

This guide walks you through setting up DevMatch on your local machine from scratch. Follow each section in order.

---

## Prerequisites

- **Node.js** v18+ (recommended v20 LTS) — [Download](https://nodejs.org/)
- **npm** v9+ (comes with Node.js)
- **MongoDB** — Local install OR free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- **Git** — [Download](https://git-scm.com/)

---

## 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/DevMatch.git
cd DevMatch

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## 2. MongoDB Setup

### Option A: MongoDB Atlas (Recommended — Free Tier)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and a new cluster (M0 Free Tier)
3. Under **Database Access**, create a database user with a password
4. Under **Network Access**, add `0.0.0.0/0` (allow all IPs for development)
5. Click **Connect** → **Connect your application** → Copy the connection string
6. Replace `<password>` with your database user's password
7. The URI should look like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/devmatch?retryWrites=true&w=majority`

### Option B: Local MongoDB

```bash
# macOS (Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Your URI will be:
# mongodb://localhost:27017/devmatch
```

---

## 3. Clerk Authentication Setup

1. Go to [Clerk.com](https://clerk.com/) and create a free account
2. Create a new application
3. Choose your auth methods (Email, Google, GitHub — all recommended)
4. From the **API Keys** section, copy:
   - `CLERK_PUBLISHABLE_KEY` (starts with `pk_test_`)
   - `CLERK_SECRET_KEY` (starts with `sk_test_`)

### Webhook Setup (Required for User Sync)

1. In Clerk Dashboard → **Webhooks** → **Add Endpoint**
2. For local development, use [ngrok](https://ngrok.com/) to expose your backend:
   ```bash
   # Install ngrok
   npm install -g ngrok

   # Expose your backend (run this AFTER starting the server)
   ngrok http 5000
   ```
3. Set the webhook URL to: `https://YOUR_NGROK_URL/api/auth/webhook`
4. Subscribe to these events:
   - `user.created`
   - `user.updated`
   - `user.deleted`
5. Copy the **Signing Secret** (starts with `whsec_`) — this is your `CLERK_WEBHOOK_SECRET`

---

## 4. Google Gemini API Setup

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Click **Get API Key** → **Create API key**
3. Copy the API key — this is your `GEMINI_API_KEY`
4. The free tier allows:
   - 15 requests per minute
   - 1 million tokens per minute
   - 1,500 requests per day

> **Note:** DevMatch uses the `gemini-1.5-flash` model for fast, cost-effective responses.

---

## 5. AWS S3 Setup (File Uploads)

### Create an S3 Bucket

1. Go to [AWS Console](https://console.aws.amazon.com/s3/)
2. Click **Create Bucket**
3. Bucket name: `devmatch-uploads-YOUR_UNIQUE_SUFFIX`
4. Region: Choose closest to your users (e.g., `ap-south-1` for India)
5. **Uncheck** "Block all public access" (we need presigned URL access)
6. Acknowledge the warning and create the bucket

### Configure CORS on the Bucket

Go to your bucket → **Permissions** → **CORS configuration** and add:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:5173", "https://your-production-domain.com"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

### Create IAM User

1. Go to [IAM Console](https://console.aws.amazon.com/iam/)
2. **Users** → **Create User** → Name: `devmatch-s3-user`
3. **Attach policies directly** → Create a custom policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::devmatch-uploads-YOUR_UNIQUE_SUFFIX",
        "arn:aws:s3:::devmatch-uploads-YOUR_UNIQUE_SUFFIX/*"
      ]
    }
  ]
}
```

4. After creating the user, go to **Security credentials** → **Create access key**
5. Choose "Application running outside AWS"
6. Copy the **Access Key ID** and **Secret Access Key**

---

## 6. Environment Variables

### Backend (`server/.env`)

```env
# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/devmatch?retryWrites=true&w=majority

# Clerk
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLERK_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Google Gemini
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# AWS S3
AWS_ACCESS_KEY_ID=AKIAXXXXXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
AWS_REGION=ap-south-1
AWS_S3_BUCKET=devmatch-uploads-your-suffix
```

### Frontend (`client/.env`)

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 7. Run the Application

Open **two terminal windows**:

### Terminal 1 — Backend
```bash
cd server
npm run dev
```

Expected output:
```
[info] Server running on port 5000
[info] MongoDB connected successfully
```

### Terminal 2 — Frontend
```bash
cd client
npm run dev
```

Expected output:
```
VITE v5.x.x ready in xxx ms

➜  Local:   http://localhost:5173/
```

---

## 8. Verify Everything Works

### Auth Flow
1. Open `http://localhost:5173`
2. Click "Get Started" → Sign up with email or OAuth
3. After sign-in, you should be redirected to the Dashboard

### Webhook Sync (requires ngrok)
1. Start ngrok: `ngrok http 5000`
2. Update your Clerk webhook URL with the ngrok URL
3. Sign up a new user
4. Check MongoDB — a new User document should appear

### AI Features
1. Go to AI Hub → Enter a theme → Click "Generate Ideas"
2. You should receive 3 structured project ideas

### File Upload
1. Create a project → Go to Files tab
2. Drag and drop a file → It should upload to S3

### Real-Time Chat
1. Open the same project in two browser tabs (or two browsers)
2. Send a message in one tab → It should appear in the other
3. Type `@Gemini how do I setup a REST API?` → AI should respond

### Kanban Board
1. Create a project → Add tasks (or use AI backlog generator)
2. Drag tasks between columns → Changes should persist on refresh

---

## 9. Troubleshooting

### "Cannot connect to MongoDB"
- Ensure your IP is whitelisted in Atlas Network Access
- Check the connection string format (especially the password)
- For local MongoDB, ensure the service is running

### "Clerk webhook returns 400"
- Verify the webhook secret matches exactly
- Ensure you're using the raw body parser for the webhook route (already configured)
- Check ngrok is pointing to the correct port (5000)

### "Gemini API returns 429"
- You've hit the rate limit; wait 60 seconds
- The free tier has 15 RPM — DevMatch rate-limits to 20/min which exceeds this
- Consider upgrading to the paid tier for production

### "S3 upload fails with CORS error"
- Verify the CORS configuration on your bucket allows `http://localhost:5173`
- Ensure the bucket name in `.env` matches exactly
- Check IAM user has the correct permissions

### "Socket connection fails"
- Ensure `VITE_SOCKET_URL` matches where the backend is running
- Check that CORS in the backend allows the frontend origin
- Look for WebSocket upgrade errors in browser DevTools → Network → WS tab

---

## 10. Production Deployment Tips

### Frontend (Vercel / Netlify)
```bash
cd client
npm run build
# Deploy the `dist/` folder
```

Set environment variables in your hosting dashboard.

### Backend (Railway / Render / Fly.io)
- Set all server env vars in the hosting platform
- Update `CLIENT_URL` to your production frontend URL
- Update Clerk webhook URL to production backend URL
- Update S3 CORS to include production domain

### MongoDB Atlas
- Already cloud-hosted; update Network Access for production IPs
- Enable MongoDB Atlas alerts for monitoring

---

## Environment Variable Summary

| Variable | Where | Required | Description |
|----------|-------|----------|-------------|
| `PORT` | Server | Yes | Backend port (default: 5000) |
| `NODE_ENV` | Server | Yes | `development` or `production` |
| `CLIENT_URL` | Server | Yes | Frontend URL for CORS |
| `MONGODB_URI` | Server | Yes | MongoDB connection string |
| `CLERK_SECRET_KEY` | Server | Yes | Clerk backend secret |
| `CLERK_PUBLISHABLE_KEY` | Server | Yes | Clerk publishable key |
| `CLERK_WEBHOOK_SECRET` | Server | Yes | Svix webhook signing secret |
| `GEMINI_API_KEY` | Server | Yes | Google Gemini API key |
| `AWS_ACCESS_KEY_ID` | Server | Yes | AWS IAM access key |
| `AWS_SECRET_ACCESS_KEY` | Server | Yes | AWS IAM secret key |
| `AWS_REGION` | Server | Yes | S3 bucket region |
| `AWS_S3_BUCKET` | Server | Yes | S3 bucket name |
| `VITE_CLERK_PUBLISHABLE_KEY` | Client | Yes | Clerk frontend key |
| `VITE_API_URL` | Client | Yes | Backend API base URL |
| `VITE_SOCKET_URL` | Client | Yes | Socket.io server URL |

---

**You're all set! Happy hacking with DevMatch.**
