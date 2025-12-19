
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Task } from '../types';

interface AnalyticsProps {
  tasks: Task[];
}

const Analytics: React.FC<AnalyticsProps> = ({ tasks }) => {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const data = last7Days.map(date => {
    const dayTasks = tasks.filter(t => new Date(t.createdAt).toISOString().split('T')[0] === date);
    const completed = dayTasks.filter(t => t.completed).length;
    return {
      name: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      completed,
      total: dayTasks.length
    };
  });

  return (
    <div className="bg-[#1C1C1E] p-6 rounded-2xl border border-white/5 mb-8">
      <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
        <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
        Weekly Pulse
      </h2>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} 
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
              itemStyle={{ color: '#ffffff' }}
            />
            <Bar dataKey="completed" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.completed > 0 ? '#007AFF' : '#2C2C2E'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-black/40 p-3 rounded-xl">
          <p className="text-white/40 text-xs font-semibold uppercase">Focus Score</p>
          <p className="text-xl font-bold text-white mt-1">84%</p>
        </div>
        <div className="bg-black/40 p-3 rounded-xl">
          <p className="text-white/40 text-xs font-semibold uppercase">Velocity</p>
          <p className="text-xl font-bold text-white mt-1">+12%</p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
