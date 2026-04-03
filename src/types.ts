export interface User {
  id: string;
  name: string;
  email: string;
}

export type Priority = 'low' | 'medium' | 'high';
export type Language = 'en' | 'ru' | 'kk';

export interface TransportSubCategory {
  id: string;
  name: Record<Language, string>;
  icon: string;
  description: Record<Language, string>;
}

export interface Route {
  id: string;
  number: string;
  type: 'bus' | 'trolleybus' | 'metro' | 'train';
  path: [number, number][]; // Coordinates for polyline
  stops: { name: string, coords: [number, number] }[];
  occupancy: number; // 0-100%
  passengerCount: number;
}

export interface ExpertAdvice {
  id: string;
  expertName: string;
  role: string;
  advice: Record<Language, string>;
  category: string;
  subCategory?: string;
}

export interface CityMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  status: 'normal' | 'warning' | 'critical';
  category: string;
  subCategory?: string;
}

export interface CityAnomaly {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: string;
  subCategory?: string;
  timestamp: string;
}

export interface CCTVCamera {
  id: string;
  name: string;
  coords: [number, number];
  status: 'online' | 'offline';
  streamUrl: string;
  category: string;
}

export interface CrimeHotspot {
  id: string;
  coords: [number, number];
  intensity: number; // 0-1
  prediction: string;
}

export interface TrafficLight {
  id: string;
  coords: [number, number];
  status: 'red' | 'green' | 'yellow';
  greenDuration: number;
  automated: boolean;
  loadLevel: number; // 0-100
}

export interface SentimentPoint {
  id: string;
  coords: [number, number];
  emotion: 'happy' | 'angry' | 'neutral' | 'sad';
  topic: string;
  count: number;
}

export interface SandboxBlock {
  id: string;
  coords: [number, number];
  radius: number;
  impact: string;
}

export interface CityData {
  metrics: CityMetric[];
  anomalies: CityAnomaly[];
  routes: Route[];
  expertAdvice: ExpertAdvice[];
  cctv: CCTVCamera[];
  hotspots: CrimeHotspot[];
  trafficLights: TrafficLight[];
  sentiments: SentimentPoint[];
  historicalData: {
    time: string;
    traffic: number;
    airQuality: number;
    energy: number;
    occupancy?: number;
    crimeRate?: number;
  }[];
}

export interface AIRecommendation {
  situation: string;
  criticality: string;
  actions: string[];
}

export interface CategoryInfo {
  id: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  tip: Record<Language, string>;
}

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  category: string;
  message: string;
  timestamp: string;
  rating: number;
}

export interface ForecastData {
  time: string;
  predictedValue: number;
  confidence: number;
  metric: string;
}

export interface AppSettings {
  language: Language;
  theme: 'light' | 'dark';
  refreshRate: number; // in seconds
  units: 'metric' | 'imperial';
  alertThresholds: {
    traffic: number;
    occupancy: number;
  };
  notificationMethods: {
    push: boolean;
    email: boolean;
  };
}
