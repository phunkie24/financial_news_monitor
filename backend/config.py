import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
    DEBUG = os.getenv('FLASK_DEBUG', 'True') == 'True'
    DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///financial_news.db')
    NEWS_API_KEY = os.getenv('NEWS_API_KEY', '')
    SCRAPE_INTERVAL_MINUTES = int(os.getenv('SCRAPE_INTERVAL_MINUTES', 60))
    
    RSS_FEEDS = [
        'https://feeds.finance.yahoo.com/rss/2.0/headline',
        'https://techcrunch.com/feed/',
    ]
    
    SOURCE_CREDIBILITY = {
        'reuters': 1.0,
        'bloomberg': 1.0,
        'financial times': 0.95,
        'cnbc': 0.85,
        'default': 0.5
    }
    
    WEIGHTS = {
        'sentiment': 0.4,
        'frequency': 0.3,
        'recency': 0.2,
        'credibility': 0.1
    }
