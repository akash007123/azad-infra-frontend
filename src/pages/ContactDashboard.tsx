import { useState, useEffect } from 'react';
import { 
  Eye, Edit, Trash2, CheckCircle, Clock, AlertCircle, Search, Filter, 
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight, User, Mail, Phone, 
  Calendar, MessageSquare,  BarChart2, Activity, List 
} from 'lucide-react';
import Header2 from '@/components/layout/Header2';
import ContactCalendar from './ContactCalendar';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';

interface Contact {
  _id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: 'new' | 'in-progress' | 'resolved';
  createdAt: string;
}

// Add interface for ContactCalendar props
interface ContactCalendarProps {
  contacts: Contact[];
}

const ContactDashboard = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editedContact, setEditedContact] = useState<Contact | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/api/contact`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch contacts');
      }

      const data = await response.json();
      setContacts(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (contact: Contact) => {
    setEditedContact({ ...contact });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editedContact) return;

    setSaving(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/api/contact/${editedContact._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(editedContact),
      });

      if (!response.ok) {
        throw new Error('Failed to update contact');
      }

      setContacts(contacts.map(contact =>
        contact._id === editedContact._id ? editedContact : contact
      ));

      setIsEditModalOpen(false);
      setEditedContact(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update contact');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) {
      return;
    }

    setDeletingId(id);
    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/api/contact/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete contact');
      }

      setContacts(contacts.filter(contact => contact._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete contact');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusColor = (status: Contact['status']) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: Contact['status']) => {
    switch (status) {
      case 'new':
        return <AlertCircle className="w-4 h-4" />;
      case 'in-progress':
        return <Clock className="w-4 h-4" />;
      case 'resolved':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  // Get last 5 contacts
  const lastFiveContacts = [...contacts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Calculate statistics
  const totalContacts = contacts.length;
  const newContacts = contacts.filter(c => c.status === 'new').length;
  const inProgressContacts = contacts.filter(c => c.status === 'in-progress').length;
  const resolvedContacts = contacts.filter(c => c.status === 'resolved').length;

  // Calculate service distribution
  const serviceDistribution = contacts.reduce((acc, contact) => {
    const service = contact.service || 'Other';
    acc[service] = (acc[service] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Prepare data for charts
  const statusData = [
    { name: 'New', value: newContacts, color: '#3b82f6' },
    { name: 'In Progress', value: inProgressContacts, color: '#f59e0b' },
    { name: 'Resolved', value: resolvedContacts, color: '#10b981' }
  ];

  // Prepare data for charts
  const getChartData = () => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      return date.toISOString().slice(0, 7); // Format: YYYY-MM
    }).reverse();

    return last6Months.map(month => {
      const monthContacts = contacts.filter(contact => 
        contact.createdAt.startsWith(month)
      );
      
      return {
        month: new Date(month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        total: monthContacts.length,
        new: monthContacts.filter(c => c.status === 'new').length,
        inProgress: monthContacts.filter(c => c.status === 'in-progress').length,
        resolved: monthContacts.filter(c => c.status === 'resolved').length
      };
    });
  };

  const getServiceDistribution = () => {
    const distribution = contacts.reduce((acc, contact) => {
      const service = contact.service || 'Other';
      acc[service] = (acc[service] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(distribution).map(([name, value]) => ({
      name,
      value,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`
    }));
  };

  const getHourlyDistribution = () => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    
    return hours.map(hour => {
      const hourContacts = contacts.filter(contact => {
        const contactHour = new Date(contact.createdAt).getHours();
        return contactHour === hour;
      });

      return {
        hour: `${hour}:00`,
        count: hourContacts.length,
        new: hourContacts.filter(c => c.status === 'new').length,
        inProgress: hourContacts.filter(c => c.status === 'in-progress').length,
        resolved: hourContacts.filter(c => c.status === 'resolved').length
      };
    });
  };

  // Add pagination calculations
  const totalPages = Math.ceil(contacts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentContacts = contacts.slice(startIndex, endIndex);

  // Add pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-business-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-800 p-4 rounded-md">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-business-900">
      <div className='mb-5'><Header2/></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Dashboard Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-business-700">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-business-500 text-business-600 dark:text-business-400 dark:border-business-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Dashboard
              </div>
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'contacts'
                  ? 'border-business-500 text-business-600 dark:text-business-400 dark:border-business-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <List className="w-5 h-5" />
                All Contacts
              </div>
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'calendar'
                  ? 'border-business-500 text-business-600 dark:text-business-400 dark:border-business-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Calendar
              </div>
            </button>
          </nav>
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Contacts</p>
                    <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{totalContacts}</p>
                  </div>
                  <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    <User className="w-6 h-6" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">New Contacts</p>
                    <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{newContacts}</p>
                  </div>
                  <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">In Progress</p>
                    <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{inProgressContacts}</p>
                  </div>
                  <div className="p-3 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Resolved</p>
                    <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{resolvedContacts}</p>
                  </div>
                  <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Trends Line Chart */}
              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">Monthly Trends</h3>
                  <LineChart className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getChartData()}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="total" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                        name="Total Contacts"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="new" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                        name="New"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="inProgress" 
                        stroke="#F59E0B" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                        name="In Progress"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="resolved" 
                        stroke="#6366F1" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                        name="Resolved"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Service Distribution Pie Chart */}
              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">Service Distribution</h3>
                  <PieChart className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getServiceDistribution()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getServiceDistribution().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Hourly Distribution Area Chart */}
              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">Hourly Distribution</h3>
                  <AreaChart className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getHourlyDistribution()}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                        </linearGradient>
                        <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                        </linearGradient>
                        <linearGradient id="colorInProgress" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.1}/>
                        </linearGradient>
                        <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366F1" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="count" 
                        stroke="#3B82F6" 
                        fillOpacity={1} 
                        fill="url(#colorTotal)" 
                        name="Total Contacts"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="new" 
                        stroke="#10B981" 
                        fillOpacity={1} 
                        fill="url(#colorNew)" 
                        name="New"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="inProgress" 
                        stroke="#F59E0B" 
                        fillOpacity={1} 
                        fill="url(#colorInProgress)" 
                        name="In Progress"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="resolved" 
                        stroke="#6366F1" 
                        fillOpacity={1} 
                        fill="url(#colorResolved)" 
                        name="Resolved"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Distribution Bar Chart */}
              <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">Status Distribution</h3>
                  <BarChart2 className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusData}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="#8884d8">
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Recent Contacts */}
            <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-business-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Recent Contacts</h3>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {lastFiveContacts.map(contact => (
                  <div key={contact._id} className="p-4 hover:bg-gray-50 dark:hover:bg-business-700/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-business-100 dark:bg-business-700 flex items-center justify-center">
                            <User className="h-5 w-5 text-business-600 dark:text-business-400" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{contact.name}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{contact.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(contact.status)}`}>
                          {getStatusIcon(contact.status)}
                          <span className="ml-1 capitalize">{contact.status}</span>
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedContact(contact);
                            setIsModalOpen(true);
                          }}
                          className="text-business-600 hover:text-business-900 dark:text-business-400 dark:hover:text-business-300 transition-colors"
                          title="View"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-business-700">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">All Contacts</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label htmlFor="itemsPerPage" className="text-sm text-gray-500 dark:text-gray-400">
                      Show:
                    </label>
                    <select
                      id="itemsPerPage"
                      value={itemsPerPage}
                      onChange={handleItemsPerPageChange}
                      className="block w-20 pl-3 pr-10 py-2 text-base border border-gray-300 dark:border-business-700 rounded-md leading-5 bg-white dark:bg-business-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-business-500 focus:border-business-500 dark:focus:ring-business-600 dark:focus:border-business-600"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                  </div>
                  <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search contacts..."
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-business-700 rounded-md leading-5 bg-white dark:bg-business-800 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-business-500 focus:border-business-500 dark:focus:ring-business-600 dark:focus:border-business-600"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-business-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Service
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-business-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {currentContacts.map((contact) => (
                    <tr key={contact._id} className="hover:bg-gray-50 dark:hover:bg-business-800/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {contact.name}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500 dark:text-gray-300">
                          {contact.email}
                        </div>
                        {contact.phone && (
                          <div className="text-sm text-gray-500 dark:text-gray-300">
                            {contact.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500 dark:text-gray-300 capitalize">
                          {contact.service}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(contact.status)}`}>
                          {getStatusIcon(contact.status)}
                          <span className="ml-1 capitalize">{contact.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {new Date(contact.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedContact(contact);
                              setIsModalOpen(true);
                            }}
                            className="text-business-600 hover:text-business-900 dark:text-business-400 dark:hover:text-business-300 transition-colors"
                            title="View"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEdit(contact)}
                            className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(contact._id)}
                            disabled={deletingId === contact._id}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-200 dark:border-business-700 flex items-center justify-between">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-business-700 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-business-800 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-business-700 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-business-800 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(endIndex, contacts.length)}</span> of{' '}
                    <span className="font-medium">{contacts.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-business-700 bg-white dark:bg-business-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Previous</span>
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          currentPage === page
                            ? 'z-10 bg-business-50 dark:bg-business-700 border-business-500 dark:border-business-400 text-business-600 dark:text-business-300'
                            : 'bg-white dark:bg-business-800 border-gray-300 dark:border-business-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-business-700 bg-white dark:bg-business-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Next</span>
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-6">
            <ContactCalendar contacts={contacts} />
          </div>
        )}
      </div>

      {/* Contact Detail Modal */}
      {isModalOpen && selectedContact && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-business-900 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-business-700">
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-business-600 to-business-400 bg-clip-text text-transparent">
                Contact Details
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Name</label>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{selectedContact.name}</p>
                </div>
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Email</label>
                  <p className="text-lg text-gray-900 dark:text-white">{selectedContact.email}</p>
                </div>
                {selectedContact.phone && (
                  <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Phone</label>
                    <p className="text-lg text-gray-900 dark:text-white">{selectedContact.phone}</p>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Service</label>
                  <p className="text-lg capitalize text-gray-900 dark:text-white">{selectedContact.service}</p>
                </div>
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                  <span 
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedContact.status)}`}>
                    {getStatusIcon(selectedContact.status)}
                    <span className="ml-1 capitalize">{selectedContact.status}</span>
                  </span>
                </div>
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Date</label>
                  <p className="text-lg text-gray-900 dark:text-white">{new Date(selectedContact.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="md:col-span-2">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Message</label>
                  <div className="bg-white dark:bg-business-900 p-4 rounded-lg border border-gray-200 dark:border-business-700">
                    <p className="whitespace-pre-wrap leading-relaxed text-gray-900 dark:text-white">{selectedContact.message}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 bg-gray-200 dark:bg-business-700 rounded-lg hover:bg-gray-300 dark:hover:bg-business-600 transition-colors"
              >
                Close
              </button>
              {/* <button
                className="px-6 py-2 bg-business-600 text-white rounded-lg hover:bg-business-700 transition-colors"
              >
                Mark as Resolved
              </button> */}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editedContact && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-business-900 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-business-700">
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-business-600 to-business-400 bg-clip-text text-transparent">
                Edit Contact
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input
                  type="text"
                  value={editedContact.name}
                  onChange={(e) => setEditedContact({...editedContact, name: e.target.value})}
                  className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-lg bg-white dark:bg-business-800 focus:ring-2 focus:ring-business-500 focus:border-business-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input
                  type="email"
                  value={editedContact.email}
                  onChange={(e) => setEditedContact({...editedContact, email: e.target.value})}
                  className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-lg bg-white dark:bg-business-800 focus:ring-2 focus:ring-business-500 focus:border-business-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                <input
                  type="tel"
                  value={editedContact.phone || ''}
                  onChange={(e) => setEditedContact({...editedContact, phone: e.target.value})}
                  className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-lg bg-white dark:bg-business-800 focus:ring-2 focus:ring-business-500 focus:border-business-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Service</label>
                <input
                  type="text"
                  value={editedContact.service}
                  onChange={(e) => setEditedContact({...editedContact, service: e.target.value})}
                  className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-lg bg-white dark:bg-business-800 focus:ring-2 focus:ring-business-500 focus:border-business-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select
                  value={editedContact.status}
                  onChange={(e) => setEditedContact({...editedContact, status: e.target.value as Contact['status']})}
                  className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-lg bg-white dark:bg-business-800 focus:ring-2 focus:ring-business-500 focus:border-business-500"
                >
                  <option value="new">New</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
                <textarea
                  value={editedContact.message}
                  onChange={(e) => setEditedContact({...editedContact, message: e.target.value})}
                  className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-lg bg-white dark:bg-business-800 focus:ring-2 focus:ring-business-500 focus:border-business-500"
                  rows={4}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-6 py-2 bg-gray-200 dark:bg-business-700 rounded-lg hover:bg-gray-300 dark:hover:bg-business-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                className="px-6 py-2 bg-business-600 text-white rounded-lg hover:bg-business-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactDashboard;