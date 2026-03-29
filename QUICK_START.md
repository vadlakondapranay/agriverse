# Quick Start Guide

## Step 1: Install Frontend Dependencies

Open a terminal in the project root directory and run:

```bash
npm install
```

This will install all Node.js dependencies for the frontend.

## Step 2: Set Up Backend

### Create Python Virtual Environment

**On Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**On Mac/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Install Python Dependencies

```bash
pip install -r requirements.txt
```

## Step 3: Configure Environment (Optional)

Create a `.env` file in the `backend` directory for weather API features:

```bash
cd backend
echo OPENWEATHER_API_KEY=your_api_key_here > .env
```

> **Note:** You can skip this step if you don't need weather features. The app will work without it, but weather-related features may not function fully.

## Step 4: Run the Application

### Terminal 1 - Start Backend Server

```bash
cd backend
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Terminal 2 - Start Frontend Server

In a new terminal (keep the backend running):

```bash
npm run dev
```

You should see:
```
- ready started server on 0.0.0.0:3000
- Local:        http://localhost:3000
```

## Step 5: Access the Application

Open your browser and go to:
```
http://localhost:3000
```

## Troubleshooting

### Port Already in Use

If port 3000 or 8000 is already in use:

**For Frontend (port 3000):**
```bash
PORT=3001 npm run dev
```

**For Backend (port 8000):**
Edit `backend/main.py` and change:
```python
uvicorn.run(app, host="0.0.0.0", port=8001)
```

### Python Not Found

Make sure Python is installed:
```bash
python --version
# or
python3 --version
```

### Module Not Found Errors

Make sure you activated the virtual environment and installed dependencies:
```bash
# Activate venv first
pip install -r requirements.txt
```

### Backend Connection Errors

- Ensure backend is running on port 8000
- Check that no firewall is blocking the connection
- Verify CORS settings in `backend/main.py`

## Testing the Features

1. **Crop Recommendation**: Go to `/crop-recommendation` and fill the form
2. **Pest Detection**: Go to `/pest-detection` and upload an image
3. **Crop Health**: Go to `/crop-health` and enter a location
4. **Yield Prediction**: Go to `/yield-prediction` and enter crop details
5. **Alerts**: Go to `/alerts` and enter a location
6. **Government Schemes**: Go to `/schemes` to view schemes
7. **Voice Assistant**: Go to `/assistant` to chat

## Language Switching

Click the globe icon (🌐) in the navbar to switch between:
- English
- Hindi (हिंदी)
- Urdu (اردو)
- Telugu (తెలుగు)











