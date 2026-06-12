"""
predict.py
Purpose: Load the trained model and make predictions for new users.

How it works:
  1. Reads input from a JSON file (path passed as argv[1])
  2. Loads model.pkl and encoder.pkl (column list) from backend/ml/
  3. One-hot encodes the input features to match training format
  4. Runs prediction: gets probability + risk level
  5. Outputs predictions as JSON array to stdout (Node.js reads this)

Input:  JSON file path containing array of user records
        Example: [{ "userId": "U001", "device": "mobile", "browser": "safari", ... }]

Output: JSON array to stdout
        Example: [{ "userId": "U001", "completionProbability": 0.23, "riskLevel": "High" }]

Usage:
  python3 backend/ml/predict.py backend/temp/batch_input.json
"""

import sys
import json
import os
import pandas as pd
import joblib

# ──────────────────────────────────────────────────────────────
# Paths
# ──────────────────────────────────────────────────────────────
SCRIPT_DIR   = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH   = os.path.join(SCRIPT_DIR, "model.pkl")
ENCODER_PATH = os.path.join(SCRIPT_DIR, "encoder.pkl")

# Feature columns — must match what was used in training
FEATURE_COLS = ["device", "browser", "country", "trafficSource", "planType"]


def classify_risk(probability):
    """
    Convert a probability score (0-1) into a human-readable risk level.

    0.00 - 0.30 → High Risk   (likely to drop off)
    0.30 - 0.70 → Medium Risk (uncertain)
    0.70 - 1.00 → Low Risk    (likely to complete)
    """
    if probability < 0.30:
        return "High"
    elif probability < 0.70:
        return "Medium"
    else:
        return "Low"


def load_model():
    """
    Load the trained model and the expected column list.
    The column list tells us which dummy columns the model was trained on.
    """
    if not os.path.exists(MODEL_PATH):
        print(json.dumps({"error": "Model not trained yet. Please train the model first."}))
        sys.exit(1)

    model = joblib.load(MODEL_PATH)
    column_list = joblib.load(ENCODER_PATH)
    return model, column_list


def encode_features(records, column_list):
    """
    Apply the same one-hot encoding that was used during training.

    Key step: reindex() fills in any missing columns with 0.
    This handles cases where a new user has a value not seen during training.
    (e.g., a new country the model never saw)
    """
    df = pd.DataFrame(records)

    # Fill missing feature values
    for col in FEATURE_COLS:
        if col in df.columns:
            df[col] = df[col].fillna("Unknown").astype(str)
        else:
            df[col] = "Unknown"

    # One-hot encode (same as training)
    X = pd.get_dummies(df[FEATURE_COLS], drop_first=False)

    # Align columns to match exactly what the model was trained on
    # - Missing columns (new categories) → filled with 0
    # - Extra columns (unknown categories) → dropped
    X = X.reindex(columns=column_list, fill_value=0)

    return X


def predict_batch(records, model, column_list):
    """
    Make predictions for a batch of users.
    Returns the original record with predictions appended.
    """
    X = encode_features(records, column_list)

    # predict_proba returns [[prob_class0, prob_class1], ...]
    # We want prob_class1 = probability of COMPLETING onboarding
    probabilities = model.predict_proba(X)[:, 1]

    results = []
    for i, record in enumerate(records):
        prob = float(round(probabilities[i], 4))
        results.append({
            "userId": record.get("userId", f"user_{i}"),
            "completionProbability": prob,
            "riskLevel": classify_risk(prob),
            # Keep original features for the high-risk table
            "device": record.get("device", "Unknown"),
            "browser": record.get("browser", "Unknown"),
            "country": record.get("country", "Unknown"),
            "trafficSource": record.get("trafficSource", "Unknown"),
            "planType": record.get("planType", "Unknown"),
        })

    return results


def main():
    # Validate command line argument
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: python3 predict.py <input_file.json>"}))
        sys.exit(1)

    input_file = sys.argv[1]

    if not os.path.exists(input_file):
        print(json.dumps({"error": f"Input file not found: {input_file}"}))
        sys.exit(1)

    # Load input data
    with open(input_file, "r") as f:
        records = json.load(f)

    if not isinstance(records, list):
        records = [records]  # Wrap single record in array

    if len(records) == 0:
        print(json.dumps([]))
        return

    # Load model
    model, column_list = load_model()

    # Make predictions
    results = predict_batch(records, model, column_list)

    # Output to stdout as JSON — Node.js reads this
    print(json.dumps(results))


if __name__ == "__main__":
    main()
