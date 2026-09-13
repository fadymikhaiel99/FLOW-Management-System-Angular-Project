import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, forkJoin, Observable, of, switchMap, tap } from 'rxjs';
import { CreateProject, Project } from '../modals/projects-interface';
import { TasksService } from './tasks-service';
import { AuthenticationService } from './authentication-service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  private projectsSubject = new BehaviorSubject<Project[]>([]);
  projects$ = this.projectsSubject.asObservable();
  private baseUrl = environment.apiUrl;

  constructor(
    private _HttpClient: HttpClient,
    private _TasksService: TasksService,
    private _AuthenticationService: AuthenticationService,
  ) {}

  fetchProjects(): void {
    this.getProjects().subscribe({
      next: (projects) => this.projectsSubject.next(projects),
    });
  }

  getProjects(): Observable<Project[]> {
    const userId = this._AuthenticationService.getCurrentUserId();
    return this._HttpClient
      .get<Project[]>(`${this.baseUrl}/projects`, { params: { userId: userId ?? '' } })
      .pipe(catchError((err: HttpErrorResponse) => this.handleEmptyOwnedList(err)));
  }

  getSpecificProject(projectId: string): Observable<Project> {
    return this._HttpClient.get<Project>(`${this.baseUrl}/projects/${projectId}`);
  }

  addProject(project: CreateProject): Observable<Project> {
    const userId = this._AuthenticationService.getCurrentUserId();
    return this._HttpClient
      .post<Project>(`${this.baseUrl}/projects`, { ...project, userId })
      .pipe(tap(() => this.fetchProjects()));
  }

  deleteProjectById(projectId: string) {
    return this._HttpClient.delete(`${this.baseUrl}/projects/${projectId}`);
  }

  deleteProjectWithTasks(projectId: string): Observable<unknown> {
    return this._TasksService.getTasksByProjectId(projectId).pipe(
      switchMap((tasks) => {
        const deleteRequests = tasks.map((task) => this._TasksService.deleteTaskById(task.id));
        return deleteRequests.length ? forkJoin(deleteRequests) : of([]);
      }),
      switchMap(() => this.deleteProjectById(projectId)),
      tap(() => this.fetchProjects()),
    );
  }

  editProject(project: Project) {
    return this._HttpClient
      .patch<Project>(`${this.baseUrl}/projects/${project.id}`, project)
      .pipe(tap(() => this.fetchProjects()));
  }

  /**
   * json-server-auth doesn't do true per-item filtering on list endpoints --
   * it checks the *first* item in the collection against the requester, and
   * returns 403 with this specific message when there's nothing to check
   * against (i.e. the user genuinely owns zero items). We treat that one
   * case as "no projects yet", not an error. Any other error still propagates.
   */
  private handleEmptyOwnedList(err: HttpErrorResponse): Observable<Project[]> {
    if (err.status === 403) {
      return of([]);
    }
    throw err;
  }
}
