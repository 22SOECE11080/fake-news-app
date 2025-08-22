import React, { useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";

function NewsList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/analyze_news?topic=technology")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch data");
        }
        return res.json();
      })
      .then((data) => {
        setArticles(data.articles || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching articles:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="text-center my-4">
        <Spinner animation="border" variant="primary" />
        <p>⏳ Loading news...</p>
      </div>
    );

  if (error)
    return (
      <div className="alert alert-danger">❌ Failed to load news: {error}</div>
    );

  return (
    <div className="card shadow-lg">
      <div className="card-body">
        <h2 className="card-title text-primary mb-3">Latest Analyzed News</h2>
        {articles.length === 0 ? (
          <p className="text-muted">No articles found.</p>
        ) : (
          <ul className="list-group">
            {articles.map((a, index) => (
              <li
                key={index}
                className="list-group-item d-flex justify-content-between align-items-start"
              >
                <div>
                  <a href={a.url} target="_blank" rel="noreferrer">
                    {a.title}
                  </a>
                  <br />
                  <small className="text-muted">{a.sentiment}</small>
                </div>
                <span
                  className={`badge ${
                    a.prediction === "FAKE" ? "bg-danger" : "bg-success"
                  } rounded-pill`}
                >
                  {a.prediction}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default NewsList;
