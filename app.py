from flask import Flask, request, jsonify, send_file
from flask_pymongo import PyMongo
from flask_cors import CORS
import pickle
import os
import numpy as np
import pandas as pd
from bson.objectid import ObjectId
from datetime import datetime
from scipy.stats import zscore
from sklearn.cluster import KMeans
import matplotlib.pyplot as plt
import io
import base64
from mlxtend.frequent_patterns import apriori, association_rules
import json

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])

# MongoDB connection
app.config["MONGO_URI"] = "mongodb://localhost:27017/water_quality_db"
mongo = PyMongo(app)
water_quality_collection = mongo.db.water_quality_data

# Load trained models
regression_model = pickle.load(open("bacteria_regressor.pkl", "rb"))
imputer = pickle.load(open("imputer.pkl", "rb"))
scaler = pickle.load(open("scaler.pkl", "rb"))
label_encoder = pickle.load(open("label_encoder.pkl", "rb"))
# Water body bacteria thresholds
bacteria_thresholds = {
    "Ocean": 1000,
    "River": 2000,
    "Lake": 1200,
    "Reservoir": 1500,
    "Pond": 2500
}

feature_names = [
    "water_body_encoded", "ph", "turbidity_ntu", "temperature_c", "dissolved_oxygen_mgl",
    "conductivity_us", "organic_carbon_mgl", "ammonia_mgl", "nitrates_mgl",
    "nitrites_mgl", "sulfate_mgl", "solids_ppm"
]


@app.route("/visualize-potability", methods=["GET"])
def visualize_potability():
    safe_count = mongo.db.analysis_logs.count_documents({"potability": 1})
    unsafe_count = mongo.db.analysis_logs.count_documents({"potability": 0})

    # Create a bar chart for potability
    labels = ['Safe Water', 'Unsafe Water']
    values = [safe_count, unsafe_count]

    fig, ax = plt.subplots()
    ax.bar(labels, values, color=['green', 'red'])
    ax.set_xlabel('Water Potability')
    ax.set_ylabel('Number of Samples')
    ax.set_title('Water Potability Overview')

    # Save it to a BytesIO object to return as an image
    img = io.BytesIO()
    plt.savefig(img, format='png')
    img.seek(0)

    # Encode image to base64
    img_base64 = base64.b64encode(img.getvalue()).decode('utf-8')
    plt.close(fig)  # Close the plot to free resources

    return jsonify({"image": img_base64})

@app.route("/upload-batch-analyze", methods=["POST"])
def upload_batch_analyze():
    file = request.files['file']
    df = pd.read_csv(file)

    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_").str.replace("(", "").str.replace(")", "")
    df["water_body_encoded"] = label_encoder.transform(df["water_body"])

    features = [
        "water_body_encoded", "ph", "turbidity_ntu", "temperature_c", "dissolved_oxygen_mgl",
        "conductivity_us", "organic_carbon_mgl", "ammonia_mgl", "nitrates_mgl",
        "nitrites_mgl", "sulfate_mgl", "solids_ppm"
    ]

    X = df[features]
    X_imputed = imputer.transform(X)
    X_scaled = scaler.transform(X_imputed)

    df["predicted_bacteria"] = regression_model.predict(X_scaled)
    df["potability"] = df.apply(
        lambda row: int(row["predicted_bacteria"] <= bacteria_thresholds.get(row["water_body"], 2000)), axis=1
    )

    output_dir = "uploads"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "processed_upload.csv")
    df.to_csv(output_path, index=False)  # ✅ <-- This line was missing

    body_counts = df["water_body"].value_counts().to_dict()
    potability_counts = df["potability"].value_counts().rename({1: "Potable", 0: "Non-Potable"}).to_dict()

    return jsonify({
        "download_url": "/files/processed_upload.csv",
        "summary": {
            "water_bodies": body_counts,
            "potability": potability_counts
        }
    })

@app.route("/files/<filename>")
def download_file(filename):
    return send_file(os.path.join("uploads", filename), as_attachment=True)

# Route to generate Harmful Bacteria Bar Chart
@app.route("/visualize-harmful-bacteria", methods=["GET"])
def visualize_harmful_bacteria():
    harmful_count = mongo.db.analysis_logs.count_documents({"bacteria_harmful": 1})
    safe_count = mongo.db.analysis_logs.count_documents({"bacteria_harmful": 0})

    # Create a bar chart for harmful bacteria
    labels = ['Harmful Bacteria', 'Safe Samples']
    values = [harmful_count, safe_count]

    fig, ax = plt.subplots()
    ax.bar(labels, values, color=['red', 'green'])
    ax.set_xlabel('Bacteria Presence')
    ax.set_ylabel('Number of Samples')
    ax.set_title('Harmful Bacteria Overview')

    # Save it to a BytesIO object to return as an image
    img = io.BytesIO()
    plt.savefig(img, format='png')
    img.seek(0)

    # Encode image to base64
    img_base64 = base64.b64encode(img.getvalue()).decode('utf-8')
    plt.close(fig)  # Close the plot to free resources

    return jsonify({"image": img_base64})

@app.route("/association-columns", methods=["POST"])
def get_columns_for_association():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file uploaded"}), 400
    try:
        df = pd.read_csv(file)
        return jsonify({"columns": df.columns.tolist()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
   
@app.route("/association", methods=["POST"])
def association_rules_custom():
    try:
        file = request.files.get("file")
        columns_raw = request.form.get("columns")
        
        if not file or not columns_raw:
            return jsonify({"error": "Missing file or selected columns"}), 400
            
        selected_columns = json.loads(columns_raw)
        print(f"Selected columns: {selected_columns}")
        
        df = pd.read_csv(file)
        print(f"DataFrame shape: {df.shape}")
        
        # Ensure selected columns exist
        if not all(col in df.columns for col in selected_columns):
            missing = [col for col in selected_columns if col not in df.columns]
            return jsonify({"error": f"Columns not found: {missing}"}), 400
            
        df = df[selected_columns]
        print(f"After selecting columns, shape: {df.shape}")
        
        # Convert numerical to binary (Low/High) via quantile binning
        for col in df.columns:
            if pd.api.types.is_numeric_dtype(df[col]):
                try:
                    df[col] = pd.qcut(df[col], q=2, duplicates='drop', labels=[f"Low_{col}", f"High_{col}"])
                    print(f"Binned column {col}")
                except Exception as e:
                    print(f"Error binning column {col}: {str(e)}")
                    df[col] = f"Unknown_{col}"
        
        # Print value counts for debugging
        for col in df.columns:
            print(f"Values in {col}: {df[col].value_counts().to_dict()}")
            
        df_encoded = pd.get_dummies(df)
        print(f"One-hot encoded shape: {df_encoded.shape}")
        print(f"Encoded columns: {df_encoded.columns.tolist()[:10]}...")
        
        # Lower min_support if needed
        min_support = 0.1
        print(f"Running apriori with min_support={min_support}")
        frequent_items = apriori(df_encoded, min_support=min_support, use_colnames=True)
        
        print(f"Frequent itemsets found: {len(frequent_items)}")
        if frequent_items.empty:
            return jsonify({"rules": [], "message": "No frequent itemsets found with current support threshold"})
            
        # Lower confidence threshold if needed
        confidence_threshold = 0.3
        print(f"Generating rules with min confidence={confidence_threshold}")
        rules = association_rules(frequent_items, metric="confidence", min_threshold=confidence_threshold)
        
        print(f"Association rules found: {len(rules)}")
        if rules.empty:
            return jsonify({"rules": [], "message": "No rules found with current confidence threshold"})
            
        rules["antecedents"] = rules["antecedents"].apply(lambda x: list(x))
        rules["consequents"] = rules["consequents"].apply(lambda x: list(x))
        
        results = rules[["antecedents", "consequents", "support", "confidence", "lift"]].to_dict(orient="records")
        print(f"Returning {len(results)} rules")
        return jsonify({"rules": results})
        
    except Exception as e:
        import traceback
        print(f"Error in association rules: {str(e)}")
        print(traceback.format_exc())
        return jsonify({"error": str(e)}), 500

# Route to generate Water Body Type Pie Chart
@app.route("/visualize-water-type", methods=["GET"])
def visualize_water_type():
    water_bodies = mongo.db.analysis_logs.aggregate([
        {"$group": {"_id": "$water_body", "count": {"$sum": 1}}}
    ])
    
    water_bodies_data = [{"name": wb["_id"], "value": wb["count"]} for wb in water_bodies]
    labels = [data["name"] for data in water_bodies_data]
    values = [data["value"] for data in water_bodies_data]

    # Create a pie chart for water types
    fig, ax = plt.subplots()
    ax.pie(values, labels=labels, autopct='%1.1f%%', startangle=90, colors=['#66b3ff', '#99ff99', '#ff6666', '#ffcc99', '#ffb3e6'])
    ax.set_title('Water Body Type Distribution')

    # Save it to a BytesIO object to return as an image
    img = io.BytesIO()
    plt.savefig(img, format='png')
    img.seek(0)

    # Encode image to base64
    img_base64 = base64.b64encode(img.getvalue()).decode('utf-8')
    plt.close(fig)  # Close the plot to free resources

    return jsonify({"image": img_base64})
    
@app.route("/login-user", methods=["POST"])
def login_user():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    user = mongo.db.users.find_one({"username": username, "password": password})
    if user:
        return jsonify({"success": True})
    return jsonify({"success": False, "message": "Invalid username or password"}), 401

@app.route("/dev-auth", methods=["POST"])
def dev_auth():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if username == "admin" and password == "securepass":
        return jsonify({"success": True})
    else:
        return jsonify({"success": False}), 401

@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Water Quality API is running!"})

@app.route("/bacteria-stats", methods=["GET"])
def bacteria_stats():
    harmful_count = mongo.db.analysis_logs.count_documents({"bacteria_harmful": 1})
    safe_count = mongo.db.analysis_logs.count_documents({"bacteria_harmful": 0})
    return jsonify({"harmful": harmful_count, "safe": safe_count})

@app.route("/water-body-summary", methods=["GET"])
def water_body_summary():
    water_bodies = mongo.db.analysis_logs.aggregate([
        {"$group": {"_id": "$water_body", "count": {"$sum": 1}}}
    ])
    summary = [{"name": wb["_id"], "value": wb["count"]} for wb in water_bodies]
    return jsonify(summary)

@app.route("/get-water-data", methods=["GET"])
def get_water_data():
    data = list(water_quality_collection.find({}, {"_id": 0}))
    return jsonify(data)

@app.route("/get-all-water-data", methods=["GET"])
def get_all_water_data():
    data = list(water_quality_collection.find({}, {"_id": 1, "water_body": 1, "pH": 1, "turbidity": 1, "temperature": 1}))
    for item in data:
        item["_id"] = str(item["_id"])
    return jsonify(data)

@app.route("/add-water-data", methods=["POST"])
def add_water_data():
    try:
        data = request.json
        print("Received Data:", data)  # 🔍 Log the incoming payload
        mongo.db.water_quality_data.insert_one(data)
        return jsonify({"message": "Data added successfully!"}),200
    except Exception as e:
        print("Error adding data:", e)  # 🔥 Print the exact error
        return jsonify({"error": str(e)}), 500

@app.route("/update-water-data/<id>", methods=["PUT"])
def update_water_data(id):
    new_data = request.json
    result = water_quality_collection.update_one({"_id": ObjectId(id)}, {"$set": new_data})
    return jsonify({"message": "Updated successfully" if result.modified_count else "No changes made"})

@app.route("/delete-water-data/<id>", methods=["DELETE"])
def delete_water_data(id):
    result = water_quality_collection.delete_one({"_id": ObjectId(id)})
    if result.deleted_count:
        return jsonify({"message": "Deleted successfully"}), 200
    else:
        return jsonify({"message": "Data not found"}), 404
    
@app.route("/register-user", methods=["POST"])
def register_user():
    data = request.json
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not username or not password or not email:
        return jsonify({"success": False, "message": "All fields are required"}), 400

    # Check if user already exists
    if mongo.db.users.find_one({"username": username}):
        return jsonify({"success": False, "message": "Username already exists"}), 409

    # Insert user into MongoDB
    mongo.db.users.insert_one({
        "username": username,
        "email": email,
        "password": password  # 🛑 plain text for now — hash later
    })

    return jsonify({"success": True, "message": "User registered successfully!"})


@app.route("/load-data", methods=["POST"])
def load_data():
    df = pd.read_csv("water_quality.csv")
    df.columns = df.columns.str.lower()
    data = df.to_dict(orient="records")
    water_quality_collection.insert_many(data)
    return jsonify({"message": "Data successfully loaded into MongoDB"})

@app.route("/predict-bacteria", methods=["POST"])
def predict_bacteria():
    data = request.json
    input_df = pd.DataFrame([data["features"]], columns=feature_names)
    input_scaled = scaler.transform(imputer.transform(input_df))
    predicted_bacteria = regression_model.predict(input_scaled)[0]
    return jsonify({"predicted_bacteria": predicted_bacteria})


@app.route("/predict-potability", methods=["POST"])
def predict_potability():
    data = request.json
    water_body = data.get("water_body", "Unknown")
    threshold = bacteria_thresholds.get(water_body, 2000)

    input_df = pd.DataFrame([data["features"]], columns=feature_names)
    features_scaled = scaler.transform(imputer.transform(input_df))
    predicted_bacteria = regression_model.predict(features_scaled)[0]
    potability = 0 if predicted_bacteria > threshold else 1
    return jsonify({"potability": potability})




@app.route("/predict-cluster", methods=["POST"])
def predict_cluster():
    try:
        # Expected input features from frontend
        feature_names = [
            "ph", "turbidity_ntu", "temperature_c", "dissolved_oxygen_mgl",
            "conductivity_us", "organic_carbon_mgl", "ammonia_mgl", "nitrates_mgl",
            "nitrites_mgl", "sulfate_mgl", "solids_ppm"
        ]

        # Load the dataset and clean column names
        df = pd.read_csv("water_quality.csv")
        df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_").str.replace("(", "").str.replace(")", "")
        
        # Keep only relevant features
        df = df[feature_names].dropna()

        # Read user input from request
        input_features = request.json.get("features")
        if not input_features or len(input_features) != len(feature_names):
            return jsonify({"error": "Invalid feature input"}), 400

        # Append input to dataset for clustering
        input_df = pd.DataFrame([input_features], columns=feature_names)
        df_with_input = pd.concat([df, input_df], ignore_index=True)

        # Perform clustering
        kmeans = KMeans(n_clusters=5, random_state=42, n_init="auto")
        clusters = kmeans.fit_predict(df_with_input)

        # Return the cluster label of the last (input) row
        return jsonify({"cluster": int(clusters[-1])})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


from flask import request, jsonify
import pandas as pd
from sklearn.cluster import KMeans

@app.route("/upload-cluster", methods=["POST"])
def upload_cluster():
    try:
        # Define expected feature names
        feature_names = [
            "ph", "turbidity_ntu", "temperature_c", "dissolved_oxygen_mgl",
            "conductivity_us", "organic_carbon_mgl", "ammonia_mgl", "nitrates_mgl",
            "nitrites_mgl", "sulfate_mgl", "solids_ppm"
        ]

        # Check for uploaded file
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
        
        file = request.files["file"]
        if not file.filename.endswith(".csv"):
            return jsonify({"error": "Only CSV files are accepted"}), 400

        # Read and clean the uploaded CSV
        df = pd.read_csv(file)
        df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_").str.replace("(", "").str.replace(")", "")
        
        if not all(col in df.columns for col in feature_names):
            return jsonify({"error": "Missing required columns"}), 400

        # Filter and drop missing values
        df_filtered = df[feature_names].dropna()

        if df_filtered.empty:
            return jsonify({"error": "No valid rows after filtering"}), 400

        # Run clustering
        kmeans = KMeans(n_clusters=3, random_state=42, n_init="auto")
        clusters = kmeans.fit_predict(df_filtered)

        # Attach cluster labels to the original (cleaned) rows
        df_result = df_filtered.copy()
        df_result["cluster"] = clusters

        # Optional: return cluster distribution
        cluster_counts = df_result["cluster"].value_counts().sort_index().to_dict()

        return jsonify({
            "clusters": df_result["cluster"].tolist(),
            "cluster_summary": cluster_counts,
            "count": len(df_result)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/detect-outliers", methods=["POST"])
def detect_outliers():
    feature_names = [
        "ph", "turbidity_ntu", "temperature_c", "dissolved_oxygen_mgl",
        "conductivity_us", "organic_carbon_mgl", "ammonia_mgl",
        "nitrates_mgl", "nitrites_mgl", "sulfate_mgl", "solids_ppm"
    ]

    df = pd.read_csv("water_quality.csv")
    df.columns = (
        df.columns.str.strip().str.lower().str.replace(" ", "_")
        .str.replace("(", "", regex=False).str.replace(")", "", regex=False)
    )

    features_df = df[feature_names].dropna()

    input_df = pd.DataFrame([request.json["features"]], columns=feature_names)
    z_scores = np.abs((input_df.values - features_df.mean().values) / features_df.std().values)
    is_outlier = (z_scores > 3).sum() >= 2

    return jsonify({"outlier": bool(is_outlier)})




@app.route("/full-analysis", methods=["POST"])
def full_analysis():
    data = request.json
    water_body = data.get("water_body", "Unknown")
    input_df = pd.DataFrame([data["features"]], columns=feature_names)
    features_scaled = scaler.transform(imputer.transform(input_df))
    predicted_bacteria = regression_model.predict(features_scaled)[0]
    threshold = bacteria_thresholds.get(water_body, 2000)
    bacteria_harmful = int(predicted_bacteria > threshold)
    potability = 0 if bacteria_harmful else 1

    log_entry = {
        "features": data["features"],
        "water_body": water_body,
        "predicted_bacteria": predicted_bacteria,
        "bacteria_harmful": bacteria_harmful,
        "potability": potability,
        "timestamp": datetime.now().isoformat()
    }
    mongo.db.analysis_logs.insert_one(log_entry)
    print(f"[DEBUG] Water Body: {water_body}")
    print(f"[DEBUG] Threshold Used: {threshold}")
    print(f"[DEBUG] Predicted Bacteria: {predicted_bacteria}")
    print(f"[DEBUG] Harmful: {bacteria_harmful}")
    print(f"[DEBUG] Final Potability: {potability}")

    return jsonify({
        "predicted_bacteria": predicted_bacteria,
        "bacteria_harmful": bacteria_harmful,
        "potability": potability
    })

@app.route("/log-analysis", methods=["POST"])
def log_analysis():
    data = request.json
    mongo.db.analysis_logs.insert_one(data)
    return jsonify({"message": "Analysis logged successfully!"})

@app.route("/log-bacteria-file-analysis", methods=["POST"])
def log_bacteria_file_analysis():
    data = request.json
    mongo.db.bacteria_logs.insert_one(data)
    return jsonify({"message": "File analysis logged successfully"})

@app.route("/user-dashboard-summary", methods=["GET"])
def user_dashboard_summary():
    # Count safe and unsafe samples
    safe = mongo.db.analysis_logs.count_documents({"potability": 1})
    unsafe = mongo.db.analysis_logs.count_documents({"potability": 0})
    total = safe + unsafe

    # Find harmful bacteria entries
    harmful_entries = mongo.db.analysis_logs.find({"bacteria_harmful": 1}, {"predicted_bacteria": 1})
    
    # Create a unique set of harmful bacteria types (optional: rounding to integers if needed)
    harmful_bacteria = set()
    for entry in harmful_entries:
        predicted_bacteria = entry.get("predicted_bacteria")
        if predicted_bacteria is not None:
            harmful_bacteria.add(round(predicted_bacteria, 2))  # 2 decimal points for clarity

    # Convert set to sorted list
    harmful_bacteria_list = sorted(list(harmful_bacteria))

    return jsonify({
        "total": total,
        "safe": safe,
        "unsafe": unsafe,
        "harmful_bacteria": harmful_bacteria_list
    })


if __name__ == "__main__":
    app.run(debug=True)
