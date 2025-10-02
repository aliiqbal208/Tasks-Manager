import { Injectable, signal, computed, effect } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { ApiService, LoginData, RegisterData, User } from './api.service';
import { SocketContextService } from './socket-context.service';

@Injectable({
  providedIn: 'root'
})
export class AuthSignalsService {
  // Signals for reactive state
  private userSignal = signal<User | null>(null);
  private loadingSignal = signal<boolean>(true);

  // Computed signals (derived state)
  public user = this.userSignal.asReadonly();
  public loading = this.loadingSignal.asReadonly();
  
  // Computed signal for authentication status
  public isAuthenticated = computed(() => !!this.user());

  constructor(
    private apiService: ApiService,
    private socketContext: SocketContextService
  ) {
    this.initAuth();
    
    // Effect to handle side effects when user changes
    effect(() => {
      const user = this.user();
      if (user) {
        console.log('User authenticated:', user.name);
      } else {
        console.log('User logged out');
      }
    });
  }

  private initAuth(): void {
    const token = localStorage.getItem('accessToken');
    if (token) {
      this.apiService.getCurrentUser().pipe(
        tap(response => {
          this.userSignal.set(response.data.user);
          // Connect to WebSocket if user is already authenticated
          this.socketContext.connect(token);
        }),
        catchError(error => {
          console.error('Failed to get current user:', error);
          this.logout();
          return of(null);
        })
      ).subscribe(() => {
        this.loadingSignal.set(false);
      });
    } else {
      this.loadingSignal.set(false);
    }
  }

  login(data: LoginData): Observable<any> {
    return this.apiService.login(data).pipe(
      tap(response => {
        const { user, tokens } = response.data;
        localStorage.setItem('accessToken', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
        this.userSignal.set(user);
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
        this.userSignal.set(user);
        // Connect to WebSocket after successful registration
        this.socketContext.connect(tokens.accessToken);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this.userSignal.set(null);
    // Disconnect from WebSocket on logout
    this.socketContext.disconnect();
  }

  updateUser(userData: User): void {
    this.userSignal.set(userData);
  }

  // Signal-based methods for reactive updates
  setLoading(loading: boolean): void {
    this.loadingSignal.set(loading);
  }
}
