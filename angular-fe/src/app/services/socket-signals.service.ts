import { Injectable, signal, computed, effect, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { SocketService } from './socket.service';
import { Task } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class SocketSignalsService implements OnDestroy {
  // Signals for reactive state
  private taskCreatedSignal = signal<{ task: Task } | null>(null);
  private taskUpdatedSignal = signal<{ task: Task } | null>(null);
  private taskDeletedSignal = signal<{ taskId: string } | null>(null);
  private isConnectedSignal = signal<boolean>(false);
  private connectionErrorSignal = signal<string | null>(null);
  private serverInfoSignal = signal<any>(null);

  // Computed signals (derived state)
  public taskCreated = this.taskCreatedSignal.asReadonly();
  public taskUpdated = this.taskUpdatedSignal.asReadonly();
  public taskDeleted = this.taskDeletedSignal.asReadonly();
  public isConnected = this.isConnectedSignal.asReadonly();
  public connectionError = this.connectionErrorSignal.asReadonly();
  public serverInfo = this.serverInfoSignal.asReadonly();

  // Computed signal for connection status
  public connectionStatus = computed(() => ({
    connected: this.isConnected(),
    error: this.connectionError(),
    serverInfo: this.serverInfo()
  }));

  private subscriptions: Subscription[] = [];

  constructor(private socketService: SocketService) {
    this.setupSocketListeners();
    
    // Effect to handle side effects when connection status changes
    effect(() => {
      const status = this.connectionStatus();
      if (status.connected) {
        console.log('Socket connected');
      } else if (status.error) {
        console.error('Socket error:', status.error);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupSocketListeners(): void {
    // Listen to socket connection status
    this.subscriptions.push(
      this.socketService.isConnected$.subscribe(connected => {
        this.isConnectedSignal.set(connected);
      })
    );

    this.subscriptions.push(
      this.socketService.connectionError$.subscribe(error => {
        this.connectionErrorSignal.set(error);
      })
    );

    this.subscriptions.push(
      this.socketService.serverInfo$.subscribe(info => {
        this.serverInfoSignal.set(info);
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
            this.taskCreatedSignal.set(event.data);
            break;
          case 'task-updated':
            this.taskUpdatedSignal.set(event.data);
            break;
          case 'task-deleted':
            this.taskDeletedSignal.set(event.data);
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

  // Signal-based methods for reactive updates
  public clearTaskEvents(): void {
    this.taskCreatedSignal.set(null);
    this.taskUpdatedSignal.set(null);
    this.taskDeletedSignal.set(null);
  }
}
