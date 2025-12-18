import { useState, useEffect } from 'react'
import { api, socket } from '../services/api'

export default function AlertPanel() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAlerts()

    socket.on('new_alert', (alert) => {
      setAlerts(prev => [alert, ...prev])
      // Browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Financial News Alert', {
          body: alert.message,
          icon: '📊'
        })
      }
    })

    return () => socket.off('new_alert')
  }, [])

  const loadAlerts = async () => {
    try {
      const data = await api.getAlerts()
      if (data.success) {
        setAlerts(data.alerts)
      }
    } catch (error) {
      console.error('Error loading alerts:', error)
    } finally {
      setLoading(false)
    }
  }

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  return (
    <div className="bg-white rounded-lg shadow card-shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2"
            style={{ color: 'var(--primary)' }}>
          <span>🔔</span>
          Live Alerts
        </h2>
        <button
          onClick={requestNotificationPermission}
          className="text-xs px-2 py-1 rounded hover:bg-gray-100"
          style={{ color: 'var(--text-secondary)' }}
          title="Enable notifications"
        >
          🔕
        </button>
      </div>
      
      {loading ? (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto"
               style={{ borderColor: 'var(--primary)' }}></div>
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-8" style={{ color: 'var(--text-secondary)' }}>
          <div className="text-4xl mb-2">✅</div>
          <p>No alerts at this time</p>
        </div>
      ) : (
        <ul className="space-y-2 max-h-96 overflow-y-auto">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className={`p-3 rounded-lg border-l-4 transition-all ${
                alert.is_read ? 'opacity-60' : 'card-hover'
              }`}
              style={{ 
                borderColor: alert.severity === 'high' ? 'var(--danger)' : 
                             alert.severity === 'medium' ? 'var(--warning)' : 
                             'var(--secondary)',
                backgroundColor: alert.severity === 'high' ? '#FFEBEE' :
                                alert.severity === 'medium' ? '#FFF3E0' :
                                '#E8F4F8'
              }}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {alert.company}
                    </span>
                    {!alert.is_read && (
                      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    )}
                  </div>
                  <p className="text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
                    {alert.message}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {new Date(alert.created_at).toLocaleString()}
                  </p>
                </div>
                <span className="text-xl ml-2">
                  {alert.severity === 'high' ? '🚨' : 
                   alert.severity === 'medium' ? '⚠️' : 'ℹ️'}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}