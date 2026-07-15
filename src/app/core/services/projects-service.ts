import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin, Observable, of, switchMap, tap } from 'rxjs';
import { CreateProject, Project } from '../modals/projects-interface';
import { TasksService } from './tasks-service';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  private projectsSubject = new BehaviorSubject<Project[]>([]);
  projects$ = this.projectsSubject.asObservable();
  baseUrl: string = 'http://localhost:3000';
  constructor(
    private _HttpClient: HttpClient,
    private _TasksService: TasksService,
  ) {}
  fetchProjects(): void {
    this.getProjects().subscribe({
      next: (projects) => {
        this.projectsSubject.next(projects);
      },
    });
  }
  getProjects(): Observable<Project[]> {
    return this._HttpClient.get<Project[]>(`http://localhost:3000/projects`);
  }
  getSpecificProject(projectId: string): Observable<Project> {
    return this._HttpClient.get<Project>(`http://localhost:3000/projects/${projectId}`);
  }
  addProject(project: CreateProject): Observable<Project> {
    return this._HttpClient.post<Project>(`${this.baseUrl}/projects`, project).pipe(
      tap(() => {
        this.fetchProjects();
      }),
    );
  }
  deleteProjectById(projectId: string) {
    return this._HttpClient.delete(`${this.baseUrl}/projects/${projectId}`);
  }
  deleteProjectWithTasks(projectId: string): Observable<unknown> {
    return this._TasksService.getTasksByProjectId(projectId).pipe(
      switchMap((tasks) => {
        console.log(tasks);
        const deleteRequests = tasks.map((task) => this._TasksService.deleteTaskById(task.id));

        return deleteRequests.length ? forkJoin(deleteRequests) : of([]);
      }),
      switchMap(() => {
        console.log('Deleting Project...');
        return this.deleteProjectById(projectId);
      }),
      tap(() => {
        this.fetchProjects();
      }),
    );
  }
  editProject(project: Project) {
    return this._HttpClient.patch<Project>(`${this.baseUrl}/projects/${project.id}`, project).pipe(
      tap(() => {
        this.fetchProjects();
      }),
    );
  }
}
