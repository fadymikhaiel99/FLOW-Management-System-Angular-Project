import { JsonPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TasksService } from '../../../core/services/tasks-service';
import { Task } from '../../../core/modals/projects-interface';

@Component({
  selector: 'app-add-task-modal',
  imports: [ReactiveFormsModule, JsonPipe],
  templateUrl: './add-task-modal.html',
  styleUrl: './add-task-modal.css',
})
export class AddTaskModal {
  constructor(private _TasksService: TasksService) {}
  @Input({ required: true }) projectId!: string;
  @Output() taskAdded = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();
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
    if (this.addTaskForm.invalid) return;
    const task = {
      ...this.addTaskForm.value,
      projectId: this.projectId,
    };
    console.log(task);
    this._TasksService.addTask(task as Task).subscribe({
      next: (res) => {
        this.taskAdded.emit();
        console.log(res);
      },
    });
  }
}
