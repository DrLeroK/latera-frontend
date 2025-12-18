'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { ContactMessage } from '@/lib/types';
import { 
  Search, 
  Filter, 
  Mail, 
  Eye, 
  EyeOff, 
  Reply, 
  Archive, 
  Trash2,
  Clock,
  Calendar,
  ChevronRight,
  AlertCircle,
  User,
  Phone,
  MoreVertical,
  RefreshCw,
  CheckCircle,
  XCircle,
  Menu,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

type ContactStatus = 'new' | 'read' | 'replied' | 'spam' | 'archived' | 'all';
type SortField = 'created_at' | 'name' | 'status';
type SortOrder = 'asc' | 'desc';

export default function ContactListPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<ContactMessage[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContactStatus>('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);
  const [sortConfig, setSortConfig] = useState<{ field: SortField; order: SortOrder }>({
    field: 'created_at',
    order: 'desc'
  });
  const [bulkAction, setBulkAction] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {};
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      if (dateRange.start) {
        params.start_date = dateRange.start;
      }
      
      if (dateRange.end) {
        params.end_date = dateRange.end;
      }
      
      // Add ordering
      params.ordering = sortConfig.order === 'desc' ? `-${sortConfig.field}` : sortConfig.field;
      
      const response = await contactApi.getContacts(params);
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setContacts(data);
        setFilteredContacts(data);
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error fetching contacts:', error);
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateRange, sortConfig]);

  useEffect(() => {
    if (user && (user.is_superuser || user.is_owner)) {
      fetchContacts();
    }
  }, [user, fetchContacts]);

  // Apply search filter
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredContacts(contacts);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = contacts.filter(contact =>
      contact.name.toLowerCase().includes(term) ||
      contact.email.toLowerCase().includes(term) ||
      contact.subject.toLowerCase().includes(term) ||
      contact.message.toLowerCase().includes(term)
    );
    
    setFilteredContacts(filtered);
  }, [searchTerm, contacts]);

  const handleSort = (field: SortField) => {
    setSortConfig(prev => ({
      field,
      order: prev.field === field && prev.order === 'desc' ? 'asc' : 'desc'
    }));
  };

  const handleSelectContact = (id: number) => {
    setSelectedContacts(prev =>
      prev.includes(id) ? prev.filter(contactId => contactId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedContacts.length === filteredContacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(filteredContacts.map(contact => contact.id));
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedContacts.length === 0) return;

    const actions = {
      'mark-read': (id: number) => contactApi.markContactAsRead(id),
      'mark-replied': (id: number) => contactApi.markContactAsReplied(id),
      'mark-spam': (id: number) => contactApi.updateContact(id, { status: 'spam' }),
      'mark-archived': (id: number) => contactApi.updateContact(id, { status: 'archived' }),
      'delete': (id: number) => contactApi.deleteContact(id)
    };

    try {
      const promises = selectedContacts.map(id => actions[bulkAction as keyof typeof actions](id));
      await Promise.all(promises);
      
      toast.success(`Successfully performed bulk action on ${selectedContacts.length} contact(s)`);
      setSelectedContacts([]);
      setBulkAction('');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to perform bulk action');
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await contactApi.markContactAsRead(id);
      toast.success('Marked as read');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAsReplied = async (id: number) => {
    try {
      await contactApi.markContactAsReplied(id);
      toast.success('Marked as replied');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to mark as replied');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete the message from ${name}?`)) return;

    try {
      await contactApi.deleteContact(id);
      toast.success('Message deleted');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to delete message');
    }
  };

  const getStatusBadge = (status: ContactMessage['status']) => {
    const statusConfig = {
      new: { color: 'blue', icon: Clock, label: 'New' },
      read: { color: 'gray', icon: Eye, label: 'Read' },
      replied: { color: 'green', icon: Reply, label: 'Replied' },
      spam: { color: 'red', icon: XCircle, label: 'Spam' },
      archived: { color: 'yellow', icon: Archive, label: 'Archived' }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge color={config.color as any} className="inline-flex items-center gap-1">
        <Icon className="h-3 w-3" />
        <span className="hidden sm:inline">{config.label}</span>
        <span className="sm:hidden">{config.label.charAt(0)}</span>
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading && contacts.length === 0) {
    return (
      <div className="animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded mb-8"></div>
        <div className="h-96 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Contact Messages</h1>
            <p className="text-gray-600 mt-1 md:mt-2 text-sm md:text-base">
              Manage and respond to contact form submissions
            </p>
          </div>
          <div className="h-10 w-10 md:h-12 md:w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Mail className="h-5 w-5 md:h-6 md:w-6 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
              placeholder="Search messages..."
            />
          </div>

          {/* Filter Button */}
          <div className="flex items-center space-x-2 md:space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-3 py-2 md:px-4 md:py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Filter className="h-4 w-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">Filters</span>
              <span className="md:hidden">Filter</span>
            </button>
            
            <button
              onClick={fetchContacts}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-gray-200">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as ContactStatus)}
                  className="block w-full px-3 py-2 text-sm border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md text-gray-900"
                >
                  <option value="all" className="text-gray-900">All Statuses</option>
                  <option value="new" className="text-gray-900">New</option>
                  <option value="read" className="text-gray-900">Read</option>
                  <option value="replied" className="text-gray-900">Replied</option>
                  <option value="spam" className="text-gray-900">Spam</option>
                  <option value="archived" className="text-gray-900">Archived</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black text-sm text-gray-900"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Expanded Filters */}
        {showFilters && (
          <div className="hidden md:block mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as ContactStatus)}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md sm:text-sm text-gray-900"
                >
                  <option value="all" className="text-gray-900">All Statuses</option>
                  <option value="new" className="text-gray-900">New</option>
                  <option value="read" className="text-gray-900">Read</option>
                  <option value="replied" className="text-gray-900">Replied</option>
                  <option value="spam" className="text-gray-900">Spam</option>
                  <option value="archived" className="text-gray-900">Archived</option>
                </select>
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black sm:text-sm text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black sm:text-sm text-gray-900"
                />
              </div>
            </div>

            {/* Clear Filters */}
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setDateRange({ start: '', end: '' });
                }}
                className="text-sm text-gray-900 hover:text-black"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedContacts.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 md:p-4 mb-4 md:mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900">
                {selectedContacts.length} message(s) selected
              </span>
            </div>
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="block w-full md:w-48 px-3 py-2 text-sm border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md text-gray-900"
              >
                <option value="" className="text-gray-900">Bulk Actions</option>
                <option value="mark-read" className="text-gray-900">Mark as Read</option>
                <option value="mark-replied" className="text-gray-900">Mark as Replied</option>
                <option value="mark-spam" className="text-gray-900">Mark as Spam</option>
                <option value="mark-archived" className="text-gray-900">Archive</option>
                <option value="delete" className="text-gray-900">Delete</option>
              </select>
              <div className="flex gap-2">
                <button
                  onClick={handleBulkAction}
                  disabled={!bulkAction}
                  className="flex-1 md:flex-none px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply
                </button>
                <button
                  onClick={() => setSelectedContacts([])}
                  className="flex-1 md:flex-none px-3 py-2 text-sm text-gray-900 hover:text-black border border-gray-300 rounded-md"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messages Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {filteredContacts.length === 0 ? (
          <div className="text-center py-8 md:py-12">
            <Mail className="h-10 w-10 md:h-12 md:w-12 text-gray-400 mx-auto mb-3 md:mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No messages found</h3>
            <p className="text-gray-600 mb-4 text-sm md:text-base">
              {searchTerm || statusFilter !== 'all' || dateRange.start || dateRange.end
                ? 'Try adjusting your filters or search term'
                : 'No contact messages have been submitted yet.'}
            </p>
            {(searchTerm || statusFilter !== 'all' || dateRange.start || dateRange.end) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setDateRange({ start: '', end: '' });
                }}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="pl-3 pr-2 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={filteredContacts.length > 0 && selectedContacts.length === filteredContacts.length}
                      onChange={handleSelectAll}
                      className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                    />
                  </th>
                  <th scope="col" className="px-2 md:px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Sender
                  </th>
                  <th scope="col" className="px-2 md:px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider hidden md:table-cell">
                    Subject
                  </th>
                  <th 
                    scope="col" 
                    className="px-2 md:px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center">
                      <span className="hidden sm:inline">Status</span>
                      <span className="sm:hidden">Stat</span>
                      {sortConfig.field === 'status' && (
                        <span className="ml-1">
                          {sortConfig.order === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    scope="col" 
                    className="px-2 md:px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('created_at')}
                  >
                    <div className="flex items-center">
                      Date
                      {sortConfig.field === 'created_at' && (
                        <span className="ml-1">
                          {sortConfig.order === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th scope="col" className="relative px-2 md:px-3 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredContacts.map((contact) => (
                  <tr 
                    key={contact.id} 
                    className={`hover:bg-gray-50 ${contact.status === 'new' ? 'bg-blue-50' : ''}`}
                  >
                    <td className="pl-3 pr-2 py-3 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedContacts.includes(contact.id)}
                        onChange={() => handleSelectContact(contact.id)}
                        className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-2 md:px-3 py-3">
                      <div className="flex items-center">
                        <div className="h-8 w-8 md:h-10 md:w-10 flex-shrink-0 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
                        </div>
                        <div className="ml-2 md:ml-4">
                          <div className="text-sm font-medium text-gray-900 truncate max-w-[120px] md:max-w-none">
                            {contact.name}
                            {contact.status === 'new' && (
                              <span className="ml-1 md:ml-2 inline-flex items-center px-1.5 md:px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                New
                              </span>
                            )}
                          </div>
                          <div className="text-xs md:text-sm text-gray-500 truncate max-w-[120px] md:max-w-none">{contact.email}</div>
                          {contact.phone && (
                            <div className="text-xs text-gray-500 flex items-center mt-1">
                              <Phone className="h-3 w-3 mr-1" />
                              <span className="truncate max-w-[100px] md:max-w-none">{contact.phone}</span>
                            </div>
                          )}
                          <div className="md:hidden text-xs text-gray-600 truncate max-w-[150px] mt-1">
                            {contact.subject}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 md:px-3 py-3 hidden md:table-cell">
                      <div className="max-w-xs">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {contact.subject}
                        </div>
                        <div className="text-sm text-gray-500 truncate">
                          {contact.message.substring(0, 60)}...
                        </div>
                      </div>
                    </td>
                    <td className="px-2 md:px-3 py-3 whitespace-nowrap">
                      {getStatusBadge(contact.status)}
                    </td>
                    <td className="px-2 md:px-3 py-3 whitespace-nowrap text-xs md:text-sm text-gray-900">
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2 text-gray-400" />
                        {formatDate(contact.created_at)}
                      </div>
                    </td>
                    <td className="px-2 md:px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-1 md:space-x-2">
                        <Link
                          href={`/admin/contact/${contact.id}`}
                          className="text-gray-700 hover:text-black"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {contact.status !== 'read' && (
                          <button
                            onClick={() => handleMarkAsRead(contact.id)}
                            className="text-gray-600 hover:text-gray-900"
                            title="Mark as Read"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        )}
                        {!contact.is_replied && contact.status !== 'spam' && (
                          <button
                            onClick={() => handleMarkAsReplied(contact.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Mark as Replied"
                          >
                            <Reply className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(contact.id, contact.name)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      {filteredContacts.length > 0 && (
        <div className="mt-4 md:mt-6 text-sm text-gray-900">
          Showing {filteredContacts.length} of {contacts.length} messages
          {searchTerm && ` matching "${searchTerm}"`}
          {statusFilter !== 'all' && ` with status "${statusFilter}"`}
        </div>
      )}

      {/* Stats Cards - Moved to bottom */}
      <div className="mt-6 md:mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Total Messages</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900 mt-1 md:mt-2">{contacts.length}</p>
            </div>
            <Mail className="h-5 w-5 md:h-8 md:w-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">New Messages</p>
              <p className="text-xl md:text-2xl font-bold text-blue-600 mt-1 md:mt-2">
                {contacts.filter(c => c.status === 'new').length}
              </p>
            </div>
            <Clock className="h-5 w-5 md:h-8 md:w-8 text-blue-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Replied</p>
              <p className="text-xl md:text-2xl font-bold text-green-600 mt-1 md:mt-2">
                {contacts.filter(c => c.status === 'replied').length}
              </p>
            </div>
            <Reply className="h-5 w-5 md:h-8 md:w-8 text-green-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Unread</p>
              <p className="text-xl md:text-2xl font-bold text-yellow-600 mt-1 md:mt-2">
                {contacts.filter(c => !c.is_replied && c.status !== 'read').length}
              </p>
            </div>
            <EyeOff className="h-5 w-5 md:h-8 md:w-8 text-yellow-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

