import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Clock, CheckCircle, AlertCircle, MessageSquare } from 'lucide-react';
import { analyticsAPI, AnalyticsData, TicketTrend, AgentPerformance, SystemHealth } from '../services/api';

const Analytics: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<AnalyticsData | null>(null);
  const [ticketTrends, setTicketTrends] = useState<TicketTrend[]>([]);
  const [agentPerformance, setAgentPerformance] = useState<AgentPerformance[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');

  useEffect(() => {
    fetchAnalyticsData();
  }, [selectedPeriod]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [dashboard, trends, agents, health] = await Promise.all([
        analyticsAPI.getDashboard(),
        analyticsAPI.getTicketTrends(selectedPeriod),
        analyticsAPI.getAgentPerformance(),
        analyticsAPI.getSystemHealth()
      ]);

      setDashboardData(dashboard);
      setTicketTrends(trends);
      setAgentPerformance(agents);
      setSystemHealth(health);
    } catch (err) {
      setError('Failed to load analytics data');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Transform data for charts
  const performanceData = ticketTrends.map(trend => ({
    name: new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    tickets: trend.count,
    resolved: trend.count // This would need separate resolved data from backend
  }));

  const teamPerformance = agentPerformance.map(agent => ({
    name: `${agent.assignedTo.firstName} ${agent.assignedTo.lastName}`,
    tickets: agent.totalTickets,
    resolved: agent.resolvedTickets,
    satisfaction: 4.5 // Mock satisfaction score - would need separate data from backend
  }));

  const categoryData = dashboardData?.tickets.byStatus.map((status, index) => ({
    name: status.status,
    value: status.count,
    color: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'][index] || '#6B7280'
  })) || [];

  const responseTimeData = [
    { time: '<1h', count: 45, percentage: 30 },
    { time: '1-4h', count: 60, percentage: 40 },
    { time: '4-24h', count: 30, percentage: 20 },
    { time: '>24h', count: 15, percentage: 10 }
  ];

  const totalTickets = systemHealth?.tickets.total || 0;
  const resolvedTickets = dashboardData?.tickets.byStatus.find(s => s.status === 'resolved')?.count || 0;
  const resolutionRate = totalTickets > 0 ? ((resolvedTickets / totalTickets) * 100).toFixed(1) : '0.0';
  const avgResolutionTime = agentPerformance.length > 0 
    ? (agentPerformance.reduce((sum, agent) => sum + agent.avgResolutionTime, 0) / agentPerformance.length).toFixed(1)
    : '0.0';

  const kpiCards = [
    {
      title: 'Ticket Resolution Rate',
      value: `${resolutionRate}%`,
      change: '+2.3%',
      icon: CheckCircle,
      color: 'bg-green-500',
      changeType: 'increase' as const
    },
    {
      title: 'Average Resolution Time',
      value: `${avgResolutionTime}h`,
      change: '-15%',
      icon: Clock,
      color: 'bg-blue-500',
      changeType: 'decrease' as const
    },
    {
      title: 'Total Tickets',
      value: totalTickets.toString(),
      change: '+12%',
      icon: TrendingUp,
      color: 'bg-purple-500',
      changeType: 'increase' as const
    },
    {
      title: 'Active Agents',
      value: agentPerformance.length.toString(),
      change: '+5%',
      icon: Users,
      color: 'bg-orange-500',
      changeType: 'increase' as const
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-2">⚠️</div>
          <p className="text-red-600">{error}</p>
          <button 
            onClick={fetchAnalyticsData}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex items-center space-x-4">
          <select 
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                <div className="flex items-center mt-2">
                  <span className={`text-sm font-medium ${
                    card.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {card.change}
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last period</span>
                </div>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ticket Volume Trend */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Volume Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="tickets" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="resolved" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Team Performance */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={teamPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="tickets" fill="#3B82F6" name="Tickets Handled" />
              <Bar dataKey="resolved" fill="#10B981" name="Tickets Resolved" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Response Time Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Response Time Distribution */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={responseTimeData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="count"
              >
                {responseTimeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={['#10B981', '#3B82F6', '#F59E0B', '#EF4444'][index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {responseTimeData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'][index] }}></div>
                  <span className="text-sm text-gray-600">{item.time}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-900">{item.count}</span>
                  <span className="text-sm text-gray-500">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Performance */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="avgTime" stroke="#EF4444" strokeWidth={2} name="Avg Resolution Time (h)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Health */}
      {systemHealth && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className={`text-3xl font-bold ${
                systemHealth.database === 'healthy' ? 'text-green-600' : 'text-red-600'
              }`}>
                {systemHealth.database === 'healthy' ? '✓' : '✗'}
              </div>
              <div className="text-sm text-gray-600">Database Status</div>
              <div className={`text-xs mt-1 ${
                systemHealth.database === 'healthy' ? 'text-green-600' : 'text-red-600'
              }`}>
                {systemHealth.database}
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{systemHealth.tickets.total}</div>
              <div className="text-sm text-gray-600">Total Tickets</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{systemHealth.tickets.open}</div>
              <div className="text-sm text-gray-600">Open Tickets</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{systemHealth.tickets.inProgress}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
          </div>
          <div className="mt-4 text-center text-xs text-gray-500">
            Last updated: {new Date(systemHealth.timestamp).toLocaleString()}
          </div>
        </div>
      )}

      {/* Detailed Metrics */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Distribution by Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {dashboardData?.tickets.byStatus.map((status, index) => (
            <div key={status.status} className="text-center">
              <div className={`text-3xl font-bold ${
                ['text-blue-600', 'text-green-600', 'text-yellow-600', 'text-red-600'][index] || 'text-gray-600'
              }`}>
                {status.count}
              </div>
              <div className="text-sm text-gray-600 capitalize">{status.status.replace('_', ' ')}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;