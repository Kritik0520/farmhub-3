import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, Paper, CircularProgress, Card, CardContent, Tabs, Tab,
  FormControl, InputLabel, Select, MenuItem, TextField, Divider, Chip, Alert, Button
} from '@mui/material';

import AoiList from '../components/AoiList';
import MapView from '../components/MapView';
import StatsChart from '../components/StatsChart';
import { Aoi, StatisticPoint, Scene, AoiCreationRequest } from '../api/types';
import { getAois, getStats, getScenes, createAoi } from '../api/api';

// Supported visualization types
type VisualizationType = 'ndvi' | 'ndwi' | 'truecolor';

const Home: React.FC = () => {
  // AOI state
  const [aois, setAois] = useState<Aoi[]>([]);
  const [selectedAoi, setSelectedAoi] = useState<Aoi | undefined>();
  
  // Imagery state
  const [availableScenes, setAvailableScenes] = useState<Scene[]>([]);
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  
  // Visualization state
  const [visualizationType, setVisualizationType] = useState<VisualizationType>('truecolor');
  const [stats, setStats] = useState<StatisticPoint[]>([]);
  const [aggregationInterval, setAggregationInterval] = useState<string>('P1D');
  const [error, setError] = useState<string | null>(null);
  
  // Loading states
  const [loadingAois, setLoadingAois] = useState<boolean>(true);
  const [loadingStats, setLoadingStats] = useState<boolean>(false);
  const [loadingScenes, setLoadingScenes] = useState<boolean>(false);
  
  // Tab state
  const [tabIndex, setTabIndex] = useState<number>(0);
  
  // Manual search state
  const [dataFetchRequested, setDataFetchRequested] = useState<boolean>(false);

  // Fetch AOIs on component mount
  useEffect(() => {
    fetchAois();
  }, []);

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

  const fetchScenes = async () => {
    if (!selectedAoi) return;
    
    setLoadingScenes(true);
    setError(null);
    
    try {
      const scenes = await getScenes(selectedAoi.geometry);
      setAvailableScenes(scenes);
      if (scenes.length > 0) {
        setSelectedScene(scenes[0]);
      }
    } catch (error) {
      console.error('Error fetching scenes:', error);
      setError('Failed to fetch scenes');
    } finally {
      setLoadingScenes(false);
    }
  };

  const fetchStats = async () => {
    if (!selectedAoi) return;
    
    setLoadingStats(true);
    setError(null);
    
    try {
      const statistics = await getStats(selectedAoi.geometry, aggregationInterval);
      setStats(statistics);
    } catch (error) {
      console.error('Error fetching statistics:', error);
      setError('Failed to fetch statistics');
    } finally {
      setLoadingStats(false);
    }
  };

  const handleAoiSelect = (aoi: Aoi) => {
    setSelectedAoi(aoi);
    setSelectedScene(null);
    setAvailableScenes([]);
    setStats([]);
    setDataFetchRequested(false);
  };

  const handleSearch = () => {
    fetchScenes();
    fetchStats();
    setDataFetchRequested(true);
  };

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom>
        FarmHub Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        {/* Sidebar */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, height: 'fit-content' }}>
            <Typography variant="h6" gutterBottom>
              Areas of Interest
            </Typography>
            <AoiList
              aois={aois}
              selectedAoiId={selectedAoi?.id}
              onAoiSelect={handleAoiSelect}
              loading={loadingAois}
            />
          </Paper>
        </Grid>

        {/* Main content area */}
        <Grid item xs={12} md={9} container spacing={2}>
          {/* Search button */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle1" gutterBottom>Data Search</Typography>
              <Button 
                variant="contained" 
                fullWidth 
                onClick={handleSearch}
                disabled={loadingScenes || loadingStats || !selectedAoi}
                startIcon={loadingScenes || loadingStats ? <CircularProgress size={20} color="inherit" /> : undefined}
              >
                {loadingScenes || loadingStats ? 'Loading...' : 'Fetch Imagery Data'}
              </Button>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Tabs value={tabIndex} onChange={(_, newValue) => setTabIndex(newValue)}>
                <Tab label="Map View" />
                <Tab label="Statistics" />
                <Tab label="Scenes" />
              </Tabs>
              
              <Divider sx={{ my: 2 }} />
              
              {tabIndex === 0 && (
                <MapView
                  aois={aois}
                  selectedAoiId={selectedAoi?.id}
                  onAoiSelect={handleAoiSelect}
                  overlayType={visualizationType}
                  onOverlayTypeChange={setVisualizationType}
                  selectedScene={selectedScene}
                  onSceneSelect={setSelectedScene}
                  availableScenes={availableScenes}
                  dataFetchRequested={dataFetchRequested}
                />
              )}
              
              {tabIndex === 1 && (
                <Box>
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Visualization Type</InputLabel>
                        <Select
                          value={visualizationType}
                          onChange={(e) => setVisualizationType(e.target.value as VisualizationType)}
                          label="Visualization Type"
                        >
                          <MenuItem value="ndvi">NDVI</MenuItem>
                          <MenuItem value="ndwi">NDWI</MenuItem>
                          <MenuItem value="truecolor">True Color</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Aggregation Interval</InputLabel>
                        <Select
                          value={aggregationInterval}
                          onChange={(e) => setAggregationInterval(e.target.value)}
                          label="Aggregation Interval"
                        >
                          <MenuItem value="P1D">Daily</MenuItem>
                          <MenuItem value="P1W">Weekly</MenuItem>
                          <MenuItem value="P1M">Monthly</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                  
                  {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {error}
                    </Alert>
                  )}
                  
                  {loadingStats ? (
                    <Box display="flex" justifyContent="center" p={4}>
                      <CircularProgress />
                    </Box>
                  ) : stats.length > 0 ? (
                    <StatsChart
                      data={stats}
                      type={visualizationType}
                      title={`${visualizationType.toUpperCase()} Statistics`}
                    />
                  ) : (
                    <Alert severity="info">
                      {dataFetchRequested ? 'No statistics available for the selected area and time period.' : 'Click "Fetch Imagery Data" to load statistics.'}
                    </Alert>
                  )}
                </Box>
              )}
              
              {tabIndex === 2 && (
                <Box>
                  {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {error}
                    </Alert>
                  )}
                  
                  {loadingScenes ? (
                    <Box display="flex" justifyContent="center" p={4}>
                      <CircularProgress />
                    </Box>
                  ) : availableScenes.length > 0 ? (
                    <Grid container spacing={2}>
                      {availableScenes.map((scene) => (
                        <Grid item xs={12} sm={6} md={4} key={scene.id}>
                          <Card 
                            variant={selectedScene?.id === scene.id ? 'elevation' : 'outlined'}
                            sx={{ 
                              cursor: 'pointer',
                              '&:hover': { boxShadow: 2 }
                            }}
                            onClick={() => setSelectedScene(scene)}
                          >
                            <CardContent>
                              <Typography variant="h6" gutterBottom>
                                Scene {scene.id}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Date: {scene.acquisitionDate}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Cloud Cover: {scene.cloudCoverPercentage.toFixed(1)}%
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Provider: {scene.provider}
                              </Typography>
                              <Chip 
                                label={scene.available ? 'Available' : 'Unavailable'} 
                                color={scene.available ? 'success' : 'error'}
                                size="small"
                                sx={{ mt: 1 }}
                              />
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Alert severity="info">
                      {dataFetchRequested ? 'No scenes available for the selected area and time period.' : 'Click "Fetch Imagery Data" to load available scenes.'}
                    </Alert>
                  )}
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Home;
