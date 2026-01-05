
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Task, Booking, AuditLog, TaskStatus } from '../types';

interface DashboardProps {
  tasks: Task[];
  bookings: Booking[];
  logs: AuditLog[];
}

const Dashboard: React.FC<DashboardProps> = ({ tasks, bookings, logs }) => {
  const statusData = [
    { name: 'To Do', value: tasks.filter(t => t.status === TaskStatus.TODO).length, color: '#94a3b8' },
    { name: 'In Progress', value: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length, color: '#6366f1' },
    { name: 'Done', value: tasks.filter(t => t.status === TaskStatus.DONE).length, color: '#10b981' },
    { name: 'Blocked', value: tasks.filter(t => t.status === TaskStatus.BLOCKED).length, color: '#f43f5e' }
  ];

  const logStats = [
    { name: 'INFO', count: logs.filter(l => l.level === 'INFO').length },
    { name: 'WARN', count: logs.filter(l => l.level === 'WARN').length },
    { name: 'ERROR', count: logs.filter(l => l.level === 'ERROR').length }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Cards */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">+12% vs last week</span>
        </div>
        <div className="mt-4">
          <p className="text-slate-500 text-sm font-medium">Total Tasks</p>
          <h3 className="text-3xl font-bold text-slate-800">{tasks.length}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <span className="text-xs font-bold text-slate-400">Current Occupancy</span>
        </div>
        <div className="mt-4">
          <p className="text-slate-500 text-sm font-medium">Active Bookings</p>
          <h3 className="text-3xl font-bold text-slate-800">{bookings.length}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <span className="text-xs font-bold text-rose-600">Action Required</span>
        </div>
        <div className="mt-4">
          <p className="text-slate-500 text-sm font-medium">System Alerts</p>
          <h3 className="text-3xl font-bold text-slate-800">{logs.filter(l => l.level === 'ERROR').length}</h3>
        </div>
      </div>

      {/* Charts Row */}
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6">Task Distribution</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{fill: '#f8fafc'}}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6">Log Overview</h4>
        <div className="h-64 flex flex-col items-center">
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie
                data={logStats}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="count"
              >
                <Cell fill="#6366f1" />
                <Cell fill="#f59e0b" />
                <Cell fill="#f43f5e" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 gap-4 w-full mt-4 text-center">
             <div><p className="text-indigo-600 font-bold">{logStats[0].count}</p><p className="text-[10px] text-slate-400">INFO</p></div>
             <div><p className="text-amber-500 font-bold">{logStats[1].count}</p><p className="text-[10px] text-slate-400">WARN</p></div>
             <div><p className="text-rose-600 font-bold">{logStats[2].count}</p><p className="text-[10px] text-slate-400">ERROR</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
