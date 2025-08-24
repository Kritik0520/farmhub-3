import React from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'AOI Manager', path: '/aoi-manager' },
  { label: 'Health Check', path: '/health' },
];

const Navbar: React.FC = () => {
  const location = useLocation();
  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          FarmHub
        </Typography>
        <Box>
          {navItems.map((item) => (
            <Button
              key={item.path}
              color={location.pathname === item.path ? 'secondary' : 'inherit'}
              component={RouterLink}
              to={item.path}
              sx={{ ml: 1 }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
