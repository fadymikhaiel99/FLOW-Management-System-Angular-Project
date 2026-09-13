import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProjectsService } from '../../../core/services/projects-service';
import { CreateProject } from '../../../core/modals/projects-interface';

@Component({
  selector: 'app-add-project-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './add-project-modal.html',
  styleUrl: './add-project-modal.css',
})
export class AddProjectModal {
  @Output() closeModal = new EventEmitter();
  onCloseModal() {
    this.closeModal.emit();
  }
  constructor(private _ProjectsService: ProjectsService) {}
  addProjectModal = new FormGroup({
    title: new FormControl(null, Validators.required),
    description: new FormControl(null, Validators.required),
  });
  // Zoneless app: signals so the view re-renders on subscribe callbacks.
  isSubmitting = signal(false);
  serverError = signal<string | null>(null);

  createProject() {
    if (this.addProjectModal.invalid) {
      this.addProjectModal.markAllAsTouched();
      return;
    }

    const newProject: CreateProject = {
      title: this.addProjectModal.value.title!,
      description: this.addProjectModal.value.description!,
      completedTasks: 0,
      totalTasks: 0,
      createdAt: new Date().toISOString(),
    };

    this.serverError.set(null);
    this.isSubmitting.set(true);

    this._ProjectsService.addProject(newProject).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.closeModal.emit();
      },
      error: () => {
        this.isSubmitting.set(false);
        this.serverError.set('Could not create the project. Please try again.');
      },
    });
  }
}
