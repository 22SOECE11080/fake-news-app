import NewsAnalyzer from "./components/NewsAnalyzer";
import NewsList from "./components/NewsList";

function App() {
  return (
    <div className="container py-4">
      <div className="text-center mb-4">
        <h1 className="fw-bold text-primary">📰 Fake News Detection</h1>
        <p className="text-muted">
          Enter text or check the latest news with AI-powered detection
        </p>
      </div>

      <NewsAnalyzer />
      <NewsList />
    </div>
  );
}

export default App;
