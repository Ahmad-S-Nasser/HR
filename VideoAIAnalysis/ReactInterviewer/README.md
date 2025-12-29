# React Interviewer UI

Real-time analytics dashboard for viewing candidate interview metrics via SignalR.

## Features

- ✅ SignalR real-time connection
- ✅ Live AI analysis metrics
- ✅ 6 metric cards with animations
- ✅ Analysis history table
- ✅ Color-coded indicators
- ✅ Auto-reconnection
- ✅ Premium dark theme
- ✅ Responsive design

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
http://localhost:5174
```

## Technical Details

### SignalR Connection

```typescript
const connection = new signalR.HubConnectionBuilder()
  .withUrl('https://localhost:7022/analysisHub', {
    skipNegotiation: true,
    transport: signalR.HttpTransportType.WebSockets
  })
  .withAutomaticReconnect()
  .build();
```

### Event Handling

Listens for `ReceiveAnalysis` events:
```typescript
connection.on('ReceiveAnalysis', (result: AIAnalysisResult) => {
  setLatestAnalysis(result);
  setAnalysisHistory(prev => [result, ...prev].slice(0, 10));
});
```

## Displayed Metrics

### Real-time Cards
1. **Face Detection** - Boolean with confidence
2. **Emotion** - Color-coded emotion state
3. **Attention Score** - 0-100% with progress bar
4. **Eye Contact** - Maintained/Not maintained
5. **Head Pose** - Direction (center, left, right, up, down)
6. **Frame Info** - Video resolution

### Analysis History
- Last 10 analyses
- Timestamp
- All metrics in table format
- Color-coded values

## Configuration

### SignalR Hub URL
Update in `InterviewerUI.tsx`:
```typescript
const SIGNALR_HUB_URL = 'https://localhost:7022/analysisHub';
```

### History Length
Change stored history count:
```typescript
setAnalysisHistory(prev => [result, ...prev].slice(0, 20));
```

## Color Coding

### Attention Score
- **80-100%**: Green (Excellent)
- **60-79%**: Blue (Good)
- **40-59%**: Orange (Fair)
- **0-39%**: Red (Poor)

### Emotions
Each emotion has a unique color:
- Happy: Green
- Sad: Indigo
- Angry: Red
- Surprised: Amber
- Neutral: Gray
- Focused: Purple
- Confused: Pink

## Auto-Reconnection

SignalR automatically reconnects on:
- Network interruption
- Server restart
- Connection timeout

Visual indicator shows connection status.

## Customization

### Change Theme
Edit `InterviewerUI.css`:
```css
background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
```

### Add Charts
Install chart library:
```bash
npm install recharts
```

Implement time-series charts for:
- Attention score trends
- Emotion distribution
- Eye contact percentage

### Export Data
Add export button:
```typescript
const exportToCSV = () => {
  const csv = analysisHistory.map(a => 
    `${a.timestamp},${a.emotion},${a.attentionScore}`
  ).join('\n');
  // Download CSV
};
```

## Browser Compatibility

Requires WebSocket support:
- Chrome 43+
- Firefox 48+
- Safari 10+
- Edge 14+

## Troubleshooting

### Connection Failed
- Verify .NET backend is running
- Check SignalR Hub URL
- Inspect browser console for errors
- Check CORS configuration

### No Data Received
- Ensure Candidate UI is streaming
- Check .NET backend logs
- Verify event name matches (`ReceiveAnalysis`)

### Slow Updates
- Check network latency
- Reduce frame rate in Candidate UI
- Monitor server performance

## Performance

- Updates in real-time (<100ms latency)
- Efficient re-renders with React hooks
- History limited to last 10 for performance
- Smooth animations with CSS transitions
