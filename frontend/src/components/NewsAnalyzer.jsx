import React, { useState } from "react";
import { Spinner } from "react-bootstrap";

function NewsAnalyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeText = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);

    const response = await fetch("http://127.0.0.1:5000/analyze_text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await response.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="card shadow-lg mb-4">
      <div className="card-body">
        <h2 className="card-title text-primary mb-3">
          Analyze Custom News Text
        </h2>
        <textarea
          className="form-control mb-3"
          rows="4"
          placeholder="Paste your news text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn-success w-100 mb-3" onClick={analyzeText}>
          Analyze News
        </button>

        {loading && (
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <p>Analyzing...</p>
          </div>
        )}

        {result && (
          <div className="alert alert-info">
            <p>
              <b>Fake News Prediction:</b> {result.fake_label}
            </p>
            <p>
              <b>Confidence Score:</b> {result.fake_score}
            </p>
            <p>
              <b>Sentiment:</b> {result.sentiment}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default NewsAnalyzer;
