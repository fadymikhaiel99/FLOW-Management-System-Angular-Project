import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import { Project } from '../../../core/modals/projects-interface';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectsService } from '../../../core/services/projects-service';

@Component({
  selector: 'app-edit-project-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './edit-project-modal.html',
  styleUrl: './edit-project-modal.css',
})
export class EditProjectModal implements OnInit {
  constructor(private _ProjectsService: ProjectsService) {}
  @Output() discardEditing = new EventEmitter();
  @Output() projectUpdated = new EventEmitter();
  @Input({ required: true }) project!: Project;

  // Zoneless app: signals so the view re-renders on subscribe callbacks.
  isSubmitting = signal(false);
  serverError = signal<string | null>(null);

  projectForm = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: Validators.required }),
    description: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });

  ngOnInit(): void {
    this.projectForm.patchValue({
      title: this.project.title,
      description: this.project.description,
    });
  }

  onSubmit() {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    const updatedProject: Project = {
      ...this.project,
      ...this.projectForm.value,
    };

    this.serverError.set(null);
    this.isSubmitting.set(true);

    this._ProjectsService.editProject(updatedProject).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.projectUpdated.emit();
      },
      error: () => {
        this.isSubmitting.set(false);
        this.serverError.set('Could not save changes. Please try again.');
      },
    });
  }

  onDiscard() {
    this.discardEditing.emit();
  }
}
