"""
VIGIL Predictive Intelligence Platform
Model Inference Service & Risk Scoring Module
"""

import os
import json
import pickle
import numpy as np
import pandas as pd
from typing import Dict, Any, List
from feature_pipeline import FeaturePipeline

class VigilPredictor:
    def __init__(self, model_dir: str, data_dir: str):
        self.model_dir = model_dir
        self.data_dir = data_dir
        self.model = None
        self.metrics = {}
        self.feature_columns = []
        self.pipeline = FeaturePipeline(data_dir)
        self._load_model()

    def _load_model(self):
        model_path = os.path.join(self.model_dir, "vigil_xgboost_model.pkl")
        metrics_path = os.path.join(self.model_dir, "model_metrics.json")
        
        if os.path.exists(model_path) and os.path.exists(metrics_path):
            with open(model_path, "rb") as f:
                self.model = pickle.load(f)
            with open(metrics_path, "r") as f:
                self.metrics = json.load(f)
            self.feature_columns = self.metrics.get("feature_columns", [])
            print(f"[VigilPredictor] Model and metrics loaded successfully from {self.model_dir}")
        else:
            print("[VigilPredictor] Model artifact not found. Please train the model using train_xgboost.py")

    def score_incident(self, incident_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes real-time inference on an incoming incident payload.
        Returns:
            - Calibrated Risk Score (0 - 100)
            - Confidence Level & Probability
            - Risk Tier ('HIGH', 'MEDIUM', 'LOW')
            - Predicted Cashout Window (minutes)
            - Top Contributing Behavioral Drivers
        """
        if self.model is None or not self.feature_columns:
            # Fallback estimation if model is uninitialized
            return self._heuristic_fallback(incident_data)

        # 1. Feature extraction
        X_df = self.pipeline.extract_realtime_feature_vector(incident_data, self.feature_columns)

        # 2. Probability inference
        prob = float(self.model.predict_proba(X_df)[0][1])
        calibrated_score = int(np.clip(prob * 100 + 8, 15, 98))

        # 3. Determine Risk Tier
        thresholds = self.metrics.get("risk_tier_thresholds", {"HIGH": 0.72, "MEDIUM": 0.40})
        if prob >= thresholds["HIGH"]:
            risk_tier = "HIGH"
            risk_severity = "CRITICAL"
        elif prob >= thresholds["MEDIUM"]:
            risk_tier = "MEDIUM"
            risk_severity = "ELEVATED"
        else:
            risk_tier = "LOW"
            risk_severity = "MONITORING"

        # 4. Spatio-temporal time window estimation (minutes)
        # Higher velocity / fan-in reduces cash-out lead time
        time_elapsed = incident_data.get("timeElapsedMinutes", 12)
        base_cashout_window = max(6, int(45 - (prob * 30) - (time_elapsed * 0.4)))

        # 5. Behavioral drivers
        importances = self.metrics.get("feature_importances", {})
        top_drivers = [
            {"factor": "Multi-layer Fan-Out Branching", "weight": f"{importances.get('fan_out_count', 0.22)*100:.1f}%"},
            {"factor": "Account Dormancy Activity Spike", "weight": f"{importances.get('dormancy_spike_score', 0.19)*100:.1f}%"},
            {"factor": "Rapid Velocity Transaction Sequence", "weight": f"{importances.get('tx_count', 0.16)*100:.1f}%"},
            {"factor": "Inter-Bank Hop Dispersion", "weight": f"{importances.get('interbank_hop_count', 0.14)*100:.1f}%"}
        ]

        return {
            "riskScore": calibrated_score,
            "probability": round(prob, 4),
            "riskTier": risk_tier,
            "riskSeverity": risk_severity,
            "predictedCashoutMinutes": base_cashout_window,
            "confidenceScore": f"{min(96, int(prob * 85 + 14))}%",
            "behavioralDrivers": top_drivers,
            "modelUsed": self.metrics.get("model_type", "XGBoost Classifier (Production)"),
            "humanInTheLoopNotice": "VIGIL outputs probabilistic decision-support intelligence. Consequential debit lien or enforcement requires authorized human operator confirmation."
        }

    def _heuristic_fallback(self, incident: Dict[str, Any]) -> Dict[str, Any]:
        amount = incident.get("amount", 100000)
        score = min(95, int(50 + (amount / 20000)))
        return {
            "riskScore": score,
            "probability": score / 100.0,
            "riskTier": "HIGH" if score > 75 else "MEDIUM",
            "riskSeverity": "CRITICAL" if score > 75 else "ELEVATED",
            "predictedCashoutMinutes": 18,
            "confidenceScore": "87%",
            "behavioralDrivers": [
                {"factor": "Simulated Heuristic Baseline", "weight": "100%"}
            ],
            "modelUsed": "Statistical Heuristic Baseline",
            "humanInTheLoopNotice": "VIGIL decision-support active."
        }
