import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CreateTaskData, UpdateTaskData, Task } from '../../../services/api.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnInit {
  @Input() task?: Task;
  @Input() isLoading = false;
  @Output() onSubmit = new EventEmitter<CreateTaskData | UpdateTaskData>();
  @Output() onCancel = new EventEmitter<void>();

  taskForm: FormGroup;
  isEditing = false;

  categories = [
    { value: 'WORK', label: 'Work' },
    { value: 'PERSONAL', label: 'Personal' },
    { value: 'STUDY', label: 'Study' },
    { value: 'HEALTH', label: 'Health' },
    { value: 'OTHER', label: 'Other' }
  ];

  statuses = [
    { value: 'TODO', label: 'To Do' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'DONE', label: 'Done' }
  ];

  priorities = [
    { value: 'LOW', label: 'Low' },
    { value: 'MEDIUM', label: 'Medium' },
    { value: 'HIGH', label: 'High' }
  ];

  constructor(private fb: FormBuilder) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(200)]],
      description: ['', [Validators.maxLength(1000)]],
      category: ['WORK', Validators.required],
      status: ['TODO', Validators.required],
      priority: ['MEDIUM', Validators.required],
      dueDate: [''],
      progress: [0, [Validators.min(0), Validators.max(100)]],
      completed: [false]
    });
  }

  ngOnInit(): void {
    if (this.task) {
      this.isEditing = true;
      this.taskForm.patchValue({
        title: this.task.title,
        description: this.task.description || '',
        category: this.task.category,
        status: this.task.status,
        priority: this.task.priority,
        dueDate: this.task.dueDate ? this.task.dueDate.split('T')[0] : '',
        progress: this.task.progress,
        completed: this.task.completed
      });
    }
  }

  onFormSubmit(): void {
    if (this.taskForm.valid) {
      const formData = this.taskForm.value;
      
      // Convert dueDate to ISO string if provided
      if (formData.dueDate) {
        formData.dueDate = new Date(formData.dueDate).toISOString();
      }

      this.onSubmit.emit(formData);
    }
  }

  onCancelClick(): void {
    this.onCancel.emit();
  }

  get title() { return this.taskForm.get('title'); }
  get description() { return this.taskForm.get('description'); }
  get category() { return this.taskForm.get('category'); }
  get status() { return this.taskForm.get('status'); }
  get priority() { return this.taskForm.get('priority'); }
  get dueDate() { return this.taskForm.get('dueDate'); }
  get progress() { return this.taskForm.get('progress'); }
  get completed() { return this.taskForm.get('completed'); }
}
