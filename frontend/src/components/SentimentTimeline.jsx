import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts'

export default function SentimentTimeline({ data }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis 
          dataKey="date" 
          tick={{ fill: '#64748B', fontSize: 11 }}
          tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        />
        <YAxis 
          domain={[-1, 1]} 
          tick={{ fill: '#64748B', fontSize: 11 }}
          tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}
          formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Sentiment']}
          labelFormatter={(date) => new Date(date).toLocaleDateString()}
        />
        <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="3 3" />
        <Legend 
          wrapperStyle={{ paddingTop: '10px' }}
          iconType="line"
        />
        <Line 
          type="monotone" 
          dataKey="sentiment" 
          stroke="#0D4C5C" 
          strokeWidth={3}
          dot={{ fill: '#3A9FB5', r: 4 }}
          activeDot={{ r: 6, fill: '#0D4C5C' }}
          name="Sentiment Score"
        />
      </LineChart>
    </ResponsiveContainer>
  )
}