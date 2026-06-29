# 🚀 ShopSphere AI Mock Interviewer

ShopSphere AI Mock Interviewer is an advanced, premium SaaS-based Mock Interview platform designed to help job seekers practice interviews and get real-time, constructive feedback. The application automatically parses candidate resumes, generates highly contextual, role-specific technical and behavioral questions using **Google Gemini AI**, facilitates interactive interview sessions, and provides a granular scorecard highlighting strengths, weaknesses, and improvement areas.

---

## ✨ Features

- **🔐 Secure Authentication:** JWT-based user signup and login with secure password hashing (`bcryptjs`).
- **📄 Resume Parsing:** Multer-based resume uploading with direct PDF text parsing (`pdf-parse`) to capture candidate skills, experiences, and target roles.
- **🤖 AI-Powered Interviewer:** Dynamic question generation based on the candidate's parsed resume and custom parameters, powered by the **Google Gemini API** (`@google/generative-ai`).
- **🎙️ Interactive Interview Room:** Structured workflow for answering mock interview questions sequentially with direct inputs.
- **📊 Granular Performance Scorecard:** Comprehensive post-interview analysis featuring:
  - Overall performance score.
  - Question-by-question response evaluation.
  - Strengths and growth opportunities.
  - Recommended learning resources.
- **🎨 Premium UI/UX:** Responsive interface built with React 19, Vite, and customized Material UI (MUI v9) dark theme configurations.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19, Vite, Material UI (MUI v9), Axios, CSS |
| **Backend** | Node.js, Express.js, Multer, PDF-Parse |
| **Database** | MongoDB, Mongoose ODM |
| **AI Integration** | Google Generative AI (Gemini API) |
| **Security** | JSON Web Tokens (JWT), BcryptJS |

---

## 📁 Directory Structure

```text
ai-interviewer/
├── client/                     # Frontend Vite + React Application
│   ├── src/
│   │   ├── components/         # Auth, ResumeUpload, InterviewRoom, Scorecard
│   │   ├── App.jsx             # Main Application layout and routing
│   │   ├── theme.js            # MUI design tokens & custom styling
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   └── vite.config.js
├── server/                     # Backend Express.js Application
│   ├── controllers/            # Auth, Resume, and Interview Controllers
│   ├── database/               # Database Connection configuration
│   ├── middleware/             # Authentication & Validation middlewares
│   ├── model/                  # MongoDB Schemas (User, Session, Profile)
│   ├── routes/                 # Express API Route mappings
│   ├── server.js               # Application Entry Point
│   └── package.json
├── .gitignore                  # Git exclusion rules
└── README.md                   # Project documentation (This file)
```

---

## ⚙️ Environment Variables

To run the application, you must define the following environment variables in a `.env` file under the `/server` directory.

### Backend (`server/.env`)

| Variable | Description | Example / Default Value |
| :--- | :--- | :--- |
| `PORT` | The port on which the express server will run | `8000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/ai-interviewer` |
| `GEMINI_API_KEY` | Google Gemini API Key | `YOUR_GEMINI_API_KEY` |
| `JWT_SECRET` | Secret key used to sign and verify JSON Web Tokens | `your_super_secret_jwt_key` |

---

## 🔌 API Endpoints

### Public Routes
- **`POST /api/auth/signup`**: Creates a new user account.
- **`POST /api/auth/login`**: Authenticates user and returns a JWT token.

### Protected Routes (Requires Header: `Authorization: Bearer <JWT_TOKEN>`)
- **`POST /api/resume/upload`**: Uploads and parses the candidate's PDF resume to construct their profile.
- **`POST /api/interview/start`**: Initiates a new mock interview session and generates the first question.
- **`POST /api/interview/answer`**: Submits the user's answer to the current question, evaluates it, and fetches the next question.
- **`GET /api/interview/session/:id`**: Retrieves the complete details, answers, and evaluation scorecard for a finished interview session.

---

## 🚀 Installation & Setup

Follow these steps to run the application locally on your machine:

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB installed and running locally, or a MongoDB Atlas URI
- A Google Gemini API Key

### Step 1: Clone the Repository
```bash
git clone https://github.com/<your-username>/ai-interviewer.git
cd ai-interviewer
```

### Step 2: Backend Configuration
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` directory and add your configurations (see [Environment Variables](#-environment-variables)):
   ```env
   PORT=8000
   MONGO_URI=mongodb://localhost:27017/ai-interviewer
   GEMINI_API_KEY=YOUR_GEMINI_API_KEY
   JWT_SECRET=YOUR_JWT_SECRET
   ```
4. Start the backend server in development mode:
   ```bash
   npm run dev
   ```
   *The backend should connect to MongoDB and start on port 8000.*

### Step 3: Frontend Configuration
1. Navigate to the client folder (from the project root):
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend should launch in your browser (typically at `http://localhost:5173`).*

---

## 🧠 Workflows

```mermaid
graph TD
    A[User Signup / Login] --> B[Upload Resume .pdf]
    B --> C[Backend Parses Resume Text]
    C --> D[Generate AI Interview Profile]
    D --> E[Start Interview Session]
    E --> F[Gemini Generates Question]
    F --> G[Candidate Submits Answer]
    G -->|More Questions| F
    G -->|Interview Completed| H[Evaluate and Generate Scorecard]
    H --> I[Review Detailed Feedback & Analytics]
```

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
