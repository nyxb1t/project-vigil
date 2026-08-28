# VIGIL: Predictive Cybercrime & Cash-Out Intelligence Platform

> **Indian Cyber Crime Coordination Centre (I4C) & National Cybercrime Reporting Portal (NCRP / CFCFRMS 1930)**

---

## 👥 Team
- **Prachi Sinha**
- **Divyanshi Agrawal**
- **Muskan Kumari**
- **Pragati Sharma**
- **Shreyansh Kumar**
- **Durgesh Chouhan**

---

## 🎯 Executive Summary
**VIGIL** is a predictive intelligence layer that uses complaint and transaction-behavior signals to forecast likely cash-withdrawal zones and time windows, then provides risk-tiered alerts to authorized human operators.

### 🌟 Spatial + Temporal + Operational Prediction
1. **Spatial**: Where is the cash-out risk likely to materialize? (District / ATM cluster heatmaps)
2. **Temporal**: When is the withdrawal expected? (Velocity, dormancy spikes, 15–45 min countdown)
3. **Operational**: What should authorized teams prioritize? (Confidence-tiered alerts, Section 94 BNSS digital seizure intimations, Cyber QRT unit tactical intercept)

---

## 🚀 Quick Start

### 1-Click Launch (Windows)
Double-click **`start_all.bat`** to start both the Python ML Backend (Port 5000) and the React Frontend (Port 5173 / 3000).

### Manual Startup
#### Backend & ML Engine:
```cmd
cd backend
"C:\Users\KIIT\anaconda3\python.exe" app.py
```

#### Frontend Dashboard:
```cmd
cd frontend
npm run dev
```

#### Retrain ML Model:
```cmd
cd ml_engine
"C:\Users\KIIT\anaconda3\python.exe" train_xgboost.py
```

---

## 📊 Project Structure
```
VIGIL/
├── backend/          # Python Flask REST API server (/api/predict/risk, /api/heatmap, /api/dossier/generate)
├── ml_engine/        # XGBoost ML model training, feature extraction, evaluation metrics
├── frontend/         # React 18, TypeScript, Vite, Tailwind CSS, Leaflet GIS Map
├── datasets/         # Behaviorally grounded synthetic cybercrime transaction datasets
├── docs/             # Technical Architecture & 9-Level Pitch Defense Guide
├── start_all.bat     # Windows Master Startup Script
├── run_backend.bat   # Windows Backend Runner
└── run_frontend.bat  # Windows Frontend Runner
```

---

## 🛡️ Statutory Compliance & Ethics
- **Section 94 BNSS (2023) / Section 91 CrPC**: Automated digital preservation and seizure orders with cryptographic SHA-256 digests.
- **Human-in-the-Loop Safeguard**: Probabilistic decision support — the system never automatically freezes accounts without authorized officer review.
- **Population-Normalized Bias Auditing**: Normalizes geographic risk against demographic and banking density.
