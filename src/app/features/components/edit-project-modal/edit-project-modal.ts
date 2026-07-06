import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Project } from '../../../core/modals/projects-interface';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
  projectForm = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    description: new FormControl('', { nonNullable: true }),
  });
  ngOnInit(): void {
    this.projectForm.patchValue({
      title: this.project.title,
      description: this.project.description,
    });
    console.log('fady');
    console.log(this.project);
    console.log(this.projectForm.value);
  }
  onSubmit() {
    if (this.projectForm.invalid) return;
    const updatedProject = {
      ...this.project,
      ...this.projectForm.value,
    };
    this._ProjectsService.editProject(updatedProject).subscribe({
      next: (res) => {
        this.projectUpdated.emit();
        console.log(res);
      },
    });
  }
  onDiscard() {
    this.discardEditing.emit();
  }
}
