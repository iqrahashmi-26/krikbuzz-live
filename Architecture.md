# Krikbuzz Live – System Architecture

## 1. Overview

Krikbuzz Live uses a client-server architecture with a React frontend, Node.js and Express backend, MongoDB database and Socket.IO for real-time communication.

The system is divided into frontend, backend, database and external service layers.

## 2. Architecture Diagram

```mermaid
flowchart TD
    A[Fan / Admin] --> B[React Frontend]
    B --> C[Express REST API]
    B <--> D[Socket.IO]
    C --> E[Authentication - JWT]
    C --> F[MongoDB Database]
    D <--> C
    C --> G[CricketData API]
    C --> H[Gemini API]
```

## 3. Technology Components

### Frontend
- React.js for user interface development.
- Vite for frontend development and production builds.
- Axios for API communication.
- React Router for navigation.
- Socket.IO Client for real-time updates.

### Backend
- Node.js runtime.
- Express.js for REST API development.
- JWT for authentication.
- Mongoose for MongoDB integration.
- Socket.IO for real-time communication.

### External Integrations
- CricketData API for cricket-related data.
- Gemini API for AI-powered match assistance.

## 4. Data Flow

1. Users interact with the React frontend.
2. The frontend sends HTTP requests to the Express backend.
3. JWT middleware protects authorised routes.
4. The backend processes requests and communicates with MongoDB.
5. Socket.IO broadcasts relevant real-time match updates.
6. External APIs provide cricket data and AI assistance.

## 5. Data Model Overview

The database supports the following logical entities:

- Users: account information and access roles.
- Matches: match information and status.
- Balls: ball-by-ball scoring information.
- Predictions: fan prediction records.
- Chat: match-related conversations.

The exact fields and relationships are defined in the corresponding Mongoose schemas in the backend models directory.

## 6. Security

- JWT-based authentication.
- Role-based access control.
- Protected admin functionality.
- Environment variables for sensitive credentials.
- Secrets excluded from GitHub.

## 7. Technical Trade-offs

- MongoDB was selected for flexible document-based data storage.
- Socket.IO was used for real-time updates instead of relying only on repeated HTTP requests.
- A single Render web service serves both the frontend and backend to simplify deployment.
- External cricket and AI APIs reduce the need to build those services from scratch.

## 8. Developer Contribution

I designed and implemented the application, including its frontend, backend, database integration, authentication, real-time communication, API integrations and deployment.