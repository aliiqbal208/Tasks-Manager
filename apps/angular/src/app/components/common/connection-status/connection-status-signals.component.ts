import { Component, OnInit, OnDestroy, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SocketSignalsService } from '../../../services/socket-signals.service';

@Component({
  selector: 'app-connection-status-signals',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="connection-status" [class.connected]="isConnected()" [class.disconnected]="!isConnected()">
      <div class="status-indicator">
        <div class="status-dot" [class.online]="isConnected()" [class.offline]="!isConnected()"></div>
        <span class="status-text">
          {{ isConnected() ? 'Connected' : 'Disconnected' }}
        </span>
      </div>
      <div *ngIf="connectionError()" class="error-message">
        {{ connectionError() }}
      </div>
      <div *ngIf="serverInfo()" class="server-info">
        <small>Server uptime: {{ formatUptime(serverInfo().serverUptime) }}</small>
      </div>
    </div>
  `,
  styles: [`
    .connection-status {
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--bg-primary);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 8px 12px;
      box-shadow: var(--shadow);
      z-index: 1000;
      transition: all 0.3s ease;
    }

    .connection-status.connected {
      border-color: var(--success);
      background: rgba(16, 185, 129, 0.1);
    }

    .connection-status.disconnected {
      border-color: var(--error);
      background: rgba(239, 68, 68, 0.1);
    }

    .status-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      transition: background-color 0.3s ease;
    }

    .status-dot.online {
      background-color: var(--success);
      box-shadow: 0 0 6px rgba(16, 185, 129, 0.5);
    }

    .status-dot.offline {
      background-color: var(--error);
    }

    .status-text {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .error-message {
      margin-top: 4px;
      font-size: 0.75rem;
      color: var(--error);
    }

    .server-info {
      margin-top: 4px;
      font-size: 0.75rem;
      color: var(--text-secondary);
    }

    @media (max-width: 768px) {
      .connection-status {
        top: 10px;
        right: 10px;
        padding: 6px 10px;
      }
    }
  `]
})
export class ConnectionStatusSignalsComponent implements OnInit, OnDestroy {
  // Signals for reactive state
  private isConnectedSignal = signal<boolean>(false);
  private connectionErrorSignal = signal<string | null>(null);
  private serverInfoSignal = signal<any>(null);

  // Computed signals (derived state)
  public isConnected = this.isConnectedSignal.asReadonly();
  public connectionError = this.connectionErrorSignal.asReadonly();
  public serverInfo = this.serverInfoSignal.asReadonly();

  // Computed signal for connection status
  public connectionStatus = computed(() => ({
    connected: this.isConnected(),
    error: this.connectionError(),
    serverInfo: this.serverInfo()
  }));

  constructor(private socketContext: SocketSignalsService) {
    // Effect to handle side effects when connection status changes
    effect(() => {
      const status = this.connectionStatus();
      if (status.connected) {
        console.log('Socket connected via signals');
      } else if (status.error) {
        console.error('Socket error via signals:', status.error);
      }
    });
  }

  ngOnInit(): void {
    // Subscribe to socket context signals
    this.socketContext.isConnected.subscribe(connected => {
      this.isConnectedSignal.set(connected);
    });

    this.socketContext.connectionError.subscribe(error => {
      this.connectionErrorSignal.set(error);
    });

    this.socketContext.serverInfo.subscribe(info => {
      this.serverInfoSignal.set(info);
    });
  }

  ngOnDestroy(): void {
    // Signals automatically clean up, no manual subscription management needed
  }

  formatUptime(uptime: number): string {
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }
}
