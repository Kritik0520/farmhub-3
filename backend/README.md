# FarmHub Backend - SQL Database

A robust Express.js backend with MySQL database for the FarmHub Sentinel Hub integration platform.

## 🚀 Features

- **MySQL Database**: Scalable SQL database with proper indexing and relationships
- **RESTful API**: Complete CRUD operations for AOIs, scenes, and statistics
- **Controllers & Routes**: Clean separation of concerns with dedicated controllers
- **Error Handling**: Comprehensive error handling and validation
- **Health Checks**: Database and service health monitoring
- **Security**: Helmet, CORS, and input validation
- **Environment Configuration**: Flexible configuration management

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL Server (v8.0 or higher)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   # Copy and edit the config file
   cp config.env.example config.env
   ```
   
   Update `config.env` with your database credentials:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=farmhub_db
   DB_PORT=3306
   CORS_ORIGIN=http://localhost:5173
   ```

3. **Initialize the database:**
   ```bash
   npm run init-db
   ```

4. **Start the server:**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

## 🗄️ Database Schema

### AOIs Table
```sql
CREATE TABLE aois (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255),
  geometry JSON NOT NULL,
  description TEXT,
  area_hectares DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_created_at (created_at),
  INDEX idx_name (name)
);
```

### Scenes Table
```sql
CREATE TABLE scenes (
  id VARCHAR(36) PRIMARY KEY,
  aoi_id VARCHAR(36) NOT NULL,
  scene_id VARCHAR(255) NOT NULL,
  acquisition_date DATE NOT NULL,
  cloud_coverage DECIMAL(5,2) DEFAULT 0,
  satellite VARCHAR(50) DEFAULT 'Sentinel-2',
  sensor VARCHAR(50) DEFAULT 'MSI',
  tile_id VARCHAR(20),
  processing_level VARCHAR(10) DEFAULT 'L2A',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (aoi_id) REFERENCES aois(id) ON DELETE CASCADE,
  INDEX idx_aoi_id (aoi_id),
  INDEX idx_acquisition_date (acquisition_date),
  INDEX idx_cloud_coverage (cloud_coverage)
);
```

### Statistics Table
```sql
CREATE TABLE statistics (
  id VARCHAR(36) PRIMARY KEY,
  aoi_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,
  ndvi_mean DECIMAL(5,4) DEFAULT 0,
  ndvi_min DECIMAL(5,4) DEFAULT 0,
  ndvi_max DECIMAL(5,4) DEFAULT 0,
  ndvi_std DECIMAL(5,4) DEFAULT 0,
  ndwi_mean DECIMAL(5,4) DEFAULT 0,
  ndwi_min DECIMAL(5,4) DEFAULT 0,
  ndwi_max DECIMAL(5,4) DEFAULT 0,
  ndwi_std DECIMAL(5,4) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (aoi_id) REFERENCES aois(id) ON DELETE CASCADE,
  INDEX idx_aoi_id (aoi_id),
  INDEX idx_date (date)
);
```

## 📡 API Endpoints

### Health Checks
- `GET /api/health` - General health check
- `GET /api/health/database` - Database status

### AOIs Management
- `GET /api/aois` - Get all AOIs
- `GET /api/aois/:id` - Get AOI by ID
- `POST /api/aois` - Create new AOI
- `PUT /api/aois/:id` - Update AOI
- `DELETE /api/aois/:id` - Delete AOI

### Imagery Data
- `GET /api/imagery/aois/:aoiId/scenes` - Get scenes for an AOI
- `GET /api/imagery/aois/:aoiId/statistics` - Get statistics for an AOI
- `POST /api/imagery/aois/:aoiId/scenes` - Store scenes data
- `POST /api/imagery/aois/:aoiId/statistics` - Store statistics data

## 🔧 API Usage Examples

### Create an AOI
```bash
curl -X POST http://localhost:3000/api/aois \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Farm Field 1",
    "geometry": {
      "type": "Polygon",
      "coordinates": [[[lng1, lat1], [lng2, lat2], [lng3, lat3], [lng1, lat1]]]
    },
    "description": "Main wheat field"
  }'
```

### Get all AOIs
```bash
curl http://localhost:3000/api/aois
```

### Get scenes for an AOI
```bash
curl "http://localhost:3000/api/imagery/aois/{aoiId}/scenes?maxCloudCover=20"
```

### Health check
```bash
curl http://localhost:3000/api/health
```

## 🏗️ Project Structure

```
backend/
├── controllers/          # Business logic controllers
│   ├── aoiController.js
│   ├── imageryController.js
│   └── healthController.js
├── routes/              # Express routes
│   ├── aoiRoutes.js
│   ├── imageryRoutes.js
│   └── healthRoutes.js
├── database/            # Database connection and utilities
│   └── database.js
├── scripts/             # Database initialization
│   └── init-database.js
├── config.env           # Environment configuration
├── package.json         # Dependencies and scripts
├── server.js           # Main server file
└── README.md           # This file
```

## 🔍 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (development only)"
}
```

## 🛡️ Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing configuration
- **Input Validation**: Request body validation
- **SQL Injection Protection**: Parameterized queries
- **Error Sanitization**: No sensitive data in error responses

## 🚀 Development

### Running in Development Mode
```bash
npm run dev
```

### Database Reset
```bash
npm run init-db
```

### Testing Endpoints
Use tools like Postman, curl, or your frontend application to test the API endpoints.

## 📊 Monitoring

The server provides health check endpoints to monitor:
- Database connectivity
- Server uptime
- Environment status

## 🔗 Frontend Integration

The backend is configured to work with the FarmHub frontend running on `http://localhost:5173`. Update the `CORS_ORIGIN` in `config.env` if needed.

## 📝 License

MIT License - see the main project README for details.
