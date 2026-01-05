
import React, { useEffect, useState } from 'react';
import { getServerLogs } from '../services/api';

const ServerTerminal: React.FC = () => {
  const [logs, setLogs] = useState<string[]>(getServerLogs());

  useEffect(() => {
    const handleLog = (e: any) => {
      setLogs(prev => [e.detail, ...prev].slice(0, 50));
    };
    window.addEventListener('server-log', handleLog);
    return () => window.removeEventListener('server-log', handleLog);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Backend Console</h2>
          <p className="text-slate-500 font-medium">Node.js (Express) & MongoDB Cluster-0 Stream</p>
        </div>
        <div className="flex gap-4">
           <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Database</span>
            <span className="text-sm font-bold text-emerald-500">CONNECTED</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Uptime</span>
            <span className="text-sm font-bold text-slate-700">99.98%</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 min-h-[500px] flex flex-col">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-4">
          <div className="w-3 h-3 rounded-full bg-rose-500"></div>
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          <span className="ml-4 text-xs font-mono text-slate-500">opsflow-api-instance-01</span>
        </div>
        
        <div className="flex-1 font-mono text-xs overflow-y-auto custom-scrollbar space-y-1">
          {logs.map((log, i) => {
            const isError = log.includes('ERROR') || log.includes('404') || log.includes('500');
            const isSuccess = log.includes('201') || log.includes('200');
            return (
              <div key={i} className={`${isError ? 'text-rose-400' : isSuccess ? 'text-emerald-400' : 'text-slate-400'}`}>
                <span className="text-slate-600 mr-2">$</span>
                {log}
              </div>
            );
          })}
          <div className="text-slate-500 animate-pulse mt-2">_</div>
        </div>
      </div>
    </div>
  );
};

export default ServerTerminal;
