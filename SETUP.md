# FarmHub Setup Guide

This guide will help you set up the complete FarmHub application with both frontend and backend.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git

## Quick Setup

### 1. Clone and Setup Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment configuration
cp config.env .env

# Start the backend server
npm run dev
```

The backend will:
- ✅ Create SQLite database automatically
- ✅ Initialize all tables
- ✅ Add sample data
- ✅ Start on http://localhost:3000

### 2. Setup Frontend

```bash
# In a new terminal, navigate to project root
cd ..

# Install frontend dependencies
npm install

# Start the frontend development server
npm run dev
```

The frontend will:
- ✅ Start on http://localhost:5173
- ✅ Connect to backend via proxy
- ✅ Load with sample data

### 3. Test the Application

1. **Open your browser** to `http://localhost:5173`
2. **Navigate to AOI Manager** - you should see sample farm areas
3. **Try creating a new AOI** - the "Create AOI" button should now work!
4. **Check Health Status** - visit the Health Check page to verify backend connectivity

## What's Included

### Backend Features
- **SQLite Database** with automatic initialization
- **RESTful API** for AOI management
- **Mock Data** for development (no Sentinel Hub credentials needed)
- **Health Monitoring** endpoints
- **CORS Support** for frontend integration

### Frontend Features
- **Interactive Maps** with Leaflet
- **AOI Management** with drawing tools
- **Satellite Imagery** visualization
- **Time Series Charts** for crop monitoring
- **Responsive Design** with Material-UI

## API Endpoints

Your backend provides these endpoints:

- `GET /api/health` - Health check
- `GET /api/aoi` - List all AOIs
- `POST /api/aoi` - Create new AOI
- `GET /api/imagery/scenes` - Search satellite scenes
- `GET /api/imagery/stats` - Get NDVI statistics

## Troubleshooting

### Backend Issues

1. **Port 3000 already in use:**
   ```bash
   # Change port in backend/.env
   PORT=3001
   ```

2. **Database errors:**
   ```bash
   # Reinitialize database
   cd backend
   npm run init-db
   ```

3. **Dependencies missing:**
   ```bash
   cd backend
   npm install
   ```

### Frontend Issues

1. **Backend connection errors:**
   - Ensure backend is running on port 3000
   - Check `vite.config.ts` proxy settings

2. **CORS errors:**
   - Backend CORS is configured for `http://localhost:5173`
   - Check backend `.env` CORS_ORIGIN setting

### Common Solutions

1. **"Create AOI" button not working:**
   - Backend must be running
   - Check browser console for errors
   - Verify API endpoints are accessible

2. **No data showing:**
   - Backend should have sample data
   - Check Health Check page
   - Restart backend if needed

## Development

### Backend Development

```bash
cd backend
npm run dev  # Auto-restart on changes
```

### Frontend Development

```bash
npm run dev  # Auto-reload on changes
```

### Database Management

```bash
cd backend
npm run init-db  # Reinitialize with sample data
```

## Next Steps

1. **Add Sentinel Hub Integration:**
   - Get credentials from [Sentinel Hub](https://www.sentinel-hub.com/)
   - Add to backend `.env` file
   - Real satellite data will be used automatically

2. **Customize the Application:**
   - Modify AOI drawing tools
   - Add new visualization types
   - Implement user authentication

3. **Deploy to Production:**
   - Use PostgreSQL instead of SQLite
   - Add environment variables
   - Set up proper logging

## Support

If you encounter issues:

1. Check the console logs in both frontend and backend
2. Verify all dependencies are installed
3. Ensure ports 3000 and 5173 are available
4. Check the Health Check page for backend status

The application is designed to work with mock data by default, so you can start developing immediately without external API credentials!
