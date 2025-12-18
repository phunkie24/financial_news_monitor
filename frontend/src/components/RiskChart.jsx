import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from 'recharts'

export default function RiskChart({ risk }) {
  const data = [
    { factor: 'Sentiment', value: risk.components.sentiment_score, fullMark: 100 },
    { factor: 'Frequency', value: risk.components.frequency_score, fullMark: 100 },
    { factor: 'Recency', value: risk.components.recency_score, fullMark: 100 },
    { factor: 'Source Quality', value: risk.components.credibility_score, fullMark: 100 },
  ]

  return (
    <ResponsiveContainer width="100%" height={350}>
      <RadarChart data={data}>
        <PolarGrid stroke="#E2E8F0" />
        <PolarAngleAxis 
          dataKey="factor" 
          tick={{ fill: '#64748B', fontSize: 12 }}
        />
        <PolarRadiusAxis 
          angle={90} 
          domain={[0, 100]}
          tick={{ fill: '#64748B', fontSize: 10 }}
        />
        <Radar
          name="Risk Factors"
          dataKey="value"
          stroke="#0D4C5C"
          fill="#3A9FB5"
          fillOpacity={0.6}
          strokeWidth={2}
        />
        <Legend 
          wrapperStyle={{ paddingTop: '20px' }}
          iconType="circle"
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}