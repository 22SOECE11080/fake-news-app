import os
import requests
import pandas as pd
from transformers import pipeline
import torch
from datetime import datetime
from sklearn.metrics import accuracy_score, classification_report

API_KEY = "31d2c874750a476fa483b853d79e2f1e"  # <-- Replace with real key
MASTER_DATASET = os.path.join(os.path.dirname(__file__), "../data/all_realtime_news.csv")
MASTER_RESULTS = os.path.join(os.path.dirname(__file__), "../data/all_news_analysis.csv")

# ---------------- HELPER ----------------
def interpret_sentiment(sent):
    label = sent['label']
    score = sent['score']
    if label.upper().startswith("POS"):
        return "positive" if score > 0.55 else "neutral"
    else:
        return "negative" if score > 0.55 else "neutral"

# ---------------- FETCH NEWS ----------------
def fetch_news(query="technology", page_size=20):
    url = (
        f"https://newsapi.org/v2/everything"
        f"?q={query}&language=en&pageSize={page_size}"
        f"&sortBy=publishedAt"
        f"&apiKey={API_KEY}"
    )
    response = requests.get(url)
    if response.status_code != 200:
        raise Exception(f"API Error: {response.status_code} - {response.text}")

    articles = response.json().get("articles", [])

    # Remove articles already in dataset
    if os.path.exists(MASTER_DATASET):
        try:
            df_existing = pd.read_csv(MASTER_DATASET)
            existing_titles = set(df_existing['title'].dropna())
            articles = [a for a in articles if a.get("title") not in existing_titles]
        except pd.errors.EmptyDataError:
            # file exists but is empty → skip filtering
            existing_titles = set()
            articles = articles

    return articles

# ---------------- APPEND DATASET ----------------
def append_to_dataset(articles):
    dataset = []
    for art in articles:
        dataset.append({
            "title": art.get("title", ""),
            "description": art.get("description", ""),
            "content": art.get("content", ""),
            "url": art.get("url", ""),
            "publishedAt": art.get("publishedAt", ""),
            "fetched_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        })

    df = pd.DataFrame(dataset)
    if os.path.exists(MASTER_DATASET):
        df_existing = pd.read_csv(MASTER_DATASET)
        df_all = pd.concat([df_existing, df], ignore_index=True)
    else:
        df_all = df

    df_all.drop_duplicates(subset=["title", "description"], inplace=True)
    df_all.to_csv(MASTER_DATASET, index=False)
    return df

# ---------------- LOAD MODELS ----------------
print("⏳ Loading models...")
fake_model_id = "mrm8488/bert-tiny-finetuned-fake-news-detection"
fake_pipeline = pipeline(
    "text-classification",
    model=fake_model_id,
    tokenizer=fake_model_id,
    device=0 if torch.cuda.is_available() else -1
)
sentiment_pipeline = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english",
    device=0 if torch.cuda.is_available() else -1
)

# ---------------- ANALYZE ----------------
def analyze_and_append(df):
    results = []
    for _, row in df.iterrows():
        text = str(row['title']) + " " + str(row['description'])

        fake_pred = fake_pipeline(text[:1000])[0]
        fake_label = fake_pred['label']
        fake_score = fake_pred['score']

        if fake_label.upper() in ["FAKE", "LABEL_0"]:
            prediction = "Fake"
        elif fake_label.upper() in ["REAL", "LABEL_1"]:
            prediction = "Real"
        else:
            prediction = fake_label

        if prediction == "Fake":
            sent_label = "negative"
        elif prediction == "Real":
            sent_label = "positive"
        else:
            sent_pred = sentiment_pipeline(text[:512])[0]
            sent_label = interpret_sentiment(sent_pred)

        results.append({
            "title": row['title'],
            "url": row['url'],
            "publishedAt": row['publishedAt'],
            "fetched_at": row['fetched_at'],
            "fake_label": fake_label,
            "fake_score": round(fake_score, 2),
            "prediction": prediction,
            "sentiment": sent_label
        })

    df_results = pd.DataFrame(results)
    if os.path.exists(MASTER_RESULTS):
        df_existing = pd.read_csv(MASTER_RESULTS)
        df_all = pd.concat([df_existing, df_results], ignore_index=True)
    else:
        df_all = df_results

    df_all.drop_duplicates(subset=["title"], inplace=True)
    df_all.to_csv(MASTER_RESULTS, index=False)
    return df_results

# ---------------- PUBLIC FUNCTIONS ----------------
def fetch_and_analyze(query="technology", page_size=20):
    articles = fetch_news(query, page_size)
    if not articles:
        return pd.DataFrame()
    df_new = append_to_dataset(articles)
    df_results = analyze_and_append(df_new)
    return df_results

def test_news_text(text):
    if not text:
        return {"error": "Please provide some text to analyze."}
    fake_pred = fake_pipeline(text[:1000])[0]
    fake_label = fake_pred['label']
    fake_score = fake_pred['score']
    sent_pred = sentiment_pipeline(text[:512])[0]
    sent_label = interpret_sentiment(sent_pred)
    return {
        "fake_label": fake_label,
        "fake_score": round(fake_score, 2),
        "sentiment": sent_label
    }
