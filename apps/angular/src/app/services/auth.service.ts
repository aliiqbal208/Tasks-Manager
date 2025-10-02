import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { ApiService, LoginData, RegisterData, User } from './api.service';
import { SocketContextService } from './socket-context.service';

export type { User };

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  private loadingSubject = new BehaviorSubject<boolean>(true);

  public user$ = this.userSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private socketContext: SocketContextService
  ) {
    this.initAuth();
  }

  get user(): User | null {
    return this.userSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.user;
  }

  get isLoading(): boolean {
    return this.loadingSubject.value;
  }

  private initAuth(): void {
    const token = localStorage.getItem('accessToken');
    if (token) {
      this.apiService.getCurrentUser().pipe(
        tap(response => {
          this.userSubject.next(response.data.user);
          // Connect to WebSocket if user is already authenticated
          this.socketContext.connect(token);
        }),
        catchError(error => {
          console.error('Failed to get current user:', error);
          this.logout();
          return of(null);
        })
      ).subscribe(() => {
        this.loadingSubject.next(false);
      });
    } else {
      this.loadingSubject.next(false);
    }
  }

  login(data: LoginData): Observable<any> {
    return this.apiService.login(data).pipe(
      tap(response => {
        const { user, tokens } = response.data;
        localStorage.setItem('accessToken', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
        this.userSubject.next(user);
        // Connect to WebSocket after successful login
        this.socketContext.connect(tokens.accessToken);
      })
    );
  }

  register(data: RegisterData): Observable<any> {
    return this.apiService.register(data).pipe(
      tap(response => {
        const { user, tokens } = response.data;
        localStorage.setItem('accessToken', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
        this.userSubject.next(user);
        // Connect to WebSocket after successful registration
        this.socketContext.connect(tokens.accessToken);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this.userSubject.next(null);
    // Disconnect from WebSocket on logout
    this.socketContext.disconnect();
  }

  updateUser(userData: User): void {
    this.userSubject.next(userData);
  }
}
