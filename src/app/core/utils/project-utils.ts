import { Project } from '../modals/projects-interface';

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
