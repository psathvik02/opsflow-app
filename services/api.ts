
import { Task, Booking, AuditLog, Role, User, TaskStatus } from "../types";

// Simulating MongoDB Persistence in LocalStorage
const DB_KEYS = {
  TASKS: 'opsflow_db_tasks',
  BOOKINGS: 'opsflow_db_bookings',
  LOGS: 'opsflow_db_logs'
};

const LATENCY = 600; // Simulated ms delay

const wait = () => new Promise(resolve => setTimeout(resolve, LATENCY + Math.random() * 400));

// Internal Logger for "Backend Console"
let serverLogs: string[] = [];
const logServerAction = (method: string, path: string, status: number, detail: string) => {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  const msg = `[${timestamp}] ${method} ${path} - ${status} | ${detail}`;
  serverLogs = [msg, ...serverLogs].slice(0, 100);
  window.dispatchEvent(new CustomEvent('server-log', { detail: msg }));
};

export const getServerLogs = () => serverLogs;

export const api = {
  tasks: {
    list: async (): Promise<Task[]> => {
      await wait();
      const data = localStorage.getItem(DB_KEYS.TASKS);
      const tasks = data ? JSON.parse(data) : [];
      logServerAction('GET', '/api/v1/tasks', 200, `Found ${tasks.length} documents`);
      return tasks;
    },
    create: async (task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> => {
      await wait();
      const newTask: Task = {
        ...task,
        id: `t-${Math.random().toString(36).substr(2, 5)}`,
        createdAt: Date.now()
      };
      const existing = await api.tasks.list();
      localStorage.setItem(DB_KEYS.TASKS, JSON.stringify([...existing, newTask]));
      logServerAction('POST', '/api/v1/tasks', 201, `Document ${newTask.id} created in MongoDB`);
      return newTask;
    },
    updateStatus: async (id: string, status: TaskStatus): Promise<void> => {
      await wait();
      const existing = await api.tasks.list();
      const updated = existing.map(t => t.id === id ? { ...t, status } : t);
      localStorage.setItem(DB_KEYS.TASKS, JSON.stringify(updated));
      logServerAction('PATCH', `/api/v1/tasks/${id}`, 200, `Updated status to ${status}`);
    }
  },
  bookings: {
    list: async (): Promise<Booking[]> => {
      await wait();
      const data = localStorage.getItem(DB_KEYS.BOOKINGS);
      const bookings = data ? JSON.parse(data) : [];
      logServerAction('GET', '/api/v1/bookings', 200, `Retrieved ${bookings.length} reservations`);
      return bookings;
    },
    create: async (booking: Booking): Promise<Booking> => {
      await wait();
      const existing = await api.bookings.list();
      localStorage.setItem(DB_KEYS.BOOKINGS, JSON.stringify([...existing, booking]));
      logServerAction('POST', '/api/v1/bookings', 201, `Booking stored for resource ${booking.resourceId}`);
      return booking;
    },
    delete: async (id: string): Promise<void> => {
      await wait();
      const existing = await api.bookings.list();
      localStorage.setItem(DB_KEYS.BOOKINGS, JSON.stringify(existing.filter(b => b.id !== id)));
      logServerAction('DELETE', `/api/v1/bookings/${id}`, 204, 'Document removed');
    }
  },
  logs: {
    list: async (): Promise<AuditLog[]> => {
      await wait();
      const data = localStorage.getItem(DB_KEYS.LOGS);
      const logs = data ? JSON.parse(data) : [];
      return logs;
    },
    push: async (log: AuditLog): Promise<void> => {
      // Background operation, minimal wait
      const existing = await api.logs.list();
      localStorage.setItem(DB_KEYS.LOGS, JSON.stringify([log, ...existing].slice(0, 200)));
      logServerAction('POST', '/api/v1/audit-logs', 201, 'Audit entry persisted');
    }
  }
};
