
import React, { useState } from 'react';
import { Task, TaskStatus, Role } from '../types';
import { suggestTaskOptimization } from '../services/geminiService';

interface TaskManagerProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  addLog: (action: string, details: string, level?: 'INFO' | 'WARN' | 'ERROR') => void;
  role: Role;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
}

const TaskManager: React.FC<TaskManagerProps> = ({ tasks, setTasks, addLog, role, onStatusChange }) => {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<any>(null);

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (newStatus === TaskStatus.DONE) {
      const pendingDeps = tasks.filter(t => task.dependencies.includes(t.id) && t.status !== TaskStatus.DONE);
      if (pendingDeps.length > 0) {
        addLog('Action Blocked', `Attempted to complete Task ${taskId} with pending dependencies`, 'WARN');
        alert(`Cannot complete: Dependencies ${pendingDeps.map(d => d.title).join(', ')} are not finished.`);
        return;
      }
    }

    await onStatusChange(taskId, newStatus);
    addLog('Task Updated', `Task ${taskId} status changed to ${newStatus}`);
  };

  const runAiOptimization = async () => {
    setIsAiLoading(true);
    try {
      const insight = await suggestTaskOptimization(tasks);
      setAiInsight(insight);
      addLog('AI Optimization', 'Ran dependency graph analysis');
    } catch (error) {
      console.error(error);
      addLog('AI Error', 'Failed to run task optimization', 'ERROR');
    } finally {
      setIsAiLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'text-rose-600 bg-rose-50';
      case 'MEDIUM': return 'text-amber-600 bg-amber-50';
      case 'LOW': return 'text-emerald-600 bg-emerald-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Operational Pipeline</h2>
          <p className="text-slate-500">Manage tasks with critical path awareness</p>
        </div>
        <div className="flex gap-3">
          {role !== Role.OPERATIVE && (
            <button 
              onClick={runAiOptimization}
              disabled={isAiLoading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-lg shadow-indigo-200"
            >
              {isAiLoading ? 'Analyzing...' : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  Analyze with Gemini
                </>
              )}
            </button>
          )}
          <button className="px-4 py-2 border border-slate-200 bg-white text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors shadow-sm">
            + Create Task
          </button>
        </div>
      </div>

      {aiInsight && (
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl text-white shadow-xl animate-in fade-in zoom-in duration-300">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              Gemini Optimization Results
            </h3>
            <button onClick={() => setAiInsight(null)} className="text-white/70 hover:text-white text-2xl leading-none">&times;</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/20">
              <p className="text-xs font-bold uppercase tracking-widest text-white/70 mb-2">Critical Path</p>
              <div className="flex flex-wrap gap-2">
                {aiInsight.criticalPath.map((id: string) => (
                  <span key={id} className="text-xs bg-white/20 px-2 py-1 rounded">#{id}</span>
                ))}
              </div>
            </div>
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/20">
              <p className="text-xs font-bold uppercase tracking-widest text-white/70 mb-2">Bottlenecks</p>
              <ul className="text-xs space-y-1">
                {aiInsight.bottlenecks.map((b: string, i: number) => <li key={i}>• {b}</li>)}
              </ul>
            </div>
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/20">
              <p className="text-xs font-bold uppercase tracking-widest text-white/70 mb-2">Actionable Steps</p>
              <ul className="text-xs space-y-1">
                {aiInsight.suggestions.map((s: string, i: number) => <li key={i}>• {s}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Task</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Priority</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Dependencies</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map(task => (
              <tr key={task.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-700">{task.title}</span>
                    <span className="text-xs text-slate-500 line-clamp-1">{task.description}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <select 
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                    className={`text-xs font-bold rounded-lg px-2 py-1 border-0 focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer ${
                      task.status === TaskStatus.DONE ? 'bg-emerald-100 text-emerald-700' :
                      task.status === TaskStatus.IN_PROGRESS ? 'bg-indigo-100 text-indigo-700' :
                      task.status === TaskStatus.BLOCKED ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {Object.values(TaskStatus).map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex -space-x-1">
                    {task.dependencies.length > 0 ? task.dependencies.map(depId => (
                      <div key={depId} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[8px] font-bold text-slate-500" title={`Depends on: ${depId}`}>
                        {depId.toUpperCase()}
                      </div>
                    )) : <span className="text-xs text-slate-400">None</span>}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaskManager;
