from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import threading
import time
from datetime import datetime
import logging
import os

from config import Config
from models.sentiment import SentimentAnalyzer
from models.risk_scorer import RiskScorer
from utils.preprocessor import TextPreprocessor
from utils.db_manager import DatabaseManager
from scrapers.news_scraper import NewsScraper

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# Initialize components
sentiment_analyzer = SentimentAnalyzer()
risk_scorer = RiskScorer()
preprocessor = TextPreprocessor()
db_manager = DatabaseManager(Config.DATABASE_URL)
news_scraper = NewsScraper()

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'version': '1.0.0',
        'timestamp': datetime.utcnow().isoformat()
    })

@app.route('/api/companies', methods=['GET'])
def get_companies():
    try:
        limit = request.args.get('limit', 50, type=int)
        companies = db_manager.get_all_companies(limit=limit)
        return jsonify({'success': True, 'companies': companies})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/company/<company_name>', methods=['GET'])
def get_company_details(company_name):
    try:
        days = request.args.get('days', 7, type=int)
        articles = db_manager.get_company_articles(company_name, days)
        
        if not articles:
            return jsonify({
                'success': True,
                'company': company_name,
                'risk': {'overall_risk': 0, 'risk_level': 'UNKNOWN'},
                'timeline': [],
                'recent_articles': []
            })
        
        risk_data = risk_scorer.calculate_risk(company_name, articles, days)
        timeline = db_manager.get_sentiment_timeline(company_name, days)
        
        return jsonify({
            'success': True,
            'company': company_name,
            'risk': risk_data,
            'timeline': timeline,
            'recent_articles': articles[:10]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/search', methods=['GET'])
def search_companies():
    try:
        query = request.args.get('q', '')
        if len(query) < 2:
            return jsonify({'success': True, 'results': []})
        companies = db_manager.search_companies(query)
        return jsonify({'success': True, 'results': companies})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    try:
        limit = request.args.get('limit', 20, type=int)
        unread_only = request.args.get('unread', 'false').lower() == 'true'
        alerts = db_manager.get_alerts(limit, unread_only)
        return jsonify({'success': True, 'alerts': alerts})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    try:
        stats = {
            'total_companies': db_manager.count_companies(),
            'total_articles': db_manager.count_articles(),
            'high_risk_companies': db_manager.count_high_risk_companies(),
            'unread_alerts': db_manager.count_unread_alerts(),
        }
        return jsonify({'success': True, 'stats': stats})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

def scrape_news_task():
    while True:
        try:
            logger.info("Starting news scrape...")
            articles = news_scraper.scrape_all()
            
            for article in articles:
                article_id = db_manager.save_article(article)
                if not article_id:
                    continue
                
                # Extract company mentions (simplified)
                content = article.get('content', '')
                companies = extract_companies(content)
                
                for company in companies:
                    sentiment = sentiment_analyzer.analyze_context(content, company)
                    db_manager.save_mention(article_id, company, sentiment['compound'])
                    
                    if sentiment['compound'] < -0.5:
                        alert = {
                            'company_name': company,
                            'alert_type': 'negative_news',
                            'severity': 'high',
                            'message': f"Negative news: {article.get('title', '')}"
                        }
                        db_manager.save_alert(alert)
                        socketio.emit('new_alert', alert)
            
            logger.info(f"Processed {len(articles)} articles")
        except Exception as e:
            logger.error(f"Scrape error: {e}")
        
        time.sleep(Config.SCRAPE_INTERVAL_MINUTES * 60)

def extract_companies(text):
    """Simple company extraction"""
    companies = []
    known_companies = [
        'Apple', 'Microsoft', 'Google', 'Amazon', 'Tesla', 'Meta',
        'Netflix', 'Nvidia', 'Intel', 'AMD', 'JPMorgan', 'Goldman Sachs'
    ]
    for company in known_companies:
        if company in text:
            companies.append(company)
    return companies

if not app.debug or os.environ.get('WERKZEUG_RUN_MAIN') == 'true':
    scraper_thread = threading.Thread(target=scrape_news_task, daemon=True)
    scraper_thread.start()

@socketio.on('connect')
def handle_connect():
    emit('connection_response', {'status': 'connected'})

if __name__ == '__main__':
    socketio.run(app, debug=app.debug, host='0.0.0.0', port=5000)
