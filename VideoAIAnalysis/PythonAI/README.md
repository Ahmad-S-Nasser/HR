# Python AI Server

FastAPI-based AI analysis server for processing video frames.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python ai_server.py
```

The server will start on `http://localhost:8000`

## API Endpoints

- `GET /` - Health check
- `POST /analyze-frame` - Analyze a video frame (accepts multipart/form-data image file)

## Response Format

```json
{
  "faceDetected": true,
  "emotion": "happy",
  "attentionScore": 0.85,
  "eyeContact": true,
  "headPose": "center",
  "frameWidth": 640,
  "frameHeight": 480,
  "confidence": 0.92
}
```

## Future Improvements

Replace dummy AI logic with actual models:
- Face detection: MediaPipe, MTCNN, or RetinaFace
- Emotion recognition: DeepFace or FER
- Attention/Gaze tracking: Custom deep learning models
- Posture analysis: OpenPose or MediaPipe Pose
