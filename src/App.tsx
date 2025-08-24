import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Box, AppBar, Toolbar, Typography, Button } from "@mui/material";

// Import the real components
import Home from "./pages/Home";
import AoiManager from "./pages/AoiManager";
import HealthCheck from "./pages/HealthCheck";

// Navbar component
const Navbar: React.FC = () => (
  <AppBar position="static" sx={{ bgcolor: '#388e3c' }}>
    <Toolbar>
      <Typography variant="h6" sx={{ flexGrow: 1 }}>
        FarmHub
      </Typography>
      <Button color="inherit" href="/">Home</Button>
      <Button color="inherit" href="/aoi-manager">AOI Manager</Button>
      <Button color="inherit" href="/health">Health Check</Button>
    </Toolbar>
  </AppBar>
);

const App: React.FC = () => {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5" }}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/aoi-manager" element={<AoiManager />} />
        <Route path="/health" element={<HealthCheck />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Box>
  );
};

export default App;
