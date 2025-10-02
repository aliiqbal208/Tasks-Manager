import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService, CreateTaskData } from '../../services/api.service';
import { TaskFormComponent } from '../../components/tasks/task-form/task-form.component';

@Component({
  selector: 'app-create-task',
  standalone: true,
  imports: [CommonModule, TaskFormComponent],
  templateUrl: './create-task.component.html',
  styleUrls: ['./create-task.component.css']
})
export class CreateTaskComponent implements OnInit {
  isLoading = false;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {}

  onTaskSubmit(taskData: CreateTaskData | any): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.createTask(taskData).subscribe({
      next: (response) => {
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to create task. Please try again.';
        this.isLoading = false;
        console.error('Error creating task:', error);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/dashboard']);
  }
}
