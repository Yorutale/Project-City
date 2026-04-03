import { CityData, ForecastData, Route, ExpertAdvice, CCTVCamera, CrimeHotspot, TrafficLight, SentimentPoint } from './types';

export const mockRoutes: Route[] = [
  {
    id: 'r1',
    number: '101',
    type: 'bus',
    path: [[51.1605, 71.4704], [51.1650, 71.4600], [51.1700, 71.4500], [51.1800, 71.4400]],
    stops: [
      { name: 'Central Station', coords: [51.1605, 71.4704] },
      { name: 'City Hall', coords: [51.1800, 71.4400] }
    ],
    occupancy: 85,
    passengerCount: 42
  },
  {
    id: 'r2',
    number: 'T-5',
    type: 'trolleybus',
    path: [[51.1500, 71.4300], [51.1550, 71.4400], [51.1600, 71.4500], [51.1650, 71.4600]],
    stops: [
      { name: 'South Park', coords: [51.1500, 71.4300] },
      { name: 'University', coords: [51.1650, 71.4600] }
    ],
    occupancy: 45,
    passengerCount: 28
  }
];

export const mockExpertAdvice: ExpertAdvice[] = [
  {
    id: 'e1',
    expertName: 'Dr. Sergey Ivanov',
    role: 'Urban Mobility Expert',
    category: 'transport',
    subCategory: 'bus',
    advice: {
      en: 'Increase bus frequency on Route 101 during peak hours to reduce overcrowding.',
      ru: 'Увеличьте частоту автобусов на маршруте 101 в часы пик, чтобы уменьшить переполненность.',
      kk: 'Кептелісті азайту үшін қарбалас уақытта 101-маршруттағы автобустардың жиілігін арттырыңыз.'
    }
  },
  {
    id: 'e2',
    expertName: 'Col. Arman Saparov',
    role: 'Public Safety Officer',
    category: 'transport',
    subCategory: 'car',
    advice: {
      en: 'Deploy additional traffic units to the North Bridge intersection to manage the gridlock.',
      ru: 'Направьте дополнительные наряды дорожной полиции на перекресток Северного моста для управления затором.',
      kk: 'Кептелісті басқару үшін Солтүстік көпір қиылысына қосымша жол полициясы жасақтарын жіберіңіз.'
    }
  }
];

export const mockCCTV: CCTVCamera[] = [
  { id: 'c1', name: 'North Bridge Cam 1', coords: [51.1650, 71.4600], status: 'online', streamUrl: 'https://picsum.photos/seed/cctv1/640/360', category: 'transport' },
  { id: 'c2', name: 'Central Square Cam 4', coords: [51.1605, 71.4704], status: 'online', streamUrl: 'https://picsum.photos/seed/cctv2/640/360', category: 'transport' },
  { id: 'c3', name: 'Park Entrance Cam 2', coords: [51.1500, 71.4300], status: 'online', streamUrl: 'https://picsum.photos/seed/cctv3/640/360', category: 'tourism' },
];

export const mockHotspots: CrimeHotspot[] = [
  { id: 'h1', coords: [51.1700, 71.4500], intensity: 0.8, prediction: 'High risk of theft (85% probability)' },
  { id: 'h2', coords: [51.1550, 71.4400], intensity: 0.5, prediction: 'Moderate risk of vandalism (40% probability)' },
];

export const mockTrafficLights: TrafficLight[] = [
  { id: 'tl1', coords: [51.1650, 71.4600], status: 'green', greenDuration: 45, automated: true, loadLevel: 85 },
  { id: 'tl2', coords: [51.1700, 71.4500], status: 'red', greenDuration: 30, automated: true, loadLevel: 60 },
];

export const mockSentiments: SentimentPoint[] = [
  { id: 's1', coords: [51.1605, 71.4704], emotion: 'happy', topic: 'New Park', count: 124 },
  { id: 's2', coords: [51.1750, 71.4450], emotion: 'angry', topic: 'Potholes', count: 86 },
  { id: 's3', coords: [51.1500, 71.4300], emotion: 'happy', topic: 'Clean Streets', count: 45 },
  { id: 's4', coords: [51.1650, 71.4600], emotion: 'sad', topic: 'Bus Delay', count: 67 },
];

export const mockCityData: CityData = {
  metrics: [
    // ... existing metrics
    // Transport - Car
    { id: 't1', name: 'Car Traffic', value: 72, unit: '%', trend: 'up', status: 'warning', category: 'transport', subCategory: 'car' },
    { id: 't1-1', name: 'Avg Speed', value: 24, unit: 'km/h', trend: 'down', status: 'warning', category: 'transport', subCategory: 'car' },
    
    // Transport - Bus
    { id: 't2', name: 'Bus Load', value: 85, unit: '%', trend: 'up', status: 'warning', category: 'transport', subCategory: 'bus' },
    { id: 't2-1', name: 'On-time Performance', value: 92, unit: '%', trend: 'stable', status: 'normal', category: 'transport', subCategory: 'bus' },
    
    // Transport - Metro
    { id: 't3', name: 'Metro Occupancy', value: 64, unit: '%', trend: 'stable', status: 'normal', category: 'transport', subCategory: 'metro' },
    
    // Tourism
    { id: 'tou1', name: 'Hotel Occupancy', value: 88, unit: '%', trend: 'up', status: 'warning', category: 'tourism' },
    { id: 'tou2', name: 'Tourist Inflow', value: 12400, unit: 'pax/day', trend: 'up', status: 'normal', category: 'tourism' },
  ],
  anomalies: [
    {
      id: 'a1',
      title: 'Traffic Gridlock on Main Bridge',
      description: 'Accident reported on North Bridge. Traffic flow reduced by 60%.',
      priority: 'high',
      category: 'transport',
      subCategory: 'car',
      timestamp: '10:30 AM'
    },
    {
      id: 'a2',
      title: 'Route 101 Delay',
      description: 'Bus 101 is 15 minutes behind schedule due to road works.',
      priority: 'medium',
      category: 'transport',
      subCategory: 'bus',
      timestamp: '11:15 AM'
    }
  ],
  routes: mockRoutes,
  expertAdvice: mockExpertAdvice,
  cctv: mockCCTV,
  hotspots: mockHotspots,
  trafficLights: mockTrafficLights,
  sentiments: mockSentiments,
  historicalData: [
    { time: '00:00', traffic: 20, airQuality: 45, energy: 40, occupancy: 10, crimeRate: 5 },
    { time: '04:00', traffic: 15, airQuality: 40, energy: 35, occupancy: 5, crimeRate: 3 },
    { time: '08:00', traffic: 85, airQuality: 90, energy: 80, occupancy: 70, crimeRate: 12 },
    { time: '12:00', traffic: 65, airQuality: 110, energy: 75, occupancy: 55, crimeRate: 8 },
    { time: '16:00', traffic: 90, airQuality: 130, energy: 85, occupancy: 80, crimeRate: 15 },
    { time: '20:00', traffic: 50, airQuality: 100, energy: 60, occupancy: 40, crimeRate: 20 },
    { time: '23:59', traffic: 30, airQuality: 80, energy: 45, occupancy: 20, crimeRate: 10 },
  ]
};

export const forecastData = [
  { time: '08:00', actual: 85, predicted: 82 },
  { time: '10:00', actual: 70, predicted: 75 },
  { time: '12:00', actual: 65, predicted: 68 },
  { time: '14:00', actual: 75, predicted: 72 },
  { time: '16:00', actual: null, predicted: 90 },
  { time: '18:00', actual: null, predicted: 95 },
  { time: '20:00', actual: null, predicted: 80 },
  { time: '22:00', actual: null, predicted: 50 },
  { time: '00:00', actual: null, predicted: 30 },
];
