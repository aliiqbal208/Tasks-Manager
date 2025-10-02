import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApiService, Task } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { SocketContextService } from '../../services/socket-context.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CommonModule, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  isLoading = false;
  errorMessage = '';
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private socketContext: SocketContextService
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.setupSocketListeners();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSocketListeners(): void {
    // Listen for real-time task updates
    this.socketContext.taskCreated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        if (data) {
          this.tasks.unshift(data.task);
        }
      });

    this.socketContext.taskUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        if (data) {
          const index = this.tasks.findIndex(task => task.id === data.task.id);
          if (index !== -1) {
            this.tasks[index] = data.task;
          }
        }
      });

    this.socketContext.taskDeleted$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        if (data) {
          this.tasks = this.tasks.filter(task => task.id !== data.taskId);
        }
      });
  }

  loadTasks(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.getTasks().subscribe({
      next: (response) => {
        this.tasks = response.data.tasks;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load tasks. Please try again.';
        this.isLoading = false;
        console.error('Error loading tasks:', error);
      }
    });
  }

  getTasksByStatus(status: string): Task[] {
    return this.tasks.filter(task => task.status === status);
  }

  getStatusCount(status: string): number {
    return this.getTasksByStatus(status).length;
  }

  getTotalTasks(): number {
    return this.tasks.length;
  }

  getCompletedTasks(): number {
    return this.tasks.filter(task => task.status === 'DONE').length;
  }

  getCompletionPercentage(): number {
    if (this.tasks.length === 0) return 0;
    return Math.round((this.getCompletedTasks() / this.tasks.length) * 100);
  }

  onTaskClick(task: Task): void {
    this.router.navigate(['/tasks/edit', task.id]);
  }

  onNewTask(): void {
    this.router.navigate(['/tasks/new']);
  }

  toggleTaskStatus(task: Task, event: Event): void {
    event.stopPropagation();
    this.isLoading = true;
    
    const newStatus: 'TODO' | 'IN_PROGRESS' | 'DONE' = task.status === 'DONE' ? 'TODO' : 'DONE';
    const updateData = { status: newStatus };
    
    this.apiService.updateTask(task.id, updateData).subscribe({
      next: () => {
        task.status = newStatus;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to update task status';
        this.isLoading = false;
        console.error('Error updating task:', error);
      }
    });
  }

  editTask(task: Task, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/tasks/edit', task.id]);
  }

  deleteTask(task: Task, event: Event): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this task?')) {
      this.isLoading = true;
      
      this.apiService.deleteTask(task.id).subscribe({
        next: () => {
          this.tasks = this.tasks.filter(t => t.id !== task.id);
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = 'Failed to delete task';
          this.isLoading = false;
          console.error('Error deleting task:', error);
        }
      });
    }
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'HIGH': return 'priority-high';
      case 'MEDIUM': return 'priority-medium';
      case 'LOW': return 'priority-low';
      default: return '';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'TODO': return 'status-todo';
      case 'IN_PROGRESS': return 'status-in-progress';
      case 'DONE': return 'status-done';
      default: return '';
    }
  }

  getProgressColor(progress: number): string {
    if (progress < 30) return '#ef4444';
    if (progress < 70) return '#f59e0b';
    return '#10b981';
  }

  getDueDateClass(dueDate: string): string {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'overdue';
    if (diffDays === 0) return 'due-today';
    if (diffDays <= 3) return 'due-soon';
    return 'due-normal';
  }
}
