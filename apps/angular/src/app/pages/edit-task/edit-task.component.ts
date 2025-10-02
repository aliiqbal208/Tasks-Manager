import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApiService, Task, UpdateTaskData } from '../../services/api.service';
import { TaskFormComponent } from '../../components/tasks/task-form/task-form.component';

@Component({
  selector: 'app-edit-task',
  standalone: true,
  imports: [CommonModule, TaskFormComponent],
  templateUrl: './edit-task.component.html',
  styleUrls: ['./edit-task.component.css']
})
export class EditTaskComponent implements OnInit, OnDestroy {
  task: Task | null = null;
  isLoading = false;
  errorMessage = '';
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTask();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTask(): void {
    const taskId = this.route.snapshot.paramMap.get('id');
    if (!taskId) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.getTask(taskId).subscribe({
      next: (response) => {
        this.task = response.data.task;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load task. Please try again.';
        this.isLoading = false;
        console.error('Error loading task:', error);
      }
    });
  }

  onTaskUpdate(taskData: UpdateTaskData | any): void {
    if (!this.task) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.updateTask(this.task.id, taskData).subscribe({
      next: (response) => {
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to update task. Please try again.';
        this.isLoading = false;
        console.error('Error updating task:', error);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/dashboard']);
  }
}
