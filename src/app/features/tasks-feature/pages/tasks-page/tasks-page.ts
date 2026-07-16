import { Component, inject } from '@angular/core';
import { TasksService } from '../../../../core/services/tasks-service';
import { map } from 'rxjs';
import { Task } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-tasks-page',
  imports: [AsyncPipe],
  templateUrl: './tasks-page.html',
  styleUrl: './tasks-page.css',
})
export class TasksPage {
  private _TasksService = inject(TasksService);
  tasksByStatus$ = this._TasksService.tasks$.pipe(
    map((tasks) => {
      return tasks.reduce(
        (groups, task) => {
          switch (task.status) {
            case 'todo':
              groups.todo.push(task);
              break;

            case 'in-progress':
              groups.inProgress.push(task);
              break;

            case 'done':
              groups.done.push(task);
              break;
          }

          return groups;
        },
        {
          todo: [] as Task[],
          inProgress: [] as Task[],
          done: [] as Task[],
        },
      );
    }),
  );
}
