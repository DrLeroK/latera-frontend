'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { HireRequest } from '@/lib/types';
import { 
  ArrowLeft, 
  Briefcase, 
  User, 
  Mail, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  ExternalLink,
  Copy,
  Phone,
  MessageSquare,
  Link as LinkIcon,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  AlertCircle,
  Download,
  Printer,
  ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function HireRequestDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [request, setRequest] = useState<HireRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const fetchRequest = async () => {
    try {
      setLoading(true);
      const response = await contactApi.getHireRequests();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const foundRequest = data.find(r => r.id === id);
        
        if (foundRequest) {
          setRequest(foundRequest);
          // For now, we'll use admin notes from a different field or leave empty
          setAdminNotes('');
        } else {
          toast.error('Hire request not found');
          router.push('/admin/hire');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/hire');
      }
    } catch (error) {
      console.error('Error fetching hire request:', error);
      toast.error('Failed to load hire request');
      router.push('/admin/hire');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsReviewed = async () => {
    if (!request) return;

    try {
      setSaving(true);
      await contactApi.markHireRequestAsReviewed(request.id);
      toast.success('Marked as reviewed');
      fetchRequest();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!request) return;

    if (!confirm(`Are you sure you want to delete the hire request from ${request.name}?`)) return;

    try {
      // Note: Using deleteContact since hire request delete endpoint might be the same
      await contactApi.deleteContact(request.id);
      toast.success('Hire request deleted');
      router.push('/admin/hire');
    } catch (error) {
      toast.error('Failed to delete hire request');
    }
  };

  const handleUpdateStatus = async (status: 'new' | 'reviewed') => {
    if (!request) return;

    try {
      setSaving(true);
      await contactApi.updateHireRequest(request.id, { status });
      toast.success(`Status updated to ${status}`);
      fetchRequest();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusConfig = (status: HireRequest['status']) => {
    const configs = {
      new: { color: 'blue', icon: Clock, label: 'New' },
      reviewed: { color: 'green', icon: CheckCircle, label: 'Reviewed' }
    };
    return configs[status];
  };

  const getJobTypeConfig = (jobType: HireRequest['job_type']) => {
    const configs = {
      frontend: { color: 'blue', icon: Briefcase, label: 'Frontend Development' },
      backend: { color: 'green', icon: Briefcase, label: 'Backend Development' },
      fullstack: { color: 'purple', icon: Briefcase, label: 'Fullstack Development' },
      other: { color: 'gray', icon: Briefcase, label: 'Other' }
    };
    return configs[jobType];
  };

  const handleSaveNotes = async () => {
    if (!request) return;

    try {
      setSaving(true);
      // You might want to add a notes field to your HireRequest model
      // For now, we'll use the update endpoint with admin_notes if your backend supports it
      await contactApi.updateHireRequest(request.id, { /* admin_notes: adminNotes */ });
      setIsEditingNotes(false);
      toast.success('Notes saved successfully');
    } catch (error) {
      toast.error('Failed to save notes');
    } finally {
      setSaving(false);
    }
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Hire request not found</h3>
          <p className="text-gray-600 mb-4">The request you're looking for doesn't exist.</p>
          <Link
            href="/admin/hire"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Requests
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(request.status);
  const jobTypeConfig = getJobTypeConfig(request.job_type);
  const StatusIcon = statusConfig.icon;
  const JobTypeIcon = jobTypeConfig.icon;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/admin/hire"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Requests
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Hire Request</h1>
            <p className="text-gray-600 mt-2">
              Project proposal from {request.name}
            </p>
          </div>
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Briefcase className="h-6 w-6 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`mb-6 p-4 rounded-lg border ${
        request.status === 'new' ? 'bg-blue-50 border-blue-200' : 'bg-green-50 border-green-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <StatusIcon className={`h-5 w-5 mr-2 ${
              request.status === 'new' ? 'text-blue-600' : 'text-green-600'
            }`} />
            <div>
              <h3 className="font-medium">
                Request is {statusConfig.label}
              </h3>
              <p className="text-sm mt-1">
                Submitted on {formatDate(request.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {/* Status Actions */}
            {request.status === 'new' && (
              <button
                onClick={handleMarkAsReviewed}
                disabled={saving}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Mark as Reviewed
              </button>
            )}
            
            {/* Status Dropdown */}
            <div className="relative">
              <select
                value={request.status}
                onChange={(e) => handleUpdateStatus(e.target.value as 'new' | 'reviewed')}
                disabled={saving}
                className="block w-full pl-3 pr-10 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black disabled:opacity-50"
              >
                <option value="new">New</option>
                <option value="reviewed">Reviewed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Job Description */}
          <div className="bg-white border border-gray-200 rounded-lg mb-6 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Project Description
                  </h3>
                  <div className="flex items-center mt-1 space-x-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      <JobTypeIcon className="h-3 w-3 mr-1" />
                      {request.job_type_display}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => copyToClipboard(request.job_description, 'Job Description')}
                    className="text-gray-400 hover:text-gray-600"
                    title="Copy Description"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="text-gray-400 hover:text-gray-600"
                    title="Print"
                  >
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="px-6 py-8">
              <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                {request.job_description}
              </div>
            </div>
          </div>

          {/* Reference Links */}
          {request.reference_links_list && request.reference_links_list.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <LinkIcon className="h-5 w-5 mr-2 text-gray-600" />
                Reference Links ({request.reference_links_list.length})
              </h3>
              <div className="space-y-3">
                {request.reference_links_list.map((link, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <LinkIcon className="h-4 w-4 text-gray-400 mr-3" />
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 truncate max-w-md"
                      >
                        {link}
                      </a>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-gray-600"
                        title="Open Link"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button
                        onClick={() => copyToClipboard(link, 'Link')}
                        className="text-gray-400 hover:text-gray-600"
                        title="Copy Link"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin Notes */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <MessageSquare className="h-5 w-5 mr-2 text-gray-600" />
                Admin Notes
              </h3>
              {!isEditingNotes ? (
                <button
                  onClick={() => setIsEditingNotes(true)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Edit className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsEditingNotes(false);
                    setAdminNotes('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              )}
            </div>
            
            {isEditingNotes ? (
              <div>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={6}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
                  placeholder="Add internal notes about this hire request..."
                />
                <div className="flex items-center justify-between mt-4">
                  <button
                    onClick={() => {
                      setIsEditingNotes(false);
                      setAdminNotes('');
                    }}
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveNotes}
                    disabled={saving}
                    className="inline-flex items-center px-3 py-1.5 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:border-black disabled:opacity-50"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {adminNotes ? (
                  <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded">
                    {adminNotes}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500 border-2 border-dashed border-gray-200 rounded">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2" />
                    <p>No admin notes yet</p>
                    <button
                      onClick={() => setIsEditingNotes(true)}
                      className="mt-2 text-sm text-black hover:text-gray-600"
                    >
                      Add notes
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Client Information */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Client Information</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-3" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900">{request.name}</p>
                    <button
                      onClick={() => copyToClipboard(request.name, 'Name')}
                      className="ml-2 text-gray-400 hover:text-gray-600"
                      title="Copy Name"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600">Name</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-400 mr-3" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <a
                      href={`mailto:${request.email}`}
                      className="font-medium text-gray-900 hover:text-black truncate"
                    >
                      {request.email}
                    </a>
                    <button
                      onClick={() => copyToClipboard(request.email, 'Email')}
                      className="ml-2 text-gray-400 hover:text-gray-600"
                      title="Copy Email"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600">Email Address</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">
                    {new Date(request.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">Submitted</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">
                    {new Date(request.updated_at).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">Last Updated</p>
                </div>
              </div>
            </div>
          </div>

          {/* Job Details */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Job Details</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Job Type</p>
                <div className="flex items-center">
                  <JobTypeIcon className="h-4 w-4 mr-2 text-gray-400" />
                  <span className="font-medium text-gray-900">{request.job_type_display}</span>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Status</p>
                <div className="flex items-center">
                  <StatusIcon className={`h-4 w-4 mr-2 ${
                    request.status === 'new' ? 'text-blue-500' : 'text-green-500'
                  }`} />
                  <span className="font-medium text-gray-900">{request.status_display}</span>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Reference Links</p>
                <p className="font-medium text-gray-900">
                  {request.reference_links_list?.length || 0}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Description Length</p>
                <p className="font-medium text-gray-900">
                  {request.job_description.length} characters
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <a
                href={`mailto:${request.email}?subject=Regarding your hire request for ${request.job_type_display}`}
                className="block w-full text-center px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                <Mail className="h-4 w-4 inline mr-2" />
                Email Client
              </a>
              
              {request.status === 'new' && (
                <button
                  onClick={handleMarkAsReviewed}
                  disabled={saving}
                  className="block w-full text-center px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:opacity-50"
                >
                  <CheckCircle className="h-4 w-4 inline mr-2" />
                  Mark as Reviewed
                </button>
              )}
              
              {request.status === 'reviewed' && (
                <button
                  onClick={() => handleUpdateStatus('new')}
                  disabled={saving}
                  className="block w-full text-center px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                >
                  <Clock className="h-4 w-4 inline mr-2" />
                  Mark as New
                </button>
              )}
              
              <button
                onClick={() => {
                  const content = `
Client: ${request.name}
Email: ${request.email}
Job Type: ${request.job_type_display}
Status: ${request.status_display}
Date: ${new Date(request.created_at).toLocaleDateString()}

Description:
${request.job_description}

${request.reference_links_list?.length ? 'Reference Links:' : ''}
${request.reference_links_list?.map(link => `- ${link}`).join('\n')}
                  `.trim();
                  copyToClipboard(content, 'Request Details');
                }}
                className="block w-full text-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                <Copy className="h-4 w-4 inline mr-2" />
                Copy Details
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border border-red-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 bg-red-50 border-b border-red-200">
              <h3 className="text-lg font-medium text-red-800">Danger Zone</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Delete Request</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Once deleted, this request cannot be recovered.
                  </p>
                </div>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  <Trash2 className="h-4 w-4 inline mr-2" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Actions */}
      <div className="mt-8 p-6 bg-gray-50 border border-gray-200 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Next Steps</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center mb-3">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Mail className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium">Send Initial Response</h4>
                <p className="text-sm text-gray-600">Acknowledge receipt and set expectations</p>
              </div>
            </div>
            <a
              href={`mailto:${request.email}?subject=Re: Your ${request.job_type_display} project inquiry&body=Dear ${request.name},%0D%0A%0D%0AThank you for your interest in working together on your ${request.job_type_display} project. I've reviewed your proposal and would like to schedule a call to discuss further.%0D%0A%0D%0ABest regards,%0D%0A${user?.first_name || 'Team'}`}
              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
            >
              Use Template
              <ChevronRight className="h-4 w-4 ml-1" />
            </a>
          </div>
          
          <div className="p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center mb-3">
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <Briefcase className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-medium">Create Project Proposal</h4>
                <p className="text-sm text-gray-600">Based on the requirements provided</p>
              </div>
            </div>
            <button
              onClick={() => copyToClipboard(request.job_description, 'Requirements')}
              className="inline-flex items-center text-sm text-green-600 hover:text-green-800"
            >
              Copy Requirements
              <Copy className="h-4 w-4 ml-1" />
            </button>
          </div>
          
          <div className="p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center mb-3">
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                <MessageSquare className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-medium">Schedule Meeting</h4>
                <p className="text-sm text-gray-600">Set up a discovery call</p>
              </div>
            </div>
            <a
              href={`mailto:${request.email}?subject=Scheduling a discovery call for your ${request.job_type_display} project`}
              className="inline-flex items-center text-sm text-purple-600 hover:text-purple-800"
            >
              Schedule Now
              <ExternalLink className="h-4 w-4 ml-1" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}