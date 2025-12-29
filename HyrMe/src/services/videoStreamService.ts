export class VideoStreamService {
    private ws: WebSocket | null = null;
    private interviewId: string;
    private onConnected?: () => void;
    private onError?: (error: Event) => void;
    private onDisconnected?: () => void;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private shouldReconnect = true;

    constructor(
        interviewId: string,
        onConnected?: () => void,
        onError?: (error: Event) => void,
        onDisconnected?: () => void
    ) {
        this.interviewId = interviewId;
        this.onConnected = onConnected;
        this.onError = onError;
        this.onDisconnected = onDisconnected;
    }

    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            const token = localStorage.getItem('authToken');
            if (!token) {
                reject(new Error('No authentication token found'));
                return;
            }

            // Connect to C# backend WebSocket (which will relay to Python)
            const apiUrl = import.meta.env.VITE_API_URL || 'https://localhost:7022';
            // Convert to WebSocket URL (http -> ws, https -> wss)
            const wsUrl = apiUrl.replace(/^https/, 'wss');
            const fullUrl = `${wsUrl}/ws/interview/${this.interviewId}?token=${encodeURIComponent(token)}`;

            console.log('Connecting to Backend WebSocket:', fullUrl.replace(/token=.*/, 'token=***'));

            this.ws = new WebSocket(fullUrl);
            this.ws.binaryType = 'arraybuffer';

            this.ws.onopen = () => {
                console.log('✅ WebSocket connected for interview:', this.interviewId);
                this.reconnectAttempts = 0;
                this.onConnected?.();
                resolve();
            };

            this.ws.onerror = (error) => {
                console.error('❌ WebSocket error:', error);
                this.onError?.(error);
                reject(error);
            };

            this.ws.onclose = (event) => {
                console.log('🔌 WebSocket closed:', event.code, event.reason);
                this.onDisconnected?.();

                // Attempt to reconnect if not intentional close and within retry limit
                if (
                    this.shouldReconnect &&
                    event.code !== 1000 &&
                    this.reconnectAttempts < this.maxReconnectAttempts
                ) {
                    this.reconnectAttempts++;
                    const delay = 2000 * this.reconnectAttempts; // Exponential backoff
                    console.log(`🔄 Reconnecting in ${delay}ms... (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
                    setTimeout(() => {
                        if (this.shouldReconnect) {
                            this.connect().catch(err => console.error('Reconnection failed:', err));
                        }
                    }, delay);
                }
            };

            this.ws.onmessage = (event) => {
                // Handle ACK or other messages from server
                if (typeof event.data === 'string') {
                    if (event.data === 'ACK') {
                        // Frame acknowledged by server
                    } else {
                        console.log('Server message:', event.data);
                    }
                }
            };
        });
    }

    sendFrame(frameBlob: Blob): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
                reject(new Error('WebSocket not connected'));
                return;
            }

            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const arrayBuffer = reader.result as ArrayBuffer;
                    this.ws!.send(arrayBuffer);
                    resolve();
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read frame blob'));
            reader.readAsArrayBuffer(frameBlob);
        });
    }

    disconnect(): void {
        this.shouldReconnect = false; // Prevent auto-reconnect
        if (this.ws) {
            if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
                this.ws.close(1000, 'Client closing connection');
            }
            this.ws = null;
        }
    }

    isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }

    getState(): number | undefined {
        return this.ws?.readyState;
    }
}
