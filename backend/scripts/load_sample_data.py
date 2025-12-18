# Databricks notebook source
"""Load sample data into database"""
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import pandas as pd
from utils.db_manager import DatabaseManager

def load_sample_data():
    print("📥 Loading sample data into database...")
    
    db = DatabaseManager('sqlite:///financial_news.db')
    
    # Read CSV
    csv_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'sample_news_articles.csv')
    
    if not os.path.exists(csv_path):
        print(f"❌ File not found: {csv_path}")
        print("Run generate_sample_data.py first!")
        return
    
    df = pd.read_csv(csv_path)
    print(f"Found {len(df)} articles to load...")
    
    loaded = 0
    for _, row in df.iterrows():
        article = {
            'title': row['title'],
            'content': row['content'],
            'url': row['url'],
            'source': {'name': row['source_name']},
            'publishedAt': row['published_at']
        }
        
        article_id = db.save_article(article)
        if article_id:
            db.save_mention(
                article_id,
                row['company_mentioned'],
                row['sentiment_score']
            )
            loaded += 1
        
        if loaded % 100 == 0:
            print(f"Loaded {loaded} articles...")
    
    print(f"✅ Successfully loaded {loaded} articles into database!")

if __name__ == '__main__':
    load_sample_data()