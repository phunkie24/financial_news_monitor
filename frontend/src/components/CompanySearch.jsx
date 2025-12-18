import { useState, useEffect } from 'react'
import { api } from '../services/api'

export default function CompanySearch({ onSelect, selectedCompany }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [topCompanies, setTopCompanies] = useState([])

  useEffect(() => {
    loadTopCompanies()
  }, [])

  const loadTopCompanies = async () => {
    try {
      const data = await api.getCompanies()
      if (data.success) {
        setTopCompanies(data.companies.slice(0, 10))
      }
    } catch (error) {
      console.error('Error loading companies:', error)
    }
  }

  const handleSearch = async (value) => {
    setQuery(value)
    
    if (value.length < 2) {
      setResults([])
      return
    }

    setLoading(true)
    try {
      const data = await api.searchCompanies(value)
      if (data.success) {
        setResults(data.results)
      }
    } catch (error) {
      console.error('Error searching:', error)
    } finally {
      setLoading(false)
    }
  }

  const displayList = query.length >= 2 ? results : topCompanies

  return (
    <div className="bg-white rounded-lg shadow card-shadow p-6">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"
          style={{ color: 'var(--primary)' }}>
        <span>🔍</span>
        Search Companies
      </h2>
      
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Type company name..."
          className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors"
          style={{ 
            borderColor: query.length >= 2 ? 'var(--secondary)' : '#E2E8F0',
            backgroundColor: '#F8FAFC'
          }}
        />
        {loading && (
          <div className="absolute right-3 top-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2"
                 style={{ borderColor: 'var(--primary)' }}></div>
          </div>
        )}
      </div>

      {query.length < 2 && (
        <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
          Showing top companies by mentions
        </p>
      )}

      <ul className="mt-4 space-y-2 max-h-96 overflow-y-auto">
        {displayList.length === 0 ? (
          <li className="text-center py-4" style={{ color: 'var(--text-secondary)' }}>
            {query.length >= 2 ? 'No companies found' : 'Loading companies...'}
          </li>
        ) : (
          displayList.map((company, idx) => (
            <li
              key={idx}
              onClick={() => onSelect(company.name)}
              className={`p-3 rounded-lg cursor-pointer border-2 transition-all card-hover ${
                selectedCompany === company.name ? 'border-blue-500' : 'border-transparent'
              }`}
              style={{ 
                backgroundColor: selectedCompany === company.name ? '#EFF6FF' : '#F8FAFC',
                borderColor: selectedCompany === company.name ? 'var(--secondary)' : 'transparent'
              }}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {company.name}
                </span>
                <span className={`text-sm px-2 py-1 rounded ${
                  company.avg_sentiment > 0 
                    ? 'bg-green-100 text-green-800'
                    : company.avg_sentiment < 0
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {company.avg_sentiment > 0 ? '📈' : company.avg_sentiment < 0 ? '📉' : '➖'} 
                  {' '}{(company.avg_sentiment * 100).toFixed(0)}%
                </span>
              </div>
              <span className="text-xs mt-1 block" style={{ color: 'var(--text-secondary)' }}>
                {company.mention_count} mentions in database
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}