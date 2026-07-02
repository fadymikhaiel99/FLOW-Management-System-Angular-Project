import { Component } from '@angular/core';
import { ProjectsService } from '../../../../core/services/projects-service';
import { Observable } from 'rxjs';
import { Project } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { getProjectProgress } from '../../../../core/utils/project-utils';

@Component({
  selector: 'app-projects-page',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.css',
})
export class ProjectsPage {
  projects$: Observable<Project[]>;

  constructor(private _ProjectsService: ProjectsService) {
    this.projects$ = this._ProjectsService.getProjects();
  }

  getProgress = getProjectProgress;
}
