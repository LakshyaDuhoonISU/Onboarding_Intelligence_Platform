"""
trainModel.py
Purpose: Train a Logistic Regression model to predict whether a user will
         complete onboarding (reach payment_completed).

How it works:
  1. Reads user-level dataset from temp/dataset.json (written by Node.js)
  2. Encodes categorical features using one-hot encoding (pd.get_dummies)
  3. Splits data 80% train / 20% test
  4. Trains a Logistic Regression model
  5. Evaluates model: accuracy, precision, recall, F1, ROC AUC
  6. Extracts feature importance from model coefficients
  7. Saves model.pkl, encoder.pkl (column list), metrics.json

Input:  backend/temp/dataset.json
Output: backend/ml/model.pkl, backend/ml/encoder.pkl, backend/ml/metrics.json

Usage:
  python3 backend/ml/trainModel.py
"""

import sys
import json
import os
import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
)
import joblib

# ──────────────────────────────────────────────────────────────
# Paths (all relative to the backend/ directory)
# ──────────────────────────────────────────────────────────────

# Get the directory where this script lives (backend/ml/)
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(SCRIPT_DIR)

DATASET_PATH = os.path.join(BACKEND_DIR, "temp", "dataset.json")
MODEL_PATH   = os.path.join(SCRIPT_DIR, "model.pkl")
ENCODER_PATH = os.path.join(SCRIPT_DIR, "encoder.pkl")   # Saves the column list (not a real encoder)
METRICS_PATH = os.path.join(SCRIPT_DIR, "metrics.json")

# The feature columns we use for prediction
# We deliberately exclude timestamps — keeping the model simple and explainable
FEATURE_COLS = ["device", "browser", "country", "trafficSource", "planType"]

# The target column: 1 = completed onboarding, 0 = dropped off
TARGET_COL = "completedOnboarding"


def load_dataset():
    """
    Step 1: Load the dataset from temp/dataset.json.
    Each row represents one user with their features and whether they completed onboarding.
    """
    if not os.path.exists(DATASET_PATH):
        print(json.dumps({"error": f"Dataset file not found at {DATASET_PATH}"}))
        sys.exit(1)

    with open(DATASET_PATH, "r") as f:
        data = json.load(f)

    if len(data) == 0:
        print(json.dumps({"error": "Dataset is empty. Upload data first."}))
        sys.exit(1)

    df = pd.DataFrame(data)
    print(f"[trainModel] Loaded {len(df)} user records", file=sys.stderr)
    return df


def engineer_features(df):
    """
    Step 2: Feature Engineering.
    Convert categorical columns to numeric using one-hot encoding.

    Example:
      device='mobile' → device_mobile=1, device_desktop=0
      planType='Free' → planType_Free=1, planType_Premium=0

    Why one-hot encoding?
      Logistic Regression needs numeric input. 
      One-hot encoding treats each category as a separate yes/no feature,
      which avoids imposing artificial ordering on categories.
    """
    # Fill any missing values with "Unknown" so we don't lose rows
    for col in FEATURE_COLS:
        if col in df.columns:
            df[col] = df[col].fillna("Unknown").astype(str)
        else:
            df[col] = "Unknown"

    # One-hot encode all feature columns at once
    # drop_first=False keeps all categories for explainability
    X = pd.get_dummies(df[FEATURE_COLS], drop_first=False)

    # Save the column list — this is our "encoder"
    # At prediction time, we recreate the same columns in the same order
    column_list = list(X.columns)

    print(f"[trainModel] Feature engineering: {len(column_list)} binary features created", file=sys.stderr)
    return X, column_list


def train_and_evaluate(X, y):
    """
    Step 3 & 4: Split data and train Logistic Regression.

    Why Logistic Regression?
      - Produces probability outputs (0 to 1) — great for risk scoring
      - Highly interpretable — coefficients tell us which features matter most
      - Fast to train — works on small datasets like ours
      - Easy to explain in interviews
    """
    # Step 3: 80/20 train/test split
    # random_state=42 makes the split reproducible (same split every run)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    print(f"[trainModel] Training: {len(X_train)} samples | Testing: {len(X_test)} samples", file=sys.stderr)

    # Step 4: Train Logistic Regression
    # max_iter=1000: allows enough iterations for the model to converge
    # C=1.0: regularization strength (default — prevents overfitting)
    model = LogisticRegression(max_iter=1000, C=1.0, random_state=42)
    model.fit(X_train, y_train)
    print(f"[trainModel] Model trained successfully", file=sys.stderr)

    # Step 5: Evaluate on the test set
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]  # Probability of class 1 (completed)

    accuracy  = round(accuracy_score(y_test, y_pred), 4)
    precision = round(precision_score(y_test, y_pred, zero_division=0), 4)
    recall    = round(recall_score(y_test, y_pred, zero_division=0), 4)
    f1        = round(f1_score(y_test, y_pred, zero_division=0), 4)

    # ROC AUC: measures model's ability to distinguish completers from dropoffs
    # 0.5 = random guess, 1.0 = perfect
    try:
        roc_auc = round(roc_auc_score(y_test, y_prob), 4)
    except Exception:
        roc_auc = None

    print(f"[trainModel] Accuracy={accuracy}, F1={f1}, ROC AUC={roc_auc}", file=sys.stderr)
    return model, accuracy, precision, recall, f1, roc_auc


def extract_feature_importance(model, column_list):
    """
    Step 6: Extract feature importance from Logistic Regression coefficients.

    Each coefficient tells us how much a feature INCREASES or DECREASES
    the log-odds of completing onboarding.

    Positive coefficient → feature increases completion probability
    Negative coefficient → feature decreases completion probability
    """
    # model.coef_[0] contains one coefficient per feature column
    coefficients = model.coef_[0]

    features_with_importance = []
    for col, coef in zip(column_list, coefficients):
        features_with_importance.append({
            "feature": col,
            "coefficient": round(float(coef), 4),
            "impact": "positive" if coef > 0 else "negative"
        })

    # Sort by absolute coefficient value (most influential first)
    features_with_importance.sort(key=lambda x: abs(x["coefficient"]), reverse=True)

    # Return top 20 most influential features
    return features_with_importance[:20]


def save_artifacts(model, column_list, metrics_data):
    """
    Step 7: Save everything the prediction service needs.
    """
    joblib.dump(model, MODEL_PATH)
    joblib.dump(column_list, ENCODER_PATH)

    with open(METRICS_PATH, "w") as f:
        json.dump(metrics_data, f, indent=2)

    print(f"[trainModel] Artifacts saved to {SCRIPT_DIR}", file=sys.stderr)


def main():
    print("[trainModel] Starting model training...", file=sys.stderr)

    # 1. Load data
    df = load_dataset()

    # Validate required columns
    if TARGET_COL not in df.columns:
        print(json.dumps({"error": f"Missing '{TARGET_COL}' column in dataset"}))
        sys.exit(1)

    # 2. Feature engineering
    X, column_list = engineer_features(df)
    y = df[TARGET_COL].astype(int)

    # Check class balance — we need at least some of each class
    positive = int(y.sum())
    negative = int(len(y) - y.sum())
    print(f"[trainModel] Class balance: {positive} completed, {negative} dropped off", file=sys.stderr)

    if positive == 0 or negative == 0:
        print(json.dumps({"error": "Cannot train: all users have the same outcome. Need both completers and drop-offs."}))
        sys.exit(1)

    # 3 & 4. Train model
    model, accuracy, precision, recall, f1, roc_auc = train_and_evaluate(X, y)

    # 5. Feature importance
    feature_importance = extract_feature_importance(model, column_list)

    # 6. Compile metrics
    metrics_data = {
        "accuracy":           accuracy,
        "precision":          precision,
        "recall":             recall,
        "f1Score":            f1,
        "rocAuc":             roc_auc,
        "totalUsers":         len(df),
        "completedUsers":     positive,
        "droppedUsers":       negative,
        "featureImportance":  feature_importance
    }

    # 7. Save artifacts
    save_artifacts(model, column_list, metrics_data)

    # Output success as JSON to stdout (Node.js reads this)
    print(json.dumps({"success": True, "metrics": metrics_data}))


if __name__ == "__main__":
    main()
