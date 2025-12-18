import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import CompanySearch from './components/CompanySearch'
import AlertPanel from './components/AlertPanel'
import { api } from './services/api'

function App() {
  const [stats, setStats] = useState(null)
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const data = await api.getStats()
      if (data.success) {
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
      {/* Header with Gradient */}
      <header className="gradient-header shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <span className="text-4xl">📊</span>
                Financial News Monitor
              </h1>
              <p className="text-blue-100 mt-1">Real-time Risk Analysis & Sentiment Tracking</p>
            </div>
            <div className="text-white text-right">
              <div className="text-sm opacity-90">Live Data</div>
              <div className="text-xs opacity-75">{new Date().toLocaleDateString()}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" 
                   style={{ borderColor: 'var(--primary)' }}></div>
              <p style={{ color: 'var(--text-secondary)' }}>Loading data from database...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              <CompanySearch onSelect={setSelectedCompany} selectedCompany={selectedCompany} />
              <AlertPanel />
            </div>

            {/* Main Dashboard */}
            <div className="lg:col-span-2">
              <Dashboard company={selectedCompany} stats={stats} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
        <p className="text-sm">
          Built for CodeCraze Hackathon 2025 | 
          <span className="mx-2">•</span>
          Real-time data from {stats?.total_articles || 0} articles
        </p>
      </footer>
    </div>
  )
}

export default App