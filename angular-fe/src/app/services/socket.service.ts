import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { Task } from './api.service';

export interface SocketEvents {
  'task-created': (data: { task: Task }) => void;
  'task-updated': (data: { task: Task }) => void;
  'task-deleted': (data: { taskId: string }) => void;
  'connection-status': (data: { online: boolean }) => void;
  'pong': () => void;
  'server-info': (data: { serverStartTime: string; serverUptime: number; connectedUsers: number }) => void;
  'connection-confirmed': (data: { userId: string; socketId: string; serverTime: string }) => void;
  'connect': () => void;
  'disconnect': (reason: string) => void;
  'connect_error': (error: Error) => void;
  'reconnect': (attempt: number) => void;
  'reconnect_attempt': (attempt: number) => void;
  'reconnect_error': (error: Error) => void;
  'reconnect_failed': () => void;
}

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket | null = null;
  private isConnectedSubject = new BehaviorSubject<boolean>(false);
  private connectionErrorSubject = new BehaviorSubject<string | null>(null);
  private serverInfoSubject = new BehaviorSubject<any>(null);

  public isConnected$ = this.isConnectedSubject.asObservable();
  public connectionError$ = this.connectionErrorSubject.asObservable();
  public serverInfo$ = this.serverInfoSubject.asObservable();

  constructor() {
    this.setupEventListeners();
  }

  public connect(token: string): void {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    const serverUrl = 'http://localhost:4000';
    console.log('Connecting to socket server:', serverUrl);

    this.socket = io(serverUrl, {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true,
      path: '/socket.io',
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000
    });

    this.setupSocketEventListeners();
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnectedSubject.next(false);
    }
  }

  private setupEventListeners(): void {
    // Setup global event listeners
    window.addEventListener('beforeunload', () => {
      this.disconnect();
    });
  }

  private setupSocketEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.isConnectedSubject.next(true);
      this.connectionErrorSubject.next(null);
    });

    this.socket.on('disconnect', (reason: string) => {
      console.log('Socket disconnected:', reason);
      this.isConnectedSubject.next(false);
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, reconnect manually
        console.log('Server disconnected, attempting to reconnect...');
        setTimeout(() => {
          if (this.socket && !this.socket.connected) {
            this.socket.connect();
          }
        }, 1000);
      }
    });

    this.socket.on('connect_error', (error: Error) => {
      console.error('Socket connection error:', error);
      this.connectionErrorSubject.next(error.message);
      this.isConnectedSubject.next(false);
    });

    // Reconnection events
    this.socket.io.on('reconnect', (attempt: number) => {
      console.log('Socket reconnected after', attempt, 'attempts');
      this.connectionErrorSubject.next(null);
    });

    this.socket.io.on('reconnect_attempt', (attempt: number) => {
      console.log('Socket reconnection attempt:', attempt);
    });

    this.socket.io.on('reconnect_error', (error: Error) => {
      console.error('Socket reconnection error:', error);
    });

    this.socket.io.on('reconnect_failed', () => {
      console.error('Socket reconnection failed');
      this.connectionErrorSubject.next('Failed to reconnect to server');
    });

    // Task events
    this.socket.on('task-created', (data: { task: Task }) => {
      console.log('Task created:', data.task);
      window.dispatchEvent(new CustomEvent('socket:task-created', { detail: data }));
    });

    this.socket.on('task-updated', (data: { task: Task }) => {
      console.log('Task updated:', data.task);
      window.dispatchEvent(new CustomEvent('socket:task-updated', { detail: data }));
    });

    this.socket.on('task-deleted', (data: { taskId: string }) => {
      console.log('Task deleted:', data.taskId);
      window.dispatchEvent(new CustomEvent('socket:task-deleted', { detail: data }));
    });

    this.socket.on('connection-status', (data: { online: boolean }) => {
      console.log('Connection status:', data.online);
      this.isConnectedSubject.next(data.online);
    });

    this.socket.on('pong', () => {
      console.log('Pong received');
      window.dispatchEvent(new CustomEvent('socket:pong'));
    });

    this.socket.on('server-info', (data: { serverStartTime: string; serverUptime: number; connectedUsers: number }) => {
      console.log('Server info:', data);
      this.serverInfoSubject.next(data);
    });

    this.socket.on('connection-confirmed', (data: { userId: string; socketId: string; serverTime: string }) => {
      console.log('Connection confirmed:', data);
    });
  }

  public on<K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]): void {
    if (this.socket) {
      this.socket.on(event, callback as any);
    }
  }

  public off<K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]): void {
    if (this.socket) {
      this.socket.off(event, callback as any);
    }
  }

  public emit(event: string, data?: any): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  }

  public joinTaskRoom(taskId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join-task', taskId);
    }
  }

  public leaveTaskRoom(taskId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('leave-task', taskId);
    }
  }

  public ping(): void {
    if (this.socket?.connected) {
      this.socket.emit('ping');
    }
  }

  public get isConnected(): boolean {
    return !!this.socket && this.socket.connected;
  }

  public get socketId(): string | undefined {
    return this.socket?.id;
  }

  public checkConnection(): void {
    if (this.socket?.connected) {
      this.socket.emit('check-connection');
    }
  }
}
