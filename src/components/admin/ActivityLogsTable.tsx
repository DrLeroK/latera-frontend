'use client';

import React, { useState } from 'react';
import {
  Activity,
  User,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Trash2,
  Eye,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Edit,
  Save,
  LogOut,
  LogIn,
  FileText,
  Folder,
  Briefcase,
  Mail,
  MessageSquare,
  Star,
  Code,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import type { ActivityLog } from '@/lib/types';

interface ActivityLogsTableProps {
  logs: ActivityLog[];
  loading: boolean;
  pagination: {
    count: number;
    next: string | null;
    previous: string | null;
    page: number;
    page_size: number;
  };
  onPageChange: (page: number) => void;
  onDelete: (id: number) => void;
  onClearOldLogs: (days: number) => void;
}

const ActionIcon = ({ action }: { action: string }) => {
  const icons: Record<string, React.ReactNode> = {
    create: <FileText className="h-4 w-4 text-green-500" />,
    update: <Edit className="h-4 w-4 text-blue-500" />,
    delete: <Trash2 className="h-4 w-4 text-red-500" />,
    user_login: <LogIn className="h-4 w-4 text-green-500" />,
    user_logout: <LogOut className="h-4 w-4 text-gray-500" />,
  };

  return icons[action] || <Activity className="h-4 w-4 text-gray-500" />;
};

const ModelIcon = ({ model }: { model: string }) => {
  const icons: Record<string, React.ReactNode> = {
    User: <User className="h-4 w-4 text-blue-500" />,
    Category: <Folder className="h-4 w-4 text-green-500" />,
    PortfolioProject: <Briefcase className="h-4 w-4 text-purple-500" />,
    Contact: <Mail className="h-4 w-4 text-yellow-500" />,
    BlogPost: <FileText className="h-4 w-4 text-indigo-500" />,
    Testimonial: <Star className="h-4 w-4 text-amber-500" />,
    HireRequest: <MessageSquare className="h-4 w-4 text-pink-500" />,
    ActivityLog: <Clock className="h-4 w-4 text-gray-500" />,
  };

  return icons[model] || <Code className="h-4 w-4 text-gray-500" />;
};

const StatusBadge = ({ action }: { action: string }) => {
  const styles: Record<string, string> = {
    create: 'bg-green-100 text-green-800',
    update: 'bg-blue-100 text-blue-800',
    delete: 'bg-red-100 text-red-800',
    user_login: 'bg-emerald-100 text-emerald-800',
    user_logout: 'bg-gray-100 text-gray-800',
  };

  const labels: Record<string, string> = {
    create: 'Created',
    update: 'Updated',
    delete: 'Deleted',
    user_login: 'Login',
    user_logout: 'Logout',
  };

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[action] || 'bg-gray-100 text-gray-800'}`}>
      {labels[action] || action}
    </span>
  );
};

export default function ActivityLogsTable({
  logs,
  loading,
  pagination,
  onPageChange,
  onDelete,
  onClearOldLogs,
}: ActivityLogsTableProps) {
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [daysToKeep, setDaysToKeep] = useState(30);
  const [expandedLogs, setExpandedLogs] = useState<number[]>([]);

  const handleViewDetails = (log: ActivityLog) => {
    setSelectedLog(log);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedLog(null);
  };

  const toggleExpandLog = (logId: number) => {
    setExpandedLogs(prev =>
      prev.includes(logId)
        ? prev.filter(id => id !== logId)
        : [...prev, logId]
    );
  };

  const totalPages = Math.ceil(pagination.count / pagination.page_size);

  if (loading) {
    return (
      <div className="py-8 sm:py-12">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4 mx-4 sm:mx-6"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="border-t border-gray-200 px-4 sm:px-6 py-4">
              <div className="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="py-8 sm:py-12 text-center">
        <Clock className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No activity logs found</h3>
        <p className="text-gray-600 px-4">Try adjusting your filters or check back later for new activity.</p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Card View */}
      <div className="sm:hidden space-y-4 p-4">
        {logs.map((log) => (
          <div key={log.id} className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 flex-shrink-0 bg-gray-100 rounded-full flex items-center justify-center">
                  <ActionIcon action={log.action} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      log.action === 'create' ? 'bg-green-100 text-green-800' :
                      log.action === 'update' ? 'bg-blue-100 text-blue-800' :
                      log.action === 'delete' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {log.action === 'create' ? 'Created' :
                       log.action === 'update' ? 'Updated' :
                       log.action === 'delete' ? 'Deleted' :
                       log.action}
                    </span>
                    <div className="flex items-center text-xs text-gray-600">
                      <ModelIcon model={log.model_name} />
                      <span className="ml-1">{log.model_name}</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-900 mt-1 truncate">
                    {log.description}
                  </div>
                </div>
              </div>
              <button
                onClick={() => toggleExpandLog(log.id)}
                className="text-gray-400 hover:text-gray-600"
              >
                {expandedLogs.includes(log.id) ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Collapsible content */}
            {expandedLogs.includes(log.id) && (
              <div className="mt-3 pt-3 border-t border-gray-200 space-y-3">
                {/* User Info */}
                <div className="flex items-center text-sm">
                  <User className="h-4 w-4 text-gray-400 mr-2" />
                  <div>
                    <div className="font-medium text-gray-900">
                      {log.user_name || 'Unknown User'}
                    </div>
                    <div className="text-gray-600">
                      {log.user_email || 'System'}
                    </div>
                  </div>
                </div>

                {/* Timestamp */}
                <div className="flex items-center text-sm">
                  <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                  <div>
                    <div className="text-gray-900">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </div>
                    <div className="text-gray-600">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                {/* IP Address */}
                {log.ip_address && (
                  <div className="text-sm">
                    <span className="text-gray-500">IP: </span>
                    <span className="font-medium text-gray-900">{log.ip_address}</span>
                  </div>
                )}

                {/* Object ID */}
                {log.object_id && (
                  <div className="text-sm">
                    <span className="text-gray-500">Object ID: </span>
                    <span className="font-medium text-gray-900">{log.object_id}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center space-x-4 pt-2">
                  <button
                    onClick={() => handleViewDetails(log)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onDelete(log.id)}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Model
                </th>
                <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  IP Address
                </th>
                <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <ActionIcon action={log.action} />
                      <div className="ml-3">
                        <StatusBadge action={log.action} />
                        <div className="text-xs text-gray-500 mt-1">{log.action_display}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="flex items-center">
                      {log.user_email ? (
                        <>
                          <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-gray-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {log.user_name || 'Unknown User'}
                            </div>
                            <div className="text-sm text-gray-500 truncate max-w-[150px]">
                              {log.user_email}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-gray-500 italic">System</div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <ModelIcon model={log.model_name} />
                      <span className="ml-2 text-sm font-medium text-gray-900">
                        {log.model_name}
                      </span>
                    </div>
                    {log.object_id && (
                      <div className="text-xs text-gray-500 mt-1">
                        ID: {log.object_id}
                      </div>
                    )}
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="text-sm text-gray-900 line-clamp-2">
                      {log.description}
                    </div>
                    {(log.old_value || log.new_value) && (
                      <button
                        onClick={() => handleViewDetails(log)}
                        className="text-xs text-blue-600 hover:text-blue-800 mt-1"
                      >
                        View changes
                      </button>
                    )}
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      <div>
                        <div>{new Date(log.timestamp).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {log.ip_address || 'N/A'}
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewDetails(log)}
                        className="text-gray-600 hover:text-black"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(log.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete Log"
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
      </div>

      {/* Pagination */}
      <div className="px-4 sm:px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-sm text-gray-700">
            Showing{' '}
            <span className="font-medium">
              {Math.min((pagination.page - 1) * pagination.page_size + 1, pagination.count)}
            </span>{' '}
            to{' '}
            <span className="font-medium">
              {Math.min(pagination.page * pagination.page_size, pagination.count)}
            </span>{' '}
            of <span className="font-medium">{pagination.count}</span> results
          </div>
          
          <div className="flex items-center justify-center space-x-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={!pagination.previous}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Previous</span>
              <span className="sm:hidden">Prev</span>
            </button>
            
            <div className="flex items-center space-x-1">
              <span className="text-sm text-gray-700 px-2">
                Page {pagination.page} of {totalPages}
              </span>
            </div>
            
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={!pagination.next}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="hidden sm:inline">Next</span>
              <span className="sm:hidden">Next</span>
              <ChevronRight className="h-4 w-4 ml-1" />
            </button>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="text-sm text-gray-600">
              Page size:
              <select
                value={pagination.page_size}
                onChange={(e) => onPageChange(1)}
                className="ml-2 border border-gray-300 rounded-md px-2 py-1 text-sm"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <button
              onClick={() => setShowClearDialog(true)}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Clear Old Logs
            </button>
          </div>
        </div>
      </div>

      {/* Log Details Modal */}
      {showDetails && selectedLog && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Activity Log Details</h3>
                <button
                  onClick={handleCloseDetails}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <span className="sr-only">Close</span>
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Info */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-2">Action Details</h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center mb-3">
                        <ActionIcon action={selectedLog.action} />
                        <div className="ml-3">
                          <StatusBadge action={selectedLog.action} />
                          <div className="text-sm text-gray-600 mt-1">
                            {selectedLog.action_display}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm">
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-500">Model:</span>
                          <span className="font-medium">{selectedLog.model_name}</span>
                        </div>
                        {selectedLog.object_id && (
                          <div className="flex justify-between mb-2">
                            <span className="text-gray-500">Object ID:</span>
                            <span className="font-medium">{selectedLog.object_id}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-500">Timestamp:</span>
                          <span className="font-medium">
                            {new Date(selectedLog.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-2">User Information</h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      {selectedLog.user_email ? (
                        <>
                          <div className="flex items-center mb-3">
                            <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                              <User className="h-5 w-5 text-gray-600" />
                            </div>
                            <div className="ml-3">
                              <div className="font-medium">{selectedLog.user_name}</div>
                              <div className="text-sm text-gray-600">{selectedLog.user_email}</div>
                            </div>
                          </div>
                          <div className="text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-500">IP Address:</span>
                              <span className="font-medium">{selectedLog.ip_address || 'N/A'}</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-4">
                          <AlertCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-600">System-generated action</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Description & Changes */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-2">Description</h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-900">{selectedLog.description}</p>
                    </div>
                  </div>
                  
                  {(selectedLog.old_value || selectedLog.new_value) && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500 mb-2">Changes</h4>
                      <div className="space-y-4">
                        {selectedLog.old_value && (
                          <div>
                            <div className="flex items-center mb-2">
                              <ChevronLeft className="h-4 w-4 text-red-500 mr-2" />
                              <span className="text-sm font-medium text-gray-700">Old Value</span>
                            </div>
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                              <pre className="text-sm text-red-800 whitespace-pre-wrap overflow-x-auto">
                                {typeof selectedLog.old_value === 'string' 
                                  ? selectedLog.old_value
                                  : JSON.stringify(selectedLog.old_value, null, 2)}
                              </pre>
                            </div>
                          </div>
                        )}
                        
                        {selectedLog.new_value && (
                          <div>
                            <div className="flex items-center mb-2">
                              <ChevronRight className="h-4 w-4 text-green-500 mr-2" />
                              <span className="text-sm font-medium text-gray-700">New Value</span>
                            </div>
                            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                              <pre className="text-sm text-green-800 whitespace-pre-wrap overflow-x-auto">
                                {typeof selectedLog.new_value === 'string'
                                  ? selectedLog.new_value
                                  : JSON.stringify(selectedLog.new_value, null, 2)}
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end">
                <button
                  type="button"
                  onClick={handleCloseDetails}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clear Old Logs Dialog */}
      {showClearDialog && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <AlertCircle className="h-6 w-6 text-red-500 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">Clear Old Logs</h3>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  This will permanently delete all activity logs older than the specified number of days.
                  This action cannot be undone.
                </p>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Delete logs older than (days):
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={daysToKeep}
                        onChange={(e) => setDaysToKeep(parseInt(e.target.value) || 30)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black sm:text-sm"
                      />
                      <span className="text-sm text-gray-500">days</span>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-yellow-400 mr-2 flex-shrink-0" />
                      <p className="text-sm text-yellow-700">
                        This will delete approximately {Math.round(pagination.count * (daysToKeep / 365))} logs.
                        Consider exporting logs before proceeding.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowClearDialog(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearOldLogs(daysToKeep);
                    setShowClearDialog(false);
                  }}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Delete Old Logs
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

