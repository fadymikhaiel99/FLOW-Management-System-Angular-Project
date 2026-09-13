import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateTask } from '../../../core/modals/projects-interface';
import { TasksService } from '../../../core/services/tasks-service';

@Component({
  selector: 'app-add-task-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './add-task-modal.html',
  styleUrl: './add-task-modal.css',
})
export class AddTaskModal {
  constructor(private _TasksService: TasksService) {}
  @Input({ required: true }) projectId!: string;
  @Output() taskAdded = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  // Zoneless app: signals so the view re-renders on subscribe callbacks.
  isSubmitting = signal(false);
  serverError = signal<string | null>(null);

  onClose() {
    this.close.emit();
  }

  addTaskForm = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl('', Validators.required),
    priority: new FormControl('high'),
    status: new FormControl('todo'),
    dueDate: new FormControl('', Validators.required),
  });

  onSubmit() {
    if (this.addTaskForm.invalid) {
      this.addTaskForm.markAllAsTouched();
      return;
    }

    const task: CreateTask = {
      title: this.addTaskForm.value.title!,
      description: this.addTaskForm.value.description!,
      priority: this.addTaskForm.value.priority!,
      status: this.addTaskForm.value.status!,
      dueDate: this.addTaskForm.value.dueDate!,
      projectId: this.projectId,
    };

    this.serverError.set(null);
    this.isSubmitting.set(true);

    this._TasksService.addTask(task).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.taskAdded.emit();
      },
      error: () => {
        this.isSubmitting.set(false);
        this.serverError.set('Could not add the task. Please try again.');
      },
    });
  }
}
