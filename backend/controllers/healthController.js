const { testConnection } = require('../database/database');

// Health check endpoint
const healthCheck = async (req, res) => {
  try {
    const dbStatus = await testConnection();
    
    const healthStatus = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      database: dbStatus ? 'connected' : 'disconnected',
      version: '1.0.0'
    };
    
    const statusCode = dbStatus ? 200 : 503;
    
    res.status(statusCode).json({
      success: true,
      data: healthStatus
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(503).json({
      success: false,
      message: 'Service unhealthy',
      error: error.message
    });
  }
};

// Database status endpoint
const databaseStatus = async (req, res) => {
  try {
    const dbStatus = await testConnection();
    
    res.json({
      success: true,
      data: {
        connected: dbStatus,
        timestamp: new Date().toISOString(),
        database: process.env.DB_NAME || 'farmhub_db',
        host: process.env.DB_HOST || 'localhost'
      }
    });
  } catch (error) {
    console.error('Database status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check database status',
      error: error.message
    });
  }
};

module.exports = {
  healthCheck,
  databaseStatus
};
