import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Car, 
  Leaf, 
  ShieldAlert, 
  Zap, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  BrainCircuit,
  Loader2,
  ChevronRight,
  Menu,
  X,
  Moon,
  Sun,
  User as UserIcon,
  LogOut,
  Activity,
  Globe,
  Lightbulb,
  Settings as SettingsIcon,
  Map as MapIcon,
  Navigation,
  Bus,
  Train,
  TramFront as Trolleybus,
  Palmtree,
  MessageSquare,
  Bell,
  BellOff,
  LineChart as LineChartIcon,
  Star,
  Send,
  MapPin,
  Camera,
  Shield,
  TrafficCone,
  Eye,
  EyeOff,
  Radio,
  Lock,
  Unlock,
  Mic,
  MicOff,
  History,
  FileText,
  AlertCircle,
  Construction,
  Smile,
  Frown,
  Meh,
  QrCode,
  Smartphone,
  Sparkles,
  Info
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { GoogleGenAI, Type } from "@google/genai";
import { cn } from './lib/utils';
import { mockCityData, forecastData, mockRoutes, mockSentiments } from './mockData';
import { CityMetric, CityAnomaly, AIRecommendation, Language, CategoryInfo, User, TransportSubCategory, Feedback, AppSettings, SentimentPoint, SandboxBlock } from './types';

// Fix Leaflet icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

function MapEvents({ onClick }: { onClick: (e: any) => void }) {
  useMapEvents({
    click: onClick,
  });
  return null;
}

const COLORS = {
  normal: '#10b981',
  warning: '#f59e0b',
  critical: '#ef4444',
  primary: 'rgb(152, 213, 112)',
};

const CATEGORIES: CategoryInfo[] = [
  {
    id: 'transport',
    name: { en: 'Transport', ru: 'Транспорт', kk: 'Көлік' },
    description: { 
      en: 'Traffic flow, public transit load, and mobility metrics.', 
      ru: 'Трафик, нагрузка на общественный транспорт и показатели мобильности.', 
      kk: 'Көлік ағыны, қоғамдық көлік жүктемесі және ұтқырлық көрсеткіштері.' 
    },
    tip: {
      en: 'Consider dynamic lane management during peak hours to reduce congestion.',
      ru: 'Рассмотрите возможность динамического управления полосами в часы пик для уменьшения пробок.',
      kk: 'Кептелісті азайту үшін қарбалас уақытта жолақтарды динамикалық басқару мүмкіндігін қарастырыңыз.'
    }
  },
  {
    id: 'tourism',
    name: { en: 'Tourism', ru: 'Туризм', kk: 'Туризм' },
    description: { 
      en: 'Tourist inflow, hotel occupancy, and landmark popularity.', 
      ru: 'Поток туристов, загруженность отелей и популярность достопримечательностей.', 
      kk: 'Туристер ағыны, қонақ үйлердің жүктемесі және көрікті жерлердің танымалдылығы.' 
    },
    tip: {
      en: 'Promote off-peak visits to popular landmarks to balance city load.',
      ru: 'Стимулируйте посещение популярных мест в непиковые часы для балансировки нагрузки.',
      kk: 'Қала жүктемесін теңестіру үшін танымал орындарға қарбалас емес уақытта баруды ынталандырыңыз.'
    }
  }
];

const TRANSPORT_SUB_CATEGORIES: TransportSubCategory[] = [
  { id: 'car', name: { en: 'Car', ru: 'Машина', kk: 'Машина' }, icon: 'car', description: { en: 'Private vehicle traffic monitoring.', ru: 'Мониторинг трафика частного транспорта.', kk: 'Жеке көлік қозғалысын бақылау.' } },
  { id: 'taxi', name: { en: 'Taxi', ru: 'Такси', kk: 'Такси' }, icon: 'taxi', description: { en: 'Taxi availability and fleet management.', ru: 'Доступность такси и управление автопарком.', kk: 'Таксидің қолжетімділігі және автопаркті басқару.' } },
  { id: 'bus', name: { en: 'Bus', ru: 'Автобус', kk: 'Автобус' }, icon: 'bus', description: { en: 'Public bus routes and occupancy.', ru: 'Общественные автобусные маршруты и загруженность.', kk: 'Қоғамдық автобус маршруттары мен жүктемесі.' } },
  { id: 'trolleybus', name: { en: 'Trolleybus', ru: 'Троллейбус', kk: 'Троллейбус' }, icon: 'trolleybus', description: { en: 'Electric trolleybus network status.', ru: 'Статус сети электрических троллейбусов.', kk: 'Электр троллейбус желісінің күйі.' } },
  { id: 'train', name: { en: 'Train', ru: 'Поезд', kk: 'Поезд' }, icon: 'train', description: { en: 'Intercity and regional train schedules.', ru: 'Расписание междугородних и региональных поездов.', kk: 'Қалааралық және аймақтық поездар кестесі.' } },
  { id: 'metro', name: { en: 'Metro', ru: 'Метро', kk: 'Метро' }, icon: 'metro', description: { en: 'Subway system load and safety.', ru: 'Нагрузка и безопасность системы метро.', kk: 'Метро жүйесінің жүктемесі мен қауіпсіздігі.' } },
];

const TRANSLATIONS = {
  en: {
    systemStatus: 'System Status',
    allActive: 'All Systems Active',
    refreshAi: 'Refresh ZholAI Analysis',
    aiInsights: 'ZholAI Management Recommendations',
    analyzing: 'ZholAI is analyzing city metrics and identifying patterns...',
    whatHappening: 'What is happening',
    criticality: 'Criticality',
    actions: 'Recommended Actions',
    activeAnomalies: 'Active Anomalies',
    critical: 'Critical',
    quickStats: 'Quick Stats',
    avgResponse: 'Avg Response Time',
    satisfaction: 'Citizen Satisfaction',
    budget: 'Budget Utilization',
    managementAi: 'Management ZholAI',
    overview: 'City Overview',
    realtime: 'Real-time monitoring and ZholAI-driven decision support.',
    expertTip: 'Expert Tip',
    cityEvents: 'Upcoming City Events',
    viewAll: 'View All',
    settings: 'Settings',
    notifications: 'Notifications',
    theme: 'Theme',
    language: 'Language',
    enableNotifications: 'Enable Traffic Alerts',
    askNotification: 'Would you like to receive real-time traffic alerts?',
    allow: 'Allow',
    later: 'Later',
    feedback: 'Citizen Feedback',
    sendFeedback: 'Send Feedback',
    yourMessage: 'Your message...',
    forecasting: 'Predictive Analytics (24h)',
    predicted: 'Predicted',
    confidence: 'Confidence',
    map: 'Interactive City Map',
    tourismStats: 'Tourism Insights',
    hotelOccupancy: 'Hotel Occupancy',
    avgSpend: 'Avg Spend per Tourist',
    touristInflow: 'Daily Tourist Inflow',
    sentiment: 'Visitor Sentiment',
    refreshRate: 'Data Refresh Frequency',
    units: 'Units of Measurement',
    thresholds: 'Alert Thresholds',
    methods: 'Notification Methods',
    seconds: 'seconds',
    metric: 'Metric',
    imperial: 'Imperial',
    push: 'Push Notifications',
    email: 'Email Alerts',
    aiChat: 'ZholAI',
    askAi: 'Ask ZholAI about the city...',
    occupancy: 'Occupancy',
    pax: 'pax',
    route: 'Route',
    passengers: 'Passengers',
    aiAssistant: 'ZholAI',
    howCanIHelp: 'How can ZholAI help you today?',
    askMeAnything: 'Ask ZholAI anything...',
    cctv: 'CCTV Monitoring',
    policing: 'Predictive Policing',
    trafficLights: 'Traffic Light Automation',
    liveStream: 'Live Stream',
    hotspot: 'Crime Hotspot',
    automated: 'Automated',
    manual: 'Manual',
    greenTime: 'Green Time',
    sec: 's',
  },
  ru: {
    systemStatus: 'Статус Системы',
    allActive: 'Все системы активны',
    refreshAi: 'Обновить ZholAI анализ',
    aiInsights: 'Рекомендации ZholAI по управлению',
    analyzing: 'ZholAI анализирует городские метрики и выявляет паттерны...',
    whatHappening: 'Что происходит',
    criticality: 'Критичность',
    actions: 'Рекомендуемые действия',
    activeAnomalies: 'Активные аномалии',
    critical: 'Критично',
    quickStats: 'Быстрая статистика',
    avgResponse: 'Ср. время реагирования',
    satisfaction: 'Удовлетворенность граждан',
    budget: 'Использование бюджета',
    managementAi: 'Управленческий ZholAI',
    overview: 'Обзор города',
    realtime: 'Мониторинг в реальном времени и поддержка решений ZholAI.',
    expertTip: 'Совет эксперта',
    cityEvents: 'Предстоящие события города',
    viewAll: 'Показать все',
    settings: 'Настройки',
    notifications: 'Уведомления',
    theme: 'Тема',
    language: 'Язык',
    enableNotifications: 'Включить оповещения о пробках',
    askNotification: 'Хотите получать уведомления о пробках в реальном времени?',
    allow: 'Разрешить',
    later: 'Позже',
    feedback: 'Обратная связь жителей',
    sendFeedback: 'Отправить отзыв',
    yourMessage: 'Ваше сообщение...',
    forecasting: 'Прогнозная аналитика (24ч)',
    predicted: 'Прогноз',
    confidence: 'Точность',
    map: 'Интерактивная карта города',
    tourismStats: 'Аналитика туризма',
    hotelOccupancy: 'Загрузка отелей',
    avgSpend: 'Ср. траты туриста',
    touristInflow: 'Дневной поток туристов',
    sentiment: 'Настроение посетителей',
    refreshRate: 'Частота обновления данных',
    units: 'Единицы измерения',
    thresholds: 'Пороги срабатывания',
    methods: 'Способы получения',
    seconds: 'секунд',
    metric: 'Метрическая',
    imperial: 'Имперская',
    push: 'Push-уведомления',
    email: 'Email-оповещения',
    aiChat: 'ZholAI',
    askAi: 'Спросите ZholAI о городе...',
    occupancy: 'Загруженность',
    pax: 'чел.',
    route: 'Маршрут',
    passengers: 'Пассажиры',
    aiAssistant: 'ZholAI',
    howCanIHelp: 'Чем ZholAI может вам помочь сегодня?',
    askMeAnything: 'Спросите ZholAI о чем угодно...',
    cctv: 'CCTV Мониторинг',
    policing: 'Предиктивное патрулирование',
    trafficLights: 'Автоматизация светофоров',
    liveStream: 'Прямой эфир',
    hotspot: 'Очаг правонарушений',
    automated: 'Автоматика',
    manual: 'Ручной',
    greenTime: 'Время зелёного',
    sec: 'сек',
  },
  kk: {
    systemStatus: 'Жүйе күйі',
    allActive: 'Барлық жүйелер белсенді',
    refreshAi: 'ZholAI талдауын жаңарту',
    aiInsights: 'ZholAI басқару ұсыныстары',
    analyzing: 'ZholAI қалалық метрикаларды талдау және заңдылықтарды анықтау...',
    whatHappening: 'Не болып жатыр',
    criticality: 'Критикалық деңгей',
    actions: 'Ұсынылатын әрекеттер',
    activeAnomalies: 'Белсенді аномалиялар',
    critical: 'Критикалық',
    quickStats: 'Жылдам статистика',
    avgResponse: 'Орташа жауап беру уақыты',
    satisfaction: 'Азаматтардың қанағаттануы',
    budget: 'Бюджетті пайдалану',
    managementAi: 'Басқарушы ZholAI',
    overview: 'Қалаға шолу',
    realtime: 'Нақты уақыттағы мониторинг және ZholAI шешімдерін қолдау.',
    expertTip: 'Сарапшы кеңесі',
    cityEvents: 'Қаланың алдағы іс-шаралары',
    viewAll: 'Барлығын көру',
    settings: 'Параметрлер',
    notifications: 'Хабарландырулар',
    theme: 'Тақырып',
    language: 'Тіл',
    enableNotifications: 'Кептеліс туралы ескертулерді қосу',
    askNotification: 'Нақты уақыттағы кептеліс туралы хабарландыруларды алғыңыз келе ме?',
    allow: 'Рұқсат ету',
    later: 'Кейінірек',
    feedback: 'Тұрғындардың кері байланысы',
    sendFeedback: 'Пікір жіберу',
    yourMessage: 'Сіздің хабарламаңыз...',
    forecasting: 'Болжамдық аналитика (24 сағ)',
    predicted: 'Болжам',
    confidence: 'Сенімділік',
    map: 'Қаланың интерактивті картасы',
    tourismStats: 'Туризм аналитикасы',
    hotelOccupancy: 'Қонақ үйлердің жүктемесі',
    avgSpend: 'Туристің орташа шығыны',
    touristInflow: 'Күнделікті туристер ағыны',
    sentiment: 'Келушілердің көңіл-күйі',
    refreshRate: 'Деректерді жаңарту жиілігі',
    units: 'Өлшем бірліктері',
    thresholds: 'Іске қосу шектері',
    methods: 'Алу тәсілдері',
    seconds: 'секунд',
    metric: 'Метрикалық',
    imperial: 'Империялық',
    push: 'Push-хабарландырулар',
    email: 'Email-ескертулер',
    aiChat: 'ZholAI',
    askAi: 'ZholAI-дан қала туралы сұраңыз...',
    occupancy: 'Жүктеме',
    pax: 'адам',
    route: 'Маршрут',
    passengers: 'Жолаушылар',
    aiAssistant: 'ZholAI',
    howCanIHelp: 'ZholAI бүгін сізге қалай көмектесе алады?',
    askMeAnything: 'ZholAI-дан кез келген нәрсені сұраңыз...',
    cctv: 'CCTV мониторингі',
    policing: 'Предиктивті патрульдеу',
    trafficLights: 'Бағдаршамдарды автоматтандыру',
    liveStream: 'Тікелей эфир',
    hotspot: 'Құқық бұзушылық ошағы',
    automated: 'Автоматика',
    manual: 'Қолмен',
    greenTime: 'Жасыл уақыт',
    sec: 'сек',
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('transport');
  const [activeSubTab, setActiveSubTab] = useState<string>('car');
  const [aiAnalysis, setAiAnalysis] = useState<AIRecommendation | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [data, setData] = useState(mockCityData);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  
  // New States
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    language: 'en',
    theme: 'light',
    refreshRate: 60,
    units: 'metric',
    alertThresholds: { traffic: 80, occupancy: 90 },
    notificationMethods: { push: true, email: false }
  });
  const [showNotificationPrompt, setShowNotificationPrompt] = useState(false);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // AI Chat States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', content: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // New features states
  const [vehicleProgress, setVehicleProgress] = useState<Record<string, number>>({});
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = settings.language === 'ru' ? 'ru-RU' : settings.language === 'kk' ? 'kk-KZ' : 'en-US';

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setChatInput(transcript);
        setIsRecording(false);
      };

      rec.onerror = () => {
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognition(rec);
    }
  }, [settings.language]);

  const toggleRecording = () => {
    if (isRecording) {
      recognition?.stop();
    } else {
      recognition?.start();
      setIsRecording(true);
    }
  };

  // Simulate vehicle movement
  useEffect(() => {
    const interval = setInterval(() => {
      setVehicleProgress(prev => {
        const next = { ...prev };
        mockRoutes.forEach(route => {
          const current = prev[route.id] || 0;
          next[route.id] = (current + 0.01) % 1;
        });
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getVehiclePosition = (route: any) => {
    const progress = vehicleProgress[route.id] || 0;
    const path = route.path;
    const totalPoints = path.length;
    const index = Math.floor(progress * (totalPoints - 1));
    const nextIndex = (index + 1) % totalPoints;
    const segmentProgress = (progress * (totalPoints - 1)) % 1;

    const lat = path[index][0] + (path[nextIndex][0] - path[index][0]) * segmentProgress;
    const lng = path[index][1] + (path[nextIndex][1] - path[index][1]) * segmentProgress;
    
    return [lat, lng] as L.LatLngExpression;
  };

  // Layer States
  const [showCCTV, setShowCCTV] = useState(true);
  const [showPolicing, setShowPolicing] = useState(false);
  const [showTrafficLights, setShowTrafficLights] = useState(false);
  const [selectedCCTV, setSelectedCCTV] = useState<string | null>(null);

  // Sandbox & Sentiment States
  const [isSandboxMode, setIsSandboxMode] = useState(false);
  const [sandboxBlocks, setSandboxBlocks] = useState<SandboxBlock[]>([]);
  const [showSentiments, setShowSentiments] = useState(false);
  const [isArModeOpen, setIsArModeOpen] = useState(false);
  const [isZholAiProactive, setIsZholAiProactive] = useState(true);

  // Proactive ZholAI messages
  useEffect(() => {
    if (isZholAiProactive) {
      const timer = setTimeout(() => {
        const messages = [
          "I've noticed a slight increase in traffic near the Central Square. Should I optimize the traffic lights there?",
          "Sentiment analysis shows residents are very happy about the new park in the North district!",
          "There's a potential risk of a minor congestion on Route 101 in 30 minutes. I recommend a slight route adjustment.",
        ];
        const randomMsg = messages[Math.floor(Math.random() * messages.length)];
        setChatHistory(prev => [...prev, { role: 'ai', content: `**Proactive Insight:** ${randomMsg}` }]);
        setIsChatOpen(true);
      }, 15000);
      return () => clearTimeout(timer);
    }
  }, [isZholAiProactive]);

  const handleMapClick = (e: any) => {
    if (isSandboxMode) {
      const newBlock: SandboxBlock = {
        id: Date.now().toString(),
        coords: [e.latlng.lat, e.latlng.lng],
        radius: 300,
        impact: "Calculating impact..."
      };
      setSandboxBlocks(prev => [...prev, newBlock]);
      calculateSandboxImpact(newBlock);
    }
  };

  const calculateSandboxImpact = async (block: SandboxBlock) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: `You are ZholAI. A city official has just blocked a road at coordinates ${block.coords}. 
        Analyze the impact on surrounding traffic and public transport. 
        Provide a brief summary of which streets will be most affected and what the new estimated traffic load (%) will be for those areas.
        Format: Short paragraph.` }] }],
      });
      
      setSandboxBlocks(prev => prev.map(b => b.id === block.id ? { ...b, impact: response.text || "Significant traffic redistribution expected." } : b));
    } catch (error) {
      console.error("Sandbox calculation failed:", error);
    }
  };

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Data Refresh Logic
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate data refresh
      console.log('Refreshing city data...');
    }, settings.refreshRate * 1000);
    return () => clearInterval(interval);
  }, [settings.refreshRate]);

  // Notification Permission Logic
  useEffect(() => {
    const hasAsked = localStorage.getItem('hasAskedNotification');
    if (!hasAsked) {
      setTimeout(() => setShowNotificationPrompt(true), 3000);
    }
  }, []);

  const t = TRANSLATIONS[settings.language];
  const currentCategory = CATEGORIES.find(c => c.id === activeTab) || CATEGORIES[0];
  const currentSubCategory = TRANSPORT_SUB_CATEGORIES.find(s => s.id === activeSubTab) || TRANSPORT_SUB_CATEGORIES[0];

  const filteredMetrics = useMemo(() => {
    return data.metrics.filter(m => 
      m.category === activeTab && 
      (activeTab === 'tourism' || m.subCategory === activeSubTab)
    );
  }, [data.metrics, activeTab, activeSubTab]);

  const filteredAnomalies = useMemo(() => {
    return data.anomalies.filter(a => 
      a.category === activeTab && 
      (activeTab === 'tourism' || a.subCategory === activeSubTab)
    );
  }, [data.anomalies, activeTab, activeSubTab]);

  const filteredExpertAdvice = useMemo(() => {
    return data.expertAdvice.filter(e => 
      e.category === activeTab && 
      (activeTab === 'tourism' || e.subCategory === activeSubTab)
    );
  }, [data.expertAdvice, activeTab, activeSubTab]);

  const filteredRoutes = useMemo(() => {
    return data.routes.filter(r => r.type === activeSubTab);
  }, [data.routes, activeSubTab]);

  const getAiInsights = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: `You are ZholAI, an advanced city management assistant. Analyze the following city data for ${activeTab} category ${activeTab === 'transport' ? `(specifically ${activeSubTab})` : ''} and provide management recommendations for government officials (police, city council) in ${settings.language === 'ru' ? 'Russian' : settings.language === 'kk' ? 'Kazakh' : 'English'}.
        Metrics: ${JSON.stringify(filteredMetrics)}
        Anomalies: ${JSON.stringify(filteredAnomalies)}
        Expert Advice: ${JSON.stringify(filteredExpertAdvice)}
        Predictive Policing Hotspots: ${JSON.stringify(data.hotspots)}
        Traffic Light Automation Status: ${JSON.stringify(data.trafficLights)}
        
        Format the response as JSON:
        {
          "situation": "brief summary of current state",
          "criticality": "low/medium/high",
          "actions": ["action 1", "action 2", ...]
        }` }] }],
        config: { responseMimeType: "application/json" }
      });
      
      const result = JSON.parse(response.text || "{}");
      setAiAnalysis(result);
    } catch (error) {
      console.error("AI Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    getAiInsights();
  }, [settings.language, activeTab, activeSubTab]);

  const handleChat = async (msg?: string) => {
    const userMessage = msg || chatInput;
    if (!userMessage.trim()) return;
    
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsChatLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: `You are ZholAI, a highly intelligent and professional city management assistant. Help the government official understand the city status. 
        Always provide structured, clear, and professional responses. Use Markdown for formatting (headers, lists, bold text).
        Current Category: ${activeTab}
        Current Sub-category: ${activeSubTab}
        Current Metrics: ${JSON.stringify(filteredMetrics)}
        Current Anomalies: ${JSON.stringify(filteredAnomalies)}
        User Question: ${userMessage}` }] }],
      });
      
      setChatHistory(prev => [...prev, { role: 'ai', content: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      console.error("Chat failed:", error);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSendFeedback = () => {
    if (!feedbackMessage.trim()) return;
    const newFeedback: Feedback = {
      id: Date.now().toString(),
      userId: currentUser?.id || 'guest',
      userName: currentUser?.name || 'Guest',
      category: activeTab,
      message: feedbackMessage,
      timestamp: new Date().toLocaleTimeString(),
      rating: 5
    };
    setFeedback([newFeedback, ...feedback]);
    setFeedbackMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row text-slate-900 dark:text-slate-50 font-sans transition-colors duration-300">
      {/* Notification Prompt */}
      <AnimatePresence>
        {showNotificationPrompt && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 right-6 z-[110] max-w-sm bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-xl">
                <Bell size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm mb-1">{t.notifications}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t.askNotification}</p>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setSettings(prev => ({ ...prev, notificationMethods: { ...prev.notificationMethods, push: true } }));
                      setShowNotificationPrompt(false);
                      localStorage.setItem('hasAskedNotification', 'true');
                    }}
                    className="flex-1 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary-dark transition-colors"
                  >
                    {t.allow}
                  </button>
                  <button 
                    onClick={() => {
                      setShowNotificationPrompt(false);
                      localStorage.setItem('hasAskedNotification', 'true');
                    }}
                    className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    {t.later}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-xl flex items-center gap-2">
                  <SettingsIcon size={20} className="text-primary" />
                  {t.settings}
                </h3>
                <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-6">
                {/* Language */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Globe size={14} />
                    {t.language}
                  </label>
                  <div className="flex gap-2">
                    {(['en', 'ru', 'kk'] as Language[]).map(l => (
                      <button
                        key={l}
                        onClick={() => setSettings(prev => ({ ...prev, language: l }))}
                        className={cn(
                          "flex-1 py-2 text-xs font-bold rounded-xl border transition-all",
                          settings.language === l ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"
                        )}
                      >
                        {l.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    {settings.theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                    {t.theme}
                  </label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, theme: 'light' }))}
                      className={cn(
                        "flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-2 transition-all",
                        settings.theme === 'light' ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                      )}
                    >
                      <Sun size={14} /> Light
                    </button>
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, theme: 'dark' }))}
                      className={cn(
                        "flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-2 transition-all",
                        settings.theme === 'dark' ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                      )}
                    >
                      <Moon size={14} /> Dark
                    </button>
                  </div>
                </div>

                {/* Refresh Rate */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Activity size={14} />
                    {t.refreshRate}
                  </label>
                  <select 
                    value={settings.refreshRate}
                    onChange={(e) => setSettings(prev => ({ ...prev, refreshRate: Number(e.target.value) }))}
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
                  >
                    <option value={30}>30 {t.seconds}</option>
                    <option value={60}>60 {t.seconds}</option>
                    <option value={300}>5 min</option>
                  </select>
                </div>

                {/* Units */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Navigation size={14} />
                    {t.units}
                  </label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, units: 'metric' }))}
                      className={cn(
                        "flex-1 py-2 text-xs font-bold rounded-xl border transition-all",
                        settings.units === 'metric' ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                      )}
                    >
                      {t.metric}
                    </button>
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, units: 'imperial' }))}
                      className={cn(
                        "flex-1 py-2 text-xs font-bold rounded-xl border transition-all",
                        settings.units === 'imperial' ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                      )}
                    >
                      {t.imperial}
                    </button>
                  </div>
                </div>

                {/* Notification Methods */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Bell size={14} />
                    {t.methods}
                  </label>
                  <div className="space-y-2">
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, notificationMethods: { ...prev.notificationMethods, push: !prev.notificationMethods.push } }))}
                      className={cn(
                        "w-full py-3 px-4 rounded-xl border flex items-center justify-between transition-all",
                        settings.notificationMethods.push ? "bg-primary/10 border-primary text-primary" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                      )}
                    >
                      <span className="text-sm font-bold">{t.push}</span>
                      <Bell size={18} />
                    </button>
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, notificationMethods: { ...prev.notificationMethods, email: !prev.notificationMethods.email } }))}
                      className={cn(
                        "w-full py-3 px-4 rounded-xl border flex items-center justify-between transition-all",
                        settings.notificationMethods.email ? "bg-primary/10 border-primary text-primary" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                      )}
                    >
                      <span className="text-sm font-bold">{t.email}</span>
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Burger Menu Button */}
      <button 
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg"
      >
        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={cn(
        "w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col fixed lg:sticky top-0 h-screen z-40 transition-transform duration-300",
        isMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">ZholAI</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">{t.managementAi}</p>
          </div>
        </div>

        {/* User Profile / Auth */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          {currentUser ? (
            <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary">
                  <UserIcon size={16} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold truncate">Hello, {currentUser.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
                </div>
              </div>
              <button 
                onClick={() => setCurrentUser(null)}
                className="text-slate-400 hover:text-rose-500 transition-colors"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2 bg-primary/10 text-primary rounded-xl font-bold text-sm hover:bg-primary/20 transition-all"
            >
              <UserIcon size={16} />
              Sign In
            </button>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          {CATEGORIES.map(cat => (
            <div key={cat.id} className="space-y-1">
                <NavItem 
                  active={activeTab === cat.id} 
                  onClick={() => setActiveTab(cat.id)} 
                  icon={getIcon(cat.id)} 
                  label={cat.name[settings.language]} 
                  description={cat.description[settings.language]}
                />
                
                {/* Sub-categories for Transport */}
                {activeTab === 'transport' && cat.id === 'transport' && (
                  <div className="ml-6 pl-4 border-l border-slate-100 dark:border-slate-800 space-y-1 py-1">
                    {TRANSPORT_SUB_CATEGORIES.map(sub => (
                      <button
                        key={sub.id}
                        onClick={() => setActiveSubTab(sub.id)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all",
                          activeSubTab === sub.id 
                            ? "bg-primary/10 text-primary" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        )}
                      >
                        {getTransportIcon(sub.id)}
                        {sub.name[settings.language]}
                      </button>
                    ))}
                  </div>
                )}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-full flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon size={18} className="text-slate-500" />
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{t.settings}</span>
            </div>
            <ChevronRight size={16} className="text-slate-400" />
          </button>

          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase mb-2">{t.systemStatus}</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.allActive}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Auth Modal */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-xl">{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</h3>
                <button onClick={() => setIsAuthModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                {authMode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                    <input 
                      type="text" 
                      value={authForm.name}
                      onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      placeholder="John Doe"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                  <input 
                    type="email" 
                    value={authForm.email}
                    onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    placeholder="john@example.com"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                  <input 
                    type="password" 
                    value={authForm.password}
                    onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    placeholder="••••••••"
                  />
                </div>
                <button 
                  onClick={() => {
                    setCurrentUser({ id: '1', name: authForm.name || 'User', email: authForm.email });
                    setIsAuthModalOpen(false);
                  }}
                  className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20"
                >
                  {authMode === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
                <p className="text-center text-sm text-slate-500">
                  {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
                  <button 
                    onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    className="text-primary font-bold hover:underline"
                  >
                    {authMode === 'login' ? 'Register' : 'Login'}
                  </button>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto custom-scrollbar">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 mt-12 lg:mt-0">
          <div>
            {currentUser && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="mb-2 flex items-center gap-2 text-primary font-bold"
              >
                <Globe size={16} />
                <span>Hello, {currentUser.name}!</span>
              </motion.div>
            )}
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {currentCategory.name[settings.language]} {activeTab === 'transport' && ` - ${TRANSPORT_SUB_CATEGORIES.find(s => s.id === activeSubTab)?.name[settings.language]}`}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{t.realtime}</p>
          </div>
          <button 
            onClick={getAiInsights}
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
          >
            {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <BrainCircuit size={18} className="text-primary" />}
            <span className="font-semibold text-sm dark:text-slate-200">{t.refreshAi}</span>
          </button>
        </header>

        {/* AI Insights Section */}
        <section className="mb-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-primary-dark to-primary rounded-2xl p-6 text-white shadow-xl shadow-primary/10"
          >
            <div className="flex items-center gap-2 mb-4">
              <BrainCircuit size={24} />
              <h3 className="font-bold text-xl">{t.aiInsights}</h3>
            </div>
            
            {isAnalyzing ? (
              <div className="flex items-center gap-3 py-4">
                <Loader2 className="animate-spin" />
                <p className="animate-pulse">{t.analyzing}</p>
              </div>
            ) : aiAnalysis ? (
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10 space-y-2">
                  <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                    <Activity size={14} />
                    {t.whatHappening}
                  </p>
                  <p className="text-sm leading-relaxed font-medium">{aiAnalysis.situation}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10 space-y-2">
                  <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                    <ShieldAlert size={14} />
                    {t.criticality}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "px-3 py-1 rounded-lg text-sm font-bold bg-white/20",
                    )}>
                      {aiAnalysis.criticality}
                    </span>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10 space-y-2">
                  <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                    <Zap size={14} />
                    {t.actions}
                  </p>
                  <ul className="space-y-2">
                    {aiAnalysis.actions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <ChevronRight size={14} className="mt-0.5 flex-shrink-0 text-white/60" />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p>No analysis available.</p>
            )}
          </motion.div>
        </section>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {filteredMetrics.map((metric) => (
            <KPICard key={metric.id} metric={metric} />
          ))}
        </div>

        {/* Interactive Map Section */}
        <section className="mb-8">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <MapIcon size={20} className="text-primary" />
                  </div>
                  <h3 className="font-bold text-xl tracking-tight">{t.map}</h3>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    Live Data
                  </div>
                </div>
              </div>
              <div className="h-[600px] w-full rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 relative group shadow-inner">
              {/* Map Layer Controls */}
              <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                <button 
                  onClick={() => setShowCCTV(!showCCTV)}
                  className={cn(
                    "p-3 rounded-xl shadow-lg transition-all backdrop-blur-md border",
                    showCCTV ? "bg-primary text-white border-primary" : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                  )}
                  title={t.cctv}
                >
                  <Camera size={20} />
                </button>
                <button 
                  onClick={() => setShowPolicing(!showPolicing)}
                  className={cn(
                    "p-3 rounded-xl shadow-lg transition-all backdrop-blur-md border",
                    showPolicing ? "bg-indigo-600 text-white border-indigo-600" : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                  )}
                  title={t.policing}
                >
                  <Shield size={20} />
                </button>
                <button 
                  onClick={() => setShowTrafficLights(!showTrafficLights)}
                  className={cn(
                    "p-3 rounded-xl shadow-lg transition-all backdrop-blur-md border",
                    showTrafficLights ? "bg-amber-500 text-white border-amber-500" : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                  )}
                  title={t.trafficLights}
                >
                  <TrafficCone size={20} />
                </button>
                <button 
                  onClick={() => setShowSentiments(!showSentiments)}
                  className={cn(
                    "p-3 rounded-xl shadow-lg transition-all backdrop-blur-md border",
                    showSentiments ? "bg-primary text-white border-primary" : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                  )}
                  title="Sentiment Analysis"
                >
                  <Smile size={20} />
                </button>
                <button 
                  onClick={() => setIsSandboxMode(!isSandboxMode)}
                  className={cn(
                    "p-3 rounded-xl shadow-lg transition-all backdrop-blur-md border",
                    isSandboxMode ? "bg-rose-500 text-white border-rose-500" : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                  )}
                  title="Sandbox Mode (What If?)"
                >
                  <Construction size={20} />
                </button>
              </div>

              <MapContainer 
                center={[51.1605, 71.4704]} 
                zoom={13} 
                scrollWheelZoom={false} 
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url={settings.theme === 'dark' 
                    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
                />
                
                <MapEvents onClick={handleMapClick} />
                
                {/* CCTV Cameras */}
                {showCCTV && data.cctv.filter(c => c.category === activeTab).map(cam => (
                  <Marker 
                    key={cam.id} 
                    position={cam.coords}
                    icon={L.divIcon({
                      className: 'custom-div-icon',
                      html: `<div class="p-2 bg-primary rounded-full border-2 border-white shadow-lg text-white"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></div>`,
                      iconSize: [32, 32],
                      iconAnchor: [16, 16]
                    })}
                  >
                    <Popup className="custom-popup">
                      <div className="w-64 p-0 overflow-hidden rounded-lg bg-white dark:bg-slate-900">
                        <div className="relative aspect-video bg-slate-200 dark:bg-slate-800">
                          <img src={cam.streamUrl} alt={cam.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <div className="absolute top-2 left-2 px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded uppercase flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                            {t.liveStream}
                          </div>
                        </div>
                        <div className="p-3">
                          <h4 className="font-bold text-sm dark:text-white">{cam.name}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                            <Radio size={12} className="text-primary" />
                            {cam.status === 'online' ? 'Signal: Strong' : 'Offline'}
                          </p>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {/* Predictive Policing Hotspots */}
                {showPolicing && data.hotspots.map(spot => (
                  <Circle
                    key={spot.id}
                    center={spot.coords}
                    radius={300}
                    pathOptions={{
                      fillColor: 'var(--primary)',
                      fillOpacity: spot.intensity * 0.4,
                      color: 'var(--primary)',
                      weight: 1
                    }}
                  >
                    <Popup>
                      <div className="p-2">
                        <div className="flex items-center gap-2 text-primary font-bold mb-1">
                          <Shield size={16} />
                          <span>{t.hotspot}</span>
                        </div>
                        <p className="text-xs font-medium dark:text-slate-300">{spot.prediction}</p>
                      </div>
                    </Popup>
                  </Circle>
                ))}

                {/* Sentiments Layer */}
                {showSentiments && data.sentiments.map(s => (
                  <Marker 
                    key={s.id} 
                    position={s.coords}
                    icon={L.divIcon({
                      className: 'custom-div-icon',
                      html: `<div class="p-1.5 rounded-full bg-white shadow-lg border-2 ${s.emotion === 'happy' ? 'border-emerald-500 text-emerald-500' : s.emotion === 'angry' ? 'border-rose-500 text-rose-500' : 'border-slate-400 text-slate-400'}">
                        ${s.emotion === 'happy' ? '😊' : s.emotion === 'angry' ? '😡' : s.emotion === 'sad' ? '😢' : '😐'}
                      </div>`,
                      iconSize: [30, 30],
                      iconAnchor: [15, 15]
                    })}
                  >
                    <Popup>
                      <div className="p-2">
                        <p className="font-bold text-sm">{s.topic}</p>
                        <p className="text-xs text-slate-500">{s.count} mentions</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {/* Sandbox Blocks */}
                {sandboxBlocks.map(block => (
                  <Circle 
                    key={block.id}
                    center={block.coords}
                    radius={block.radius}
                    pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.5 }}
                  >
                    <Popup>
                      <div className="p-2 w-64">
                        <div className="flex items-center gap-2 mb-2">
                          <Construction size={16} className="text-rose-500" />
                          <h4 className="font-bold text-sm">Road Blocked</h4>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {block.impact}
                        </p>
                        <button 
                          onClick={() => setSandboxBlocks(prev => prev.filter(b => b.id !== block.id))}
                          className="mt-3 w-full py-1.5 bg-rose-500 text-white text-[10px] font-bold rounded-lg"
                        >
                          Remove Block
                        </button>
                      </div>
                    </Popup>
                  </Circle>
                ))}

                {/* Traffic Lights */}
                {showTrafficLights && data.trafficLights.map(tl => (
                  <Marker
                    key={tl.id}
                    position={tl.coords}
                    icon={L.divIcon({
                      className: 'custom-div-icon',
                      html: `<div class="p-1.5 rounded-full border-2 border-white shadow-lg ${tl.status === 'green' ? 'bg-emerald-500' : tl.status === 'red' ? 'bg-rose-500' : 'bg-amber-500'}"></div>`,
                      iconSize: [20, 20],
                      iconAnchor: [10, 10]
                    })}
                  >
                    <Popup>
                      <div className="p-2 w-48">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-sm dark:text-white">Intersection {tl.id}</h4>
                          <div className={cn(
                            "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                            tl.automated ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"
                          )}>
                            {tl.automated ? t.automated : t.manual}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">{t.greenTime}:</span>
                            <span className="font-bold dark:text-slate-300">{tl.greenDuration}{t.sec}</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                "h-full transition-all duration-500",
                                tl.loadLevel > 80 ? "bg-rose-500" : tl.loadLevel > 50 ? "bg-amber-500" : "bg-emerald-500"
                              )}
                              style={{ width: `${tl.loadLevel}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-slate-400 text-center">Current Load: {tl.loadLevel}%</p>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {/* Routes and Vehicles */}
                {activeTab === 'transport' && filteredRoutes.map(route => {
                  const vehiclePos = getVehiclePosition(route);
                  return (
                    <React.Fragment key={route.id}>
                      {/* Route Path */}
                      <Polyline 
                        positions={route.path as L.LatLngExpression[]} 
                        pathOptions={{ color: 'var(--primary)', weight: 4, opacity: 0.3 }} 
                      />
                      
                      {/* Vehicle Markers (Animated) */}
                      <Marker 
                        position={vehiclePos}
                        icon={L.divIcon({
                          className: 'custom-div-icon',
                          html: `<div class="p-2 bg-primary text-white rounded-full shadow-lg border-2 border-white transition-all duration-1000 ease-linear">
                            ${route.type === 'bus' ? '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s1-1 1-2V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9c0 1 1 2 1 2h3"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16v-3"/><path d="M9 16v-3"/><path d="M15 16v-3"/><path d="M18 16v-3"/><path d="M2 10h20"/><path d="M2 14h20"/><path d="M5 20h14"/><path d="M21 16V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11"/></svg>'}
                          </div>`,
                          iconSize: [32, 32],
                          iconAnchor: [16, 16]
                        })}
                      >
                        <Popup>
                          <div className="p-2">
                            <h4 className="font-bold text-sm mb-1">{route.type.toUpperCase()} #{route.number}</h4>
                            <div className="space-y-1 text-xs">
                              <p className="flex justify-between gap-4">
                                <span>{t.occupancy}:</span>
                                <span className={cn(
                                  "font-bold",
                                  route.occupancy > 80 ? "text-rose-500" : route.occupancy > 50 ? "text-amber-500" : "text-emerald-500"
                                )}>{route.occupancy}%</span>
                              </p>
                              <p className="flex justify-between gap-4">
                                <span>{t.passengers}:</span>
                                <span className="font-bold">{route.passengerCount}</span>
                              </p>
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    </React.Fragment>
                  );
                })}

                {/* Anomalies on Map (Pulsing) */}
                {filteredAnomalies.map(anomaly => (
                  <Circle 
                    key={anomaly.id}
                    center={[51.1605 + (Math.random() - 0.5) * 0.02, 71.4704 + (Math.random() - 0.5) * 0.02]} 
                    radius={500} 
                    pathOptions={{ 
                      color: anomaly.priority === 'high' ? '#ef4444' : '#f59e0b',
                      fillColor: anomaly.priority === 'high' ? '#ef4444' : '#f59e0b',
                      fillOpacity: 0.4,
                      className: 'animate-pulse-custom'
                    }}
                  >
                    <Popup>
                      <div className="p-1">
                        <p className="font-bold text-xs">{anomaly.title}</p>
                        <p className="text-[10px]">{anomaly.description}</p>
                      </div>
                    </Popup>
                  </Circle>
                ))}
              </MapContainer>
            </div>
          </div>
        </div>
      </section>

        {/* Advanced Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* CCTV Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-rose-500/10 rounded-xl">
                  <Camera size={20} className="text-rose-500" />
                </div>
                <h3 className="font-bold text-lg">{t.cctv}</h3>
              </div>
              <span className="px-2 py-1 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 text-[10px] font-bold rounded-full uppercase">
                {data.cctv.length} Active
              </span>
            </div>
            <div className="space-y-4">
              {data.cctv.slice(0, 2).map(cam => (
                <div key={cam.id} className="group relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <img src={cam.streamUrl} alt={cam.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                    <div>
                      <p className="text-white text-xs font-bold">{cam.name}</p>
                      <p className="text-white/60 text-[10px]">{cam.status.toUpperCase()}</p>
                    </div>
                    <button className="p-2 bg-white/20 backdrop-blur-md rounded-lg text-white hover:bg-white/30 transition-colors">
                      <Eye size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Predictive Policing Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Shield size={20} className="text-primary" />
                </div>
                <h3 className="font-bold text-lg">{t.policing}</h3>
              </div>
              <div className="flex items-center gap-1 text-emerald-500 text-[10px] font-bold uppercase">
                <Activity size={12} />
                AI Active
              </div>
            </div>
            <div className="space-y-4">
              {data.hotspots.map(spot => (
                <div key={spot.id} className="p-4 rounded-2xl bg-primary/5 dark:bg-primary/10 border border-primary/10 dark:border-primary/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
                    <span className="text-xs font-bold text-primary dark:text-primary/80 uppercase tracking-wider">High Risk Zone</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                    {spot.prediction}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button className="flex-1 py-2 bg-primary text-white text-[10px] font-bold rounded-xl hover:bg-primary-dark transition-colors">
                      Deploy Patrol
                    </button>
                    <button className="px-3 py-2 bg-white dark:bg-slate-800 text-primary border border-primary/20 dark:border-primary/30 text-[10px] font-bold rounded-xl hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors">
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Traffic Light Automation Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/10 rounded-xl">
                  <TrafficCone size={20} className="text-amber-500" />
                </div>
                <h3 className="font-bold text-lg">{t.trafficLights}</h3>
              </div>
              <div className="flex items-center gap-1 text-primary text-[10px] font-bold uppercase">
                <Zap size={12} />
                Optimized
              </div>
            </div>
            <div className="space-y-4">
              {data.trafficLights.map(tl => (
                <div key={tl.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold dark:text-white">Intersection {tl.id}</span>
                    <div className={cn(
                      "w-3 h-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.2)]",
                      tl.status === 'green' ? "bg-emerald-500 shadow-emerald-500/50" : tl.status === 'red' ? "bg-rose-500 shadow-rose-500/50" : "bg-amber-500 shadow-amber-500/50"
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase font-bold">{t.greenTime}</p>
                      <p className="text-lg font-bold dark:text-slate-200">{tl.greenDuration}{t.sec}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Load Level</p>
                      <p className="text-lg font-bold dark:text-slate-200">{tl.loadLevel}%</p>
                    </div>
                  </div>
                  <div className="mt-3 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${tl.loadLevel}%` }}
                      className={cn(
                        "h-full rounded-full",
                        tl.loadLevel > 80 ? "bg-rose-500" : tl.loadLevel > 50 ? "bg-amber-500" : "bg-emerald-500"
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Charts and Anomalies */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Forecasting Chart */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <LineChartIcon size={20} className="text-primary" />
                  <h3 className="font-bold text-lg">{t.forecasting}</h3>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-xs font-medium text-slate-500">{t.predicted}</span>
                  </div>
                </div>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="rgb(152, 213, 112)" 
                      strokeWidth={4} 
                      dot={{ r: 6, fill: 'rgb(152, 213, 112)', strokeWidth: 2, stroke: '#fff' }} 
                      name="Actual Load"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="rgb(152, 213, 112)" 
                      strokeWidth={2} 
                      strokeDasharray="5 5" 
                      dot={{ r: 4, fill: '#fff', strokeWidth: 2, stroke: 'rgb(152, 213, 112)' }} 
                      name="ZholAI Forecast"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Expert Tip Section */}
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 p-6 rounded-2xl flex gap-4 items-start">
              <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white flex-shrink-0">
                <Lightbulb size={24} />
              </div>
              <div>
                <h4 className="font-bold text-emerald-900 dark:text-emerald-100 mb-1">{t.expertTip}</h4>
                {filteredExpertAdvice.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-emerald-700 dark:text-emerald-300 leading-relaxed font-bold text-sm">
                      {filteredExpertAdvice[0].expertName} ({filteredExpertAdvice[0].role}):
                    </p>
                    <p className="text-emerald-700 dark:text-emerald-300 leading-relaxed italic">
                      "{filteredExpertAdvice[0].advice[settings.language]}"
                    </p>
                  </div>
                ) : (
                  <p className="text-emerald-700 dark:text-emerald-300 leading-relaxed">{currentCategory.tip[settings.language]}</p>
                )}
              </div>
            </div>

            {/* Feedback Section */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <MessageSquare size={20} className="text-primary" />
                <h3 className="font-bold text-lg">{t.feedback}</h3>
              </div>
              
              <div className="flex gap-4 mb-8">
                <input 
                  type="text" 
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder={t.yourMessage}
                  className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                />
                <button 
                  onClick={handleSendFeedback}
                  className="bg-primary text-white p-3 rounded-xl hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20"
                >
                  <Send size={20} />
                </button>
              </div>

              <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                {feedback.length > 0 ? feedback.map((f) => (
                  <div key={f.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-[10px] font-bold">
                          {f.userName[0]}
                        </div>
                        <span className="text-xs font-bold">{f.userName}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{f.timestamp}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{f.message}</p>
                  </div>
                )) : (
                  <p className="text-center text-slate-400 text-sm py-8 italic">No feedback yet. Be the first to share!</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Anomalies */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-full">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg">{t.activeAnomalies}</h3>
                <span className="bg-rose-100 text-rose-600 text-xs font-bold px-2 py-1 rounded-full">
                  {filteredAnomalies.length} {t.critical}
                </span>
              </div>
              
              <div className="space-y-4">
                {filteredAnomalies.length > 0 ? filteredAnomalies.map((anomaly) => (
                  <AnomalyItem key={anomaly.id} anomaly={anomaly} />
                )) : (
                  <p className="text-center text-slate-400 text-sm py-8 italic">No active anomalies in this category.</p>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">{t.quickStats}</h4>
                <div className="space-y-4">
                  <StatRow label={t.avgResponse} value="8.4m" trend="down" />
                  <StatRow label={t.satisfaction} value="78%" trend="up" />
                  <StatRow label={t.budget} value="62%" trend="stable" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* AI Chat Assistant */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-4">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="w-80 md:w-96 h-[500px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
            >
              <div className="p-4 bg-primary text-white flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <BrainCircuit size={20} />
                    <motion.div 
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 bg-white rounded-full"
                    />
                  </div>
                  <span className="font-bold">{t.aiAssistant}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsArModeOpen(true)}
                    className="p-1.5 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                    title="AR Mode"
                  >
                    <Smartphone size={16} />
                  </button>
                  <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/20 p-1 rounded-lg transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {chatHistory.length === 0 && (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-3">
                      <BrainCircuit size={24} />
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{t.howCanIHelp}</p>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={cn(
                    "flex",
                    msg.role === 'user' ? "justify-end" : "justify-start"
                  )}>
                    <div className={cn(
                      "max-w-[85%] p-3 rounded-2xl text-sm prose dark:prose-invert prose-sm",
                      msg.role === 'user' 
                        ? "bg-primary text-white rounded-tr-none" 
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none"
                    )}>
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl rounded-tl-none">
                      <Loader2 size={16} className="animate-spin text-primary" />
                    </div>
                  </div>
                )}
              </div>
              
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex gap-2 mb-3 overflow-x-auto pb-2 no-scrollbar">
                  {[
                    { icon: <History size={14} />, label: settings.language === 'ru' ? 'Отчет по пробкам' : settings.language === 'kk' ? 'Кептеліс есебі' : 'Traffic Report', msg: 'Give me a detailed traffic report for the current area.' },
                    { icon: <Shield size={14} />, label: settings.language === 'ru' ? 'Статус патрулей' : settings.language === 'kk' ? 'Патруль мәртебесі' : 'Patrol Status', msg: 'What is the current status of police patrols?' },
                    { icon: <AlertCircle size={14} />, label: settings.language === 'ru' ? 'Аномалии' : settings.language === 'kk' ? 'Аномалиялар' : 'Anomalies', msg: 'List all active anomalies in the city.' }
                  ].map((cmd, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        handleChat(cmd.msg);
                      }}
                      className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-bold whitespace-nowrap hover:border-primary hover:text-primary transition-all shadow-sm"
                    >
                      {cmd.icon}
                      {cmd.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={toggleRecording}
                    className={cn(
                      "p-2 rounded-xl border transition-all",
                      isRecording 
                        ? "bg-rose-500 border-rose-500 text-white animate-pulse" 
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-primary hover:text-primary"
                    )}
                  >
                    {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                    placeholder={t.askMeAnything}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button 
                    onClick={() => handleChat()}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="p-2 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-50"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* AR Mode Modal */}
        <AnimatePresence>
          {isArModeOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center p-6"
            >
              <button 
                onClick={() => setIsArModeOpen(false)}
                className="absolute top-6 right-6 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors"
              >
                <X size={24} />
              </button>

              <div className="max-w-md w-full text-center space-y-8">
                <div className="space-y-4">
                  <div className="w-20 h-20 bg-primary/20 text-primary rounded-3xl flex items-center justify-center mx-auto">
                    <QrCode size={40} />
                  </div>
                  <h2 className="text-3xl font-bold text-white">ZholAI AR Mode</h2>
                  <p className="text-slate-400">Scan this code with your smartphone to see city data overlaid on the real world.</p>
                </div>

                <div className="bg-white p-6 rounded-3xl inline-block shadow-2xl shadow-primary/20">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.href + '?ar=true')}`} 
                    alt="AR QR Code"
                    className="w-48 h-48"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <Camera size={20} className="text-primary mx-auto mb-2" />
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Real-time</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <Sparkles size={20} className="text-primary mx-auto mb-2" />
                    <p className="text-[10px] text-slate-500 uppercase font-bold">AI Overlays</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <Info size={20} className="text-primary mx-auto mb-2" />
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Interactive</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        >
          {isChatOpen ? <X size={24} /> : <BrainCircuit size={28} />}
        </button>
      </div>
    </div>
  );
}

function getIcon(id: string) {
  switch(id) {
    case 'transport': return <Navigation size={20} />;
    case 'tourism': return <Palmtree size={20} />;
    case 'safety': return <ShieldAlert size={20} />;
    case 'ecology': return <Leaf size={20} />;
    case 'energy': return <Zap size={20} />;
    default: return <Activity size={20} />;
  }
}

function getTransportIcon(id: string) {
  switch(id) {
    case 'car': return <Car size={16} />;
    case 'taxi': return <Car size={16} className="text-amber-500" />;
    case 'bus': return <Bus size={16} />;
    case 'trolleybus': return <Trolleybus size={16} />;
    case 'train': return <Train size={16} />;
    case 'metro': return <Activity size={16} />;
    default: return <Car size={16} />;
  }
}

function NavItem({ active, onClick, icon, label, description }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, description: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex flex-col items-start gap-1 px-4 py-3 rounded-xl transition-all duration-200 text-left",
        active 
          ? "bg-primary/10 text-primary shadow-sm" 
          : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
      )}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-bold text-sm">{label}</span>
      </div>
      <p className={cn(
        "text-[10px] leading-tight ml-8",
        active ? "text-primary/70" : "text-slate-400 dark:text-slate-500"
      )}>
        {description}
      </p>
    </button>
  );
}

interface KPICardProps {
  metric: CityMetric;
}

function KPICard({ metric }: KPICardProps) {
  const TrendIcon = metric.trend === 'up' ? TrendingUp : metric.trend === 'down' ? TrendingDown : Minus;
  
  return (
    <motion.div whileHover={{ y: -4 }} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          {getIcon(metric.category)}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
          metric.trend === 'up' ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400" : 
          metric.trend === 'down' ? "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400" : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
        )}>
          <TrendIcon size={14} />
          {metric.trend === 'up' ? '+2.4%' : metric.trend === 'down' ? '-1.2%' : '0%'}
        </div>
      </div>
      <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{metric.name}</p>
      <div className="flex items-baseline gap-1">
        <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{metric.value}</h4>
        <span className="text-slate-400 dark:text-slate-500 text-sm font-medium">{metric.unit}</span>
      </div>
      <div className="mt-4 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${metric.value}%` }} className={cn(
          "h-full rounded-full",
          metric.status === 'normal' ? "bg-primary" : metric.status === 'warning' ? "bg-amber-500" : "bg-rose-500"
        )} />
      </div>
    </motion.div>
  );
}

interface AnomalyItemProps {
  anomaly: CityAnomaly;
}

function AnomalyItem({ anomaly }: AnomalyItemProps) {
  return (
    <div className={cn(
      "p-4 rounded-xl border-l-4 shadow-sm",
      anomaly.priority === 'high' ? "bg-rose-50 dark:bg-rose-900/20 border-rose-500" : 
      anomaly.priority === 'medium' ? "bg-amber-50 dark:bg-amber-900/20 border-amber-500" : "bg-blue-50 dark:bg-blue-900/20 border-blue-500"
    )}>
      <div className="flex justify-between items-start mb-1">
        <h4 className={cn(
          "font-bold text-sm",
          anomaly.priority === 'high' ? "text-rose-900 dark:text-rose-200" : 
          anomaly.priority === 'medium' ? "text-amber-900 dark:text-amber-200" : "text-blue-900 dark:text-blue-200"
        )}>{anomaly.title}</h4>
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">{anomaly.timestamp}</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-2">{anomaly.description}</p>
      <div className="flex items-center gap-2">
        <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 rounded",
          anomaly.priority === 'high' ? "bg-rose-200 dark:bg-rose-800 text-rose-700 dark:text-rose-100" : 
          anomaly.priority === 'medium' ? "bg-amber-200 dark:bg-amber-800 text-amber-700 dark:text-amber-100" : "bg-blue-200 dark:bg-blue-800 text-blue-700 dark:text-blue-100"
        )}>{anomaly.priority}</span>
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">{anomaly.category}</span>
      </div>
    </div>
  );
}

function StatRow({ label, value, trend }: { label: string, value: string, trend: 'up' | 'down' | 'stable' }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-slate-900 dark:text-white">{value}</span>
        {trend === 'up' && <TrendingUp size={14} className="text-emerald-500" />}
        {trend === 'down' && <TrendingDown size={14} className="text-rose-500" />}
        {trend === 'stable' && <Minus size={14} className="text-slate-400 dark:text-slate-600" />}
      </div>
    </div>
  );
}

function EventCard({ title, date, location, category }: { title: string, date: string, location: string, category: string }) {
  return (
    <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-primary/10 text-primary rounded">{category}</span>
        <span className="text-[10px] font-bold text-slate-400">{date}</span>
      </div>
      <h4 className="font-bold text-sm mb-1">{title}</h4>
      <p className="text-xs text-slate-500">{location}</p>
    </div>
  );
}
