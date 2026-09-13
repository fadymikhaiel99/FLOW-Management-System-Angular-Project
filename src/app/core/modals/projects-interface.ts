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
  userId: string;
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
  userId: string;
}
export interface ProjectCard extends Project {
  completedTasks: number;
  totalTasks: number;
  progress: number;
}
// userId is stamped on by ProjectsService from the authenticated user,
// not supplied by whoever is creating the project.
export type CreateProject = Omit<Project, 'id' | 'userId'>;
export type CreateTask = Omit<Task, 'id' | 'userId'>;
export interface RecentPeojectCards {
  id: string;
  title: string;
  progress: number;
  totalTasks: number;
  completedTasks: number;
}
