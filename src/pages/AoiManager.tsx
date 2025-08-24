import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, TextField, Grid, Alert, Snackbar,
  Divider, CircularProgress, IconButton, Tooltip, Dialog, DialogTitle,
  DialogContent, DialogActions, Tab, Tabs, Card, CardContent
} from '@mui/material';
import { DeleteOutline, EditOutlined, AddOutlined, MapOutlined } from '@mui/icons-material';
import AoiList from '../components/AoiList';
import MapView from '../components/MapView';
import StatsChart from '../components/StatsChart';
import { getAois, createAoi, getScenes, getStats, getHealth } from '../api/api';
import { Aoi, AoiGeometry, Scene, StatisticPoint } from '../api/types';

// Default simple farm polygon in central Europe
const defaultPolygon: AoiGeometry = {
  type: 'Polygon',
  coordinates: [
    [
      [15, 45], [16, 45], [16, 46], [15, 46], [15, 45]
    ]
  ],
};

const AoiManager: React.FC = () => {
  // AOI state
  const [aois, setAois] = useState<Aoi[]>([]);
  const [selectedAoi, setSelectedAoi] = useState<Aoi | undefined>();
  const [loadingAois, setLoadingAois] = useState<boolean>(true);

  // Form state
  const [name, setName] = useState('');
  const [geometry, setGeometry] = useState<AoiGeometry>(defaultPolygon);
  const [geometryText, setGeometryText] = useState<string>(JSON.stringify(defaultPolygon, null, 2));
  const [geometryError, setGeometryError] = useState<string | null>(null);

  // UI state
  const [activeTab, setActiveTab] = useState<number>(0);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' | 'warning' } | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);
  const [newlyDrawnGeometry, setNewlyDrawnGeometry] = useState<AoiGeometry | null>(null);

  // Load AOIs on mount
  useEffect(() => {
    fetchAois();

    // Check backend health on mount
    const checkBackendHealth = async () => {
      try {
        const health = await getHealth();
        console.log('Backend health check:', health);
        if (health.status !== 'ok') {
          setNotification({
            message: 'Backend is running but may have issues. Some features may not work properly.',
            type: 'error'
          });
        }
      } catch (error) {
        console.log('Backend health check failed:', error);
        setNotification({
          message: 'Backend server is not running. Using offline mode with mock data.',
          type: 'warning'
        });
      }
    };

    checkBackendHealth();
  }, []);

  // When a new geometry is drawn, open the create dialog
  useEffect(() => {
    if (newlyDrawnGeometry) {
      setGeometry(newlyDrawnGeometry);
      setGeometryText(JSON.stringify(newlyDrawnGeometry, null, 2));
      setCreateDialogOpen(true);
    }
  }, [newlyDrawnGeometry]);

  // Stop automatic data loading when selectedAoi changes
  useEffect(() => {
    // Don't do anything on initial mount or when selectedAoi is cleared
    if (selectedAoi) {
      // Reset any existing data when AOI changes - but don't fetch new data automatically
      setScenesData([]);
      setStatsData([]);
      setDataFetchRequested(false);
    }
  }, [selectedAoi?.id]); // Only trigger when the AOI ID changes

  // State for manual data fetching
  const [dataFetchRequested, setDataFetchRequested] = useState<boolean>(false);
  const [scenesData, setScenesData] = useState<Scene[]>([]);
  const [statsData, setStatsData] = useState<StatisticPoint[]>([]);
  const [fetchingData, setFetchingData] = useState<boolean>(false);
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [selectedLayerType, setSelectedLayerType] = useState<'truecolor' | 'ndvi' | 'ndwi'>('truecolor');

  const fetchAois = async () => {
    setLoadingAois(true);
    try {
      const data = await getAois();
      setAois(data);
      if (data.length > 0 && !selectedAoi) {
        setSelectedAoi(data[0]);
      }
    } catch (error) {
      console.error('Error fetching AOIs:', error);
    } finally {
      setLoadingAois(false);
    }
  };

  const handleSearch = async () => {
    if (!selectedAoi) return;

    setFetchingData(true);
    setSelectedScene(null);
    setNotification(null);

    try {
      const scenes = await getScenes(selectedAoi.geometry);
      setScenesData(scenes);

      if (scenes.length > 0) {
        setSelectedScene(scenes[0]);
      }

      const stats = await getStats(selectedAoi.geometry);
      setStatsData(stats);

      setDataFetchRequested(true);

      setNotification({
        message: `Found ${scenes.length} scenes and ${stats.length} data points for "${selectedAoi.name || 'Selected AOI'}"`,
        type: 'success'
      });
    } catch (error) {
      console.error('Error fetching data:', error);
      setNotification({
        message: 'Failed to fetch data. Please try again.',
        type: 'error'
      });
    } finally {
      setFetchingData(false);
    }
  };

  const handleCreateAoi = async () => {
    if (geometryError) {
      setNotification({
        message: 'Please fix the geometry error before creating the AOI',
        type: 'error'
      });
      return;
    }

    if (!geometry || !geometry.coordinates) {
      setNotification({
        message: 'Please provide a valid geometry for the AOI',
        type: 'error'
      });
      return;
    }

    setCreating(true);
    setNotification(null); // Clear any previous notifications

    try {
      console.log('Creating AOI with payload:', {
        name: name || `AOI ${new Date().toLocaleString()}`,
        geometry
      });

      const newAoi = await createAoi({
        name: name || `AOI ${new Date().toLocaleString()}`,
        geometry
      });

      console.log('AOI created successfully:', newAoi);

      setAois(currentAois => {
        const existingIndex = currentAois.findIndex(aoi => aoi.id === newAoi.id);
        if (existingIndex >= 0) {
          return [...currentAois.slice(0, existingIndex), newAoi, ...currentAois.slice(existingIndex + 1)];
        } else {
          return [...currentAois, newAoi];
        }
      });

      setSelectedAoi(newAoi);
      setActiveTab(0);

      setNewlyDrawnGeometry(null);
      setCreateDialogOpen(false);
      resetForm();
      setDataFetchRequested(true);

      setNotification({
        message: `Area of Interest "${newAoi.name}" created successfully. Click Search to find available scenes.`,
        type: 'success'
      });
    } catch (error) {
      console.error('Error creating AOI:', error);

      let errorMessage = 'Unknown error occurred while creating AOI';

      if (error instanceof Error) {
        if (error.message.includes('Network Error') || error.message.includes('ECONNREFUSED')) {
          errorMessage = 'Backend server is not running. AOI created in offline mode with mock data.';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        } else {
          errorMessage = `Error creating AOI: ${error.message}`;
        }
      } else if (typeof error === 'string') {
        errorMessage = `Error creating AOI: ${error}`;
      }

      setNotification({
        message: errorMessage,
        type: 'error'
      });
    } finally {
      setCreating(false);
    }
  };

  const resetForm = () => {
    setName('');
    setGeometry(defaultPolygon);
    setGeometryText(JSON.stringify(defaultPolygon, null, 2));
    setGeometryError(null);
  };

  const validateGeometry = (text: string) => {
    try {
      const parsed = JSON.parse(text);
      if (parsed.type && parsed.coordinates) {
        setGeometry(parsed);
        setGeometryError(null);
        return true;
      } else {
        setGeometryError('Geometry must have type and coordinates properties');
        return false;
      }
    } catch (error) {
      setGeometryError('Invalid JSON format');
      return false;
    }
  };

  const handleGeometryTextChange = (text: string) => {
    setGeometryText(text);
    validateGeometry(text);
  };

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom>
        AOI Manager
      </Typography>

      {notification && (
        <Snackbar
          open={!!notification}
          autoHideDuration={6000}
          onClose={() => setNotification(null)}
        >
          <Alert
            onClose={() => setNotification(null)}
            severity={notification.type === 'warning' ? 'warning' : notification.type}
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      )}

      <Grid container spacing={3}>
        {/* Left sidebar */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, height: 'fit-content' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Areas of Interest</Typography>
              <Button
                variant="contained"
                startIcon={<AddOutlined />}
                onClick={() => setCreateDialogOpen(true)}
                size="small"
              >
                Create AOI
              </Button>
            </Box>

            {loadingAois ? (
              <Box display="flex" justifyContent="center" p={3}>
                <CircularProgress />
              </Box>
            ) : (
              <AoiList
                aois={aois}
                selectedAoiId={selectedAoi?.id}
                onSelect={setSelectedAoi}
              />
            )}
          </Paper>
        </Grid>

        {/* Main content area */}
        <Grid item xs={12} md={9}>
          <Paper sx={{ p: 2 }}>
            <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
              <Tab label="Map View" />
              <Tab label="Data Analysis" />
            </Tabs>

            <Divider sx={{ my: 2 }} />

            {activeTab === 0 && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    {selectedAoi ? `Map View - ${selectedAoi.name || 'Unnamed AOI'}` : 'Select an AOI to view on map'}
                  </Typography>
                  {selectedAoi && (
                    <Button
                      variant="contained"
                      onClick={handleSearch}
                      disabled={fetchingData}
                      startIcon={fetchingData ? <CircularProgress size={20} /> : undefined}
                    >
                      {fetchingData ? 'Loading...' : 'Search Data'}
                    </Button>
                  )}
                </Box>

                                 <MapView
                   aois={aois}
                   selectedAoiId={selectedAoi?.id}
                   onAoiSelect={setSelectedAoi}
                   onAoiCreate={(geometry) => setNewlyDrawnGeometry(geometry)}
                   overlayType={selectedLayerType}
                   onOverlayTypeChange={setSelectedLayerType}
                   selectedScene={selectedScene}
                   onSceneSelect={setSelectedScene}
                   availableScenes={scenesData}
                   dataFetchRequested={dataFetchRequested}
                 />
              </Box>
            )}

            {activeTab === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Data Analysis
                </Typography>

                {selectedAoi ? (
                  <Box>
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
                      {/* Available Scenes */}
                      <Box sx={{ flex: 1 }}>
                        <Card>
                          <CardContent>
                            <Typography variant="h6" gutterBottom>
                              Available Scenes ({scenesData.length})
                            </Typography>
                            {scenesData.length > 0 ? (
                              <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                                {scenesData.map((scene, index) => (
                                  <Box key={scene.id || index} sx={{ mb: 1, p: 1, border: '1px solid #eee', borderRadius: 1 }}>
                                    <Typography variant="body2"><strong>Date:</strong> {scene.acquisitionDate}</Typography>
                                    <Typography variant="body2"><strong>Cloud Cover:</strong> {scene.cloudCoverPercentage.toFixed(1)}%</Typography>
                                    <Typography variant="body2"><strong>Provider:</strong> {scene.provider}</Typography>
                                  </Box>
                                ))}
                              </Box>
                            ) : (
                              <Typography color="text.secondary">
                                No scenes available. Click "Search Data" to fetch scenes.
                              </Typography>
                            )}
                          </CardContent>
                        </Card>
                      </Box>

                      {/* Statistics */}
                      <Box sx={{ flex: 1 }}>
                        <Card>
                          <CardContent>
                            <Typography variant="h6" gutterBottom>
                              Statistics ({statsData.length})
                            </Typography>
                            {statsData.length > 0 ? (
                              <StatsChart data={statsData} label="NDVI" />
                            ) : (
                              <Typography color="text.secondary">
                                No statistics available. Click "Search Data" to fetch statistics.
                              </Typography>
                            )}
                          </CardContent>
                        </Card>
                      </Box>
                    </Box>

                  </Box>
                ) : (
                  <Alert severity="info">
                    Please select an AOI to view data analysis.
                  </Alert>
                )}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Create AOI Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Area of Interest</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Geometry (GeoJSON)
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={8}
                value={geometryText}
                onChange={(e) => handleGeometryTextChange(e.target.value)}
                error={!!geometryError}
                helperText={geometryError || 'Enter valid GeoJSON geometry'}
                placeholder='{"type": "Polygon", "coordinates": [[[lng, lat], [lng, lat], ...]]}'
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleCreateAoi}
            variant="contained"
            disabled={creating || !!geometryError}
            startIcon={creating ? <CircularProgress size={20} /> : undefined}
          >
            {creating ? 'Creating...' : 'Create AOI'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AoiManager;
