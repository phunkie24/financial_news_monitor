from sqlalchemy import create_engine, func, Column, Integer, String, Float, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta

Base = declarative_base()

class NewsArticle(Base):
    __tablename__ = 'news_articles'
    id = Column(Integer, primary_key=True)
    title = Column(String(500))
    content = Column(Text)
    url = Column(String(500), unique=True)
    source = Column(String(200))
    published_at = Column(DateTime)
    scraped_at = Column(DateTime, default=datetime.utcnow)

class CompanyMention(Base):
    __tablename__ = 'company_mentions'
    id = Column(Integer, primary_key=True)
    article_id = Column(Integer)
    company_name = Column(String(200))
    sentiment_score = Column(Float)
    extracted_at = Column(DateTime, default=datetime.utcnow)

class Alert(Base):
    __tablename__ = 'alerts'
    id = Column(Integer, primary_key=True)
    company_name = Column(String(200))
    alert_type = Column(String(50))
    severity = Column(String(20))
    message = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_read = Column(Integer, default=0)

class DatabaseManager:
    def __init__(self, db_url):
        self.engine = create_engine(db_url)
        Base.metadata.create_all(self.engine)
        Session = sessionmaker(bind=self.engine)
        self.session = Session()
    
    def save_article(self, article):
        existing = self.session.query(NewsArticle).filter_by(url=article['url']).first()
        if existing:
            return existing.id
        
        try:
            pub_date = datetime.fromisoformat(article['publishedAt'].replace('Z', '+00:00'))
        except:
            pub_date = datetime.utcnow()
        
        new_article = NewsArticle(
            title=article.get('title', ''),
            content=article.get('content', article.get('description', '')),
            url=article['url'],
            source=article.get('source', {}).get('name', 'Unknown'),
            published_at=pub_date
        )
        self.session.add(new_article)
        self.session.commit()
        return new_article.id
    
    def save_mention(self, article_id, company_name, sentiment_score):
        mention = CompanyMention(
            article_id=article_id,
            company_name=company_name,
            sentiment_score=sentiment_score
        )
        self.session.add(mention)
        self.session.commit()
    
    def save_alert(self, alert):
        new_alert = Alert(**alert)
        self.session.add(new_alert)
        self.session.commit()
        return new_alert.id
    
    def get_all_companies(self, limit=50):
        companies = self.session.query(
            CompanyMention.company_name,
            func.count(CompanyMention.id).label('mention_count'),
            func.avg(CompanyMention.sentiment_score).label('avg_sentiment')
        ).group_by(CompanyMention.company_name).limit(limit).all()
        
        return [
            {
                'name': c.company_name,
                'mention_count': c.mention_count,
                'avg_sentiment': round(c.avg_sentiment, 3) if c.avg_sentiment else 0
            }
            for c in companies
        ]
    
    def get_company_articles(self, company_name, days=7):
        cutoff = datetime.now() - timedelta(days=days)
        mentions = self.session.query(CompanyMention, NewsArticle).join(
            NewsArticle, CompanyMention.article_id == NewsArticle.id
        ).filter(
            CompanyMention.company_name == company_name,
            NewsArticle.published_at >= cutoff
        ).all()
        
        return [
            {
                'title': a.title,
                'content': a.content,
                'url': a.url,
                'source': {'name': a.source},
                'publishedAt': a.published_at.isoformat(),
                'sentiment': m.sentiment_score
            }
            for m, a in mentions
        ]
    
    def get_sentiment_timeline(self, company_name, days=7):
        cutoff = datetime.now() - timedelta(days=days)
        timeline = self.session.query(
            func.date(NewsArticle.published_at).label('date'),
            func.avg(CompanyMention.sentiment_score).label('avg_sentiment')
        ).join(
            NewsArticle, CompanyMention.article_id == NewsArticle.id
        ).filter(
            CompanyMention.company_name == company_name,
            NewsArticle.published_at >= cutoff
        ).group_by(func.date(NewsArticle.published_at)).all()
        
        return [
            {'date': str(t.date), 'sentiment': round(t.avg_sentiment, 3)}
            for t in timeline
        ]
    
    def search_companies(self, query):
        companies = self.session.query(CompanyMention.company_name).filter(
            CompanyMention.company_name.ilike(f'%{query}%')
        ).distinct().limit(10).all()
        
        return [
            {'name': c.company_name, 'mention_count': 0, 'avg_sentiment': 0}
            for c in companies
        ]
    
    def get_alerts(self, limit=20, unread_only=False):
        query = self.session.query(Alert).order_by(Alert.created_at.desc())
        if unread_only:
            query = query.filter(Alert.is_read == 0)
        alerts = query.limit(limit).all()
        
        return [
            {
                'id': a.id,
                'company': a.company_name,
                'type': a.alert_type,
                'severity': a.severity,
                'message': a.message,
                'created_at': a.created_at.isoformat(),
                'is_read': bool(a.is_read)
            }
            for a in alerts
        ]
    
    def count_companies(self):
        return self.session.query(func.count(func.distinct(CompanyMention.company_name))).scalar()
    
    def count_articles(self):
        return self.session.query(func.count(NewsArticle.id)).scalar()
    
    def count_high_risk_companies(self):
        return self.session.query(func.count(func.distinct(CompanyMention.company_name))).filter(
            CompanyMention.sentiment_score < -0.3
        ).scalar()
    
    def count_unread_alerts(self):
        return self.session.query(func.count(Alert.id)).filter(Alert.is_read == 0).scalar()
