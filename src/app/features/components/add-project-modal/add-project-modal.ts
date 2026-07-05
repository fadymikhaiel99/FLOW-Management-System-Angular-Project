import { Component, Input, Output } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  ɵInternalFormsSharedModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { ProjectsService } from '../../../core/services/projects-service';
import { EventEmitter } from '@angular/core';

@Component({
  selector: 'app-add-project-modal',
  imports: [ɵInternalFormsSharedModule, ReactiveFormsModule],
  templateUrl: './add-project-modal.html',
  styleUrl: './add-project-modal.css',
})
export class AddProjectModal {
  @Output() projectAdded = new EventEmitter();
  @Output() closeModal = new EventEmitter();
  onCloseModal() {
    this.closeModal.emit();
  }
  constructor(private _ProjectsService: ProjectsService) {}
  addProjectModal = new FormGroup({
    title: new FormControl(null, Validators.required),
    description: new FormControl(null, Validators.required),
  });
  createProject() {
    const newProject = {
      title: this.addProjectModal.value.title!,
      description: this.addProjectModal.value.description!,
      completedTasks: 0,
      totalTasks: 0,
      ownerId: '1',
      createdAt: new Date().toISOString(),
    };
    this._ProjectsService.addProject(newProject).subscribe({
      next: (res) => {
        this.projectAdded.emit();
        this.closeModal.emit();
        console.log(res);
      },
    });
  }
}
