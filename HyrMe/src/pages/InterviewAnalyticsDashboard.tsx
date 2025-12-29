import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as signalR from '@microsoft/signalr';
import { AIAnalysisResult } from '@/services/videoAnalysisApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Activity, Eye, Smile, Target, User, Navigation, Wifi, WifiOff } from 'lucide-react';

const SIGNALR_HUB_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') + '/analysisHub' || 'https://localhost:7022/analysisHub';

export const InterviewAnalyticsDashboard: React.FC = () => {
    const { id: interviewId } = useParams<{ id: string }>();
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
            happy: 'bg-green-500',
            sad: 'bg-indigo-500',
            angry: 'bg-red-500',
            surprised: 'bg-amber-500',
            neutral: 'bg-gray-500',
            focused: 'bg-purple-500',
            confused: 'bg-pink-500',
            unknown: 'bg-gray-400'
        };
        return colors[emotion.toLowerCase()] || 'bg-gray-400';
    };

    const getAttentionClass = (score: number): string => {
        if (score >= 0.8) return 'text-green-500';
        if (score >= 0.6) return 'text-yellow-500';
        if (score >= 0.4) return 'text-orange-500';
        return 'text-red-500';
    };

    return (
        <div className="container mx-auto p-6">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center">
                        <Activity className="mr-3" size={32} />
                        Interview Analytics Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Real-time analysis of candidate engagement and attention
                    </p>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${isConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {isConnected ? <Wifi size={20} /> : <WifiOff size={20} />}
                    <span className="font-semibold">{isConnected ? 'Connected' : 'Disconnected'}</span>
                </div>
            </div>

            {error && (
                <Alert variant="destructive" className="mb-4">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {!isConnected && !error && (
                <Alert className="mb-4">
                    <AlertDescription>Connecting to SignalR Hub...</AlertDescription>
                </Alert>
            )}

            {isConnected && !latestAnalysis && (
                <Alert className="mb-4">
                    <AlertDescription>Waiting for candidate video stream...</AlertDescription>
                </Alert>
            )}

            {latestAnalysis && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                        {/* Face Detection Card */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <User className="mr-2" size={18} />
                                    Face Detection
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Badge className={latestAnalysis.faceDetected ? 'bg-green-500' : 'bg-red-500'}>
                                    {latestAnalysis.faceDetected ? '✓ Detected' : '✗ Not Detected'}
                                </Badge>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Confidence: {(latestAnalysis.confidence * 100).toFixed(0)}%
                                </p>
                            </CardContent>
                        </Card>

                        {/* Emotion Card */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <Smile className="mr-2" size={18} />
                                    Emotion
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Badge className={getEmotionColor(latestAnalysis.emotion)}>
                                    {latestAnalysis.emotion}
                                </Badge>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Current emotional state
                                </p>
                            </CardContent>
                        </Card>

                        {/* Attention Score Card */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <Target className="mr-2" size={18} />
                                    Attention Score
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className={`text-3xl font-bold ${getAttentionClass(latestAnalysis.attentionScore)}`}>
                                    {(latestAnalysis.attentionScore * 100).toFixed(0)}%
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                                    <div
                                        className="bg-blue-500 h-2 rounded-full transition-all"
                                        style={{ width: `${latestAnalysis.attentionScore * 100}%` }}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Eye Contact Card */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <Eye className="mr-2" size={18} />
                                    Eye Contact
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Badge className={latestAnalysis.eyeContact ? 'bg-green-500' : 'bg-yellow-500'}>
                                    {latestAnalysis.eyeContact ? '✓ Maintained' : '✗ Not Maintained'}
                                </Badge>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Direct eye contact status
                                </p>
                            </CardContent>
                        </Card>

                        {/* Head Pose Card */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <Navigation className="mr-2" size={18} />
                                    Head Pose
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Badge variant="outline" className="text-lg">
                                    {latestAnalysis.headPose.toUpperCase()}
                                </Badge>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Head orientation
                                </p>
                            </CardContent>
                        </Card>

                        {/* Frame Info Card */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <Activity className="mr-2" size={18} />
                                    Frame Info
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-lg font-semibold">
                                    {latestAnalysis.frameWidth} × {latestAnalysis.frameHeight}
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Resolution
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Analysis History */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Analysis History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-2">Time</th>
                                            <th className="text-center py-2">Face</th>
                                            <th className="text-center py-2">Emotion</th>
                                            <th className="text-center py-2">Attention</th>
                                            <th className="text-center py-2">Eye Contact</th>
                                            <th className="text-center py-2">Pose</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {analysisHistory.map((analysis, index) => (
                                            <tr key={index} className="border-b">
                                                <td className="py-2">{new Date(analysis.timestamp).toLocaleTimeString()}</td>
                                                <td className="text-center">
                                                    <Badge variant={analysis.faceDetected ? 'default' : 'destructive'} className="text-xs">
                                                        {analysis.faceDetected ? '✓' : '✗'}
                                                    </Badge>
                                                </td>
                                                <td className="text-center">
                                                    <span className={`inline-block px-2 py-1 rounded text-xs`}>
                                                        {analysis.emotion}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <span className={`font-semibold ${getAttentionClass(analysis.attentionScore)}`}>
                                                        {(analysis.attentionScore * 100).toFixed(0)}%
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <Badge variant={analysis.eyeContact ? 'default' : 'secondary'} className="text-xs">
                                                        {analysis.eyeContact ? '✓' : '✗'}
                                                    </Badge>
                                                </td>
                                                <td className="text-center">{analysis.headPose}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
};
