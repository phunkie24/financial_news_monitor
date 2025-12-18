# Databricks notebook source
"""Add more test data for demo"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from utils.db_manager import DatabaseManager
from datetime import datetime, timedelta
import random

db = DatabaseManager('sqlite:///financial_news.db')

# Add varied sentiment for demo
companies = ['Apple', 'Tesla', 'Microsoft', 'Amazon', 'Google', 'Meta']
sources = ['Reuters', 'Bloomberg', 'CNBC', 'TechCrunch']

print("Adding test scenarios...")

# Scenario 1: Apple with mixed news
for i in range(10):
    article = {
        'title': f'Apple {"launches new product" if i % 2 == 0 else "faces supply challenges"}',
        'content': f'Apple news article {i}',
        'url': f'https://example.com/apple-{i}',
        'source': {'name': random.choice(sources)},
        'publishedAt': (datetime.now() - timedelta(days=i)).isoformat()
    }
    aid = db.save_article(article)
    if aid:
        sentiment = 0.7 if i % 2 == 0 else -0.6
        db.save_mention(aid, 'Apple', sentiment)

# Scenario 2: Tesla with recent negative trend
for i in range(8):
    article = {
        'title': f'Tesla {"production numbers" if i > 5 else "stock drops"}',
        'content': f'Tesla news article {i}',
        'url': f'https://example.com/tesla-{i}',
        'source': {'name': random.choice(sources)},
        'publishedAt': (datetime.now() - timedelta(days=i)).isoformat()
    }
    aid = db.save_article(article)
    if aid:
        sentiment = 0.3 if i > 5 else -0.7
        db.save_mention(aid, 'Tesla', sentiment)

# Scenario 3: Microsoft steady positive
for i in range(6):
    article = {
        'title': f'Microsoft cloud growth continues quarter {i}',
        'content': f'Microsoft news article {i}',
        'url': f'https://example.com/msft-{i}',
        'source': {'name': random.choice(sources)},
        'publishedAt': (datetime.now() - timedelta(days=i*2)).isoformat()
    }
    aid = db.save_article(article)
    if aid:
        db.save_mention(aid, 'Microsoft', random.uniform(0.4, 0.8))

# Add a high-risk alert for demo
alert = {
    'company_name': 'Tesla',
    'alert_type': 'negative_news',
    'severity': 'high',
    'message': 'Multiple negative articles detected in last 24 hours'
}
db.save_alert(alert)

print("✅ Added test data!")
print("\n🎯 Try these companies in frontend:")
print("   • Apple (mixed sentiment)")
print("   • Tesla (negative trend - HIGH RISK)")
print("   • Microsoft (steady positive)")