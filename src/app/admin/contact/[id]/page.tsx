'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { ContactMessage } from '@/lib/types';
import { 
  ArrowLeft, 
  Mail, 
  User, 
  Phone, 
  Calendar, 
  Clock, 
  Reply, 
  Eye, 
  Archive, 
  Trash2,
  Edit,
  Save,
  X,
  AlertCircle,
  Globe,
  MessageSquare,
  Paperclip,
  CheckCircle,
  XCircle,
  ExternalLink,
  Copy
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ContactDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [contact, setContact] = useState<ContactMessage | null>(null);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyForm, setReplyForm] = useState({
    subject: '',
    message: ''
  });

  useEffect(() => {
    fetchContact();
  }, [id]);

  const fetchContact = async () => {
    try {
      setLoading(true);
      const response = await contactApi.getContacts();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const foundContact = data.find(c => c.id === id);
        
        if (foundContact) {
          setContact(foundContact);
          setAdminNotes(foundContact.admin_notes || '');
        } else {
          toast.error('Contact message not found');
          router.push('/admin/contact');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/contact');
      }
    } catch (error) {
      console.error('Error fetching contact:', error);
      toast.error('Failed to load contact message');
      router.push('/admin/contact');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (status: ContactMessage['status']) => {
    if (!contact) return;

    try {
      setSaving(true);
      await contactApi.updateContact(contact.id, { status });
      toast.success(`Status updated to ${status}`);
      fetchContact();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!contact) return;

    try {
      setSaving(true);
      await contactApi.updateContact(contact.id, { admin_notes: adminNotes });
      setIsEditingNotes(false);
      toast.success('Notes saved successfully');
      fetchContact();
    } catch (error) {
      toast.error('Failed to save notes');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkAsRead = async () => {
    if (!contact) return;

    try {
      await contactApi.markContactAsRead(contact.id);
      toast.success('Marked as read');
      fetchContact();
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAsReplied = async () => {
    if (!contact) return;

    try {
      await contactApi.markContactAsReplied(contact.id);
      toast.success('Marked as replied');
      fetchContact();
    } catch (error) {
      toast.error('Failed to mark as replied');
    }
  };

  const handleDelete = async () => {
    if (!contact) return;

    if (!confirm(`Are you sure you want to delete the message from ${contact.name}?`)) return;

    try {
      await contactApi.deleteContact(contact.id);
      toast.success('Message deleted');
      router.push('/admin/contact');
    } catch (error) {
      toast.error('Failed to delete message');
    }
  };

  const handleSendReply = () => {
    if (!contact) return;

    // In a real application, you would integrate with an email service here
    // For now, we'll just simulate sending
    const mailtoLink = `mailto:${contact.email}?subject=${encodeURIComponent(replyForm.subject)}&body=${encodeURIComponent(replyForm.message)}`;
    window.open(mailtoLink, '_blank');
    
    // Mark as replied
    handleMarkAsReplied();
    setShowReplyForm(false);
    setReplyForm({ subject: '', message: '' });
    toast.success('Reply email opened in your email client');
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const getStatusConfig = (status: ContactMessage['status']) => {
    const configs = {
      new: { color: 'blue', icon: Clock, label: 'New' },
      read: { color: 'gray', icon: Eye, label: 'Read' },
      replied: { color: 'green', icon: CheckCircle, label: 'Replied' },
      spam: { color: 'red', icon: XCircle, label: 'Spam' },
      archived: { color: 'yellow', icon: Archive, label: 'Archived' }
    };
    return configs[status];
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

  if (!contact) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Contact message not found</h3>
          <p className="text-gray-600 mb-4">The message you're looking for doesn't exist.</p>
          <Link
            href="/admin/contact"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Messages
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(contact.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/admin/contact"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Messages
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Contact Message</h1>
            <p className="text-gray-600 mt-2">
              Details of message from {contact.name}
            </p>
          </div>
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Mail className="h-6 w-6 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`mb-6 p-4 rounded-lg border ${
        contact.status === 'new' ? 'bg-blue-50 border-blue-200' :
        contact.status === 'replied' ? 'bg-green-50 border-green-200' :
        contact.status === 'spam' ? 'bg-red-50 border-red-200' :
        'bg-gray-50 border-gray-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <StatusIcon className={`h-5 w-5 mr-2 ${
              contact.status === 'new' ? 'text-blue-600' :
              contact.status === 'replied' ? 'text-green-600' :
              contact.status === 'spam' ? 'text-red-600' :
              'text-gray-600'
            }`} />
            <div>
              <h3 className="font-medium">
                Message is {statusConfig.label}
                {contact.is_replied && contact.replied_at && (
                  <span className="ml-2 text-sm font-normal text-gray-600">
                    • Replied on {new Date(contact.replied_at).toLocaleDateString()}
                  </span>
                )}
              </h3>
              <p className="text-sm mt-1">
                Received on {formatDate(contact.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {/* Status Actions */}
            {contact.status !== 'read' && contact.status !== 'replied' && (
              <button
                onClick={handleMarkAsRead}
                disabled={saving}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
              >
                <Eye className="h-4 w-4 mr-1" />
                Mark as Read
              </button>
            )}
            {contact.status !== 'replied' && contact.status !== 'spam' && (
              <button
                onClick={handleMarkAsReplied}
                disabled={saving}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
              >
                <Reply className="h-4 w-4 mr-1" />
                Mark as Replied
              </button>
            )}
            
            {/* Status Dropdown */}
            <div className="relative">
              <select
                value={contact.status}
                onChange={(e) => handleUpdateStatus(e.target.value as ContactMessage['status'])}
                disabled={saving}
                className="block w-full pl-3 pr-10 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black disabled:opacity-50"
              >
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="spam">Spam</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Message Card */}
          <div className="bg-white border border-gray-200 rounded-lg mb-6 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">
                {contact.subject}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                From {contact.name} • {formatDate(contact.created_at)}
              </p>
            </div>
            
            <div className="px-6 py-8">
              <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                {contact.message}
              </div>
              
              {contact.ip_address && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Technical Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">IP Address</p>
                      <div className="flex items-center mt-1">
                        <Globe className="h-4 w-4 text-gray-400 mr-2" />
                        <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                          {contact.ip_address}
                        </code>
                        <button
                          onClick={() => copyToClipboard(contact.ip_address!, 'IP Address')}
                          className="ml-2 text-gray-400 hover:text-gray-600"
                          title="Copy IP Address"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    {contact.user_agent && (
                      <div>
                        <p className="text-sm text-gray-600">User Agent</p>
                        <p className="text-sm font-mono bg-gray-100 px-3 py-2 rounded mt-1 truncate">
                          {contact.user_agent.substring(0, 50)}...
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Reply Form */}
          {showReplyForm ? (
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Reply to {contact.name}</h3>
                <button
                  onClick={() => setShowReplyForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={replyForm.subject}
                    onChange={(e) => setReplyForm(prev => ({ ...prev, subject: e.target.value }))}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
                    placeholder={`Re: ${contact.subject}`}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    value={replyForm.message}
                    onChange={(e) => setReplyForm(prev => ({ ...prev, message: e.target.value }))}
                    rows={8}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
                    placeholder="Type your reply here..."
                  />
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setReplyForm({ subject: '', message: '' });
                      setShowReplyForm(false);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                  >
                    Cancel
                  </button>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => {
                        setReplyForm({
                          subject: `Re: ${contact.subject}`,
                          message: `Dear ${contact.name},\n\nThank you for your message.\n\nBest regards,\nThe Team`
                        });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                    >
                      Use Template
                    </button>
                    <button
                      onClick={handleSendReply}
                      disabled={!replyForm.message.trim()}
                      className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:opacity-50"
                    >
                      <ExternalLink className="h-4 w-4 inline mr-2" />
                      Open in Email Client
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <button
                onClick={() => {
                  setShowReplyForm(true);
                  setReplyForm({
                    subject: `Re: ${contact.subject}`,
                    message: `Dear ${contact.name},\n\nThank you for your message regarding "${contact.subject}".\n\n`
                  });
                }}
                className="inline-flex items-center px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
              >
                <Reply className="h-4 w-4 mr-2" />
                Reply to Message
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Sender Info */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Sender Information</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">{contact.name}</p>
                  <p className="text-sm text-gray-600">Name</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-400 mr-3" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <a
                      href={`mailto:${contact.email}`}
                      className="font-medium text-gray-900 hover:text-black truncate"
                    >
                      {contact.email}
                    </a>
                    <button
                      onClick={() => copyToClipboard(contact.email, 'Email')}
                      className="ml-2 text-gray-400 hover:text-gray-600 flex-shrink-0"
                      title="Copy Email"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600">Email Address</p>
                </div>
              </div>
              
              {contact.phone && (
                <div className="flex items-center">
                  <Phone className="h-5 w-5 text-gray-400 mr-3" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <a
                        href={`tel:${contact.phone}`}
                        className="font-medium text-gray-900 hover:text-black"
                      >
                        {contact.phone}
                      </a>
                      <button
                        onClick={() => copyToClipboard(contact.phone!, 'Phone Number')}
                        className="ml-2 text-gray-400 hover:text-gray-600 flex-shrink-0"
                        title="Copy Phone"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600">Phone Number</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">
                    {new Date(contact.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">Received</p>
                </div>
              </div>
              
              {contact.replied_at && (
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-400 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {new Date(contact.replied_at).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600">Replied</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Admin Notes */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Admin Notes</h3>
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
                    setAdminNotes(contact.admin_notes || '');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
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
                  placeholder="Add internal notes about this contact..."
                />
                <div className="flex items-center justify-between mt-4">
                  <button
                    onClick={() => {
                      setIsEditingNotes(false);
                      setAdminNotes(contact.admin_notes || '');
                    }}
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveNotes}
                    disabled={saving || adminNotes === contact.admin_notes}
                    className="inline-flex items-center px-3 py-1.5 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:border-black disabled:opacity-50"
                  >
                    <Save className="h-4 w-4 mr-1" />
                    Save Notes
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {contact.admin_notes ? (
                  <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded">
                    {contact.admin_notes}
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

          {/* Quick Actions */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {!contact.is_replied && contact.status !== 'spam' && (
                <button
                  onClick={handleMarkAsReplied}
                  disabled={saving}
                  className="w-full flex items-center justify-center px-4 py-2 border border-green-300 text-green-700 rounded-md hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:opacity-50"
                >
                  <Reply className="h-4 w-4 mr-2" />
                  Mark as Replied
                </button>
              )}
              
              {contact.status !== 'read' && (
                <button
                  onClick={handleMarkAsRead}
                  disabled={saving}
                  className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-black focus:border-black disabled:opacity-50"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Mark as Read
                </button>
              )}
              
              {contact.status !== 'archived' && (
                <button
                  onClick={() => handleUpdateStatus('archived')}
                  disabled={saving}
                  className="w-full flex items-center justify-center px-4 py-2 border border-yellow-300 text-yellow-700 rounded-md hover:bg-yellow-50 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:opacity-50"
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Archive Message
                </button>
              )}
              
              {contact.status !== 'spam' && (
                <button
                  onClick={() => handleUpdateStatus('spam')}
                  disabled={saving}
                  className="w-full flex items-center justify-center px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Mark as Spam
                </button>
              )}
              
              <button
                onClick={handleDelete}
                className="w-full flex items-center justify-center px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Message
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}