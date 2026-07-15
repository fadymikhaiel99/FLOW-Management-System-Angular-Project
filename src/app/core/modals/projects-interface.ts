export interface data {
  users: User[];
  projects: Project[];
  tasks: Task[];
}

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  completedTasks: number;
  totalTasks: number;
  ownerId: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  projectId: string;
  dueDate: string;
}
export interface ProjectCard extends Project {
  completedTasks: number;
  totalTasks: number;
  progress: number;
}
export type CreateProject = Omit<Project, 'id'>;
export interface RecentPeojectCards {
  id: string;
  title: string;
  progress: number;
  totalTasks: number;
  completedTasks: number;
}
