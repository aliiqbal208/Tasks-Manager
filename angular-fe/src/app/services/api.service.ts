import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

// Types
export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    user: User;
    tokens: AuthTokens;
  };
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: 'WORK' | 'PERSONAL' | 'STUDY' | 'HEALTH' | 'OTHER';
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  completed: boolean;
  dueDate?: string;
  progress: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TasksResponse {
  status: string;
  results: number;
  data: {
    tasks: Task[];
  };
}

export interface CreateTaskData {
  title: string;
  description?: string;
  category: Task['category'];
  status?: Task['status'];
  priority?: Task['priority'];
  dueDate?: string;
  progress?: number;
}

export interface UpdateTaskData extends Partial<CreateTaskData> {
  completed?: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData extends LoginData {
  name?: string;
}

export interface UpdateProfileData {
  name?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface ProfileResponse {
  status: string;
  data: { user: User };
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly API_BASE_URL = 'http://localhost:4000/api/v1';
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('accessToken');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    if (error.status === 401) {
      // Try to refresh token
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        return this.refreshToken().pipe(
          tap(() => {
            // Retry the original request
            window.location.reload();
          }),
          catchError(() => {
            this.logout();
            return throwError(() => error);
          })
        ) as Observable<never>;
      } else {
        this.logout();
      }
    }
    return throwError(() => error);
  }

  private refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token'));
    }

    return this.http.post<AuthResponse>(`${this.API_BASE_URL}/auth/refresh-token`, {
      refreshToken
    }).pipe(
      tap(response => {
        const { accessToken, refreshToken: newRefreshToken } = response.data.tokens;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);
      })
    );
  }

  private logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  }

  // Auth endpoints
  login(data: LoginData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_BASE_URL}/auth/login`, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  register(data: RegisterData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_BASE_URL}/auth/register`, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  getCurrentUser(): Observable<{ status: string; data: { user: User } }> {
    return this.http.get<{ status: string; data: { user: User } }>(`${this.API_BASE_URL}/auth/me`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  // Task endpoints
  getTasks(queryParams?: string): Observable<TasksResponse> {
    const url = queryParams ? `${this.API_BASE_URL}/tasks${queryParams}` : `${this.API_BASE_URL}/tasks`;
    return this.http.get<TasksResponse>(url, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  getTask(id: string): Observable<{ status: string; data: { task: Task } }> {
    return this.http.get<{ status: string; data: { task: Task } }>(`${this.API_BASE_URL}/tasks/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  createTask(data: CreateTaskData): Observable<{ status: string; data: { task: Task } }> {
    return this.http.post<{ status: string; data: { task: Task } }>(`${this.API_BASE_URL}/tasks`, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  updateTask(id: string, data: UpdateTaskData): Observable<{ status: string; data: { task: Task } }> {
    return this.http.patch<{ status: string; data: { task: Task } }>(`${this.API_BASE_URL}/tasks/${id}`, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  deleteTask(id: string): Observable<{ status: string; data: null }> {
    return this.http.delete<{ status: string; data: null }>(`${this.API_BASE_URL}/tasks/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  // Profile endpoints
  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.API_BASE_URL}/profile`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  updateProfile(data: UpdateProfileData): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(`${this.API_BASE_URL}/profile`, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  changePassword(data: ChangePasswordData): Observable<{ status: string; message: string }> {
    return this.http.post<{ status: string; message: string }>(`${this.API_BASE_URL}/profile/change-password`, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }
}
