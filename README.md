# AI Voice Hub

AI Voice Hub is a full-stack SaaS platform designed for businesses to automate inbound and outbound customer calls using AI. The platform supports multiple Indian languages, real-time speech-to-text, sentiment analysis, lead capture, CRM integrations, and advanced analytics.

## Features

*   **AI Voice Calls**: Fully automated inbound & outbound calls powered by AI.
*   **Multi-Language**: English, Hindi, Telugu, Tamil, and Kannada support.
*   **Live Transcription**: Real-time speech-to-text with speaker labeling.
*   **Lead Capture**: Automatic extraction of customer requirements and details.
*   **Analytics**: Detailed dashboard with calls, sentiment, and cost metrics.
*   **Knowledge Base**: Train the AI with your company's custom information.
*   **CRM Integrations**: Connect with Salesforce, HubSpot, Zoho, and more.

## Tech Stack

*   **Frontend**: React (Vite), Tailwind CSS, React Router, Recharts, Context API.
*   **Backend**: Node.js, Express, MongoDB (Mongoose), JWT Auth.
*   **AI & Voice**: OpenAI (TTS, Transcription, Summary), Twilio / Vapi (Calling).

## Project Structure

```
ai-voice-hub/
├── backend/                # Express API server
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth and error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routes
│   │   └── utils/          # Seed scripts and helpers
│   ├── uploads/            # Local recording storage
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/               # React Vite app
    ├── src/
    │   ├── api/            # Axios API client
    │   ├── components/     # UI and layout components
    │   ├── context/        # Auth Context
    │   ├── pages/          # React pages (Dashboard, Calls, etc.)
    │   ├── App.jsx         # Router config
    │   ├── index.css       # Global styles (Tailwind)
    │   └── main.jsx        # Entry point
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

## Getting Started

### 1. Backend Setup

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file from the example:
    ```bash
    cp .env.example .env
    ```
4.  Make sure you have MongoDB running locally, or update the `MONGODB_URI` in `.env` to point to your cloud DB.
5.  Seed the database with demo data:
    ```bash
    npm run seed
    ```
    *This will create demo calls, leads, a business profile, an admin account (`admin@demo.com` / `demo1234`), and a staff account (`staff@demo.com` / `staff1234`).*
6.  Start the development server:
    ```bash
    npm run dev
    ```

### 2. Frontend Setup

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Vite development server:
    ```bash
    npm run dev
    ```
4.  Open your browser and navigate to `http://localhost:5173`.

### 3. Demo Credentials

After seeding the database, you can log in using:

*   **Email**: `admin@demo.com`
*   **Password**: `demo1234`
