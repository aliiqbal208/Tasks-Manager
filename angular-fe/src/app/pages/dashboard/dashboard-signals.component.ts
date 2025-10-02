import { Component, OnInit, OnDestroy, signal, computed, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApiService, Task } from '../../services/api.service';
import { AuthSignalsService } from '../../services/auth-signals.service';
import { SocketSignalsService } from '../../services/socket-signals.service';

@Component({
  selector: 'app-dashboard-signals',
  standalone: true,
  imports: [RouterLink, CommonModule, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardSignalsComponent implements OnInit, OnDestroy {
  // Signals for reactive state
  private tasksSignal = signal<Task[]>([]);
  private isLoadingSignal = signal<boolean>(false);
  private errorMessageSignal = signal<string>('');

  // Computed signals (derived state)
  public tasks = this.tasksSignal.asReadonly();
  public isLoading = this.isLoadingSignal.asReadonly();
  public errorMessage = this.errorMessageSignal.asReadonly();

  // Computed signals for task statistics
  public totalTasks = computed(() => this.tasks().length);
  public completedTasks = computed(() => this.tasks().filter(task => task.status === 'DONE').length);
  public completionPercentage = computed(() => {
    const total = this.totalTasks();
    return total === 0 ? 0 : Math.round((this.completedTasks() / total) * 100);
  });
  public inProgressTasks = computed(() => this.tasks().filter(task => task.status === 'IN_PROGRESS').length);

  // Computed signals for task filtering
  public tasksByStatus = computed(() => ({
    todo: this.tasks().filter(task => task.status === 'TODO'),
    inProgress: this.tasks().filter(task => task.status === 'IN_PROGRESS'),
    done: this.tasks().filter(task => task.status === 'DONE')
  }));

  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private authService: AuthSignalsService,
    private router: Router,
    private socketContext: SocketSignalsService
  ) {
    // Effect to handle real-time task updates
    effect(() => {
      const taskCreated = this.socketContext.taskCreated();
      if (taskCreated) {
        this.tasksSignal.update(tasks => [taskCreated.task, ...tasks]);
      }
    });

    effect(() => {
      const taskUpdated = this.socketContext.taskUpdated();
      if (taskUpdated) {
        this.tasksSignal.update(tasks => 
          tasks.map(task => task.id === taskUpdated.task.id ? taskUpdated.task : task)
        );
      }
    });

    effect(() => {
      const taskDeleted = this.socketContext.taskDeleted();
      if (taskDeleted) {
        this.tasksSignal.update(tasks => 
          tasks.filter(task => task.id !== taskDeleted.taskId)
        );
      }
    });
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTasks(): void {
    this.isLoadingSignal.set(true);
    this.errorMessageSignal.set('');

    this.apiService.getTasks().subscribe({
      next: (response) => {
        this.tasksSignal.set(response.data.tasks);
        this.isLoadingSignal.set(false);
      },
      error: (error) => {
        this.errorMessageSignal.set('Failed to load tasks. Please try again.');
        this.isLoadingSignal.set(false);
        console.error('Error loading tasks:', error);
      }
    });
  }

  getTasksByStatus(status: string): Task[] {
    return this.tasks().filter(task => task.status === status);
  }

  getStatusCount(status: string): number {
    return this.getTasksByStatus(status).length;
  }

  getTotalTasks(): number {
    return this.totalTasks();
  }

  getCompletedTasks(): number {
    return this.completedTasks();
  }

  getCompletionPercentage(): number {
    return this.completionPercentage();
  }

  onTaskClick(task: Task): void {
    this.router.navigate(['/tasks/edit', task.id]);
  }

  onNewTask(): void {
    this.router.navigate(['/tasks/new']);
  }

  toggleTaskStatus(task: Task, event: Event): void {
    event.stopPropagation();
    this.isLoadingSignal.set(true);
    
    const newStatus: 'TODO' | 'IN_PROGRESS' | 'DONE' = task.status === 'DONE' ? 'TODO' : 'DONE';
    const updateData = { status: newStatus };
    
    this.apiService.updateTask(task.id, updateData).subscribe({
      next: () => {
        this.tasksSignal.update(tasks => 
          tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t)
        );
        this.isLoadingSignal.set(false);
      },
      error: (error) => {
        this.errorMessageSignal.set('Failed to update task status');
        this.isLoadingSignal.set(false);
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
      this.isLoadingSignal.set(true);
      
      this.apiService.deleteTask(task.id).subscribe({
        next: () => {
          this.tasksSignal.update(tasks => tasks.filter(t => t.id !== task.id));
          this.isLoadingSignal.set(false);
        },
        error: (error) => {
          this.errorMessageSignal.set('Failed to delete task');
          this.isLoadingSignal.set(false);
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
