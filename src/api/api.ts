import axios, { AxiosError } from 'axios';
import {
  Aoi,
  AoiCreationRequest,
  Scene,
  StatisticPoint,
  HealthResponse,
  AuthTestResponse,
  ErrorResponse,
} from './types';

// Create axios instance with timeout and error handling
const api = axios.create({
  baseURL: '/api',
  timeout: 10000, // 10 second timeout
});

// Sample data for development when backend is unavailable
const MOCK_DATA: {
  aois: Aoi[];
  scenes: Scene[];
  stats: StatisticPoint[];
} = {
  aois: [
    {
      id: 'mock-aoi-1',
      name: 'Demo Farm 1',
      geometry: {
        type: 'Polygon',
        coordinates: [[[-5, 40], [5, 40], [5, 50], [-5, 50], [-5, 40]]]
      },
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mock-aoi-2',
      name: 'Demo Farm 2',
      geometry: {
        type: 'Polygon',
        coordinates: [[[10, 45], [20, 45], [20, 55], [10, 55], [10, 45]]]
      },
      createdAt: new Date().toISOString(),
    }
  ],
  scenes: Array.from({ length: 5 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i * 5);
    return {
      id: `mock-scene-${i}`,
      acquisitionDate: date.toISOString().split('T')[0],
      cloudCoverPercentage: Math.random() * 20,
      provider: 'Sentinel-2',
      available: true
    };
  }),
  stats: Array.from({ length: 30 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return {
      date: date.toISOString().split('T')[0],
      value: 0.2 + Math.random() * 0.5, // NDVI between 0.2 and 0.7
      standardDeviation: 0.05 + Math.random() * 0.1
    };
  })
};

// Global error handler for logging
api.interceptors.response.use(
  response => response,
  (error: AxiosError) => {
    console.error('API Error:', error?.response?.status || 'Network Error', error.message);
    
    // For development: check if it's a connection error and we should use mock data
    if (!error.response) {
      console.warn('Using mock data due to backend connection issues');
    }
    
    return Promise.reject(error);
  }
);

// AOI
export const getAois = async (): Promise<Aoi[]> => {
  try {
    const { data } = await api.get<{success: boolean, data: Aoi[]}>('/aois');
    return data.data;
  } catch (error) {
    // Return mock data when backend is unavailable
    if (!axios.isAxiosError(error) || !error.response) {
      console.warn('Using mock AOIs due to backend connection issues');
      return MOCK_DATA.aois as Aoi[];
    }
    throw error;
  }
};

export const getAoi = async (aoiId: string): Promise<Aoi> => {
  try {
    const { data } = await api.get<{success: boolean, data: Aoi}>(`/aois/${aoiId}`);
    return data.data;
  } catch (error) {
    // Return mock data when backend is unavailable
    if (!axios.isAxiosError(error) || !error.response) {
      console.warn('Using mock AOI due to backend connection issues');
      const mockAoi = MOCK_DATA.aois.find(a => a.id === aoiId) || MOCK_DATA.aois[0];
      return mockAoi as Aoi;
    }
    throw error;
  }
};

export const createAoi = async (payload: AoiCreationRequest): Promise<Aoi> => {
  try {
    const { data } = await api.post<{success: boolean, data: Aoi}>('/aois', payload);
    return data.data;
  } catch (error) {
    // Return mock data when backend is unavailable
    if (!axios.isAxiosError(error) || !error.response) {
      console.warn('Using mock AOI creation due to backend connection issues');
      const mockAoi: Aoi = {
        id: `mock-aoi-${Date.now()}`,
        name: payload.name || `Mock AOI ${new Date().toLocaleString()}`,
        geometry: payload.geometry,
        createdAt: new Date().toISOString()
      };
      MOCK_DATA.aois.push(mockAoi);
      return mockAoi;
    }
    throw error;
  }
};

// Imagery
export const getScenes = async (aoi: object, maxCloudCover?: number): Promise<Scene[]> => {
  const params: any = {
    aoi: JSON.stringify(aoi),
  };
  if (maxCloudCover !== undefined) params.maxCloudCover = maxCloudCover;
  
  try {
    const { data } = await api.get<Scene[]>('/imagery/scenes', { params });
    return data;
  } catch (error) {
    // Return mock data when backend is unavailable
    if (!axios.isAxiosError(error) || !error.response) {
      console.warn('Using mock scenes due to backend connection issues');
      return MOCK_DATA.scenes as Scene[];
    }
    throw error;
  }
};

export const getStats = async (aoi: object, aggregationInterval?: string): Promise<StatisticPoint[]> => {
  const params: any = {
    aoi: JSON.stringify(aoi),
  };
  if (aggregationInterval) params.aggregationInterval = aggregationInterval;
  
  try {
    const { data } = await api.get<StatisticPoint[]>('/imagery/stats', { params });
    return data;
  } catch (error) {
    // Return mock data when backend is unavailable
    if (!axios.isAxiosError(error) || !error.response) {
      console.warn('Using mock statistics due to backend connection issues');
      return MOCK_DATA.stats as StatisticPoint[];
    }
    throw error;
  }
};

// Health
export const getHealth = async (): Promise<HealthResponse> => {
  try {
    const { data } = await api.get<HealthResponse>('/health');
    return data;
  } catch (error) {
    // Return mock data when backend is unavailable
    if (!axios.isAxiosError(error) || !error.response) {
      console.warn('Using mock health data due to backend connection issues');
      return {
        status: 'warning',
        message: 'Backend is unavailable - running in offline mode with mock data'
      };
    }
    throw error;
  }
};

export const getAuthTest = async (): Promise<AuthTestResponse> => {
  try {
    const { data } = await api.get<AuthTestResponse>('/auth-test');
    return data;
  } catch (error) {
    // Return mock data when backend is unavailable
    if (!axios.isAxiosError(error) || !error.response) {
      console.warn('Using mock auth test data due to backend connection issues');
      return {
        status: 'error',
        tokenType: 'none',
        expiresIn: 0
      };
    }
    throw error;
  }
};

// Tile URLs (for Leaflet)
export const getNdviTileUrl = (z: number, x: number, y: number, date: string, width = 256, height = 256) =>
  `/api/imagery/ndvi/${z}/${x}/${y}/${date}?width=${width}&height=${height}`;

export const getNdwiTileUrl = (z: number, x: number, y: number, date: string, width = 256, height = 256) =>
  `/api/imagery/ndwi/${z}/${x}/${y}/${date}?width=${width}&height=${height}`;

export const getTrueColorTileUrl = (z: number, x: number, y: number, date: string, width = 256, height = 256) =>
  `/api/imagery/truecolor/${z}/${x}/${y}/${date}?width=${width}&height=${height}`;

export default api;
