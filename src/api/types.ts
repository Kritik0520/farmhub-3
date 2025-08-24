// TypeScript types generated from OpenAPI schema

export type GeoJsonPolygon = {
  type: 'Polygon';
  coordinates: number[][][];
};

export type GeoJsonMultiPolygon = {
  type: 'MultiPolygon';
  coordinates: number[][][][];
};

export type AoiGeometry = GeoJsonPolygon | GeoJsonMultiPolygon;

export type Aoi = {
  id: string;
  name?: string | null;
  geometry: AoiGeometry;
  createdAt: string;
};

export type AoiCreationRequest = {
  name?: string | null;
  geometry: AoiGeometry;
};

export type Scene = {
  id: string;
  acquisitionDate: string;
  cloudCoverPercentage: number;
  available?: boolean;
  provider?: string;
};

export type StatisticPoint = {
  date: string;
  value: number;
  min?: number | null;
  max?: number | null;
  stdDev?: number | null;
};

export type ErrorResponse = {
  message?: string;
  error?: string;
  details?: string | object | null;
};

export type HealthResponse = {
  status: string;
  message: string;
};

export type AuthTestResponse = {
  status: string;
  tokenType: string;
  expiresIn: number;
};
