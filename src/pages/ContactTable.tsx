import { useState, useEffect } from 'react';
import { Eye, Edit, Trash2, CheckCircle, Clock, AlertCircle, Search, Filter, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useLocation } from "react-router-dom";


interface Contact {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  status: 'new' | 'in-progress' | 'resolved';
  createdAt: string;
}

interface ContactTableProps {
  onEdit?: (contact: Contact) => void;
  onDelete?: (id: string) => void;
  onView?: (contact: Contact) => void;
  onStatusChange?: (id: string, status: Contact['status']) => void;
}

const ContactTable = ({ onEdit, onDelete, onView, onStatusChange }: ContactTableProps) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editedContact, setEditedContact] = useState<Contact | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Contact; direction: 'asc' | 'desc' } | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState<Contact['status'] | 'all'>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    let filtered = contacts;

    // Apply search filter
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.status.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(contact => contact.status === statusFilter);
    }

    // Apply service filter
    if (serviceFilter !== 'all') {
      filtered = filtered.filter(contact => contact.service === serviceFilter);
    }

    // Apply sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredContacts(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchTerm, contacts, sortConfig, statusFilter, serviceFilter]);

  // Pagination logic
  const totalItems = filteredContacts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredContacts.slice(indexOfFirstItem, indexOfLastItem);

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
      setFilteredContacts(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: keyof Contact) => {
    setSortConfig(current => ({
      key,
      direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortIcon = (key: keyof Contact) => {
    if (sortConfig?.key !== key) return null;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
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

      if (onEdit) {
        onEdit(editedContact);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update contact');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: Contact['status']) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/api/contact/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setContacts(contacts.map(contact => 
        contact._id === id ? { ...contact, status: newStatus } : contact
      ));

      if (onStatusChange) {
        onStatusChange(id, newStatus);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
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

      if (onDelete) {
        onDelete(id);
      }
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

  const uniqueServices = [...new Set(contacts.map(contact => contact.service))];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-business-900">
      <div className='mb-5 mt-4 container items-center'> 
        <Link to="/" className=" items-center">
          <div className="font-bold text-xl sm:text-2xl text-business-800 dark:text-white">
            <span className="text-business-500">Aazad</span> Infrastructure
          </div>
        </Link>
        </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-business-800 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 overflow-hidden mb-6">
          {/* Search and Filter Bar */}
          <div className="p-4 border-b border-gray-200 dark:border-business-700">
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative w-full sm:w-96">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search contacts..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-business-700 rounded-md leading-5 bg-white dark:bg-business-800 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-business-500 focus:border-business-500 dark:focus:ring-business-600 dark:focus:border-business-600"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-business-700 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-business-800 hover:bg-gray-50 dark:hover:bg-business-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-business-500"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                  </button>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-600 dark:text-gray-300">Total:</span>
                    <span className="font-medium text-business-600 dark:text-business-400">
                      {filteredContacts.length} {filteredContacts.length === 1 ? 'contact' : 'contacts'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Filter Options */}
              {showFilters && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-business-700/50 rounded-lg">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as Contact['status'] | 'all')}
                      className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-md bg-white dark:bg-business-800"
                    >
                      <option value="all">All Statuses</option>
                      <option value="new">New</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Service
                    </label>
                    <select
                      value={serviceFilter}
                      onChange={(e) => setServiceFilter(e.target.value)}
                      className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-md bg-white dark:bg-business-800"
                    >
                      <option value="all">All Services</option>
                      {uniqueServices.map(service => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Items per page
                    </label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1); // Reset to first page when changing items per page
                      }}
                      className="w-full p-2 border border-gray-300 dark:border-business-700 rounded-md bg-white dark:bg-business-800"
                    >
                      <option value="5">5</option>
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contacts Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-business-800">
                <tr>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-business-700"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-1">
                      Name
                      {getSortIcon('name')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-business-700"
                    onClick={() => handleSort('email')}
                  >
                    <div className="flex items-center gap-1">
                      Contact
                      {getSortIcon('email')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-business-700"
                    onClick={() => handleSort('service')}
                  >
                    <div className="flex items-center gap-1">
                      Service
                      {getSortIcon('service')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-business-700"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center gap-1">
                      Status
                      {getSortIcon('status')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-business-700"
                    onClick={() => handleSort('createdAt')}
                  >
                    <div className="flex items-center gap-1">
                      Date
                      {getSortIcon('createdAt')}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-business-900 divide-y divide-gray-200 dark:divide-gray-700">
                {currentItems.length > 0 ? (
                  currentItems.map((contact) => (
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
                        <select
                          value={contact.status}
                          onChange={(e) => handleStatusChange(contact._id, e.target.value as Contact['status'])}
                          className={`text-sm px-3 py-1 rounded-full ${getStatusColor(contact.status)} flex items-center gap-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-business-500`}
                        >
                          <option value="new">New</option>
                          <option value="in-progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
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
                              onView?.(contact);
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
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                      {searchTerm || statusFilter !== 'all' || serviceFilter !== 'all' 
                        ? 'No contacts match your filters' 
                        : 'No contacts available'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-business-700">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-business-700 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-business-800 hover:bg-gray-50 dark:hover:bg-business-700"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-business-700 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-business-800 hover:bg-gray-50 dark:hover:bg-business-700"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(indexOfLastItem, totalItems)}</span> of{' '}
                    <span className="font-medium">{totalItems}</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-business-700 bg-white dark:bg-business-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">First</span>
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      <ChevronLeft className="h-5 w-5 -ml-2" aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 border border-gray-300 dark:border-business-700 bg-white dark:bg-business-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Previous</span>
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    
                    {/* Page numbers */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          currentPage === page 
                            ? 'z-10 bg-business-50 dark:bg-business-700 border-business-500 dark:border-business-600 text-business-600 dark:text-business-200'
                            : 'bg-white dark:bg-business-800 border-gray-300 dark:border-business-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-2 py-2 border border-gray-300 dark:border-business-700 bg-white dark:bg-business-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Next</span>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-business-700 bg-white dark:bg-business-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-business-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Last</span>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      <ChevronRight className="h-5 w-5 -ml-2" aria-hidden="true" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* View Modal */}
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
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      selectedContact.status === 'new' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200' :
                      selectedContact.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200' :
                      'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                    }`}
                  >
                    {selectedContact.status}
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
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 bg-business-600 text-white rounded-lg hover:bg-business-700 transition-colors"
              >
                Close
              </button>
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

      <div className="container">
      </div>
    </div>
  );
};

export default ContactTable;