import { Project, Task } from '../modals/projects-interface';

export function getProjectProgress(project: Project): number {
  if (!project.completedTasks || !project.totalTasks) {
    return 0;
  }
  return Math.round((project.completedTasks / project.totalTasks) * 100);
}
export function remainingTasks(project: Project): number {
  if (!project || !project.totalTasks) {
    return 0;
  }
  return project.totalTasks - project.completedTasks;
}
export function buildStatsCards(projects: Project[], tasks: Task[]) {
  {
    const totalTasks = tasks.length;
    const totalProjects = projects.length;
    const completedTasks = tasks.filter((task) => task.status === 'done').length;
    const inProgressTasks = tasks.filter((task) => task.status === 'in-progress').length;
    const pendingTasks = tasks.filter((task) => task.status === 'todo').length;
    return {
      totalTasks,
      totalProjects,
      completedTasks,
      inProgressTasks,
      pendingTasks,
    };
  }
}
export function buildProjectStats(projects: Project[], tasks: Task[]) {
  {
    return projects.map((project) => {
      const projectTasks = tasks.filter((task) => task.projectId === project.id);

      const totalTasks = projectTasks.length;
      const completedTasks = projectTasks.filter((task) => task.status === 'done').length;

      const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return {
        ...project,
        totalTasks,
        completedTasks,
        progress,
      };
    });
  }
}
