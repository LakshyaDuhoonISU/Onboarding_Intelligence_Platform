# Customer Onboarding Intelligence Platform

A full-stack analytics platform that helps businesses understand where users drop off during onboarding, provides AI-generated recommendations, and predicts user drop-off using Machine Learning.

Built for: **Analytics engineering · Machine Learning · Full-stack development**

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Ant Design + Recharts |
| Backend | Node.js + Express.js |
| Database | MongoDB (Local) |
| Machine Learning | Python, Scikit-learn, Pandas |
| AI | Google Gemini API (via OpenRouter) |
| Auth & Security | JWT (JSON Web Tokens), bcryptjs |

---

## 🌟 Core Features

- **Multi-Project Support**: Secure authentication to create multiple separate onboarding projects.
- **Funnel & Drop-off Analysis**: Track users from Signup to Payment and visualize exactly where they leave.
- **Cohort Analysis**: Compare conversion rates of users who signed up in different months.
- **User Journeys**: Visualize the exact paths and sequences users take during onboarding.
- **Root Cause Analysis**: Segment drop-offs by Device, Browser, Country, Traffic Source, and Plan Type.
- **Predictive Analytics (ML)**: A Logistic Regression model predicts the likelihood of each individual user completing onboarding based on their feature profile.
- **AI Insights**: Automatically generates a PDF executive summary and recommendations based on all data points.

---

## 📁 Project Structure

```
customer-onboarding-intelligence/
├── backend/
│   ├── config/db.js              ← MongoDB connection
│   ├── middleware/               ← JWT Auth validation
│   ├── models/                   ← User, Project, Event, AiInsight
│   ├── routes/                   ← Express API routes (Auth, Projects, AI, ML)
│   ├── controllers/              ← Request handlers
│   ├── services/                 ← Funnel, Cohort, Journey, ML dataset logic
│   ├── ml/
│   │   ├── trainModel.py         ← Trains Logistic Regression model
│   │   ├── predict.py            ← Runs predictions on new users
│   └── server.js                 ← Express entry point
├── frontend/
│   ├── src/
│   │   ├── context/AuthContext   ← JWT Session management
│   │   ├── pages/                ← Dashboard, Predict, Cohorts, etc.
│   │   ├── components/           ← Recharts visualizations
│   │   └── services/api.js       ← Axios API calls with interceptors
│   └── index.html
└── sample-data/
    └── onboarding_data.csv       ← 1000-user sample (pre-generated)
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Python 3+ (with `pandas`, `scikit-learn`, `joblib` installed)
- MongoDB running locally (`mongod`)
- API key for Gemini/OpenRouter

### 1. Set up the Backend

```bash
cd backend
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
npm install
npm run dev
```

Backend will run at **http://localhost:5001**

### 2. Set up the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at **http://localhost:3000**

### 3. Usage Flow

1. Open http://localhost:3000
2. Register a new account and Login.
3. Create a **New Project**.
4. Go to **Upload Data** inside your project and upload `sample-data/onboarding_data.csv`.
5. Navigate to the **Dashboard**, **Cohorts**, and **Journeys** to see historical analytics.
6. Navigate to **Predictive AI** and click **Train Model** to run the ML pipeline.

---

## 🧠 Sample Data Patterns

The included sample data has intentional patterns for the ML model and AI to discover:

| Pattern | Detail |
|---------|--------|
| 📱 Mobile users | ~40% lower KYC completion |
| 📘 Facebook Ads | ~25% lower overall conversion |
| 🇺🇸 USA users | ~35% lower payment completion |
| ⭐ Premium plan | ~30% higher conversion |

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Authenticate & get JWT |
| GET | `/api/projects/:projectId/analytics/*` | Get Funnels, Cohorts, Journeys |
| POST | `/api/projects/:projectId/upload` | Upload CSV events to project |
| POST | `/api/projects/:projectId/ai/insights` | Generate AI insights |
| POST | `/api/projects/:projectId/ml/train` | Train Python ML model |
| POST | `/api/projects/:projectId/ml/predict` | Single user prediction |
| GET | `/api/projects/:projectId/ml/high-risk-users` | Batch prediction for project |

## Screenshots
![alt text](<Screenshot 2026-08-15 at 16.50.28.png>)
![alt text](<Screenshot 2026-08-15 at 16.50.41.png>)
![alt text](<Screenshot 2026-08-15 at 16.50.51.png>)
![alt text](<Screenshot 2026-08-15 at 16.51.01.png>)
![alt text](<Screenshot 2026-08-15 at 16.51.11.png>)
![alt text](<Screenshot 2026-08-15 at 16.51.26.png>)
![alt text](<Screenshot 2026-08-15 at 16.51.41.png>)
![alt text](<Screenshot 2026-08-15 at 16.51.53.png>)
![alt text](<Screenshot 2026-08-15 at 16.52.02.png>)
![alt text](<Screenshot 2026-08-15 at 16.52.20.png>)
![alt text](<Screenshot 2026-08-15 at 16.52.29.png>)
![alt text](<Screenshot 2026-08-15 at 16.52.38.png>)
![alt text](<Screenshot 2026-08-15 at 16.52.51.png>)
![alt text](<Screenshot 2026-08-15 at 16.53.35.png>)
![alt text](<Screenshot 2026-08-15 at 16.53.44.png>)
![alt text](<Screenshot 2026-08-15 at 16.53.58.png>)
![alt text](<Screenshot 2026-08-15 at 16.55.16.png>)
![alt text](<Screenshot 2026-08-15 at 16.55.28.png>)