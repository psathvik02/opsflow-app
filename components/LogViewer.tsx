
import React, { useState } from 'react';
import { AuditLog, Role } from '../types';
import { analyzeSystemLogs } from '../services/geminiService';

interface LogViewerProps {
  logs: AuditLog[];
  role: Role;
}

const LogViewer: React.FC<LogViewerProps> = ({ logs, role }) => {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);

  const generateAiReport = async () => {
    setIsAiLoading(true);
    try {
      const report = await analyzeSystemLogs(logs);
      setAiReport(report || 'No actionable insights found.');
    } catch (err) {
      console.error(err);
      setAiReport('Failed to generate report.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const getLevelStyles = (level: string) => {
    switch (level) {
      case 'ERROR': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'WARN': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">System Audit Trail</h2>
          <p className="text-slate-500">Immutable record of all operational activities</p>
        </div>
        {role === Role.ADMIN && (
          <button 
            onClick={generateAiReport}
            disabled={isAiLoading}
            className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {isAiLoading ? 'Synthesizing...' : 'Run Security Scan'}
          </button>
        )}
      </div>

      {aiReport && (
        <div className="bg-slate-900 rounded-3xl p-8 border border-indigo-500/30 shadow-2xl animate-in slide-in-from-top-4 duration-500">
           <div className="flex justify-between items-start mb-6 border-b border-slate-800 pb-4">
            <h3 className="text-indigo-400 font-bold flex items-center gap-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              Gemini Security Analysis
            </h3>
            <button onClick={() => setAiReport(null)} className="text-slate-500 hover:text-white">&times;</button>
          </div>
          <div className="prose prose-invert max-w-none prose-sm">
            <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
              {aiReport}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex gap-4 overflow-x-auto no-scrollbar">
          {['ALL', 'INFO', 'WARN', 'ERROR'].map(f => (
            <button key={f} className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${f === 'ALL' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto custom-scrollbar">
          {logs.map((log) => (
            <div key={log.id} className="p-4 flex gap-4 hover:bg-slate-50 transition-colors">
              <div className="shrink-0 flex flex-col items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}</span>
                <div className="w-0.5 h-full bg-slate-100 my-1"></div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                   <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${getLevelStyles(log.level)}`}>
                    {log.level}
                  </span>
                  <span className="text-xs font-bold text-slate-700">{log.action}</span>
                  <span className="text-[10px] text-slate-400">by {log.role}</span>
                </div>
                <p className="text-sm text-slate-600 font-mono bg-slate-50/50 p-2 rounded border border-slate-100">
                  {log.details}
                </p>
              </div>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="p-12 text-center text-slate-400">
              No system activity recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LogViewer;
