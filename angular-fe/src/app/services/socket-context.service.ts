import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { SocketService } from './socket.service';
import { Task } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class SocketContextService implements OnDestroy {
  private taskCreatedSubject = new BehaviorSubject<{ task: Task } | null>(null);
  private taskUpdatedSubject = new BehaviorSubject<{ task: Task } | null>(null);
  private taskDeletedSubject = new BehaviorSubject<{ taskId: string } | null>(null);
  private isConnectedSubject = new BehaviorSubject<boolean>(false);
  private connectionErrorSubject = new BehaviorSubject<string | null>(null);
  private serverInfoSubject = new BehaviorSubject<any>(null);

  public taskCreated$ = this.taskCreatedSubject.asObservable();
  public taskUpdated$ = this.taskUpdatedSubject.asObservable();
  public taskDeleted$ = this.taskDeletedSubject.asObservable();
  public isConnected$ = this.isConnectedSubject.asObservable();
  public connectionError$ = this.connectionErrorSubject.asObservable();
  public serverInfo$ = this.serverInfoSubject.asObservable();

  private subscriptions: Subscription[] = [];

  constructor(private socketService: SocketService) {
    this.setupSocketListeners();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupSocketListeners(): void {
    // Listen to socket connection status
    this.subscriptions.push(
      this.socketService.isConnected$.subscribe(connected => {
        this.isConnectedSubject.next(connected);
      })
    );

    this.subscriptions.push(
      this.socketService.connectionError$.subscribe(error => {
        this.connectionErrorSubject.next(error);
      })
    );

    this.subscriptions.push(
      this.socketService.serverInfo$.subscribe(info => {
        this.serverInfoSubject.next(info);
      })
    );

    // Listen to custom events for task updates
    this.subscriptions.push(
      new Observable(observer => {
        const handleTaskCreated = (event: CustomEvent) => {
          observer.next({ type: 'task-created', data: event.detail });
        };

        const handleTaskUpdated = (event: CustomEvent) => {
          observer.next({ type: 'task-updated', data: event.detail });
        };

        const handleTaskDeleted = (event: CustomEvent) => {
          observer.next({ type: 'task-deleted', data: event.detail });
        };

        window.addEventListener('socket:task-created', handleTaskCreated as EventListener);
        window.addEventListener('socket:task-updated', handleTaskUpdated as EventListener);
        window.addEventListener('socket:task-deleted', handleTaskDeleted as EventListener);

        return () => {
          window.removeEventListener('socket:task-created', handleTaskCreated as EventListener);
          window.removeEventListener('socket:task-updated', handleTaskUpdated as EventListener);
          window.removeEventListener('socket:task-deleted', handleTaskDeleted as EventListener);
        };
      }).subscribe((event: any) => {
        switch (event.type) {
          case 'task-created':
            this.taskCreatedSubject.next(event.data);
            break;
          case 'task-updated':
            this.taskUpdatedSubject.next(event.data);
            break;
          case 'task-deleted':
            this.taskDeletedSubject.next(event.data);
            break;
        }
      })
    );
  }

  public connect(token: string): void {
    this.socketService.connect(token);
  }

  public disconnect(): void {
    this.socketService.disconnect();
  }

  public joinTaskRoom(taskId: string): void {
    this.socketService.joinTaskRoom(taskId);
  }

  public leaveTaskRoom(taskId: string): void {
    this.socketService.leaveTaskRoom(taskId);
  }

  public ping(): void {
    this.socketService.ping();
  }

  public get isConnected(): boolean {
    return this.socketService.isConnected;
  }

  public get connectionError(): string | null {
    return this.connectionErrorSubject.value;
  }

  public get serverInfo(): any {
    return this.serverInfoSubject.value;
  }
}
