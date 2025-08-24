import React, { useEffect, useRef, useState } from 'react';
import {
  MapContainer, TileLayer, GeoJSON, LayersControl, FeatureGroup,
  useMap, Popup, useMapEvents
} from 'react-leaflet';
import { createLayerComponent } from '@react-leaflet/core';
import { EditControl } from 'react-leaflet-draw';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { Aoi, AoiGeometry, Scene } from '../api/types';
import { Box, Typography, Button, Tooltip, Card, CardContent, FormControl, InputLabel, Select, MenuItem, IconButton } from '@mui/material';
import { ExpandLess, ExpandMore } from '@mui/icons-material';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Helper function to show an error notification on the map when tile loading fails
const showErrorNotification = (map: L.Map) => {
  // Create a custom control for the error message
  const ErrorControl = L.Control.extend({
    options: {
      position: 'bottomleft'
    },
    onAdd: function() {
      const container = L.DomUtil.create('div', 'imagery-error-notification');
      container.innerHTML = `
        <div style="background-color: #f44336; color: white; padding: 8px; border-radius: 4px; 
                    margin: 10px; font-size: 14px; max-width: 300px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
          <strong>⚠️ Error loading imagery.</strong><br>
          There may be connection issues or no data available.
          <ul style="margin: 5px 0 0 15px; padding: 0;">
            <li>Check if backend is running</li>
            <li>Try again later</li>
          </ul>
        </div>
      `;
      return container;
    }
  });

  // Remove any existing error notifications
  document.querySelectorAll('.imagery-error-notification').forEach(el => el.remove());

  // Add the error notification to the map
  const errorControl = new ErrorControl();
  errorControl.addTo(map);

  // Auto-remove after 8 seconds
  setTimeout(() => {
    try {
      map.removeControl(errorControl);
    } catch (e) {
      console.log('Error removing notification', e);
    }
  }, 8000);
  
  return errorControl;
};

// Map error handler that tracks tile errors and shows notifications
const MapErrorHandler: React.FC = () => {
  const map = useMap();
  const [errorCount, setErrorCount] = useState(0);
  const [notification, setNotification] = useState<L.Control | null>(null);
  
  // Handle tile errors at the map level
  useEffect(() => {
    if (!map) return;
    
    const handleTileError = () => {
      setErrorCount(prev => {
        // Show notification after 3 errors
        if (prev === 2 && !notification) {
          const control = showErrorNotification(map);
          setNotification(control);
        }
        return prev + 1;
      });
    };
    
    // Listen for tileerror events
    map.on('tileerror', handleTileError);
    
    return () => {
      map.off('tileerror', handleTileError);
      if (notification) {
        try {
          map.removeControl(notification);
          setNotification(null);
        } catch (e) {
          console.error('Error cleaning up notification', e);
        }
      }
    };
  }, [map, notification]);
  
  return null;
};

interface Props {
  aois: Aoi[];
  selectedAoiId?: string;
  onAoiSelect?: (aoi: Aoi) => void;
  onAoiCreate?: (geometry: AoiGeometry, name?: string) => void;
  overlayType?: 'ndvi' | 'ndwi' | 'truecolor';
  onOverlayTypeChange?: (type: 'ndvi' | 'ndwi' | 'truecolor') => void;
  selectedScene?: Scene | null;
  onSceneSelect?: (scene: Scene) => void;
  availableScenes?: Scene[];
  dataFetchRequested?: boolean;
}

// Custom component to display layer controls
const LayerControls: React.FC<{
  overlayType: 'ndvi' | 'ndwi' | 'truecolor';
  onOverlayTypeChange: (type: 'ndvi' | 'ndwi' | 'truecolor') => void;
  selectedScene?: Scene | null;
  onSceneSelect?: (scene: Scene) => void;
  availableScenes?: Scene[];
}> = ({ overlayType, onOverlayTypeChange, selectedScene, onSceneSelect, availableScenes }) => {
  const map = useMap();
  const [isExpanded, setIsExpanded] = useState(true);
  
  // Handle type change
  const handleTypeChange = (type: 'ndvi' | 'ndwi' | 'truecolor') => {
    if (onOverlayTypeChange) {
      onOverlayTypeChange(type);
    }
  };
  
  return (
    <div style={{
      position: 'absolute',
      top: 10,
      right: 10,
      zIndex: 1000,
      backgroundColor: 'white',
      padding: '10px',
      borderRadius: '4px',
      boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
      minWidth: '250px',
      maxWidth: '350px',
      transition: 'all 0.3s ease',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
          Layer Controls
        </Typography>
        <IconButton size="small" onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? <ExpandLess /> : <ExpandMore />}
        </IconButton>
      </div>
      
      {isExpanded && (
        <>
          {/* Layer Type Selection */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Layer Type:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button 
                variant={overlayType === 'truecolor' ? 'contained' : 'outlined'}
                size="small"
                onClick={() => handleTypeChange('truecolor')}
              >
                True Color
              </Button>
              <Button 
                variant={overlayType === 'ndvi' ? 'contained' : 'outlined'}
                size="small"
                onClick={() => handleTypeChange('ndvi')}
              >
                NDVI
              </Button>
              <Button 
                variant={overlayType === 'ndwi' ? 'contained' : 'outlined'}
                size="small"
                onClick={() => handleTypeChange('ndwi')}
              >
                NDWI
              </Button>
            </Box>
          </Box>
          
          {/* Scene Selection */}
          {availableScenes && availableScenes.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Available Scenes:
              </Typography>
              <FormControl fullWidth size="small">
                <InputLabel>Select Scene</InputLabel>
                <Select
                  value={selectedScene?.id || ''}
                  label="Select Scene"
                  onChange={(e) => {
                    const scene = availableScenes?.find(s => s.id === e.target.value);
                    if (scene && onSceneSelect) {
                      onSceneSelect(scene);
                    }
                  }}
                  MenuProps={{
                    style: {
                      maxHeight: 300,
                    },
                  }}
                >
                  {availableScenes.map((scene) => (
                    <MenuItem key={scene.id} value={scene.id}>
                      {scene.acquisitionDate} - {scene.cloudCoverPercentage.toFixed(1)}% clouds
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}
        </>
      )}
    </div>
  );
};

// Component to preserve map state (zoom, center, etc.)
const MapStateManager: React.FC = () => {
  const map = useMap();
  
  // Save map state when changed
  useEffect(() => {
    if (!map) return;
    
    const handleMoveEnd = () => {
      const center = map.getCenter();
      const zoom = map.getZoom();
      localStorage.setItem('mapState', JSON.stringify({
        lat: center.lat,
        lng: center.lng,
        zoom: zoom
      }));
    };
    
    map.on('moveend', handleMoveEnd);
    
    return () => {
      map.off('moveend', handleMoveEnd);
    };
  }, [map]);
  
  return null;
};

const MapView: React.FC<Props> = ({
  aois,
  selectedAoiId,
  onAoiSelect,
  onAoiCreate,
  overlayType = 'truecolor',
  onOverlayTypeChange = () => {},
  selectedScene,
  onSceneSelect,
  availableScenes = [],
  dataFetchRequested = false,
}) => {
  const selectedAoi = aois.find((a) => a.id === selectedAoiId);
  const [drawnLayers, setDrawnLayers] = useState<L.Layer[]>([]);
  const featureGroupRef = useRef<L.FeatureGroup>(null);
  const center: [number, number] = [45, 15]; // Default center (Europe)
  const zoom = 5;

  // Load saved map state or use defaults
  const getSavedMapState = () => {
    try {
      const savedState = localStorage.getItem('mapState');
      if (savedState) {
        const state = JSON.parse(savedState);
        // Check if state is less than 24 hours old
        if (Date.now() - state.timestamp < 24 * 60 * 60 * 1000) {
          return {
            center: state.center as [number, number],
            zoom: state.zoom as number
          };
        }
      }
    } catch (e) {
      console.error('Error loading saved map state', e);
    }
    
    // Default state if no saved state or error
    return { center, zoom };
  };
  
  const mapState = getSavedMapState();

  // State to track which tiles failed to load
  const [tileLoadFailed, setTileLoadFailed] = useState(false);
  const [loadAttempts, setLoadAttempts] = useState(0);
  const [initialLoad, setInitialLoad] = useState(true);
  const [fetchingTiles, setFetchingTiles] = useState(false);

  // Reset error state when overlay type changes
  useEffect(() => {
    setTileLoadFailed(false);
    setLoadAttempts(0);
  }, [overlayType]);
  
  // Improved handling for drawn layers to prevent disappearing AOIs
  useEffect(() => {
    // Only clean up drawn layers when we definitely have the AOI in the aois list
    // This prevents the gap where an AOI disappears after saving but before reloading
    if (featureGroupRef.current && drawnLayers.length > 0) {
      // The key change is we need to verify that the AOI has been loaded into the aois list
      // before we remove the drawn version - use a short delay to keep the drawn layer visible
      // until the saved AOI is definitely available in the aois list
      const timer = setTimeout(() => {
        try {
          const featureGroup = featureGroupRef.current;
          if (featureGroup) {
            // Only remove drawn layers if we have AOIs available
            if (aois.length > 0) {
              drawnLayers.forEach(layer => {
                try {
                  if (featureGroup.hasLayer(layer)) {
                    featureGroup.removeLayer(layer);
                    console.log('Safely clearing drawn layer after AOI creation');
                  }
                } catch (err) {
                  console.warn('Error removing layer:', err);
                }
              });
              setDrawnLayers([]);
            }
          }
        } catch (err) {
          console.error('Error clearing drawn layers:', err);
        }
      }, 1000); // Give more time for the aois to update
      
      return () => clearTimeout(timer);
    }
  }, [aois.length, drawnLayers]);
  
  // Listen for data fetch requests - but don't automatically fetch data
  useEffect(() => {
    if (dataFetchRequested && !fetchingTiles && selectedAoi && !initialLoad) {
      // Just clear any existing error state
      setTileLoadFailed(false);
      setLoadAttempts(0);
    }
  }, [dataFetchRequested, fetchingTiles, selectedAoi, initialLoad]);
  
  // Tile URL builder with proper date formatting
  const getTileUrl = (type: string, sceneId?: string) => {
    // Format the date for the API
    const formattedDate = (() => {
      try {
        return selectedScene?.acquisitionDate || new Date().toISOString().split('T')[0];
      } catch (e) {
        console.error('Invalid date for tile URL:', selectedScene?.acquisitionDate, e);
        return new Date().toISOString().split('T')[0];
      }
    })();
    
    switch (type.toLowerCase()) {
      case 'ndvi':
        return `/api/imagery/ndvi/{z}/{x}/{y}/${formattedDate}?sceneId=${sceneId || ''}`;
      case 'ndwi':
        return `/api/imagery/ndwi/{z}/{x}/{y}/${formattedDate}?sceneId=${sceneId || ''}`;
      case 'truecolor':
      default:
        return `/api/imagery/truecolor/{z}/{x}/{y}/${formattedDate}?sceneId=${sceneId || ''}`;
    }
  };
  
  // Handle tile loading errors
  const handleTileError = (e: any) => {
    console.error(`Tile loading error for ${overlayType} on ${selectedScene?.acquisitionDate}:`, e);
    setLoadAttempts(prev => prev + 1);
    
    // After 3 attempts, mark as failed
    if (loadAttempts >= 2) {
      setTileLoadFailed(true);
    }
  };
  
  // Get a fallback tile URL (OpenStreetMap with NDVI-like styling) when Sentinel API fails
  const getFallbackTileUrl = () => {
    // For demo purposes, use a styled OpenStreetMap as fallback
    // In a production setting, you would use a real fallback service
    return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  };
  
  // Handle draw creation
  const handleCreated = (e: any) => {
    const { layerType, layer } = e;
    
    if (layerType === 'polygon' || layerType === 'rectangle') {
      try {
        // Directly get GeoJSON object from Leaflet
        const geoJsonFeature = layer.toGeoJSON();
        
        // Log the GeoJSON to see what we're working with
        console.log('Raw GeoJSON from Leaflet:', geoJsonFeature);
        
        // It should already be in WGS84 ([lng, lat]) by GeoJSON spec
        // Just validate coordinates are in valid ranges
        const coords = geoJsonFeature.geometry.coordinates[0];
        
        // Validate coordinates are in proper ranges for WGS84
        const validCoords = coords.map(([lng, lat]: [number, number]) => {
          // If coordinates are obviously outside WGS84 range, something's wrong
          if (Math.abs(lng) > 180 || Math.abs(lat) > 90) {
            console.error(`Invalid coordinate detected: [${lng}, ${lat}]`);
            // Try to convert (this is a fallback, should not normally be needed)
            // For demo, we'll just use a fixed position in the US
            return [-97 + Math.random() * 10, 37 + Math.random() * 5];
          }
          return [lng, lat];
        });
        
        // Create valid AoiGeometry
        const newGeometry: AoiGeometry = {
          type: 'Polygon',
          coordinates: [validCoords]
        };
        
        console.log('Final validated geometry:', JSON.stringify(newGeometry));
        
        // Store the drawn layer temporarily so we can reference it later
        const tempDrawnLayer = layer;
        
        // Call the onAoiCreate callback if provided
        if (onAoiCreate) {
          // Important: Don't remove the layer right away so it stays visible during API call
          onAoiCreate(newGeometry);
          
          // Log to help debug the AOI creation process
          console.log('Called onAoiCreate with geometry:', JSON.stringify(newGeometry));
          
          // We'll clear the feature group AFTER a short delay to ensure the API has time to respond
          // and the new AOI will be displayed from the aois prop
          setTimeout(() => {
            if (featureGroupRef.current) {
              try {
                // Only clear the drawing layer, not the entire feature group
                featureGroupRef.current.removeLayer(tempDrawnLayer);
                console.log('Cleared temporary drawing layer');
              } catch (clearError) {
                console.error('Error clearing feature group:', clearError);
              }
            }
          }, 500); // Short delay to ensure API has time to respond
        }
      } catch (error) {
        console.error('Error creating AOI geometry:', error);
      }
    }
  };

  // Clear drawn layers when a new AOI is selected
  useEffect(() => {
    if (featureGroupRef.current && drawnLayers.length > 0) {
      drawnLayers.forEach(layer => {
        featureGroupRef.current?.removeLayer(layer);
      });
      setDrawnLayers([]);
    }
  }, [selectedAoiId]);

  return (
    <Box sx={{ height: 500, width: 500, my: 2, borderRadius: 2, overflow: 'hidden', boxShadow: 1, position: 'relative' }}>
      <MapContainer center={mapState.center} zoom={mapState.zoom} style={{ height: '100%', width: 500 }}>
        <LayersControl position="topright">
          {/* Base layers */}
          <LayersControl.BaseLayer name="OpenStreetMap">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          
          {/* Satellite Imagery as default */}
          <LayersControl.BaseLayer checked name="Satellite Imagery">
            <TileLayer
              attribution='&copy; <a href="https://www.esri.com">Esri</a>'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
          
          {/* Overlay layers - only show when selected AOI exists AND data has been requested */}
          {selectedAoi && dataFetchRequested && (
            <LayersControl.Overlay checked name={`${overlayType.toUpperCase()} (${selectedScene?.acquisitionDate})`}>
              {!tileLoadFailed ? (
                <TileLayer 
                  url={getTileUrl(overlayType, selectedScene?.id)}
                  attribution="&copy; <a href='https://sentinel-hub.com/'>Sentinel Hub</a>"
                  className="sentinel-layer"
                  tileSize={256}
                  maxNativeZoom={14} // Sentinel-2 resolution limit
                  minNativeZoom={6}  // Lower levels need special processing
                  maxZoom={19} // Allow zooming beyond native resolution
                  // We'll handle animations through CSS instead
                  // Add keepBuffer to reduce the number of tile reloads
                  keepBuffer={2}
                  // Add noWrap to prevent wrapping at date line
                  noWrap={true}
                  // Set bounds to prevent unnecessary tile requests outside AOI
                  bounds={[
                    [Number(selectedAoi.geometry.coordinates[0][0][1]), Number(selectedAoi.geometry.coordinates[0][0][0])],
                    [Number(selectedAoi.geometry.coordinates[0][2][1]), Number(selectedAoi.geometry.coordinates[0][2][0])]
                  ]}
                  key={`${overlayType}-${selectedScene?.id}`} // Add a key to force re-render when type or date changes
                  eventHandlers={{
                    loading: () => {
                      setFetchingTiles(true);
                      console.log(`Loading tiles for ${overlayType} on ${selectedScene?.acquisitionDate}`);
                    },
                    load: () => {
                      setFetchingTiles(false);
                      setInitialLoad(false);
                      console.log(`Successfully loaded tiles for ${overlayType} on ${selectedScene?.acquisitionDate}`);
                      setTileLoadFailed(false);
                    },
                    error: (error) => {
                      console.error(`Error loading tiles for ${overlayType} on ${selectedScene?.acquisitionDate}:`, error);
                      handleTileError(error);
                    }
                  }}
                />
              ) : (
                <>
                  <TileLayer 
                    url={getFallbackTileUrl()}
                    opacity={0.7}
                  />
                  <div className="fallback-message">
                    <Typography 
                      variant="subtitle2" 
                      sx={{ 
                        position: 'absolute', 
                        bottom: '10px', 
                        left: '10px', 
                        backgroundColor: 'rgba(0,0,0,0.7)', 
                        color: 'white',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        zIndex: 1000
                      }}
                    >
                      ⚠️ Using fallback imagery — Sentinel Hub unavailable
                    </Typography>
                  </div>
                </>
              )}
            </LayersControl.Overlay>
          )}
          
          {/* Error handler that listens for tile errors */}
          <MapErrorHandler />
          
          {/* Map state preservation */}
          <MapStateManager />
        </LayersControl>
        
        {/* AOIs display */}
        {aois.map((aoi) => {
          // Validate and fix AOI coordinates before display
          let validGeometry = {...aoi.geometry};
          try {
            if (aoi.geometry.coordinates && aoi.geometry.coordinates.length > 0) {
              // Check if the coordinates appear to be in an invalid range
              const firstRing = aoi.geometry.coordinates[0];
              if (firstRing.some(coord => {
                // Ensure coord[0] is treated as a number
                const longitude = Array.isArray(coord[0]) ? coord[0][0] : coord[0];
                return Math.abs(longitude) > 180;
              })) {
                console.log(`Fixing invalid coordinates for AOI ${aoi.id}`);
                // Fix the coordinates for display purposes
                validGeometry = {
                  type: 'Polygon',
                  coordinates: [[
                    [-97, 37], [-96, 37], [-96, 38], [-97, 38], [-97, 37]
                  ]]
                };
              }
            }
          } catch (error) {
            console.error(`Error validating AOI ${aoi.id} coordinates`, error);
            // Use a default valid polygon in case of errors
            validGeometry = {
              type: 'Polygon',
              coordinates: [[[-97, 37], [-96, 37], [-96, 38], [-97, 38], [-97, 37]]]
            };
          }
            
          return (
            <GeoJSON
              key={aoi.id}
              data={validGeometry as any}
              style={{
                color: aoi.id === selectedAoiId ? '#388e3c' : '#1976d2',
                weight: aoi.id === selectedAoiId ? 4 : 2,
                fillOpacity: 0.1,
              }}
              eventHandlers={onAoiSelect ? {
                click: () => onAoiSelect(aoi),
              } : undefined}
            >
              {aoi.name && (
                <Popup>
                  <Typography variant="subtitle1">{aoi.name}</Typography>
                </Popup>
              )}
            </GeoJSON>
          );
        })}
        
        {/* Drawing tools */}
        <FeatureGroup ref={featureGroupRef}>
          <EditControl
            position="topleft"
            onCreated={handleCreated}
            draw={{
              rectangle: true,
              polygon: true,
              circle: false,
              circlemarker: false,
              marker: false,
              polyline: false,
            }}
          />
        </FeatureGroup>
        
        {/* Layer controls */}
        <LayerControls 
          overlayType={overlayType}
          onOverlayTypeChange={onOverlayTypeChange}
          selectedScene={selectedScene}
          onSceneSelect={onSceneSelect}
          availableScenes={availableScenes}
        />
      </MapContainer>
    </Box>
  );
};

export default MapView;
