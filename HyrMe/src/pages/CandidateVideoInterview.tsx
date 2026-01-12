import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewsApi } from '@/services/api/interviewsApi';
import { VideoSignalRService } from '@/services/videoSignalRService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera, CameraOff, Activity, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const FRAME_RATE = 8; // FPS - frames per second to send

export const CandidateVideoInterview: React.FC = () => {
    const { id: interviewId } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<number | null>(null);
    const isProcessingRef = useRef<boolean>(false);

    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<string>('');
    const [framesSent, setFramesSent] = useState(0);
    const [lastSentTime, setLastSentTime] = useState<Date | null>(null);

    // SignalR state
    const signalRServiceRef = useRef<VideoSignalRService | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    // Initialize SignalR service once
    useEffect(() => {
        if (interviewId && !signalRServiceRef.current) {
            signalRServiceRef.current = new VideoSignalRService(interviewId);
        }
    }, [interviewId]);

    // Fetch interview details
    const { data: interviewResponse } = useQuery({
        queryKey: ['interview', interviewId],
        queryFn: () => interviewsApi.getInterview(interviewId!),
        enabled: !!interviewId
    });

    const interviewData = interviewResponse?.data;

    // Complete interview mutation
    const completeInterviewMutation = useMutation({
        mutationFn: () => interviewsApi.completeInterview(interviewId!),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['interview', interviewId] });
            queryClient.invalidateQueries({ queryKey: ['myInterviews'] });
            toast.success('Interview completed successfully!');
            navigate('/dashboard');
        },
        onError: () => {
            toast.error('Failed to complete interview. Please try again.');
        }
    });

    // Start camera
    const startCamera = async () => {
        try {
            setError('');

            if (!signalRServiceRef.current) {
                if (!interviewId) return;
                signalRServiceRef.current = new VideoSignalRService(interviewId);
            }

            const service = signalRServiceRef.current;

            // Set up event handlers
            service.onFrameAck(() => {
                // Frame acknowledged
            });

            service.onFrameError((errorMsg) => {
                console.error('❌ Frame error:', errorMsg);
                setError(`Frame processing error: ${errorMsg}`);
            });

            // Handle connection state changes
            if (service.isConnected()) {
                setIsConnected(true);
            } else {
                console.log('🚀 Connecting to SignalR...');
                await service.connect();
                setIsConnected(true);
                console.log('✅ SignalR connected');
            }

            // 2. Request camera access
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    frameRate: { ideal: 30 }
                },
                audio: false
            });

            streamRef.current = stream;

            // Display video preview
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            setIsStreaming(true);
            // startFrameCapture() will be triggered by useEffect
        } catch (err) {
            setError('Error accessing camera or SignalR: ' + (err as Error).message);
            console.error('Camera/SignalR error:', err);

            // Cleanup on error
            if (signalRServiceRef.current) {
                signalRServiceRef.current.disconnect();
                signalRServiceRef.current = null;
            }
        }
    };

    // Stop camera
    const stopCamera = () => {
        // Stop video stream
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        // Stop frame capture timeout
        if (intervalRef.current) {
            clearTimeout(intervalRef.current);
            intervalRef.current = null;
        }

        // Disconnect SignalR
        if (signalRServiceRef.current) {
            signalRServiceRef.current.disconnect();
            signalRServiceRef.current = null;
        }

        setIsStreaming(false);
        setIsConnected(false);
    };

    // Capture and send frames sequentially
    useEffect(() => {
        if (!isStreaming) {
            if (intervalRef.current) {
                clearTimeout(intervalRef.current);
                intervalRef.current = null;
            }
            return;
        }

        console.log('🎬 Starting frame capture loop');
        const processLoop = async () => {
            const startTime = Date.now();
            await captureAndSendFrame();

            // Maintain desired frame rate
            const elapsed = Date.now() - startTime;
            const targetDelay = 1000 / FRAME_RATE;
            const actualDelay = Math.max(50, targetDelay - elapsed);

            intervalRef.current = window.setTimeout(processLoop, actualDelay);
        };

        processLoop();

        return () => {
            if (intervalRef.current) {
                clearTimeout(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isStreaming]);

    const captureAndSendFrame = async () => {
        if (!videoRef.current || !canvasRef.current || !interviewId) return;

        // Check SignalR connection
        if (!signalRServiceRef.current?.isConnected()) {
            console.warn(`⚠️ SignalR not connected (State: ${signalRServiceRef.current?.getState()}), skipping frame`);
            setIsConnected(false); // Sync state if it was wrong
            return;
        }

        if (isProcessingRef.current) {
            // console.log('⏳ Previous frame still processing, skipping');
            return;
        }
        isProcessingRef.current = true;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (!context) {
            isProcessingRef.current = false;
            return;
        }

        // Set canvas dimensions to match video (ensure they are valid)
        if (video.videoWidth === 0 || video.videoHeight === 0) {
            isProcessingRef.current = false;
            return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw current video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert canvas to Blob (JPEG format)
        return new Promise<void>((resolve) => {
            canvas.toBlob(async (blob) => {
                if (!blob) {
                    isProcessingRef.current = false;
                    resolve();
                    return;
                }

                try {
                    // Send via SignalR
                    await signalRServiceRef.current!.sendFrame(blob);

                    // Update stats
                    setFramesSent(prev => prev + 1);
                    setLastSentTime(new Date());
                } catch (err) {
                    console.error('Error sending frame via SignalR:', err);
                    // Don't stop streaming on individual frame errors
                } finally {
                    isProcessingRef.current = false;
                    resolve();
                }
            }, 'image/jpeg', 0.8); // 80% quality
        });
    };

    // Handle end interview
    const handleEndInterview = async () => {
        stopCamera();
        completeInterviewMutation.mutate();
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return (
        <div className="container mx-auto p-6 max-w-4xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2">Video Interview</h1>
                {interviewData && (
                    <div className="space-y-1">
                        <p className="text-lg font-semibold">{interviewData.jobTitle}</p>
                        <p className="text-muted-foreground">
                            {interviewData.round} Round • {format(new Date(interviewData.scheduledDate), 'PPP')}
                        </p>
                    </div>
                )}
                <p className="text-muted-foreground mt-2">
                    Your video is being analyzed in real-time for engagement and attention metrics
                </p>
            </div>

            {error && (
                <Alert variant="destructive" className="mb-4">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Camera Preview</CardTitle>
                    <CardDescription>
                        Position yourself in the center of the frame with good lighting
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover"
                        />
                        {!isStreaming && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                <div className="text-center text-white">
                                    <CameraOff className="mx-auto mb-2" size={48} />
                                    <p>Camera not active</p>
                                </div>
                            </div>
                        )}
                    </div>
                    <canvas ref={canvasRef} className="hidden" />
                </CardContent>
            </Card>

            <div className="flex gap-4 mb-6">
                {!isStreaming ? (
                    <Button onClick={startCamera} size="lg" className="flex-1">
                        <Camera className="mr-2" size={20} />
                        Start Camera
                    </Button>
                ) : (
                    <>
                        <Button onClick={stopCamera} variant="outline" size="lg" className="flex-1">
                            <CameraOff className="mr-2" size={20} />
                            Stop Camera
                        </Button>
                        <Button
                            onClick={handleEndInterview}
                            variant="destructive"
                            size="lg"
                            className="flex-1"
                            disabled={completeInterviewMutation.isPending}
                        >
                            {completeInterviewMutation.isPending ? (
                                <Loader2 className="mr-2 animate-spin" size={20} />
                            ) : (
                                <CheckCircle className="mr-2" size={20} />
                            )}
                            End Interview
                        </Button>
                    </>
                )}
            </div>

            {isStreaming && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Activity className="mr-2" size={20} />
                            Streaming Stats
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <div className="text-sm text-muted-foreground">Connection</div>
                                <div className={`text-lg font-semibold flex items-center ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
                                    <span className={`inline-block w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                                    {isConnected ? 'SignalR' : 'Disconnected'}
                                </div>
                            </div>
                            <div>
                                <div className="text-sm text-muted-foreground">Frames Sent</div>
                                <div className="text-lg font-semibold">{framesSent}</div>
                            </div>
                            <div>
                                <div className="text-sm text-muted-foreground">Frame Rate</div>
                                <div className="text-lg font-semibold">{FRAME_RATE} FPS</div>
                            </div>
                            {lastSentTime && (
                                <div>
                                    <div className="text-sm text-muted-foreground">Last Sent</div>
                                    <div className="text-lg font-semibold">
                                        {lastSentTime.toLocaleTimeString()}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                        <li>Click "Start Camera" to begin the interview</li>
                        <li>Position yourself in the center of the frame</li>
                        <li>Maintain good lighting and eye contact with the camera</li>
                        <li>Your video will be analyzed for attention and engagement metrics</li>
                        <li>The interviewer can view your analytics in real-time</li>
                        <li>Click "End Interview" when you're finished</li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
};
