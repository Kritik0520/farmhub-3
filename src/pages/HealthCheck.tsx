import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Button, CircularProgress } from '@mui/material';
import { getHealth, getAuthTest } from '../api/api';

const HealthCheck: React.FC = () => {
  const [health, setHealth] = useState<string>('');
  const [auth, setAuth] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const checkHealth = async () => {
    setLoading(true);
    try {
      // Check backend health
      const healthRes = await getHealth();
      setHealth(`${healthRes.status}: ${healthRes.message}`);
      
      // Check Sentinel Hub auth
      const authRes = await getAuthTest();
      setAuth(`${authRes.status} (expires in ${authRes.expiresIn}s)`);
    } catch (error) {
      console.error('Health check error:', error);
      setHealth('Failed to fetch backend health');
      setAuth('Failed to authenticate with Sentinel Hub');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>Health Check</Typography>
      
      <Button 
        variant="contained" 
        color="primary"
        onClick={checkHealth}
        disabled={loading}
        sx={{ mb: 3 }}
        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
      >
        {loading ? 'Checking...' : 'Check Backend Health'}
      </Button>
      
      <Paper sx={{ p: 3, mb: 2 }}>
        <Typography variant="h6">Backend Health</Typography>
        <Typography color={health.includes('ok') ? 'success.main' : 'error.main'} sx={{ mt: 1 }}>
          {health || 'Not checked yet'}
        </Typography>
      </Paper>
      
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6">Sentinel Hub Auth</Typography>
        <Typography color={auth.includes('authenticated') ? 'success.main' : 'error.main'} sx={{ mt: 1 }}>
          {auth || 'Not checked yet'}
        </Typography>
      </Paper>
    </Box>
  );
};

export default HealthCheck;
