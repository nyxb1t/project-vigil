"""
VIGIL Predictive Intelligence Platform
Feature Engineering Pipeline for Mule Detection & Spatio-Temporal Cash-Out Prediction
"""

import os
import math
import pandas as pd
import numpy as np
from typing import Dict, Tuple, List, Any

# Haversine distance helper
def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

class FeaturePipeline:
    def __init__(self, data_dir: str):
        self.data_dir = data_dir
        self.accounts_df = None
        self.complaints_df = None
        self.geo_df = None
        self.tx_edges_df = None
        self.withdrawals_df = None
        self.temporal_df = None
        self.lea_df = None
        self._load_datasets()

    def _load_datasets(self):
        try:
            self.accounts_df = pd.read_csv(os.path.join(self.data_dir, "accounts.csv"))
            self.complaints_df = pd.read_csv(os.path.join(self.data_dir, "complaints.csv"))
            self.geo_df = pd.read_csv(os.path.join(self.data_dir, "geospatial_master.csv"))
            self.tx_edges_df = pd.read_csv(os.path.join(self.data_dir, "transaction_edges.csv"))
            self.withdrawals_df = pd.read_csv(os.path.join(self.data_dir, "withdrawal_events.csv"))
            self.temporal_df = pd.read_csv(os.path.join(self.data_dir, "temporal_context.csv"))
            if os.path.exists(os.path.join(self.data_dir, "lea_response.csv")):
                self.lea_df = pd.read_csv(os.path.join(self.data_dir, "lea_response.csv"))
            print(f"[FeaturePipeline] Loaded datasets successfully from {self.data_dir}")
        except Exception as e:
            print(f"[FeaturePipeline] Error loading datasets: {e}")

    def build_case_features(self) -> pd.DataFrame:
        """
        Aggregates multi-hop transaction edges and account behavioral features across all complaints
        to produce a structured tabular dataset for XGBoost training and evaluation.
        """
        print("[FeaturePipeline] Engineering behavioral features across 5,000 complaint cases...")

        # 1. Transaction Graph Metrics per case in tx_edges
        tx_grouped = self.tx_edges_df.groupby("case_id")
        
        fan_in = tx_grouped["source_account_hash"].nunique().rename("fan_in_count")
        fan_out = tx_grouped["destination_account_hash"].nunique().rename("fan_out_count")
        total_hops = tx_grouped["hop_no"].max().rename("max_hop_depth")
        total_tx_count = tx_grouped["tx_id"].count().rename("tx_count")
        total_amount = tx_grouped["amount_inr"].sum().rename("total_chain_amount_inr")
        avg_hop_amount = tx_grouped["amount_inr"].mean().rename("avg_hop_amount_inr")
        dest_banks = tx_grouped["destination_bank_code"].nunique().rename("interbank_hop_count")

        tx_features = pd.concat([
            fan_in, fan_out, total_hops, total_tx_count, total_amount, avg_hop_amount, dest_banks
        ], axis=1).reset_index()

        # Terminal account metrics
        idx_max_hop = self.tx_edges_df.groupby("case_id")["hop_no"].idxmax()
        terminal_tx = self.tx_edges_df.loc[idx_max_hop, ["case_id", "destination_account_hash", "amount_inr"]].copy()
        
        account_age_map = self.accounts_df.set_index("account_hash")["account_age_days"].to_dict()
        is_mule_map = self.accounts_df.set_index("account_hash")["is_mule"].to_dict()

        terminal_tx["dest_account_age"] = terminal_tx["destination_account_hash"].map(account_age_map).fillna(180)
        terminal_tx["is_known_mule"] = terminal_tx["destination_account_hash"].map(is_mule_map).fillna(0)

        terminal_tx["dormancy_spike_score"] = np.where(
            terminal_tx["dest_account_age"] < 60,
            1.0 - (terminal_tx["dest_account_age"] / 100.0),
            0.15
        )

        tx_full = pd.merge(tx_features, terminal_tx[["case_id", "dest_account_age", "is_known_mule", "dormancy_spike_score"]], on="case_id", how="left")

        # 2. Merge with all Complaints
        complaints_sub = self.complaints_df[[
            "case_id", "crime_category", "amount_inr", "victim_district", "outcome", "is_synthetic_fraud"
        ]].copy()
        
        df = pd.merge(complaints_sub, tx_full, on="case_id", how="left")

        # Fill default values for complaints without explicit edge logging (baseline single-hop)
        df["fan_in_count"] = df["fan_in_count"].fillna(1)
        df["fan_out_count"] = df["fan_out_count"].fillna(1)
        df["max_hop_depth"] = df["max_hop_depth"].fillna(1)
        df["tx_count"] = df["tx_count"].fillna(1)
        df["total_chain_amount_inr"] = df["total_chain_amount_inr"].fillna(df["amount_inr"])
        df["avg_hop_amount_inr"] = df["avg_hop_amount_inr"].fillna(df["amount_inr"])
        df["interbank_hop_count"] = df["interbank_hop_count"].fillna(1)
        df["dest_account_age"] = df["dest_account_age"].fillna(180)
        df["is_known_mule"] = df["is_known_mule"].fillna(0).astype(int)
        df["dormancy_spike_score"] = df["dormancy_spike_score"].fillna(0.12)

        # 3. Target variable: Ground Truth Cashout Risk (1 = Cashout / Loss, 0 = Fully Saved / Intercepted)
        cashout_cases = set(self.withdrawals_df["case_id"].unique())
        df["target_cashout_risk"] = df.apply(
            lambda r: 1 if (r["case_id"] in cashout_cases or r["outcome"] in ["funds_lost", "funds_partially_saved"]) else 0,
            axis=1
        )

        # 4. Crime Category One-Hot Encoding
        category_dummies = pd.get_dummies(df["crime_category"], prefix="cat", drop_first=False)
        df = pd.concat([df, category_dummies], axis=1)

        print(f"[FeaturePipeline] Dataset ready: {df.shape[0]} cases with {df.shape[1]} columns. Positive cashout rate: {df['target_cashout_risk'].mean()*100:.1f}%")
        return df

    def extract_realtime_feature_vector(self, incident_data: Dict[str, Any], feature_columns: List[str]) -> pd.DataFrame:
        """
        Converts a real-time incoming incident dictionary into an XGBoost-compatible feature row matching trained columns.
        """
        fund_trail = incident_data.get("fundTrail", [])
        amount = float(incident_data.get("amount", incident_data.get("amountDefrauded", 150000)))
        category = incident_data.get("category", incident_data.get("crimeCategory", "Digital Arrest"))
        mule_account = incident_data.get("beneficiaryMule", {})

        fan_in = len(set([step.get("sourceAccount", "") for step in fund_trail if step.get("sourceAccount")])) or 1
        fan_out = len(set([step.get("destinationAccount", "") for step in fund_trail if step.get("destinationAccount")])) or 2
        max_hops = max([step.get("layer", 1) for step in fund_trail], default=2)
        tx_count = len(fund_trail) if fund_trail else 3

        account_age = float(mule_account.get("accountAgeDays", 28))
        dormancy_spike = 0.85 if account_age < 45 else 0.25

        row = {
            "fan_in_count": fan_in,
            "fan_out_count": fan_out,
            "max_hop_depth": max_hops,
            "tx_count": tx_count,
            "total_chain_amount_inr": amount * 1.05,
            "avg_hop_amount_inr": amount / max(1, max_hops),
            "interbank_hop_count": min(max_hops, 4),
            "amount_inr": amount,
            "dest_account_age": account_age,
            "is_known_mule": 1 if mule_account.get("isMuleClusterFlag") else 0,
            "dormancy_spike_score": dormancy_spike,
        }

        # Handle all expected category dummy columns
        for col in feature_columns:
            if col.startswith("cat_"):
                raw_cat_name = col[4:].lower()
                row[col] = 1 if raw_cat_name in category.lower() else 0

        df_row = pd.DataFrame([row])
        for col in feature_columns:
            if col not in df_row.columns:
                df_row[col] = 0
        return df_row[feature_columns]
