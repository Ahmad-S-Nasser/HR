import React, { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import './InterviewerUI.css';

const SIGNALR_HUB_URL = 'https://localhost:7022/analysisHub';

interface AIAnalysisResult {
    faceDetected: boolean;
    emotion: string;
    attentionScore: number;
    eyeContact: boolean;
    headPose: string;
    frameWidth: number;
    frameHeight: number;
    confidence: number;
    timestamp: string;
}

const InterviewerUI: React.FC = () => {
    const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [latestAnalysis, setLatestAnalysis] = useState<AIAnalysisResult | null>(null);
    const [analysisHistory, setAnalysisHistory] = useState<AIAnalysisResult[]>([]);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        // Create SignalR connection
        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(SIGNALR_HUB_URL, {
                skipNegotiation: true,
                transport: signalR.HttpTransportType.WebSockets
            })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Information)
            .build();

        setConnection(newConnection);
    }, []);

    useEffect(() => {
        if (connection) {
            // Start connection
            connection
                .start()
                .then(() => {
                    console.log('SignalR Connected!');
                    setIsConnected(true);
                    setError('');
                })
                .catch((err) => {
                    console.error('SignalR Connection Error: ', err);
                    setError('Failed to connect to SignalR Hub: ' + err.message);
                });

            // Listen for AI analysis results
            connection.on('ReceiveAnalysis', (result: AIAnalysisResult) => {
                console.log('Received analysis:', result);
                setLatestAnalysis(result);

                // Add to history (keep last 10)
                setAnalysisHistory((prev) => [result, ...prev].slice(0, 10));
            });

            // Handle reconnection
            connection.onreconnecting((error) => {
                console.log('Reconnecting...', error);
                setIsConnected(false);
            });

            connection.onreconnected((connectionId) => {
                console.log('Reconnected!', connectionId);
                setIsConnected(true);
            });

            connection.onclose((error) => {
                console.log('Connection closed', error);
                setIsConnected(false);
            });

            // Cleanup
            return () => {
                connection.stop();
            };
        }
    }, [connection]);

    const getEmotionColor = (emotion: string): string => {
        const colors: Record<string, string> = {
            happy: '#10b981',
            sad: '#6366f1',
            angry: '#ef4444',
            surprised: '#f59e0b',
            neutral: '#6b7280',
            focused: '#8b5cf6',
            confused: '#ec4899',
            unknown: '#9ca3af'
        };
        return colors[emotion.toLowerCase()] || '#9ca3af';
    };

    const getAttentionClass = (score: number): string => {
        if (score >= 0.8) return 'excellent';
        if (score >= 0.6) return 'good';
        if (score >= 0.4) return 'fair';
        return 'poor';
    };

    return (
        <div className="interviewer-container">
            <div className="interviewer-header">
                <h1>🎯 Interview Analytics Dashboard</h1>
                <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
                    <span className="status-dot"></span>
                    {isConnected ? 'Connected' : 'Disconnected'}
                </div>
            </div>

            {error && (
                <div className="error-message">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {!isConnected && !error && (
                <div className="info-message">
                    Connecting to SignalR Hub...
                </div>
            )}

            {isConnected && !latestAnalysis && (
                <div className="info-message">
                    Waiting for candidate video stream...
                </div>
            )}

            {latestAnalysis && (
                <>
                    <div className="analytics-grid">
                        {/* Face Detection Card */}
                        <div className="metric-card">
                            <div className="metric-header">
                                <span className="metric-icon">👤</span>
                                <h3>Face Detection</h3>
                            </div>
                            <div className="metric-value">
                                <span className={`badge ${latestAnalysis.faceDetected ? 'badge-success' : 'badge-danger'}`}>
                                    {latestAnalysis.faceDetected ? '✓ Detected' : '✗ Not Detected'}
                                </span>
                            </div>
                            <div className="metric-footer">
                                Confidence: {(latestAnalysis.confidence * 100).toFixed(0)}%
                            </div>
                        </div>

                        {/* Emotion Card */}
                        <div className="metric-card">
                            <div className="metric-header">
                                <span className="metric-icon">😊</span>
                                <h3>Emotion</h3>
                            </div>
                            <div className="metric-value">
                                <span
                                    className="emotion-badge"
                                    style={{ backgroundColor: getEmotionColor(latestAnalysis.emotion) }}
                                >
                                    {latestAnalysis.emotion}
                                </span>
                            </div>
                            <div className="metric-footer">
                                Current emotional state
                            </div>
                        </div>

                        {/* Attention Score Card */}
                        <div className="metric-card">
                            <div className="metric-header">
                                <span className="metric-icon">🎯</span>
                                <h3>Attention Score</h3>
                            </div>
                            <div className="metric-value">
                                <div className={`attention-score ${getAttentionClass(latestAnalysis.attentionScore)}`}>
                                    {(latestAnalysis.attentionScore * 100).toFixed(0)}%
                                </div>
                            </div>
                            <div className="metric-footer">
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${latestAnalysis.attentionScore * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        {/* Eye Contact Card */}
                        <div className="metric-card">
                            <div className="metric-header">
                                <span className="metric-icon">👁️</span>
                                <h3>Eye Contact</h3>
                            </div>
                            <div className="metric-value">
                                <span className={`badge ${latestAnalysis.eyeContact ? 'badge-success' : 'badge-warning'}`}>
                                    {latestAnalysis.eyeContact ? '✓ Maintained' : '✗ Not Maintained'}
                                </span>
                            </div>
                            <div className="metric-footer">
                                Direct eye contact status
                            </div>
                        </div>

                        {/* Head Pose Card */}
                        <div className="metric-card">
                            <div className="metric-header">
                                <span className="metric-icon">🔄</span>
                                <h3>Head Pose</h3>
                            </div>
                            <div className="metric-value">
                                <span className="pose-badge">
                                    {latestAnalysis.headPose.toUpperCase()}
                                </span>
                            </div>
                            <div className="metric-footer">
                                Head orientation
                            </div>
                        </div>

                        {/* Frame Info Card */}
                        <div className="metric-card">
                            <div className="metric-header">
                                <span className="metric-icon">📊</span>
                                <h3>Frame Info</h3>
                            </div>
                            <div className="metric-value">
                                <span className="frame-info">
                                    {latestAnalysis.frameWidth} × {latestAnalysis.frameHeight}
                                </span>
                            </div>
                            <div className="metric-footer">
                                Resolution
                            </div>
                        </div>
                    </div>

                    {/* Analysis History */}
                    <div className="history-section">
                        <h2>📈 Recent Analysis History</h2>
                        <div className="history-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Face</th>
                                        <th>Emotion</th>
                                        <th>Attention</th>
                                        <th>Eye Contact</th>
                                        <th>Pose</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {analysisHistory.map((analysis, index) => (
                                        <tr key={index}>
                                            <td>{new Date(analysis.timestamp).toLocaleTimeString()}</td>
                                            <td>
                                                <span className={`table-badge ${analysis.faceDetected ? 'success' : 'danger'}`}>
                                                    {analysis.faceDetected ? '✓' : '✗'}
                                                </span>
                                            </td>
                                            <td>
                                                <span
                                                    className="table-emotion"
                                                    style={{ color: getEmotionColor(analysis.emotion) }}
                                                >
                                                    {analysis.emotion}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`table-score ${getAttentionClass(analysis.attentionScore)}`}>
                                                    {(analysis.attentionScore * 100).toFixed(0)}%
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`table-badge ${analysis.eyeContact ? 'success' : 'warning'}`}>
                                                    {analysis.eyeContact ? '✓' : '✗'}
                                                </span>
                                            </td>
                                            <td>{analysis.headPose}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default InterviewerUI;
