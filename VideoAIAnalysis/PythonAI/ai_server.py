"""
Real-Time Video AI Analysis Server
FastAPI server that receives video frames and performs AI analysis
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import random
from typing import Dict, Any
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(title="Video AI Analysis Server", version="1.0.0")

# Configure CORS to allow .NET backend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def analyze_frame(frame: np.ndarray) -> Dict[str, Any]:
    """
    Perform AI analysis on the video frame.
    Currently returns dummy data - replace with actual AI models later.
    
    Args:
        frame: OpenCV image array (BGR format)
    
    Returns:
        Dictionary with analysis results
    """
    # Get frame dimensions
    height, width = frame.shape[:2]
    
    # Dummy AI Analysis - Replace with actual models
    # In production, you would use models like:
    # - MediaPipe for face detection
    # - DeepFace or FER for emotion recognition
    # - Custom models for attention/posture analysis
    
    emotions = ["neutral", "happy", "sad", "angry", "surprised", "focused", "confused"]
    head_poses = ["center", "left", "right", "up", "down"]
    
    # Simulate face detection (in real scenario, use face detection model)
    face_detected = random.choice([True, True, True, False])  # 75% detection rate
    
    analysis_result = {
        "faceDetected": face_detected,
        "emotion": random.choice(emotions) if face_detected else "unknown",
        "attentionScore": round(random.uniform(0.5, 1.0), 2) if face_detected else 0.0,
        "eyeContact": random.choice([True, False]) if face_detected else False,
        "headPose": random.choice(head_poses) if face_detected else "unknown",
        "frameWidth": width,
        "frameHeight": height,
        "confidence": round(random.uniform(0.7, 0.99), 2) if face_detected else 0.0
    }
    
    logger.info(f"Analysis complete: Face={face_detected}, Emotion={analysis_result['emotion']}")
    return analysis_result


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "running",
        "service": "Video AI Analysis Server",
        "version": "1.0.0"
    }


@app.post("/analyze-frame")
async def analyze_frame_endpoint(file: UploadFile = File(...)):
    """
    Analyze a video frame received as an image file.
    
    Args:
        file: Uploaded image file (JPEG, PNG, etc.)
    
    Returns:
        JSON with AI analysis results
    """
    try:
        # Read the uploaded file
        contents = await file.read()
        
        # Convert bytes to numpy array
        nparr = np.frombuffer(contents, np.uint8)
        
        # Decode image using OpenCV
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            raise HTTPException(status_code=400, detail="Invalid image format")
        
        # Perform AI analysis
        result = analyze_frame(frame)
        
        return result
        
    except Exception as e:
        logger.error(f"Error processing frame: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing frame: {str(e)}")


@app.post("/process-frame")
async def process_frame_endpoint(data: Dict[str, Any]):
    """
    Process a base64-encoded video frame from C# SignalR backend.
    This endpoint is called by the backend VideoStreamHub.
    
    Args:
        data: Dictionary with 'interview_id' and 'frame' (base64 data URL)
    
    Returns:
        JSON with AI analysis results including interview_id
    """
    try:
        interview_id = data.get("interview_id")
        frame_data = data.get("frame")
        
        if not interview_id or not frame_data:
            raise HTTPException(status_code=400, detail="Missing interview_id or frame data")
        
        logger.info(f"📹 Processing frame for interview: {interview_id}")
        
        # Handle data URL format: "data:image/jpeg;base64,/9j/4AAQ..."
        if frame_data.startswith("data:image"):
            # Extract base64 part after comma
            frame_data = frame_data.split(",", 1)[1]
        
        # Decode base64 to bytes
        import base64
        frame_bytes = base64.b64decode(frame_data)
        
        # Convert bytes to numpy array
        nparr = np.frombuffer(frame_bytes, np.uint8)
        
        # Decode image using OpenCV
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            raise HTTPException(status_code=400, detail="Invalid image format")
        
        # Perform AI analysis
        analysis = analyze_frame(frame)
        
        # Add interview_id to response
        result = {
            "interview_id": interview_id,
            **analysis
        }
        
        logger.info(f"✅ Analysis complete for interview {interview_id}")
        return result
        
    except Exception as e:
        logger.error(f"Error processing frame: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing frame: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    
    # Run the server
    # Access at: http://localhost:8000
    logger.info("Starting Video AI Analysis Server...")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")

