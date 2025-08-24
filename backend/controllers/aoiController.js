const { executeQuery } = require('../database/database');
const { v4: uuidv4 } = require('uuid');

// Get all AOIs
const getAllAois = async (req, res) => {
  try {
    const query = `
      SELECT 
        id, 
        name, 
        geometry, 
        created_at, 
        updated_at,
        area_hectares,
        description
      FROM aois 
      ORDER BY created_at DESC
    `;
    
    const result = await executeQuery(query);
    
    if (!result.success) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch AOIs',
        error: result.error 
      });
    }
    
    res.json({
      success: true,
      data: result.data,
      count: result.data.length
    });
  } catch (error) {
    console.error('Error fetching AOIs:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get AOI by ID
const getAoiById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id, 
        name, 
        geometry, 
        created_at, 
        updated_at,
        area_hectares,
        description
      FROM aois 
      WHERE id = ?
    `;
    
    const result = await executeQuery(query, [id]);
    
    if (!result.success) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch AOI',
        error: result.error 
      });
    }
    
    if (result.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'AOI not found'
      });
    }
    
    res.json({
      success: true,
      data: result.data[0]
    });
  } catch (error) {
    console.error('Error fetching AOI:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Create new AOI
const createAoi = async (req, res) => {
  try {
    const { name, geometry, description } = req.body;
    
    // Validate required fields
    if (!geometry) {
      return res.status(400).json({
        success: false,
        message: 'Geometry is required'
      });
    }
    
    // Validate geometry format
    let parsedGeometry;
    try {
      parsedGeometry = typeof geometry === 'string' ? JSON.parse(geometry) : geometry;
      
      if (!parsedGeometry.type || !parsedGeometry.coordinates) {
        throw new Error('Invalid GeoJSON format');
      }
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid geometry format. Must be valid GeoJSON',
        error: error.message
      });
    }
    
    const id = uuidv4();
    const geometryJson = JSON.stringify(parsedGeometry);
    
    // Calculate area in hectares (simplified calculation)
    const areaHectares = calculateArea(parsedGeometry);
    
    const query = `
      INSERT INTO aois (id, name, geometry, description, area_hectares, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, NOW(), NOW())
    `;
    
    const result = await executeQuery(query, [
      id, 
      name || null, 
      geometryJson, 
      description || null,
      areaHectares
    ]);
    
    if (!result.success) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to create AOI',
        error: result.error 
      });
    }
    
    // Fetch the created AOI
    const fetchQuery = `
      SELECT 
        id, 
        name, 
        geometry, 
        created_at, 
        updated_at,
        area_hectares,
        description
      FROM aois 
      WHERE id = ?
    `;
    
    const fetchResult = await executeQuery(fetchQuery, [id]);
    
    res.status(201).json({
      success: true,
      message: 'AOI created successfully',
      data: fetchResult.data[0]
    });
  } catch (error) {
    console.error('Error creating AOI:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update AOI
const updateAoi = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, geometry, description } = req.body;
    
    // Check if AOI exists
    const checkQuery = 'SELECT id FROM aois WHERE id = ?';
    const checkResult = await executeQuery(checkQuery, [id]);
    
    if (!checkResult.success || checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'AOI not found'
      });
    }
    
    // Build update query dynamically
    const updates = [];
    const params = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      params.push(name);
    }
    
    if (geometry !== undefined) {
      // Validate geometry format
      let parsedGeometry;
      try {
        parsedGeometry = typeof geometry === 'string' ? JSON.parse(geometry) : geometry;
        
        if (!parsedGeometry.type || !parsedGeometry.coordinates) {
          throw new Error('Invalid GeoJSON format');
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Invalid geometry format. Must be valid GeoJSON',
          error: error.message
        });
      }
      
      updates.push('geometry = ?');
      params.push(JSON.stringify(parsedGeometry));
      
      // Recalculate area
      const areaHectares = calculateArea(parsedGeometry);
      updates.push('area_hectares = ?');
      params.push(areaHectares);
    }
    
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }
    
    updates.push('updated_at = NOW()');
    params.push(id);
    
    const query = `UPDATE aois SET ${updates.join(', ')} WHERE id = ?`;
    const result = await executeQuery(query, params);
    
    if (!result.success) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to update AOI',
        error: result.error 
      });
    }
    
    // Fetch the updated AOI
    const fetchQuery = `
      SELECT 
        id, 
        name, 
        geometry, 
        created_at, 
        updated_at,
        area_hectares,
        description
      FROM aois 
      WHERE id = ?
    `;
    
    const fetchResult = await executeQuery(fetchQuery, [id]);
    
    res.json({
      success: true,
      message: 'AOI updated successfully',
      data: fetchResult.data[0]
    });
  } catch (error) {
    console.error('Error updating AOI:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete AOI
const deleteAoi = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if AOI exists
    const checkQuery = 'SELECT id FROM aois WHERE id = ?';
    const checkResult = await executeQuery(checkQuery, [id]);
    
    if (!checkResult.success || checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'AOI not found'
      });
    }
    
    // Delete related data first (scenes and statistics)
    await executeQuery('DELETE FROM scenes WHERE aoi_id = ?', [id]);
    await executeQuery('DELETE FROM statistics WHERE aoi_id = ?', [id]);
    
    // Delete AOI
    const query = 'DELETE FROM aois WHERE id = ?';
    const result = await executeQuery(query, [id]);
    
    if (!result.success) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to delete AOI',
        error: result.error 
      });
    }
    
    res.json({
      success: true,
      message: 'AOI deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting AOI:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Helper function to calculate area (simplified)
const calculateArea = (geometry) => {
  // This is a simplified area calculation
  // In a real application, you might want to use a proper geospatial library
  if (geometry.type === 'Polygon' && geometry.coordinates && geometry.coordinates[0]) {
    const coords = geometry.coordinates[0];
    if (coords.length >= 3) {
      // Simple shoelace formula approximation
      let area = 0;
      for (let i = 0; i < coords.length - 1; i++) {
        area += coords[i][0] * coords[i + 1][1];
        area -= coords[i + 1][0] * coords[i][1];
      }
      area = Math.abs(area) / 2;
      // Convert to hectares (very rough approximation)
      return Math.round(area * 10000 * 100) / 100;
    }
  }
  return 0;
};

module.exports = {
  getAllAois,
  getAoiById,
  createAoi,
  updateAoi,
  deleteAoi
};
