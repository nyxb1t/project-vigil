# VIGIL — Predictive Cybercrime & Cash-Out Intelligence Platform

### Turning Cybercrime Complaints into Predictive Financial Intelligence.

**VIGIL** is a predictive cybercrime intelligence platform designed to help authorized law-enforcement personnel identify suspicious financial transaction patterns, anticipate potential cash-out locations, and prioritize time-sensitive cybercrime investigations.

Developed around the operational context of the **Indian Cyber Crime Coordination Centre (I4C)** and the **National Cybercrime Reporting Portal (NCRP)**, VIGIL explores how predictive analytics, machine learning, geospatial intelligence, and transaction-network analysis can complement existing cybercrime response mechanisms.

> **From complaint registration to predictive intervention — making cybercrime response more proactive.**

---

## 🎯 The Problem

Financial cybercrime investigations often involve rapidly moving funds across multiple bank accounts, intermediary accounts, and geographic locations.

By the time a complaint is registered and investigated, the transferred funds may have passed through several accounts, making timely intervention increasingly difficult.

Traditional reactive investigation approaches face several challenges:

- **Fragmented Transaction Trails:** Funds move across multiple accounts, making financial flow reconstruction difficult.
- **Time Sensitivity:** Delays in identifying suspicious withdrawal activity can reduce opportunities for intervention.
- **Limited Predictive Visibility:** Investigators need more than historical transaction records; they need indicators of where suspicious activity may move next.
- **Operational Prioritization:** Large volumes of complaints make it difficult to identify which cases require immediate attention.

VIGIL addresses these challenges through a predictive intelligence layer that combines complaint information, transaction behavior, and spatial-temporal analysis.

---

## 💡 Our Solution

VIGIL transforms complaint and transaction-behavior signals into actionable investigative intelligence through three interconnected prediction dimensions.

### 1. Spatial Intelligence — Where?

Identifies potential cash-out locations using transaction-network patterns and geographic risk indicators.

- Predicted withdrawal districts and zones.
- ATM-cluster risk visualization.
- Geospatial heatmaps.
- Identification of suspicious intermediary account locations.

### 2. Temporal Intelligence — When?

Analyses transaction velocity, account activity, and behavioral anomalies to estimate potential withdrawal windows.

- Transaction velocity analysis.
- Dormancy and sudden activity detection.
- Estimated cash-out time windows.
- Time-sensitive risk prioritization.

### 3. Operational Intelligence — What Next?

Converts predictive outputs into structured information that can assist authorized officers in prioritizing investigations.

- Confidence-based risk classification.
- Risk-tiered investigative alerts.
- Transaction-flow reconstruction.
- Evidence and case information organization.
- Suggested investigative actions for human review.

---

## ⚙️ Core Features

| Feature | Description |
|---|---|
| Predictive Risk Analysis | Identifies suspicious financial activity using transaction-behavior signals. |
| Money Flow Intelligence | Visualizes the movement of funds across connected accounts. |
| Cash-Out Prediction | Estimates potential withdrawal locations and time windows. |
| GIS Intelligence | Displays geographic risk indicators through interactive maps. |
| Live Threat Feed | Organizes incoming complaints and suspicious activity into an investigative feed. |
| Case Management | Provides structured complaint information and investigation details. |
| Risk-Based Alerts | Highlights cases requiring prioritized officer attention. |
| Investigative Dossiers | Organizes relevant case intelligence for investigative review. |

---

## 🧠 Machine Learning & Predictive Intelligence

VIGIL explores the application of machine learning and behavioral analytics to financial cybercrime investigation.

The predictive pipeline is designed around identifying patterns that may indicate suspicious financial activity.

### Data and Feature Analysis

The prototype uses behaviorally grounded synthetic transaction datasets alongside patterns extracted and studied from publicly available cybercrime reports.

Relevant analytical signals include:

- Transaction frequency and velocity.
- Sudden changes in account activity.
- Transaction amount variations.
- Dormancy followed by unusual inflows.
- Multi-hop fund movement.
- Geographic distribution of transaction activity.
- Behavioral similarities across suspicious accounts.

### Predictive Outputs

The system is designed to generate:

- Potential cash-out locations.
- Estimated withdrawal time windows.
- Risk classifications.
- Prediction confidence indicators.
- Relevant transaction and behavioral signals.

**Important:** The current predictive implementation is a research prototype. Its outputs require validation against appropriately authorized, representative real-world financial datasets before operational deployment.

---

## 🏗️ System Architecture

VIGIL follows a modular architecture connecting complaint ingestion, backend processing, predictive intelligence, database operations, and an investigative dashboard.

```text
          COMPLAINT REGISTRATION
                    |
                    v
          COMPLAINT INGESTION
                    |
                    v
          BACKEND PROCESSING
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Complaint Transaction  Account
       Analysis   Analysis    Analysis
          |         |         |
          +---------+---------+
                    |
                    v
          PREDICTIVE INTELLIGENCE
                    |
          +---------+---------+
          |         |         |
          v         v         v
        Spatial  Temporal  Risk
        Analysis Analysis Classification
          |         |         |
          +---------+---------+
                    |
                    v
          INVESTIGATIVE DATABASE
                    |
                    v
          VIGIL COMMAND DASHBOARD
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Threat    Money Flow  GIS Risk
        Feed      Graph      Heatmap
          |
          v
      OFFICER REVIEW
```

---

## 🛠️ Technology Stack

### Backend & Database
- Python
- FastAPI
- Supabase
- REST APIs

### Frontend & Visualization
- Next.js
- React
- TypeScript
- Tailwind CSS
- Leaflet / Map-based geospatial visualization

### Machine Learning & Analytics
- Python-based data processing
- Machine learning and behavioral pattern analysis
- Transaction-network analysis
- Spatial and temporal risk analysis

### Development Tools
- Git & GitHub
- Visual Studio Code
- API testing and debugging tools

---

## 🛡️ Security, Ethics & Legal Considerations

VIGIL is conceptualized as a human-supervised investigative intelligence platform.

### Human-in-the-Loop Architecture

Predictive outputs are intended to assist authorized personnel, not replace investigative judgment.

- Predictions are indicators, not definitive evidence of criminal activity.
- Risk classifications are intended for prioritization.
- Account restrictions or enforcement actions must remain subject to applicable legal authority and authorized human decisions.

### Legal and Regulatory Context

The system's proposed investigative workflows are designed with reference to relevant Indian cybercrime reporting and legal processes, including:

- Indian Cyber Crime Coordination Centre (I4C).
- National Cybercrime Reporting Portal (NCRP).
- Citizen financial cyber fraud reporting through helpline 1930.
- Section 94 of the Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023, in the context of lawful production of documents or things.

Any actual integration or evidence-preservation workflow would require appropriate institutional authorization, legal review, and compliance with applicable data protection and security requirements.

### Data Privacy

The prototype does not represent an authorized live connection to government complaint databases or banking systems.

Access to real financial and complaint records would require formal institutional authorization and appropriate safeguards.

---

## 📊 Data Strategy

One of the primary challenges during development was the limited availability of real-world financial transaction datasets suitable for model development.

To address this, the team adopted a research-oriented data strategy:

1. **Publicly Available Information:** Studied publicly available cybercrime reports and extracted relevant behavioral patterns.
2. **Behaviorally Grounded Synthetic Data:** Developed synthetic transaction datasets informed by observed patterns rather than relying entirely on arbitrary mock records.
3. **Pattern Analysis:** Used transaction behavior and financial movement characteristics to explore predictive signals.
4. **Research and Validation:** Identified the need for further validation using authorized institutional datasets.

This approach allowed the team to develop and demonstrate the proposed intelligence pipeline while acknowledging the limitations of synthetic-data-based predictions.

---

## 🚧 Current Development Status

VIGIL is currently a functional research prototype demonstrating the proposed predictive intelligence and investigative workflow.

### Implemented
- Complaint and case management backend.
- Database integration.
- Transaction and account relationship handling.
- Predictive intelligence pipeline prototype.
- Risk classification and investigative information.
- Interactive investigative dashboard.
- Money-flow visualization.
- Geospatial intelligence interface.

### Future Development
- Authorized NCRP complaint ingestion.
- Institutional data-sharing partnerships.
- Integration with relevant banking and financial intelligence systems.
- Predictive model validation using representative real-world datasets.
- Improved spatial and temporal prediction accuracy.
- Enhanced security, auditability, and deployment infrastructure.
- Further development of evidence-preservation and investigative workflows.

---

## 🚀 Running the Project

### Prerequisites

- Python 3.10+
- Node.js and npm
- Supabase project and database credentials
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd vigil
```

### 2. Configure Environment Variables

Create the required environment files using the provided examples.

Configure the backend database credentials and frontend public configuration.

**Never commit actual API keys, database credentials, or secrets.**

### 3. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 4. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

*Note: Verify the backend entry point, frontend directory, and dependency installation commands against the current repository before publishing this section.*

---

## 👥 Project Team

VIGIL was developed collaboratively by:

| Team Members |
|:---|
| Prachi Sinha |
| Divyanshi Agrawal |
| Muskan Kumari |
| Pragati Sharma |
| Shreyansh Kumar |
| Durgesh Chouhan |

---

## 🌱 Future Vision

VIGIL aims to explore the transition from reactive cybercrime investigation towards predictive financial intelligence.

The long-term vision is to develop an intelligence layer that can complement existing cybercrime response infrastructure by helping authorized agencies identify suspicious financial movement, anticipate potential cash-out activity, and prioritize intervention opportunities.

Achieving this vision will require institutional collaboration, authorized access to representative datasets, rigorous model validation, and compliance with applicable legal and operational requirements.

---

## 📌 Disclaimer

VIGIL is an independently developed research and demonstration prototype.

It is not an officially endorsed, deployed, or integrated product of I4C, NCRP, any law-enforcement agency, or any financial institution.

Predictions and risk indicators generated by the system are experimental and should not be treated as verified criminal findings or grounds for enforcement action.

---

**VIGIL — Making Cybercrime Investigation More Predictive, Connected, and Proactive.**
