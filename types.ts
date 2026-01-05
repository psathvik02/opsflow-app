
export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  OPERATIVE = 'OPERATIVE'
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  BLOCKED = 'BLOCKED',
  DONE = 'DONE'
}

export enum ResourceType {
  ROOM = 'ROOM',
  VEHICLE = 'VEHICLE',
  EQUIPMENT = 'EQUIPMENT'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assignedTo: string;
  dependencies: string[]; // Task IDs
  createdAt: number;
}

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  capacity?: number;
}

export interface Booking {
  id: string;
  resourceId: string;
  title: string;
  userId: string;
  startTime: number;
  endTime: number;
}

export interface AuditLog {
  id: string;
  timestamp: number;
  userId: string;
  role: Role;
  action: string;
  details: string;
  level: 'INFO' | 'WARN' | 'ERROR';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}
