import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

interface Consultation {
  id: string;
  data_consulta: string;
  peso: number;
}

interface WeightChartProps {
  consultations: Consultation[];
}

const WeightChart: React.FC<WeightChartProps> = ({ consultations }) => {
  // Process data for the chart
  const data = consultations
    .slice()
    .sort((a, b) => new Date(a.data_consulta).getTime() - new Date(b.data_consulta).getTime())
    .map(c => ({
      date: new Date(c.data_consulta).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      weight: c.peso
    }));

  if (consultations.length === 0) {
    return (
      <div className="chart-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p className="empty-message">Nenhuma consulta registrada ainda</p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2e7d32" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#2e7d32" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
          <XAxis 
            dataKey="date" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666', fontSize: 12 }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#666', fontSize: 12 }}
            domain={['auto', 'auto']}
          />
          <Tooltip 
            contentStyle={{ 
              borderRadius: '8px', 
              border: 'none', 
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
            }}
            labelStyle={{ fontWeight: 700, color: '#2e7d32' }}
          />
          <Area 
            type="monotone" 
            dataKey="weight" 
            stroke="#2e7d32" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorWeight)" 
            name="Peso (kg)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeightChart;
