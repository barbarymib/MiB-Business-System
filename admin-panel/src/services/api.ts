import axios from 'axios';

// Configure axios defaults
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface AnalyticsData {
  tickets: {
    byStatus: Array<{ status: string; count: number }>;
    byPriority: Array<{ priority: string; count: number }>;
  };
  users: Array<{ role: string; count: number }>;
}

export interface TicketTrend {
  date: string;
  count: number;
}

export interface AgentPerformance {
  assignedTo: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  totalTickets: number;
  resolvedTickets: number;
  avgResolutionTime: number;
}

export interface SystemHealth {
  database: string;
  tickets: {
    total: number;
    open: number;
    inProgress: number;
  };
  timestamp: string;
}

export const analyticsAPI = {
  getDashboard: async (): Promise<AnalyticsData> => {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },

  getTicketTrends: async (period: string = '7d'): Promise<TicketTrend[]> => {
    const response = await api.get(`/analytics/tickets/trends?period=${period}`);
    return response.data;
  },

  getAgentPerformance: async (): Promise<AgentPerformance[]> => {
    const response = await api.get('/analytics/agents/performance');
    return response.data;
  },

  getSystemHealth: async (): Promise<SystemHealth> => {
    const response = await api.get('/analytics/system/health');
    return response.data;
  },
};

export default api;