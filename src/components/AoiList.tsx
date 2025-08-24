import React from 'react';
import { Aoi } from '../api/types';
import {
  List, ListItem, ListItemText, ListItemIcon, ListItemButton,
  Typography, Box, Divider, Badge, Chip
} from '@mui/material';
import { MapOutlined } from '@mui/icons-material';

interface Props {
  aois: Aoi[];
  selectedAoiId?: string;
  onSelect: (aoi: Aoi) => void;
}

const AoiList: React.FC<Props> = ({ aois, selectedAoiId, onSelect }) => {
  if (!aois.length) {
    return (
      <Box py={2}>
        <Typography align="center" color="text.secondary">
          No Areas of Interest found.
        </Typography>
        <Typography variant="body2" align="center" color="text.secondary" mt={1}>
          Create an AOI to start analyzing satellite imagery.
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ maxHeight: 400, overflow: 'auto' }}>
      {aois.map((aoi) => (
        <React.Fragment key={aoi.id}>
          <ListItemButton
            selected={aoi.id === selectedAoiId}
            onClick={() => onSelect(aoi)}
            sx={{
              borderRadius: 1,
              mb: 0.5,
              '&.Mui-selected': {
                backgroundColor: 'primary.light',
                '&:hover': { backgroundColor: 'primary.light' },
              },
            }}
          >
            <ListItemIcon>
              <MapOutlined color={aoi.id === selectedAoiId ? 'primary' : 'action'} />
            </ListItemIcon>
            <ListItemText
              primary={
                <Box display="flex" alignItems="center">
                  <Typography variant="body1" noWrap component="span">
                    {aoi.name || `AOI ${aoi.id.slice(0, 8)}`}
                  </Typography>
                  {aoi.id === selectedAoiId && (
                    <Chip size="small" label="Selected" color="primary" sx={{ ml: 1, height: 20 }} />
                  )}
                </Box>
              }
              primaryTypographyProps={{ noWrap: true }}
            />
          </ListItemButton>
          <Divider variant="middle" sx={{ my: 1 }} />
        </React.Fragment>
      ))}
    </List>
  );
};

export default AoiList;
