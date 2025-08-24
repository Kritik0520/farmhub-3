const { executeQuery } = require('../database/database');
const { v4: uuidv4 } = require('uuid');

// Get scenes for an AOI
const getScenes = async (req, res) => {
  try {
    const { aoiId } = req.params;
    const { maxCloudCover } = req.query;
    
    // Check if AOI exists
    const aoiCheck = await executeQuery('SELECT id FROM aois WHERE id = ?', [aoiId]);
    if (!aoiCheck.success || aoiCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'AOI not found'
      });
    }
    
    let query = `
      SELECT 
        id,
        aoi_id,
        scene_id,
        acquisition_date,
        cloud_coverage,
        satellite,
        sensor,
        tile_id,
        processing_level,
        created_at
      FROM scenes 
      WHERE aoi_id = ?
    `;
    
    const params = [aoiId];
    
    if (maxCloudCover) {
      query += ' AND cloud_coverage <= ?';
      params.push(parseFloat(maxCloudCover));
    }
    
    query += ' ORDER BY acquisition_date DESC';
    
    const result = await executeQuery(query, params);
    
    if (!result.success) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch scenes',
        error: result.error 
      });
    }
    
    res.json({
      success: true,
      data: result.data,
      count: result.data.length
    });
  } catch (error) {
    console.error('Error fetching scenes:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get statistics for an AOI
const getStatistics = async (req, res) => {
  try {
    const { aoiId } = req.params;
    const { aggregationInterval = 'daily' } = req.query;
    
    // Check if AOI exists
    const aoiCheck = await executeQuery('SELECT id FROM aois WHERE id = ?', [aoiId]);
    if (!aoiCheck.success || aoiCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'AOI not found'
      });
    }
    
    const query = `
      SELECT 
        id,
        aoi_id,
        date,
        ndvi_mean,
        ndvi_min,
        ndvi_max,
        ndvi_std,
        ndwi_mean,
        ndwi_min,
        ndwi_max,
        ndwi_std,
        created_at
      FROM statistics 
      WHERE aoi_id = ?
      ORDER BY date ASC
    `;
    
    const result = await executeQuery(query, [aoiId]);
    
    if (!result.success) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch statistics',
        error: result.error 
      });
    }
    
    res.json({
      success: true,
      data: result.data,
      count: result.data.length
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Store scenes data (for when fetching from Sentinel Hub)
const storeScenes = async (req, res) => {
  try {
    const { aoiId, scenes } = req.body;
    
    if (!aoiId || !scenes || !Array.isArray(scenes)) {
      return res.status(400).json({
        success: false,
        message: 'AOI ID and scenes array are required'
      });
    }
    
    // Check if AOI exists
    const aoiCheck = await executeQuery('SELECT id FROM aois WHERE id = ?', [aoiId]);
    if (!aoiCheck.success || aoiCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'AOI not found'
      });
    }
    
    // Delete existing scenes for this AOI
    await executeQuery('DELETE FROM scenes WHERE aoi_id = ?', [aoiId]);
    
    // Insert new scenes
    const insertPromises = scenes.map(scene => {
      const id = uuidv4();
      const query = `
        INSERT INTO scenes (
          id, aoi_id, scene_id, acquisition_date, cloud_coverage, 
          satellite, sensor, tile_id, processing_level, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;
      
      return executeQuery(query, [
        id,
        aoiId,
        scene.id || scene.sceneId,
        scene.acquisitionDate,
        scene.cloudCoverage || 0,
        scene.satellite || 'Sentinel-2',
        scene.sensor || 'MSI',
        scene.tileId || null,
        scene.processingLevel || 'L2A'
      ]);
    });
    
    const results = await Promise.all(insertPromises);
    const failedInserts = results.filter(result => !result.success);
    
    if (failedInserts.length > 0) {
      return res.status(500).json({
        success: false,
        message: 'Some scenes failed to store',
        error: failedInserts[0].error
      });
    }
    
    res.json({
      success: true,
      message: `${scenes.length} scenes stored successfully`
    });
  } catch (error) {
    console.error('Error storing scenes:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Store statistics data (for when fetching from Sentinel Hub)
const storeStatistics = async (req, res) => {
  try {
    const { aoiId, statistics } = req.body;
    
    if (!aoiId || !statistics || !Array.isArray(statistics)) {
      return res.status(400).json({
        success: false,
        message: 'AOI ID and statistics array are required'
      });
    }
    
    // Check if AOI exists
    const aoiCheck = await executeQuery('SELECT id FROM aois WHERE id = ?', [aoiId]);
    if (!aoiCheck.success || aoiCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'AOI not found'
      });
    }
    
    // Delete existing statistics for this AOI
    await executeQuery('DELETE FROM statistics WHERE aoi_id = ?', [aoiId]);
    
    // Insert new statistics
    const insertPromises = statistics.map(stat => {
      const id = uuidv4();
      const query = `
        INSERT INTO statistics (
          id, aoi_id, date, ndvi_mean, ndvi_min, ndvi_max, ndvi_std,
          ndwi_mean, ndwi_min, ndwi_max, ndwi_std, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;
      
      return executeQuery(query, [
        id,
        aoiId,
        stat.date,
        stat.ndvi?.mean || 0,
        stat.ndvi?.min || 0,
        stat.ndvi?.max || 0,
        stat.ndvi?.std || 0,
        stat.ndwi?.mean || 0,
        stat.ndwi?.min || 0,
        stat.ndwi?.max || 0,
        stat.ndwi?.std || 0
      ]);
    });
    
    const results = await Promise.all(insertPromises);
    const failedInserts = results.filter(result => !result.success);
    
    if (failedInserts.length > 0) {
      return res.status(500).json({
        success: false,
        message: 'Some statistics failed to store',
        error: failedInserts[0].error
      });
    }
    
    res.json({
      success: true,
      message: `${statistics.length} statistics points stored successfully`
    });
  } catch (error) {
    console.error('Error storing statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  getScenes,
  getStatistics,
  storeScenes,
  storeStatistics
};
