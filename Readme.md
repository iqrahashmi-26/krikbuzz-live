# Krikbuzz Live – Live Cricket Match Centre

**A Full-Stack Real-Time Cricket Platform**

## About the Project

Krikbuzz Live is a full-stack web application that I personally designed and developed to provide cricket fans with an interactive, real-time match experience.

The platform combines live cricket scores, ball-by-ball updates, match predictions, leaderboards, live chat and AI-powered match assistance in one application.

## My Work

I developed the frontend, backend, database integration, authentication system, real-time communication and application deployment.

## Live Application

**Live Website:** https://krikbuzz-live-ki08.onrender.com

**GitHub Repository:** https://github.com/iqrahashmi-26/krikbuzz-live

## Features

### Fan Features
- User registration and login.
- View cricket matches and live scores.
- Follow ball-by-ball updates.
- Make match predictions.
- View the prediction leaderboard.
- Participate in live match discussions.
- Access AI-powered match assistance.

### Admin Features
- Role-based admin access.
- Dedicated Admin Scoring Panel.
- Manage match scoring and ball-by-ball updates.
- Update live scores through recorded deliveries.

Admin access is restricted to authorised accounts.

## Demo Login & Testing

The application supports two user roles: Fan and Admin.

### 1. Fan Login

1. Open the live application.
2. Click **Sign Up**.
3. Register using your full name, email address and password.
4. Log in using **Fan Login**.
5. Explore the available Fan features.

Newly registered accounts are automatically assigned the Fan role.

### 2. Admin Login

Use the following Demo Admin account to test the Admin functionality:

- **Email:** `admin.demo@example.com`
- **Password:** `John1234`

**How to access the Admin Panel:**

1. Open the live application.
2. Navigate to the Login page.
3. Select **Admin Login**.
4. Enter the Demo Admin credentials.
5. Open an existing cricket match.
6. Click **Admin Scoring Panel**.
7. Test the ball-by-ball scoring functionality.

**Note:** Admin privileges are assigned only to authorised accounts. Selecting Admin Login does not automatically grant Admin access. Public registration is restricted to Fan accounts.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-time | Socket.IO |
| Authentication | JWT |
| AI Integration | Gemini API |
| Cricket Data | CricketData API |
| Deployment | Render |

## Project Architecture

The application follows a client-server architecture. The React frontend communicates with the Express backend through REST APIs. MongoDB stores application data, while Socket.IO supports real-time updates.

See [architecture.md](architecture.md) for the architecture diagram and data model overview.

## Environment Variables

Create a `.env` file inside the backend directory for local development.

Required variables:

- `MONGO_URI`
- `JWT_SECRET`
- `GEMINI_API_KEY`
- `CRICKET_API_KEY`
- `NODE_ENV`
- `PORT`

Never upload real credentials or API keys to GitHub.

Use `.env.example` as a template without real secret values.

## Local Setup

Clone the repository:

```bash
git clone https://github.com/iqrahashmi-26/krikbuzz-live.git
cd krikbuzz-live
```

Install backend dependencies:

```bash
npm install --prefix backend
```

Install frontend dependencies:

```bash
npm install --include=dev --prefix frontend
```

Build the frontend:

```bash
npm run build --prefix frontend
```

Start the backend:

```bash
npm start --prefix backend
```

Configure your local environment variables before starting the application.

## AI Usage

The Gemini API is integrated into the Ask Match feature to provide AI-powered match-related assistance.

## Deployment

The application is deployed on Render, with the backend serving the built React frontend.

## Developer

Designed and developed by me as a full-stack development project, covering frontend development, backend APIs, database integration, authentication, real-time features and deployment.