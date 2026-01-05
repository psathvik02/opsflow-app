
import React, { useState, useEffect } from 'react';
import { Role, User, Task, Booking, AuditLog, TaskStatus, Resource, ResourceType } from './types';
import { api } from './services/api';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskManager from './components/TaskManager';
import BookingSystem from './components/BookingSystem';
import LogViewer from './components/LogViewer';
import RoleSelector from './components/RoleSelector';
import ServerTerminal from './components/ServerTerminal';

const INITIAL_USER: User = {
  id: 'u1',
  name: 'Alex Rivera',
  email: 'alex@opsflow.io',
  role: Role.ADMIN
};

const INITIAL_RESOURCES: Resource[] = [
  { id: 'r1', name: 'Conference Room A', type: ResourceType.ROOM, capacity: 12 },
  { id: 'r2', name: 'Field Jeep 01', type: ResourceType.VEHICLE },
  { id: 'r3', name: 'Special Ops Server', type: ResourceType.EQUIPMENT }
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USER);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'bookings' | 'logs' | 'console'>('dashboard');

  // Initial Data Fetch (Simulating MongoDB hydration)
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const [fetchedTasks, fetchedBookings, fetchedLogs] = await Promise.all([
        api.tasks.list(),
        api.bookings.list(),
        api.logs.list()
      ]);
      setTasks(fetchedTasks);
      setBookings(fetchedBookings);
      setLogs(fetchedLogs);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const addLog = async (action: string, details: string, level: 'INFO' | 'WARN' | 'ERROR' = 'INFO') => {
    const newLog: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      userId: currentUser.id,
      role: currentUser.role,
      action,
      details,
      level
    };
    setLogs(prev => [newLog, ...prev]);
    await api.logs.push(newLog);
  };

  const handleRoleChange = (role: Role) => {
    setCurrentUser(prev => ({ ...prev, role }));
  };

  const handleStatusUpdate = async (taskId: string, status: TaskStatus) => {
    await api.tasks.updateStatus(taskId, status);
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
  };

  const renderContent = () => {
    if (isLoading) return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Requesting MongoDB cluster...</p>
      </div>
    );

    switch (activeTab) {
      case 'dashboard': return <Dashboard tasks={tasks} bookings={bookings} logs={logs} />;
      case 'tasks': return <TaskManager tasks={tasks} setTasks={setTasks} addLog={addLog} role={currentUser.role} onStatusChange={handleStatusUpdate} />;
      case 'bookings': return <BookingSystem resources={INITIAL_RESOURCES} bookings={bookings} setBookings={setBookings} addLog={addLog} user={currentUser} />;
      case 'logs': return <LogViewer logs={logs} role={currentUser.role} />;
      case 'console': return <ServerTerminal />;
      default: return <Dashboard tasks={tasks} bookings={bookings} logs={logs} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} role={currentUser.role} />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              {activeTab === 'console' ? 'SERVER CONSOLE' : activeTab.toUpperCase()}
            </h1>
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[10px] font-bold uppercase tracking-widest">API Online</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <RoleSelector currentRole={currentUser.role} onRoleChange={handleRoleChange} />
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-700 leading-none">{currentUser.name}</p>
                <p className="text-xs text-slate-500">{currentUser.email}</p>
              </div>
              <img 
                src={`https://picsum.photos/seed/${currentUser.id}/40/40`} 
                className="w-10 h-10 rounded-full border border-slate-200"
                alt="Profile"
              />
            </div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-8">
            {renderContent()}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
