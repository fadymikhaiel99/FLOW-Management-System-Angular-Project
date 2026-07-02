import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Project } from '../modals/projects-interface';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  constructor(private _HttpClient: HttpClient) {}

  getProjects(): Observable<Project[]> {
    return this._HttpClient.get<Project[]>(`http://localhost:3000/projects`);
  }
  getSpecificProject(projectId: string): Observable<Project> {
    return this._HttpClient.get<Project>(`http://localhost:3000/projects/${projectId}`);
  }
}
