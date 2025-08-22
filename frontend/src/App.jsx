import NewsAnalyzer from "./components/NewsAnalyzer";
import NewsList from "./components/NewsList";

function App() {
  return (
    <div className="App">
      <h1>📰 Fake News Detection</h1>
      <NewsAnalyzer />
      <NewsList />
    </div>
  );
}

export default App;
