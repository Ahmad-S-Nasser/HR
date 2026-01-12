#!/bin/bash
# Deploy Video Analysis AI Server to hxl.global

# Configuration
REMOTE_HOST="hxl.global"
REMOTE_USER="your_username"  # UPDATE THIS
REMOTE_PATH="/var/www/video-analysis"  # UPDATE THIS
LOCAL_PATH="d:/Sources/AI/HR/VideoAnalysis"

echo "🚀 Deploying Video Analysis AI Server to $REMOTE_HOST"

# Create remote directory
ssh $REMOTE_USER@$REMOTE_HOST "mkdir -p $REMOTE_PATH"

# Copy files
echo "📦 Copying files..."
scp $LOCAL_PATH/ai_server.py $REMOTE_USER@$REMOTE_HOST:$REMOTE_PATH/

# Install dependencies and run
echo "🔧 Installing dependencies and starting service..."
ssh $REMOTE_USER@$REMOTE_HOST << 'EOF'
cd /var/www/video-analysis
pip3 install fastapi uvicorn opencv-python numpy python-multipart

# Kill existing process on port 8002 if any
pkill -f "uvicorn.*8002" || true

# Run in background with nohup
nohup python3 ai_server.py > video_analysis.log 2>&1 &

echo "✅ Service started on port 8002"
echo "📋 Check logs: tail -f /var/www/video-analysis/video_analysis.log"
EOF

echo "✅ Deployment complete!"
echo "🧪 Test with: curl http://hxl.global:8002/"
