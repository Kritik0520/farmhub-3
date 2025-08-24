const mysql = require('mysql2/promise');
require('dotenv').config({ path: './config.env' });

// Database configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Raghavch128#',
  port: 3306
};

// Create database and tables
const initDatabase = async () => {
  let connection;
  
  try {
    console.log('🔧 Initializing FarmHub database...');
    
    // Connect to MySQL server (without specifying database)
    connection = await mysql.createConnection(dbConfig);
    
    // Create database if it doesn't exist
    const dbName = 'farmhub_db';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`✅ Database '${dbName}' created/verified`);
    
    // Use the database
    await connection.execute(`USE ${dbName}`);
    
    // Create aois table
    const createAoisTable = `
      CREATE TABLE IF NOT EXISTS aois (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(255),
        geometry JSON NOT NULL,
        description TEXT,
        area_hectares DECIMAL(10,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_created_at (created_at),
        INDEX idx_name (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    await connection.execute(createAoisTable);
    console.log('✅ AOIs table created/verified');
    
    // Create scenes table
    const createScenesTable = `
      CREATE TABLE IF NOT EXISTS scenes (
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
        INDEX idx_cloud_coverage (cloud_coverage),
        INDEX idx_scene_id (scene_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    await connection.execute(createScenesTable);
    console.log('✅ Scenes table created/verified');
    
    // Create statistics table
    const createStatisticsTable = `
      CREATE TABLE IF NOT EXISTS statistics (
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
        INDEX idx_date (date),
        INDEX idx_ndvi_mean (ndvi_mean),
        INDEX idx_ndwi_mean (ndwi_mean)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    await connection.execute(createStatisticsTable);
    console.log('✅ Statistics table created/verified');
    
    console.log('🎉 Database initialization completed successfully!');
    console.log(`📊 Database: ${dbName}`);
    console.log(`🏠 Host: localhost`);
    console.log(`👤 User: root`);
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run initialization
initDatabase();
