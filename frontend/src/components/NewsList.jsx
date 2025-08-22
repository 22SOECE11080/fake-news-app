import React, { useEffect, useState } from "react";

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
        // Expecting backend returns { "articles": [...] }
        setArticles(data.articles || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching articles:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>⏳ Loading news...</p>;
  if (error) return <p style={{ color: "red" }}>❌ {error}</p>;

  return (
    <div>
      <h2>Latest Analyzed News</h2>
      {articles.length === 0 ? (
        <p>No articles found.</p>
      ) : (
        <ul>
          {articles.map((a, index) => (
            <li key={index}>
              <a href={a.url} target="_blank" rel="noreferrer">
                {a.title}
              </a>{" "}
              — <b>{a.prediction}</b> ({a.sentiment})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default NewsList;
