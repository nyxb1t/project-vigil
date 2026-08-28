# VIGIL System Architecture & Technical Specification

## 1. System Overview
**VIGIL** is an end-to-end fullstack predictive intelligence platform designed for the **Indian Cyber Crime Coordination Centre (I4C)** and the **National Cybercrime Reporting Portal (NCRP) / 1930 Helpline (CFCFRMS)**.

```
+-------------------------------------------------------------------------+
|                              VIGIL PLATFORM                             |
+-------------------------------------------------------------------------+
|   [FRONTEND: React 18 + Vite + Tailwind CSS + Leaflet GIS Heatmap]       |
|    - National Command Center & Live Risk Radar (1930 Ticker)            |
|    - Spatio-temporal GIS Map (District risk clusters, ATM nodes)        |
|    - Predictive Analytics Widget (XGBoost drivers, fund graphs)         |
|    - Law Enforcement & Bank Nodal Interventions (Lien & QRT Dispatch)   |
|    - Statutory Section 94 BNSS Judicial Dossier Generator               |
+-------------------------------------------------------------------------+
                                    |
                           REST APIs / JSON
                                    |
+-------------------------------------------------------------------------+
|             [BACKEND: Python Flask / REST Microservice (Port 5000)]     |
|    - /api/health                 - /api/predict/risk                    |
|    - /api/heatmap                - /api/mule/analyze                    |
|    - /api/dossier/generate       - /api/audit/bias                      |
|    - /api/metrics                - /api/action/freeze                   |
|    - /api/action/dispatch-qrt    - /api/ai-analyze-pattern              |
+-------------------------------------------------------------------------+
                                    |
+-------------------------------------------------------------------------+
|                  [ML PREDICTION ENGINE: XGBoost Pipeline]               |
|    - Feature Extraction: Fan-in, Fan-out, Velocity, Dormancy Spikes     |
|    - XGBoost Classifier with Imbalance Weighting & Threshold Tuning     |
|    - Time-to-Cashout Window Forecaster                                  |
|    - Population Normalization & Demographic Bias Auditing               |
+-------------------------------------------------------------------------+
                                    |
+-------------------------------------------------------------------------+
|                    [DATA LAYER: Behavioral Datasets]                    |
|    - accounts.csv (10k+ accounts)  - complaints.csv (5k complaints)     |
|    - transaction_edges.csv (51k+)  - withdrawal_events.csv (515 GT)     |
|    - geospatial_master.csv (40 Z)  - temporal_context.csv (Holidays)    |
+-------------------------------------------------------------------------+
```

---

## 2. Directory Structure

```
C:\Users\KIIT\Desktop\VIGIL\
├── backend/
│   ├── app.py                     # Python Flask REST API server
│   └── requirements.txt           # Python dependencies
├── ml_engine/
│   ├── feature_pipeline.py        # Behavioral graph feature extractor
│   ├── train_xgboost.py           # ML training & validation script
│   ├── model_service.py           # Real-time inference & risk tiering
│   ├── vigil_xgboost_model.pkl    # Trained XGBoost binary
│   └── model_metrics.json         # Evaluation metrics & feature weights
├── datasets/
│   ├── accounts.csv
│   ├── complaints.csv
│   ├── geospatial_master.csv
│   ├── lea_response.csv
│   ├── temporal_context.csv
│   ├── transaction_edges.csv
│   └── withdrawal_events.csv
├── frontend/
│   ├── src/
│   │   ├── components/            # React GIS & Command components
│   │   ├── data/                  # Mock streaming & baseline schemas
│   │   ├── types.ts               # TypeScript data models
│   │   ├── App.tsx                # Main Dashboard
│   │   ├── main.tsx               # Application Entrypoint
│   │   └── index.css              # Tailwind base & tactical CSS
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/
│   ├── SYSTEM_ARCHITECTURE.md     # Technical specification
│   └── PITCH_DEFENSE_GUIDE.md     # 9-Level Jury Defense Guide
├── start_all.bat                  # One-click Windows runner (All services)
├── run_backend.bat                # Start Backend API
├── run_frontend.bat               # Start Frontend Vite Dev Server
└── README.md
```

---

## 3. Statutory Compliance
- **Section 94 BNSS (2023) / Section 91 CrPC**: Automated digital seizure notices with SHA-256 integrity verification.
- **Citizen Financial Cyber Fraud Reporting System (CFCFRMS / 1930)**: Instant lien placement gateway.
- **Human-in-the-Loop Safeguards**: Enforces that all account debit liens and physical intercepts require human operator authorization.
