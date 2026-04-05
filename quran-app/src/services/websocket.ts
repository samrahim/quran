/**
 * WebSocket connection handler for real-time notifications
 */

const WS_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/^http/, "ws") ||
  "ws://localhost:8080";

export interface WSMessage {
  event: string;
  data?: any;
  timestamp?: string;
}

export interface Notification {
  id?: string;
  type:
    | "student_created"
    | "student_updated"
    | "attendance"
    | "group_created"
    | "info"
    | "error"
    | string;
  title: string;
  message: string;
  timestamp: string;
  read?: boolean;
  data?: any;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private isIntentionallyClosed = false;

  constructor(url: string = WS_URL) {
    this.url = url;
  }

  /**
   * Connect to WebSocket server
   */
  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      try {
        this.ws = new WebSocket(`${this.url}/ws`);

        this.ws.onopen = () => {
          console.log("✓ WebSocket connected");
          this.reconnectAttempts = 0;
          this.emit("connected", { status: "connected" });
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WSMessage = JSON.parse(event.data);
            console.log("📨 WS Message:", message.event, message.data);
            this.emit(message.event, message.data);
          } catch (err) {
            console.error("Failed to parse WS message:", err);
          }
        };

        this.ws.onerror = (error) => {
          console.error("✕ WebSocket error:", error);
          this.emit("error", error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log("✕ WebSocket disconnected");
          this.emit("disconnected", { status: "disconnected" });

          // Attempt to reconnect if not intentionally closed
          if (
            !this.isIntentionallyClosed &&
            this.reconnectAttempts < this.maxReconnectAttempts
          ) {
            this.reconnectAttempts++;
            console.log(
              `⟳ Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`,
            );
            setTimeout(
              () => this.connect().catch(console.error),
              this.reconnectDelay,
            );
          }
        };
      } catch (err) {
        console.error("Failed to create WebSocket:", err);
        reject(err);
      }
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  public disconnect(): void {
    this.isIntentionallyClosed = true;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    console.log("✓ WebSocket intentionally disconnected");
  }

  /**
   * Subscribe to an event
   */
  public on(event: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  /**
   * Emit an event to all listeners
   */
  private emit(event: string, data: any): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(data);
        } catch (err) {
          console.error(`Error in listener for event ${event}:`, err);
        }
      });
    }
  }

  /**
   * Send a message to the server
   */
  public send(message: WSMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn("WebSocket is not connected");
    }
  }

  /**
   * Get connection status
   */
  public isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Export singleton instance
export const wsService = new WebSocketService();

export default WebSocketService;
