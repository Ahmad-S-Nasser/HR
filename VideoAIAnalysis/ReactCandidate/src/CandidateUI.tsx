import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import './CandidateUI.css';

const API_BASE_URL = 'https://localhost:7022/api';
const FRAME_RATE = 8; // FPS - frames per second to send

const CandidateUI: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<number | null>(null);

    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<string>('');
    const [framesSent, setFramesSent] = useState(0);
    const [lastSentTime, setLastSentTime] = useState<Date | null>(null);

    // Start camera
    const startCamera = async () => {
        try {
            setError('');

            // Request camera access via WebRTC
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
            startFrameCapture();
        } catch (err) {
            setError('Error accessing camera: ' + (err as Error).message);
            console.error('Camera error:', err);
        }
    };

    // Stop camera
    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        setIsStreaming(false);
    };

    // Capture and send frames
    const startFrameCapture = () => {
        const intervalMs = 1000 / FRAME_RATE;

        intervalRef.current = window.setInterval(() => {
            captureAndSendFrame();
        }, intervalMs);
    };

    const captureAndSendFrame = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (!context) return;

        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw current video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert canvas to Blob (JPEG format)
        canvas.toBlob(async (blob) => {
            if (!blob) return;

            try {
                // Create FormData for multipart upload
                const formData = new FormData();
                formData.append('file', blob, 'frame.jpg');

                // Send to .NET backend
                await axios.post(`${API_BASE_URL}/frame/upload`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });

                // Update stats
                setFramesSent(prev => prev + 1);
                setLastSentTime(new Date());
            } catch (err) {
                console.error('Error sending frame:', err);
                // Don't stop streaming on individual frame errors
            }
        }, 'image/jpeg', 0.8); // 80% quality
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return (
        <div className="candidate-container">
            <div className="candidate-header">
                <h1>Candidate Video Interview</h1>
                <p className="subtitle">Your video is being analyzed in real-time</p>
            </div>

            <div className="video-section">
                <div className="video-wrapper">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="video-preview"
                    />
                    {!isStreaming && (
                        <div className="video-overlay">
                            <p>Camera not active</p>
                        </div>
                    )}
                </div>

                <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>

            <div className="controls">
                {!isStreaming ? (
                    <button onClick={startCamera} className="btn btn-primary">
                        Start Camera
                    </button>
                ) : (
                    <button onClick={stopCamera} className="btn btn-danger">
                        Stop Camera
                    </button>
                )}
            </div>

            {error && (
                <div className="error-message">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {isStreaming && (
                <div className="stats">
                    <div className="stat-item">
                        <span className="stat-label">Status:</span>
                        <span className="stat-value streaming">● Streaming</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">Frames Sent:</span>
                        <span className="stat-value">{framesSent}</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">Frame Rate:</span>
                        <span className="stat-value">{FRAME_RATE} FPS</span>
                    </div>
                    {lastSentTime && (
                        <div className="stat-item">
                            <span className="stat-label">Last Sent:</span>
                            <span className="stat-value">{lastSentTime.toLocaleTimeString()}</span>
                        </div>
                    )}
                </div>
            )}

            <div className="info-section">
                <h3>Instructions</h3>
                <ul>
                    <li>Click "Start Camera" to begin the interview</li>
                    <li>Position yourself in the center of the frame</li>
                    <li>Maintain good lighting and eye contact</li>
                    <li>Your video will be analyzed for attention and engagement</li>
                </ul>
            </div>
        </div>
    );
};

export default CandidateUI;
