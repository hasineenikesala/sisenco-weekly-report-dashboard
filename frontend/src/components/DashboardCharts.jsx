import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Primitives';
import { Activity, PieChart as PieIcon, BarChart2 } from 'lucide-react';

const COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#f43f5e'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass p-4 border border-slate-700/60 rounded-xl shadow-xl text-sm space-y-1.5">
        <p className="font-bold text-slate-100">{label}</p>
        {payload.map((item, index) => (
          <p key={index} style={{ color: item.color }} className="font-semibold">
            {item.name}: {item.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const DashboardCharts = ({ completedTasksTrend, submissionsBreakdown, projectDistribution }) => {
  const [pieMetric, setPieMetric] = useState('hours'); // 'hours' or 'tasks'

  // Format submissions data for stacked bar chart:
  const barData = submissionsBreakdown.map((member) => ({
    name: member.name,
    Submitted: member.status === 'Submitted' ? 1 : 0,
    Late: member.status === 'Late' ? 1 : 0,
    Pending: member.status === 'Pending' ? 1 : 0,
  }));

  // Format project distribution for pie chart:
  const pieData = projectDistribution.map((p) => ({
    name: p.name,
    value: pieMetric === 'hours' ? p.hours : p.tasks,
  })).filter((item) => item.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* 1. LINE CHART: TASKS COMPLETED TREND OVER TIME */}
      <Card className="lg:col-span-8">
        <CardHeader className="flex flex-row items-center justify-between pb-5 pt-6 px-8 border-b border-slate-850/40 bg-transparent">
          <div>
            <CardTitle className="flex items-center space-x-2.5 text-xl font-bold text-slate-100">
              <Activity className="w-5.5 h-5.5 text-indigo-400" />
              <span>Completed Tasks Trend</span>
            </CardTitle>
            <CardDescription className="text-slate-400 text-sm mt-1">Number of tasks marked completed weekly</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-8">
          <div className="h-80 w-full">
            {completedTasksTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-base">No historical data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={completedTasksTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.45} />
                      <stop offset="60%" stopColor="#8b5cf6" stopOpacity={0.12} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="weekLabel"
                    stroke="#475569"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: '#1e293b' }}
                    tick={{ fill: '#94a3b8', fontWeight: 500 }}
                  />
                  <YAxis
                    stroke="#475569"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#94a3b8', fontWeight: 500 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#8b5cf6', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Area
                    type="monotone"
                    dataKey="completedTasks"
                    name="Tasks Completed"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    fill="url(#trendGradient)"
                    dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4, stroke: '#c4b5fd' }}
                    activeDot={{ r: 7, fill: '#c4b5fd', stroke: '#8b5cf6', strokeWidth: 2 }}
                    isAnimationActive={true}
                    animationDuration={1500}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 2. PIE CHART: PROJECT WORKLOAD */}
      <Card className="lg:col-span-4">
        <CardHeader className="pb-3 pt-6 px-8 border-b border-slate-850/40 bg-transparent">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center space-x-2.5 text-xl font-bold text-slate-100">
                <PieIcon className="w-5.5 h-5.5 text-indigo-400" />
                <span>Workload Distribution</span>
              </CardTitle>
              <CardDescription className="text-slate-400 text-sm mt-1">Task breakdown by category</CardDescription>
            </div>
            
            <div className="flex bg-slate-955 p-1 rounded-xl border border-slate-800 shrink-0">
              <button
                onClick={() => setPieMetric('hours')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  pieMetric === 'hours' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Hours
              </button>
              <button
                onClick={() => setPieMetric('tasks')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  pieMetric === 'tasks' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tasks
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4 p-8 flex flex-col items-center justify-between">
          <div className="h-60 w-full relative">
            {pieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-base">No report submissions for this week.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
            {pieData.length > 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                <span className="text-xs uppercase font-bold text-slate-450 tracking-wider">Total {pieMetric}</span>
                <span className="text-2xl font-black text-white mt-0.5">
                  {pieData.reduce((acc, curr) => acc + curr.value, 0)}
                </span>
              </div>
            )}
          </div>
          
          {/* Custom Legends */}
          <div className="flex flex-wrap gap-x-5 gap-y-2.5 justify-center px-4 max-h-24 overflow-y-auto w-full text-sm mt-4">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                <span className="text-slate-300 font-semibold">{item.name}</span>
                <span className="text-slate-500 text-xs font-semibold">({item.value})</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 3. BAR CHART: COMPLIANCE BREAKDOWN PER PERSON */}
      <Card className="lg:col-span-12">
        <CardHeader className="pb-5 pt-6 px-8 border-b border-slate-850/40 bg-transparent">
          <CardTitle className="flex items-center space-x-2.5 text-xl font-bold text-slate-100">
            <BarChart2 className="w-5.5 h-5.5 text-indigo-400" />
            <span>Submission Status Breakdown per Team Member</span>
          </CardTitle>
          <CardDescription className="text-slate-400 text-sm mt-1">Visual tracker of report statuses (Submitted, Late, or Pending) this week</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <div className="h-72 w-full">
            {barData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-base">No team members registered.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barCategoryGap="35%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#475569"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: '#1e293b' }}
                    tick={{ fill: '#94a3b8', fontWeight: 500 }}
                  />
                  <YAxis
                    stroke="#475569"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    tick={{ fill: '#94a3b8', fontWeight: 500 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#8b5cf610' }} />
                  <Legend iconSize={12} wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
                  <Bar dataKey="Submitted" name="Submitted" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} isAnimationActive={true} animationDuration={1500} animationEasing="ease-out" />
                  <Bar dataKey="Late" name="Late" stackId="a" fill="#ef4444" isAnimationActive={true} animationDuration={1500} animationEasing="ease-out" />
                  <Bar dataKey="Pending" name="Pending" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} isAnimationActive={true} animationDuration={1500} animationEasing="ease-out" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  );
};
export default DashboardCharts;
