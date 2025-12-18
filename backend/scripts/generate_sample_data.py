# Databricks notebook source
"""Generate 1000 sample news articles"""
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import pandas as pd
import random
from datetime import datetime, timedelta
from faker import Faker

fake = Faker()

COMPANIES = [
    'Apple', 'Microsoft', 'Google', 'Amazon', 'Tesla', 'Meta',
    'Netflix', 'Nvidia', 'Intel', 'AMD', 'JPMorgan', 'Goldman Sachs',
    'Walmart', 'Target', 'Nike', 'Starbucks'
]

SOURCES = [
    {'name': 'Reuters', 'credibility': 1.0},
    {'name': 'Bloomberg', 'credibility': 1.0},
    {'name': 'CNBC', 'credibility': 0.85},
    {'name': 'TechCrunch', 'credibility': 0.80},
]

POSITIVE = [
    "{company} reports strong Q{q} earnings, beating expectations",
    "{company} stock surges on positive market outlook",
    "{company} announces innovative new product launch",
    "{company} expands operations with major partnership deal",
]

NEGATIVE = [
    "{company} faces regulatory scrutiny over practices",
    "{company} stock plummets on disappointing results",
    "{company} CEO steps down amid controversy",
    "{company} announces major layoffs affecting thousands",
]

NEUTRAL = [
    "{company} schedules quarterly earnings call",
    "{company} announces board meeting details",
    "{company} releases annual sustainability report",
    "{company} confirms attendance at industry conference",
]

def generate_articles(count=1000):
    articles = []
    end_date = datetime.now()
    start_date = end_date - timedelta(days=30)
    
    for i in range(count):
        company = random.choice(COMPANIES)
        source = random.choice(SOURCES)
        
        rand = random.random()
        if rand < 0.6:
            sentiment = 'neutral'
            sentiment_score = random.uniform(-0.05, 0.05)
            template = random.choice(NEUTRAL)
        elif rand < 0.85:
            sentiment = 'positive'
            sentiment_score = random.uniform(0.1, 0.9)
            template = random.choice(POSITIVE)
        else:
            sentiment = 'negative'
            sentiment_score = random.uniform(-0.9, -0.1)
            template = random.choice(NEGATIVE)
        
        title = template.format(company=company, q=random.randint(1, 4))
        content = f"{title}. {fake.paragraph(nb_sentences=5)}"
        
        days = random.randint(0, 30)
        pub_date = start_date + timedelta(days=days, seconds=random.randint(0, 86400))
        
        articles.append({
            'id': i + 1,
            'title': title,
            'content': content,
            'url': f'https://example.com/article-{i}',
            'source_name': source['name'],
            'source_credibility': source['credibility'],
            'published_at': pub_date.isoformat(),
            'company_mentioned': company,
            'sentiment_label': sentiment,
            'sentiment_score': round(sentiment_score, 4),
            'author': fake.name()
        })
    
    df = pd.DataFrame(articles)
    df = df.sort_values('published_at', ascending=False).reset_index(drop=True)
    return df

if __name__ == '__main__':
    print("📊 Generating 1000 sample articles...")
    
    # Create data directory if it doesn't exist
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    os.makedirs(data_dir, exist_ok=True)
    
    df = generate_articles(1000)
    output_file = os.path.join(data_dir, 'sample_news_articles.csv')
    df.to_csv(output_file, index=False)
    
    print(f"✅ Generated {len(df)} articles")
    print(f"📁 Saved to: {output_file}")
    print(f"\n📊 Statistics:")
    print(f"Companies: {df['company_mentioned'].nunique()}")
    print(f"Sources: {df['source_name'].nunique()}")
    print(f"\nSentiment Distribution:")
    print(df['sentiment_label'].value_counts())