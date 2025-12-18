import { useState, useEffect } from 'react'
import { api } from '../services/api'
import RiskChart from './RiskChart'
import SentimentTimeline from './SentimentTimeline'

export default function Dashboard({ company, stats }) {
  const [companyData, setCompanyData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (company) {
      loadCompanyData()
    }
  }, [company])

  const loadCompanyData = async () => {
    setLoading(true)
    try {
      const data = await api.getCompanyDetails(company)
      if (data.success) {
        setCompanyData(data)
      }
    } catch (error) {
      console.error('Error loading company data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!company) {
    return (
      <div className="bg-white rounded-lg shadow card-shadow p-8">
        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--primary)' }}>
          📈 Dashboard Overview
        </h2>
        
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard 
              label="Companies Tracked"
              value={stats.total_companies}
              icon="🏢"
              color="primary"
            />
            <StatCard 
              label="Articles Analyzed"
              value={stats.total_articles}
              icon="📰"
              color="secondary"
            />
            <StatCard 
              label="High Risk Companies"
              value={stats.high_risk_companies}
              icon="⚠️"
              color="danger"
            />
            <StatCard 
              label="Active Alerts"
              value={stats.unread_alerts}
              icon="🔔"
              color="warning"
            />
          </div>
        )}

        <div className="text-center py-12 px-4">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Select a Company to Analyze
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Choose from the search panel to view detailed risk analysis and sentiment trends
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow card-shadow p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
                 style={{ borderColor: 'var(--primary)' }}></div>
            <p style={{ color: 'var(--text-secondary)' }}>
              Loading {company} data from database...
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (!companyData) return null

  return (
    <div className="space-y-6">
      {/* Company Header */}
      <div className="bg-white rounded-lg shadow card-shadow p-6">
        <h2 className="text-3xl font-bold mb-6 flex items-center gap-3"
            style={{ color: 'var(--primary)' }}>
          <span>🏢</span>
          {company}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard
            label="Risk Score"
            value={`${companyData.risk.overall_risk}/100`}
            level={companyData.risk.risk_level}
            type="risk"
          />
          <MetricCard
            label="Average Sentiment"
            value={`${(companyData.risk.avg_sentiment * 100).toFixed(0)}%`}
            sentiment={companyData.risk.avg_sentiment}
            type="sentiment"
          />
          <MetricCard
            label="Articles Analyzed"
            value={companyData.risk.articles_analyzed}
            subtitle="Last 7 days"
            type="count"
          />
        </div>

        {companyData.risk.articles_analyzed > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--primary)' }}>
              Risk Factor Breakdown
            </h3>
            <RiskChart risk={companyData.risk} />
          </div>
        )}
      </div>

      {/* Sentiment Timeline */}
      {companyData.timeline && companyData.timeline.length > 0 && (
        <div className="bg-white rounded-lg shadow card-shadow p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2"
              style={{ color: 'var(--primary)' }}>
            <span>📊</span>
            Sentiment Timeline
          </h3>
          <SentimentTimeline data={companyData.timeline} />
        </div>
      )}

      {/* Recent Articles */}
      {companyData.recent_articles && companyData.recent_articles.length > 0 && (
        <div className="bg-white rounded-lg shadow card-shadow p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2"
              style={{ color: 'var(--primary)' }}>
            <span>📰</span>
            Recent News Articles
          </h3>
          <ul className="space-y-3">
            {companyData.recent_articles.map((article, idx) => (
              <li key={idx} 
                  className="border-l-4 pl-4 py-3 hover:bg-gray-50 rounded-r transition-colors"
                  style={{ borderColor: article.sentiment > 0 ? 'var(--success)' : article.sentiment < 0 ? 'var(--danger)' : 'var(--text-secondary)' }}>
                <a 
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:underline"
                  style={{ color: 'var(--primary)' }}
                >
                  {article.title}
                </a>
                <div className="flex items-center gap-4 mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <span className="flex items-center gap-1">
                    📡 {article.source.name}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    article.sentiment > 0.3 ? 'bg-green-100 text-green-800' :
                    article.sentiment < -0.3 ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    Sentiment: {(article.sentiment * 100).toFixed(0)}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon, color = 'primary' }) {
  const colors = {
    primary: { bg: '#E6F2F5', text: 'var(--primary)' },
    secondary: { bg: '#E8F4F8', text: 'var(--secondary)' },
    danger: { bg: '#FFEBEE', text: 'var(--danger)' },
    warning: { bg: '#FFF3E0', text: 'var(--warning)' }
  }

  return (
    <div className="rounded-lg p-4 card-hover" style={{ backgroundColor: colors[color].bg }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</p>
          <p className="text-3xl font-bold mt-1" style={{ color: colors[color].text }}>
            {value}
          </p>
        </div>
        <span className="text-4xl">{icon}</span>
      </div>
    </div>
  )
}

function MetricCard({ label, value, level, sentiment, subtitle, type }) {
  let bgColor, textColor, borderColor

  if (type === 'risk') {
    if (level === 'HIGH') {
      bgColor = '#FFEBEE'
      textColor = 'var(--danger)'
      borderColor = 'var(--danger)'
    } else if (level === 'MEDIUM') {
      bgColor = '#FFF3E0'
      textColor = 'var(--warning)'
      borderColor = 'var(--warning)'
    } else {
      bgColor = '#E8F5E9'
      textColor = 'var(--success)'
      borderColor = 'var(--success)'
    }
  } else if (type === 'sentiment') {
    if (sentiment > 0.3) {
      bgColor = '#E8F5E9'
      textColor = 'var(--success)'
    } else if (sentiment < -0.3) {
      bgColor = '#FFEBEE'
      textColor = 'var(--danger)'
    } else {
      bgColor = '#F5F5F5'
      textColor = 'var(--text-secondary)'
    }
  } else {
    bgColor = '#E8F4F8'
    textColor = 'var(--secondary)'
  }

  return (
    <div className="rounded-lg p-6 border-2 card-hover" 
         style={{ backgroundColor: bgColor, borderColor: borderColor || 'transparent' }}>
      <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </p>
      <p className="text-4xl font-bold mt-2 mb-1" style={{ color: textColor }}>
        {value}
      </p>
      {level && (
        <p className="text-sm font-semibold" style={{ color: textColor }}>
          {level} RISK
        </p>
      )}
      {subtitle && (
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {subtitle}
        </p>
      )}
    </div>
  )
}