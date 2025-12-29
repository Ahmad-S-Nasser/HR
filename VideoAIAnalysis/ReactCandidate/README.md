# React Candidate UI

Video capture interface for candidates with WebRTC camera access and frame streaming.

## Features

- ✅ WebRTC camera access
- ✅ Live video preview
- ✅ Frame extraction via Canvas API
- ✅ 8 FPS frame streaming
- ✅ Real-time statistics
- ✅ Modern gradient design
- ✅ Responsive layout

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open browser:
```
http://localhost:5173
```

## Technical Details

### WebRTC Camera Capture
```typescript
const stream = await navigator.mediaDevices.getUserMedia({
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    frameRate: { ideal: 30 }
  },
  audio: false
});
```

### Frame Extraction
Uses Canvas API to extract frames:
1. Draw video frame to canvas
2. Convert canvas to Blob (JPEG, 80% quality)
3. Upload to .NET backend via FormData

### Frame Rate
- Configured: 8 FPS (adjustable via `FRAME_RATE` constant)
- Interval: 125ms between frames
- Quality: 80% JPEG compression

## Configuration

### API Endpoint
Update in `CandidateUI.tsx`:
```typescript
const API_BASE_URL = 'https://localhost:7022/api';
```

### Frame Rate
Update in `CandidateUI.tsx`:
```typescript
const FRAME_RATE = 8; // Change to desired FPS
```

### Video Resolution
Modify camera constraints:
```typescript
video: {
  width: { ideal: 1280 },
  height: { ideal: 720 }
}
```

## UI Components

- **Video Preview**: Live camera feed
- **Control Buttons**: Start/Stop camera
- **Statistics Panel**: 
  - Streaming status
  - Frames sent count
  - Frame rate
  - Last sent timestamp
- **Instructions Section**: User guidance

## Browser Compatibility

Requires browsers with WebRTC support:
- Chrome 53+
- Firefox 36+
- Safari 11+
- Edge 79+

## Troubleshooting

### Camera Access Denied
- Check browser permissions
- Ensure HTTPS in production
- Try different browser

### Frames Not Sending
- Check network tab for 404/500 errors
- Verify API endpoint URL
- Check CORS configuration

### Poor Performance
- Reduce frame rate (lower `FRAME_RATE`)
- Decrease video resolution
- Lower JPEG quality (3rd param in `toBlob`)

## Customization

### Change Theme Colors
Edit `CandidateUI.css`:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Add Video Filters
Before drawing to canvas:
```typescript
context.filter = 'brightness(1.1) contrast(1.1)';
context.drawImage(video, 0, 0);
```

### Add Recording
Implement MediaRecorder API for video recording alongside frame streaming.
