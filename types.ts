export enum TaskStatus {
  ToDo = 'To Do',
  InProgress = 'In Progress',
  Done = 'Done',
}

export enum TaskPriority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum MemberRole {
  ProjectManager = 'Project Manager',
  FrontendDeveloper = 'Frontend Developer',
  BackendDeveloper = 'Backend Developer',
  UIUXDesigner = 'UI/UX Designer',
  QAEngineer = 'QA Engineer',
  DevOpsSpecialist = 'DevOps Specialist',
}

export enum SystemRole {
  Admin = 'Admin',
  Member = 'Member',
}

export type SortOption = 'default' | 'dueDate' | 'priority' | 'timeLogged';

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string;
  role: MemberRole;
  systemRole: SystemRole;
  email: string;
  password?: string;
  phone?: string;
}

export interface Task {
  id:string;
  title: string;
  description: string;
  projectId: string;
  assignedTo: string | null;
  status: TaskStatus;
  timeLogged: number; // in minutes
  priority: TaskPriority;
  dueDate?: string;
  parentId?: string; // ID of the parent task
  estimatedTime?: number; // in minutes
  dependencyIds?: string[]; // IDs of tasks that must be completed first
  labels?: string[];
  attachments?: string[];
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
}

export interface Activity {
  id: string;
  memberId: string;
  taskId: string;
  projectId: string;
  timestamp: string;
  action: string; // e.g., 'created', 'updated', 'logged 4h on'
  details: string; // e.g., task title, or a comment.
  change?: {
    field: string; // 'Status', 'Assignee', 'Due Date' etc
    from: string;
    to: string;
  };
}

export interface Comment {
  id: string;
  taskId: string;
  memberId: string;
  timestamp: string;
  text: string;
}