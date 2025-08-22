from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from model.analyzer import fetch_and_analyze, test_news_text

app = Flask(__name__)
CORS(app)  # allow frontend access

@app.route("/analyze_text", methods=["POST"])
def analyze_text():
    data = request.json
    text = data.get("text", "")
    if not text:
        return jsonify({"error": "No text provided"}), 400
    result = test_news_text(text)
    return jsonify(result)

@app.route("/analyze_news", methods=["GET"])
def analyze_news():
    topic = request.args.get("topic", "technology")
    results = fetch_and_analyze(topic, page_size=5)
    if results.empty:
        return jsonify({"message": "No new articles"}), 200
    return jsonify(results.to_dict(orient="records"))

if __name__ == "__main__":
    app.run(debug=True, port=5000)
