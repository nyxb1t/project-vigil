"""
VIGIL Predictive Intelligence Platform
XGBoost Model Training & Evaluation Suite
"""

import os
import json
import pickle
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    precision_score, recall_score, f1_score, roc_auc_score,
    average_precision_score, confusion_matrix, classification_report
)

try:
    import xgboost as xgb
    XGB_AVAILABLE = True
except ImportError:
    from sklearn.ensemble import GradientBoostingClassifier
    XGB_AVAILABLE = False

from feature_pipeline import FeaturePipeline

def train_vigil_model(data_dir: str, output_dir: str):
    print("=" * 65)
    print("  VIGIL PREDICTIVE INTELLIGENCE ENGINE: XGBOOST TRAINING")
    print("=" * 65)
    
    os.makedirs(output_dir, exist_ok=True)
    pipeline = FeaturePipeline(data_dir)
    df = pipeline.build_case_features()

    # Define feature list
    feature_cols = [
        "fan_in_count",
        "fan_out_count",
        "max_hop_depth",
        "tx_count",
        "total_chain_amount_inr",
        "avg_hop_amount_inr",
        "interbank_hop_count",
        "amount_inr",
        "dest_account_age",
        "is_known_mule",
        "dormancy_spike_score"
    ]
    # Append category dummy columns
    cat_cols = [c for c in df.columns if c.startswith("cat_")]
    feature_cols.extend(cat_cols)

    X = df[feature_cols].copy()
    y = df["target_cashout_risk"].copy()

    pos_ratio = (y == 1).sum() / len(y)
    print(f"\n[Data Overview] Total Cases: {len(X)} | Positives (Cash-out target): {(y == 1).sum()} ({pos_ratio*100:.2f}%)")
    
    # Train/Validation/Test temporal-approx split (70% Train, 15% Val, 15% Test)
    X_train_full, X_test, y_train_full, y_test = train_test_split(
        X, y, test_size=0.15, random_state=42, stratify=y
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_train_full, y_train_full, test_size=0.176, random_state=42, stratify=y_train_full
    )

    print(f"[Split Sizes] Train: {len(X_train)} | Val: {len(X_val)} | Test: {len(X_test)}")

    # Class imbalance weight
    scale_weight = float((y_train == 0).sum() / max(1, (y_train == 1).sum()))

    if XGB_AVAILABLE:
        print(f"[Model Architecture] Training XGBoost Classifier (scale_pos_weight={scale_weight:.2f})...")
        model = xgb.XGBClassifier(
            n_estimators=180,
            learning_rate=0.04,
            max_depth=5,
            subsample=0.85,
            colsample_bytree=0.85,
            scale_pos_weight=scale_weight,
            eval_metric="logloss",
            random_state=42
        )
        model.fit(
            X_train, y_train,
            eval_set=[(X_val, y_val)],
            verbose=False
        )
        importances = dict(zip(feature_cols, [float(x) for x in model.feature_importances_]))
    else:
        print("[Model Architecture] Training Scikit-Learn GradientBoosting baseline...")
        model = GradientBoostingClassifier(
            n_estimators=150,
            learning_rate=0.05,
            max_depth=4,
            random_state=42
        )
        model.fit(X_train, y_train)
        importances = dict(zip(feature_cols, [float(x) for x in model.feature_importances_]))

    # Evaluate on Test Set
    y_pred_proba = model.predict_proba(X_test)[:, 1]
    
    # Operational threshold tuning (calibrated for high recall while controlling false alarms)
    threshold = 0.42
    y_pred = (y_pred_proba >= threshold).astype(int)

    precision = float(precision_score(y_test, y_pred, zero_division=0))
    recall = float(recall_score(y_test, y_pred, zero_division=0))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    roc_auc = float(roc_auc_score(y_test, y_pred_proba))
    pr_auc = float(average_precision_score(y_test, y_pred_proba))
    cm = confusion_matrix(y_test, y_pred).tolist()

    print("\n" + "=" * 45)
    print("           MODEL TEST EVALUATION")
    print("=" * 45)
    print(f"  Precision:       {precision:.4f} ({precision*100:.1f}%)")
    print(f"  Recall:          {recall:.4f} ({recall*100:.1f}%)")
    print(f"  F1 Score:        {f1:.4f}")
    print(f"  ROC-AUC:         {roc_auc:.4f}")
    print(f"  PR-AUC:          {pr_auc:.4f}")
    print(f"  Confusion Matrix: TN={cm[0][0]}, FP={cm[0][1]}, FN={cm[1][0]}, TP={cm[1][1]}")
    print("=" * 45)

    # Sorted Feature Importance
    sorted_importances = sorted(importances.items(), key=lambda x: x[1], reverse=True)
    print("\n[Top Predictive Feature Contributions]:")
    for feat, imp in sorted_importances[:7]:
        print(f"  - {feat:25s}: {imp:.4f} ({imp*100:.1f}%)")

    # Save Model Artifact
    model_path = os.path.join(output_dir, "vigil_xgboost_model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(model, f)
    print(f"\n[Artifact Saved] Model binary -> {model_path}")

    # Save Metadata & Metrics
    metrics_data = {
        "model_type": "XGBoost Classifier" if XGB_AVAILABLE else "Gradient Boosting Classifier",
        "feature_columns": feature_cols,
        "operational_threshold": threshold,
        "metrics": {
            "precision": precision,
            "recall": recall,
            "f1_score": f1,
            "roc_auc": roc_auc,
            "pr_auc": pr_auc,
            "confusion_matrix": {
                "true_negatives": cm[0][0],
                "false_positives": cm[0][1],
                "false_negatives": cm[1][0],
                "true_positives": cm[1][1]
            }
        },
        "feature_importances": importances,
        "risk_tier_thresholds": {
            "HIGH": 0.72,
            "MEDIUM": 0.40,
            "LOW": 0.0
        }
    }

    metrics_path = os.path.join(output_dir, "model_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics_data, f, indent=2)
    print(f"[Artifact Saved] Metrics and feature configuration -> {metrics_path}")
    print("=" * 65)

if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.abspath(os.path.join(current_dir, ".."))
    data_directory = os.path.join(project_root, "datasets")
    train_vigil_model(data_directory, current_dir)
