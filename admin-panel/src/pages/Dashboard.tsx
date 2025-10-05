import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Users, Ticket, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  totalUsers: number;
  activeUsers: number;
  avgResolutionTime: number;
  satisfactionRate: number;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalTickets: 245,
    openTickets: 32,
    inProgressTickets: 18,
    resolvedTickets: 195,
    totalUsers: 156,
    activeUsers: 89,
    avgResolutionTime: 2.4,
    satisfactionRate: 94
  });

  const [ticketTrend, setTicketTrend] = useState([
    { name: 'Jan', tickets: 45, resolved: 42 },
    { name: 'Feb', tickets: 52, resolved: 48 },
    { name: 'Mar', tickets: 38, resolved: 35 },
    { name: 'Apr', tickets: 61, resolved: 58 },
    { name: 'May', tickets: 55, resolved: 51 },
    { name: 'Jun', tickets: 67, resolved: 62 }
  ]);

  const [categoryData, setCategoryData] = useState([
    { name: 'Technical', value: 35, color: '#3B82F6' },
    { name: 'Billing', value: 25, color: '#10B981' },
    { name: 'General', value: 20, color: '#F59E0B' },
    { name: 'Feature Request', value: 20, color: '#EF4444' }
  ]);

  const statCards = [
    {
      title: 'Total Tickets',
      value: stats.totalTickets,
      change: '+12%',
      icon: Ticket,
      color: 'bg-blue-500',
      changeType: 'increase'
    },
    {
      title: 'Open Tickets',
      value: stats.openTickets,
      change: '-5%',
      icon: AlertCircle,
      color: 'bg-red-500',
      changeType: 'decrease'
    },
    {
      title: 'Active Users',
      value: stats.activeUsers,
      change: '+8%',
      icon: Users,
      color: 'bg-green-500',
      changeType: 'increase'
    },
    {
      title: 'Avg Resolution',
      value: `${stats.avgResolutionTime}h`,
      change: '-15%',
      icon: Clock,
      color: 'bg-purple-500',
      changeType: 'decrease'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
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
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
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
        {/* Ticket Trend Chart */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ticketTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="tickets" stroke="#3B82F6" strokeWidth={2} />
              <Line type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tickets by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {categoryData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          <button className="text-sm text-blue-600 hover:text-blue-800">View all</button>
        </div>
        <div className="space-y-4">
          {[
            { user: 'John Doe', action: 'created ticket #1234', time: '2 minutes ago', type: 'created' },
            { user: 'Jane Smith', action: 'resolved ticket #1233', time: '15 minutes ago', type: 'resolved' },
            { user: 'Mike Johnson', action: 'commented on ticket #1232', time: '1 hour ago', type: 'commented' },
            { user: 'Sarah Wilson', action: 'assigned ticket #1231', time: '2 hours ago', type: 'assigned' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">
                  <span className="font-medium">{activity.user}</span> {activity.action}
                </p>
                <p className="text-xs text-gray-500">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;