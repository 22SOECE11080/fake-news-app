import React, { useState } from "react";

function NewsAnalyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  const analyzeText = async () => {
    const response = await fetch("http://127.0.0.1:5000/analyze_text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await response.json();
    setResult(data);
  };

  return (
    <div>
      <h2>Analyze Custom News Text</h2>
      <textarea value={text} onChange={(e) => setText(e.target.value)} />
      <br />
      <button onClick={analyzeText}>Analyze</button>
      {result && (
        <div>
          <p>Fake News Prediction: {result.fake_label}</p>
          <p>Score: {result.fake_score}</p>
          <p>Sentiment: {result.sentiment}</p>
        </div>
      )}
    </div>
  );
}

export default NewsAnalyzer;
