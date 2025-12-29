import * as signalR from '@microsoft/signalr';

export class VideoSignalRService {
    private connection: signalR.HubConnection | null = null;
    private interviewId: string;

    constructor(interviewId: string) {
        this.interviewId = interviewId;

        const token = localStorage.getItem('authToken');
        const apiUrl = import.meta.env.VITE_API_URL || 'https://localhost:7022';

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl(`${apiUrl}/videoStreamHub`, {
                accessTokenFactory: () => token || '',
            })
            .withAutomaticReconnect({
                nextRetryDelayInMilliseconds: retryContext => {
                    if (retryContext.elapsedMilliseconds < 60000) {
                        return 2000;
                    }
                    return null;
                }
            })
            .configureLogging(signalR.LogLevel.Information)
            .build();

        this.connection.onreconnecting((error) => {
            console.log('🔄 SignalR reconnecting due to:', error);
        });

        this.connection.onreconnected((connectionId) => {
            console.log('✅ SignalR reconnected. New ID:', connectionId);
        });

        this.connection.onclose((error) => {
            console.log('🔌 SignalR connection closed:', error);
        });
    }

    async connect(): Promise<void> {
        if (!this.connection) return;

        console.log('🚀 Connecting to VideoStream SignalR hub...');
        try {
            await this.connection.start();
            console.log('✅ Connected to VideoStream SignalR hub. State:', this.connection.state);
        } catch (err) {
            console.error('❌ SignalR connection failed:', err);
            throw err;
        }
    }

    async sendFrame(frameBlob: Blob): Promise<void> {
        if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
            throw new Error('SignalR not connected');
        }

        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = async () => {
                try {
                    const base64Data = reader.result as string;
                    await this.connection!.invoke('SendFrame', this.interviewId, base64Data);
                    resolve();
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(new Error('Failed to read frame blob'));
            reader.readAsDataURL(frameBlob);
        });
    }

    onFrameAck(callback: () => void): void {
        this.connection?.on('FrameAck', callback);
        this.connection?.on('frameAck', callback);
        this.connection?.on('frameack', callback);
    }

    onFrameError(callback: (error: string) => void): void {
        this.connection?.on('FrameError', callback);
        this.connection?.on('frameError', callback);
        this.connection?.on('frameerror', callback);
    }

    async disconnect(): Promise<void> {
        if (this.connection) {
            await this.connection.stop();
            this.connection = null;
        }
    }

    isConnected(): boolean {
        return this.connection?.state === signalR.HubConnectionState.Connected;
    }

    getState(): signalR.HubConnectionState | undefined {
        return this.connection?.state;
    }
}
