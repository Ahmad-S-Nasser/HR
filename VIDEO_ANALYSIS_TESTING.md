# Video Analysis API - Testing Guide

## ✅ Service is Running!
- **URL**: http://hxl.global:8002
- **Status**: Online
- **Port**: 8002

## Testing with Postman

### 1. Health Check
**Request:**
```
GET http://hxl.global:8002/
```

**Expected Response:**
```json
{
  "status": "running",
  "service": "Video AI Analysis Server",
  "version": "1.0.0"
}
```

### 2. Analyze Frame
**Request:**
```
POST http://hxl.global:8002/analyze-frame
Content-Type: multipart/form-data
```

**Body:**
- Type: `form-data`
- Key: `file`
- Value: Select an image file (JPG, PNG)

**IMPORTANT:** Make sure you're uploading an actual image file, not empty data.

**Expected Response:**
```json
{
  "faceDetected": true,
  "emotion": "neutral",
  "attentionScore": 0.85,
  "eyeContact": true,
  "headPose": "center",
  "frameWidth": 640,
  "frameHeight": 480,
  "confidence": 0.92
}
```

## Common Issues and Solutions

### Issue: "buf.empty() in function 'cv::imdecode_'"
**Cause:** The image data is empty or not being sent correctly.

**Solutions:**
1. **In Postman:**
   - Make sure you select "form-data" (not "binary")
   - Key name must be exactly: `file`
   - Click "Select Files" and choose a valid JPG or PNG image
   - DO NOT leave the file field empty

2. **Test with PowerShell:**
   ```powershell
   $imagePath = "C:\path\to\your\image.jpg"
   $uri = "http://hxl.global:8002/analyze-frame"
   
   # Make sure the file exists
   if (Test-Path $imagePath) {
       $form = @{
           file = Get-Item -Path $imagePath
       }
       Invoke-RestMethod -Uri $uri -Method Post -Form $form
   } else {
       Write-Host "Image file not found!"
   }
   ```

3. **Test with cURL:**
   ```bash
   curl -X POST http://hxl.global:8002/analyze-frame \
     -F "file=@C:\path\to\your\image.jpg"
   ```

### Issue: Connection Timeout
**Solution:** Make sure Windows Firewall allows port 8002:
```powershell
New-NetFirewallRule -DisplayName "Video Analysis AI Port 8002" -Direction Inbound -LocalPort 8002 -Protocol TCP -Action Allow
```

### Issue: 404 Not Found
**Solution:** Make sure the Video Analysis server is running on port 8002, not 8000.

## Testing Checklist

- [ ] Health check returns `{"status": "running"}`
- [ ] Can upload an image file via Postman
- [ ] Receives analysis results with face detection data
- [ ] Service runs on port 8002 (not 8000)
- [ ] Windows Firewall allows port 8002

## Next Steps

Once you successfully get analysis results, you can:
1. Integrate this into your C# backend
2. Test with real video frames from interviews
3. Monitor the analysis results in real-time
