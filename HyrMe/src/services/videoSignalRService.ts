import * as signalR from '@microsoft/signalr';

export class VideoSignalRService {
    private connection: signalR.HubConnection | null = null;
    private interviewId: string;

    constructor(interviewId: string) {
        this.interviewId = interviewId;
    }

    async connect(): Promise<void> {
        const token = localStorage.getItem('authToken');
        if (!token) {
            throw new Error('No authentication token found');
        }

        const apiUrl = import.meta.env.VITE_API_URL || 'https://localhost:7022';

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl(`${apiUrl}/videoStreamHub`, {
                accessTokenFactory: () => token
            })
            // Temporarily disable auto-reconnect to debug the connection issue
            // .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Information)
            .build();

        this.connection.onreconnecting(() => {
            console.log('🔄 SignalR reconnecting...');
        });

        this.connection.onreconnected(() => {
            console.log('✅ SignalR reconnected');
        });

        this.connection.onclose(() => {
            console.log('🔌 SignalR connection closed');
        });

        console.log('🚀 Connecting to VideoStream SignalR hub...');
        await this.connection.start();
        console.log('✅ Connected to VideoStream SignalR hub');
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
    }

    onFrameError(callback: (error: string) => void): void {
        this.connection?.on('FrameError', callback);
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
