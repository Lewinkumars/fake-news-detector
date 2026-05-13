# AI Fake News Detector

This application uses Node.js, Express, React, Tailwind CSS, Tesseract.js for OCR, and NewsAPI for verification.

## Architecture

- **Frontend**: React + Vite + Tailwind CSS
- **Backend (Development)**: Express (Node.js) acting as both API server and Vite middleware.
- **Backend (Production/AWS)**: The project is designed to be easily split.
  - You can deploy the frontend as a static site to S3/CloudFront.
  - You can deploy the backend logic to an EC2 instance run with Python Flask (as originally designed) or keep it in Node.js.

## Deployment Steps

### 1. Environment Variables
Copy `.env.example` to `.env` and fill in your keys:
- `NEWS_API_KEY`: Get your key from [NewsAPI.org](https://newsapi.org).
- `FLASK_SECRET_KEY`: Any secure random string (if migrating to Flask).

### 2. Tesseract OCR Setup (Crucial for Screenshot Verification)
Tesseract needs to be installed on the host system:
- **Linux/Ubuntu**: `sudo apt install tesseract-ocr`
- **Windows**: Download Tesseract installer from [UB-Mannheim/tesseract](https://github.com/UB-Mannheim/tesseract/wiki).

### 3. Migrating to Python Flask (For AWS EC2)
The backend logic in `server.ts` uses Node equivalents. To migrate to Python Flask:
1.  **Create `backend/app.py`**: Use `Flask`, `Flask-CORS`, `pytesseract`, `PIL` (for OCR), and `requests` (for NewsAPI).
2.  **Define routes**: Map the endpoints (`/api/predict`, `/api/upload-image`, `/api/verify-news`).
3.  **Deploy**: Use Gunicorn to run the Flask app on EC2.

### 4. Database
The application is designed to be plug-and-play with DynamoDB. Simply add AWS SDK calls in the backend routes to save logs/results.
