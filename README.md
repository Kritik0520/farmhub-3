# FarmHub 

A modern React + TypeScript frontend for precision agriculture monitoring, enabling farmers and analysts to visualize crop health, AOIs, and satellite imagery.

## Features
- **AOI Management**: Create, list, and view Areas of Interest (AOIs) on an interactive map.
- **Satellite Imagery Visualization**: Overlay NDVI, NDWI, and True Color tiles for selected AOIs.
- **Statistics Dashboard**: Display NDVI/NDWI time-series charts for each AOI.
- **Health & Connectivity Check**: Verify backend API and Sentinel Hub integration.

## Tech Stack
- **Frontend**: React + TypeScript (Vite)
- **UI Library**: Material-UI (MUI)
- **Maps**: react-leaflet
- **Charts**: react-chartjs-2
- **HTTP Requests**: Axios

## Getting Started

### 1. Install dependencies
npm install

### 2. Run development server
npm run dev

The app will be available at http://localhost:5173 by default.

### 3. Backend Proxy
- All API requests to /api are proxied to your backend server.
- Make sure your backend is running (e.g., http://localhost:5000).

## Usage
1. Go to **AOI Manager** to create or view AOIs. You can paste or draw GeoJSON polygons.
2. Select an AOI to see it on the map and view NDVI/NDWI time-series charts.
3. Use **Health Check** to verify connectivity with your backend and Sentinel Hub API.

## Suggestions & Enhancements
- **AOI Drawing Tool**: Integrate react-leaflet-draw for polygon editing.
- **Data Export**: Export statistics as CSV/Excel.
- **Scene Browser**: Browse Sentinel-2 imagery scenes.
- **Multi-index Support**: Switch between NDVI, NDWI, True Color overlays.
- **User Authentication**: Add login for multi-user support.
- **Responsive Design**: Optimize for mobile and tablet screens.

## License
MIT
# farmhub-2
# farmhub-3
