"""
VIGIL Predictive Intelligence Platform
Fund Destination & Cash-Out Zone Prediction Model Training Script
"""

import os
import json
import pickle
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.metrics import accuracy_score, top_k_accuracy_score, mean_absolute_error

try:
    import xgboost as xgb
    XGB_AVAILABLE = True
except ImportError:
    XGB_AVAILABLE = False

def train_destination_model(data_dir: str, output_dir: str):
    print("=" * 65)
    print("  VIGIL: TRAINING FUND DESTINATION & CASHOUT ZONE PREDICTOR")
    print("=" * 65)

    os.makedirs(output_dir, exist_ok=True)

    # 1. Load Data
    complaints_df = pd.read_csv(os.path.join(data_dir, "complaints.csv"))
    withdrawals_df = pd.read_csv(os.path.join(data_dir, "withdrawal_events.csv"))
    tx_edges_df = pd.read_csv(os.path.join(data_dir, "transaction_edges.csv"))
    accounts_df = pd.read_csv(os.path.join(data_dir, "accounts.csv"))
    geo_df = pd.read_csv(os.path.join(data_dir, "geospatial_master.csv"))

    # Map zone metadata
    zone_meta = geo_df.set_index("zone_id")[["state", "district", "latitude", "longitude"]].to_dict(orient="index")

    # 2. Build Multi-Hop Graph Features per case
    tx_grouped = tx_edges_df.groupby("case_id")
    fan_in = tx_grouped["source_account_hash"].nunique().rename("fan_in_count")
    fan_out = tx_grouped["destination_account_hash"].nunique().rename("fan_out_count")
    total_hops = tx_grouped["hop_no"].max().rename("max_hop_depth")
    total_tx_count = tx_grouped["tx_id"].count().rename("tx_count")
    total_amount = tx_grouped["amount_inr"].sum().rename("total_chain_amount_inr")
    dest_banks = tx_grouped["destination_bank_code"].nunique().rename("interbank_hop_count")

    graph_feats = pd.concat([
        fan_in, fan_out, total_hops, total_tx_count, total_amount, dest_banks
    ], axis=1).reset_index()

    # Terminal account age
    idx_max_hop = tx_edges_df.groupby("case_id")["hop_no"].idxmax()
    terminal_tx = tx_edges_df.loc[idx_max_hop, ["case_id", "destination_account_hash"]].copy()
    acc_age_map = accounts_df.set_index("account_hash")["account_age_days"].to_dict()
    terminal_tx["account_age_days"] = terminal_tx["destination_account_hash"].map(acc_age_map).fillna(120)

    graph_full = pd.merge(graph_feats, terminal_tx[["case_id", "account_age_days"]], on="case_id", how="left")

    # 3. Merge with Ground-Truth Cash-Out Events
    complaints_sub = complaints_df[["case_id", "crime_category", "victim_district", "amount_inr"]].copy()
    merged = pd.merge(withdrawals_df, complaints_sub, on="case_id", how="inner", suffixes=("_withdrawal", "_complaint"))
    dataset = pd.merge(merged, graph_full, on="case_id", how="left")

    dataset["amount_inr"] = dataset["amount_inr_complaint"].fillna(dataset["amount_inr_withdrawal"]).fillna(150000)
    dataset["fan_in_count"] = dataset["fan_in_count"].fillna(1)
    dataset["fan_out_count"] = dataset["fan_out_count"].fillna(2)
    dataset["max_hop_depth"] = dataset["max_hop_depth"].fillna(2)
    dataset["tx_count"] = dataset["tx_count"].fillna(3)
    dataset["total_chain_amount_inr"] = dataset["total_chain_amount_inr"].fillna(dataset["amount_inr"])
    dataset["interbank_hop_count"] = dataset["interbank_hop_count"].fillna(2)
    dataset["account_age_days"] = dataset["account_age_days"].fillna(60)

    # Impute missing minutes_from_last_credit with median
    dataset["minutes_from_last_credit"] = dataset["minutes_from_last_credit"].fillna(dataset["minutes_from_last_credit"].median()).fillna(25.0)

    # Target District & Zone
    dataset["target_district"] = dataset["admin_district"].fillna("Kolkata")
    
    # Filter valid zones (>= 2 instances)
    zone_counts = dataset["atm_or_branch_zone_id"].value_counts()
    valid_zones = zone_counts[zone_counts >= 2].index
    dataset = dataset[dataset["atm_or_branch_zone_id"].isin(valid_zones)].copy()

    print(f"[Dataset] Ready: {len(dataset)} samples across {dataset['target_district'].nunique()} target districts & {len(valid_zones)} zones.")

    # 4. Feature Encoding
    cat_dummies = pd.get_dummies(dataset["crime_category"], prefix="cat", drop_first=False)
    victim_dummies = pd.get_dummies(dataset["victim_district"], prefix="vic", drop_first=False)

    numeric_cols = [
        "amount_inr", "fan_in_count", "fan_out_count", "max_hop_depth",
        "tx_count", "total_chain_amount_inr", "interbank_hop_count", "account_age_days"
    ]

    X = pd.concat([dataset[numeric_cols], cat_dummies, victim_dummies], axis=1)
    feature_cols = X.columns.tolist()

    # Target 1: Destination District & Zone IDs
    le_district = LabelEncoder()
    y_dist = le_district.fit_transform(dataset["target_district"])

    le_zone = LabelEncoder()
    y_zone = le_zone.fit_transform(dataset["atm_or_branch_zone_id"])

    # Target 2: Time-to-Withdrawal (minutes)
    y_time = dataset["minutes_from_last_credit"].values.astype(float)

    # Train / Test Split
    X_train, X_test, y_dist_train, y_dist_test, y_zone_train, y_zone_test, y_time_train, y_time_test = train_test_split(
        X, y_dist, y_zone, y_time, test_size=0.18, random_state=42, stratify=y_dist
    )

    print(f"[Split] Train size: {len(X_train)} | Test size: {len(X_test)}")

    # 5. Train Spatial District & Zone Classifier (XGBoost / Random Forest)
    if XGB_AVAILABLE:
        print("[Model] Training Spatial District Destination Classifier (XGBoost)...")
        clf_dist = xgb.XGBClassifier(
            n_estimators=140,
            learning_rate=0.06,
            max_depth=5,
            subsample=0.85,
            random_state=42,
            eval_metric="mlogloss"
        )
    else:
        print("[Model] Training Spatial District Destination Classifier (Random Forest)...")
        clf_dist = RandomForestClassifier(n_estimators=150, max_depth=8, random_state=42)

    clf_dist.fit(X_train, y_dist_train)

    # Evaluate District Predictions
    y_pred_dist = clf_dist.predict(X_test)
    y_pred_dist_proba = clf_dist.predict_proba(X_test)

    dist_acc = float(accuracy_score(y_dist_test, y_pred_dist))
    dist_top3_acc = float(top_k_accuracy_score(y_dist_test, y_pred_dist_proba, k=min(3, len(le_district.classes_))))

    print("\n" + "=" * 45)
    print("      SPATIAL DESTINATION ACCURACY")
    print("=" * 45)
    print(f"  Exact District Prediction Accuracy: {dist_acc*100:.2f}%")
    print(f"  Top-3 Candidate District Match:     {dist_top3_acc*100:.2f}%")
    print("=" * 45)

    # 6. Train Time-to-Cashout Regressor
    print("\n[Model] Training Gradient Boosting Time-to-Cashout Window Regressor...")
    reg_time = GradientBoostingRegressor(n_estimators=120, learning_rate=0.05, max_depth=4, random_state=42)
    reg_time.fit(X_train, y_time_train)

    time_mae = float(mean_absolute_error(y_time_test, reg_time.predict(X_test)))
    print(f"  Time Prediction Mean Absolute Error: {time_mae:.2f} minutes")

    # 7. Save Models and Metadata
    bundle = {
        "district_classifier": clf_dist,
        "time_regressor": reg_time,
        "district_encoder": le_district,
        "zone_encoder": le_zone,
        "feature_columns": feature_cols,
        "district_classes": le_district.classes_.tolist(),
        "zone_classes": le_zone.classes_.tolist()
    }

    model_path = os.path.join(output_dir, "vigil_destination_model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(bundle, f)
    print(f"\n[Saved Artifact] Model bundle -> {model_path}")

    # Build District Coordinates Map
    district_coords = {}
    for dname in le_district.classes_:
        # Find zone matching this district
        matching = [z for z in zone_meta.values() if z.get("district", "").lower() == dname.lower()]
        if matching:
            district_coords[dname] = {
                "district": dname,
                "state": matching[0]["state"],
                "latitude": matching[0]["latitude"],
                "longitude": matching[0]["longitude"]
            }
        else:
            district_coords[dname] = {
                "district": dname,
                "state": "Eastern Cybercrime Hub",
                "latitude": 22.5726 + np.random.uniform(-0.5, 0.5),
                "longitude": 88.3639 + np.random.uniform(-0.5, 0.5)
            }

    meta_payload = {
        "model_type": "Spatial District Destination XGBoost + Cashout Window Regressor",
        "district_accuracy": dist_acc,
        "top3_district_accuracy": dist_top3_acc,
        "time_mae_minutes": round(time_mae, 1),
        "district_coordinates": district_coords
    }

    meta_path = os.path.join(output_dir, "destination_zones_meta.json")
    with open(meta_path, "w") as f:
        json.dump(meta_payload, f, indent=2)
    print(f"[Saved Artifact] District metadata -> {meta_path}")
    print("=" * 65)

if __name__ == "__main__":
    curr = os.path.dirname(os.path.abspath(__file__))
    root = os.path.abspath(os.path.join(curr, ".."))
    data_p = os.path.join(root, "datasets")
    train_destination_model(data_p, curr)
