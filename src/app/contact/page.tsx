// app/contact/page.tsx
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Server,
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  Briefcase, 
  MessageSquare,
  CheckCircle,
  User,
  Calendar,
  Link as LinkIcon,
  Code,
  Globe,
  Shield
} from 'lucide-react';
import toast from 'react-hot-toast';
import { contactApi } from '@/lib/api';

export default function ContactPage() {
  const [activeTab, setActiveTab] = useState<'hire' | 'message'>('hire');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Hire Request Form State
  const [hireForm, setHireForm] = useState({
    name: '',
    email: '',
    job_description: '',
    job_type: 'fullstack' as 'frontend' | 'backend' | 'fullstack' | 'other',
    reference_links: ''
  });

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  // Hire Request Form Handler
  const handleHireSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await contactApi.submitHireRequest(hireForm);
      
      if (response.status === 201) {
        toast.success('Hire request submitted successfully!');
        setSuccess(true);
        setHireForm({
          name: '',
          email: '',
          job_description: '',
          job_type: 'fullstack',
          reference_links: ''
        });
        
        // Switch to contact tab after success
        setTimeout(() => {
          setActiveTab('message');
          setSuccess(false);
        }, 3000);
      } else {
        toast.error(response.error || 'Failed to submit hire request');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
      console.error('Hire request error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Contact Form Handler
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await contactApi.submitContact(contactForm);
      
      if (response.status === 201) {
        toast.success('Message sent successfully!');
        setSuccess(true);
        setContactForm({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      } else {
        toast.error(response.error || 'Failed to send message');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
      console.error('Contact form error:', error);
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email',
      value: 'lateradrj94@gmail.com',
      link: 'mailto:lateradrj94@gmail.com',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Phone,
      title: 'Phone',
      value: '+251 969 456 482',
      link: 'tel:+251969456482',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: MapPin,
      title: 'Location',
      value: 'Addis Ababa, Ethiopia',
      color: 'from-red-500 to-rose-500'
    },
    {
      icon: Clock,
      title: 'Response Time',
      value: 'Within 24 hours',
      color: 'from-purple-500 to-pink-500'
    }
  ];

  const jobTypes = [
    { value: 'frontend', label: 'Frontend Development', icon: Code },
    { value: 'backend', label: 'Backend Development', icon: Server },
    { value: 'fullstack', label: 'Fullstack Development', icon: Globe },
    { value: 'other', label: 'Other Project', icon: Briefcase }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden bg-black">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-8">
              <MessageSquare className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white tracking-wide">GET IN TOUCH</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-2xl">
                Let's Work Together
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 max-w-3xl mx-auto font-medium">
              Have a project in mind? Let's discuss how we can bring your vision to life
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left Column - Contact Info */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                {/* Contact Information Cards */}
                <div className="space-y-6">
                  {contactInfo.map((info, index) => {
                    const Icon = info.icon;
                    return (
                      <motion.div
                        key={info.title}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className={`bg-gradient-to-br ${info.color} rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-shadow duration-300`}
                      >
                        <div className="flex items-start space-x-4">
                          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <Icon className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold opacity-90 mb-1">{info.title}</h3>
                            {info.link ? (
                              <a 
                                href={info.link} 
                                className="text-lg font-bold hover:opacity-90 transition-opacity"
                              >
                                {info.value}
                              </a>
                            ) : (
                              <p className="text-lg font-bold">{info.value}</p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Why Choose Me */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="mt-8 bg-white rounded-2xl p-6 border border-gray-200 shadow-lg"
                >
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-500" />
                    Why Work With Me
                  </h3>
                  <ul className="space-y-3">
                    {[
                      '8+ Years Experience',
                      'Full-Stack Expertise',
                      'Clean & Maintainable Code',
                      'Timely Delivery',
                      'Ongoing Support',
                      'Competitive Pricing'
                    ].map((item, index) => (
                      <li key={index} className="flex items-center gap-3 text-gray-700">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </div>

            {/* Right Column - Forms */}
            <div className="lg:col-span-2">
              {/* Form Tabs */}
              <div className="mb-8">
                <div className="flex space-x-4 border-b border-gray-200">
                  <button
                    onClick={() => setActiveTab('hire')}
                    className={`px-6 py-3 font-medium text-lg relative ${
                      activeTab === 'hire'
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Briefcase className="h-5 w-5" />
                      Hire Request
                    </span>
                    {activeTab === 'hire' && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500"
                        initial={false}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('message')}
                    className={`px-6 py-3 font-medium text-lg relative ${
                      activeTab === 'message'
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Send Message
                    </span>
                    {activeTab === 'message' && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500"
                        initial={false}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                </div>
              </div>

              {/* Success Message */}
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-100 rounded-xl">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-green-900">Thank You!</h3>
                      <p className="text-green-700">
                        {activeTab === 'hire' 
                          ? 'Your hire request has been submitted. I\'ll get back to you within 24 hours.'
                          : 'Your message has been sent successfully. I\'ll respond as soon as possible.'
                        }
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Hire Request Form */}
              {activeTab === 'hire' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-8">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Let's Build Something Amazing
                      </h2>
                      <p className="text-gray-600">
                        Tell me about your project requirements and timeline
                      </p>
                    </div>

                    <form onSubmit={handleHireSubmit} className="space-y-6">
                      {/* Name & Email */}
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label htmlFor="hire-name" className="block text-sm font-medium text-gray-700 mb-2">
                            Your Name *
                          </label>
                          <input
                            type="text"
                            id="hire-name"
                            value={hireForm.name}
                            onChange={(e) => setHireForm({...hireForm, name: e.target.value})}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                            placeholder="John Doe"
                          />
                        </div>
                        <div>
                          <label htmlFor="hire-email" className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            id="hire-email"
                            value={hireForm.email}
                            onChange={(e) => setHireForm({...hireForm, email: e.target.value})}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                            placeholder="john@example.com"
                          />
                        </div>
                      </div>

                      {/* Job Type */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Project Type *
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {jobTypes.map((type) => {
                            const Icon = type.icon;
                            return (
                              <label
                                key={type.value}
                                className={`relative cursor-pointer ${
                                  hireForm.job_type === type.value
                                    ? 'ring-2 ring-blue-500'
                                    : 'hover:ring-1 hover:ring-gray-300'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="job_type"
                                  value={type.value}
                                  checked={hireForm.job_type === type.value}
                                  onChange={(e) => setHireForm({...hireForm, job_type: e.target.value as any})}
                                  className="sr-only"
                                />
                                <div className={`p-4 rounded-xl border ${
                                  hireForm.job_type === type.value
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                                }`}>
                                  <Icon className="h-5 w-5 text-gray-700 mb-2" />
                                  <span className="block text-sm font-medium text-gray-900">
                                    {type.label}
                                  </span>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Job Description */}
                      <div>
                        <label htmlFor="job-description" className="block text-sm font-medium text-gray-700 mb-2">
                          Project Description *
                        </label>
                        <textarea
                          id="job-description"
                          value={hireForm.job_description}
                          onChange={(e) => setHireForm({...hireForm, job_description: e.target.value})}
                          required
                          rows={6}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                          placeholder="Describe your project requirements, goals, timeline, and budget..."
                        />
                        <p className="mt-2 text-sm text-gray-500">
                          Be as detailed as possible for an accurate proposal
                        </p>
                      </div>

                      {/* Reference Links */}
                      <div>
                        <label htmlFor="reference-links" className="block text-sm font-medium text-gray-700 mb-2">
                          Reference Links (Optional)
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <LinkIcon className="h-5 w-5 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            id="reference-links"
                            value={hireForm.reference_links}
                            onChange={(e) => setHireForm({...hireForm, reference_links: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                            placeholder="https://example.com, https://github.com/..."
                          />
                        </div>
                        <p className="mt-2 text-sm text-gray-500">
                          Add links to similar projects or references (comma-separated)
                        </p>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                            Processing...
                          </>
                        ) : (
                          <>
                            <Send className="h-5 w-5" />
                            Submit Hire Request
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}

              {/* Contact Form */}
              {activeTab === 'message' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-8">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Send a Message
                      </h2>
                      <p className="text-gray-600">
                        Have questions or just want to say hello? I'd love to hear from you
                      </p>
                    </div>

                    <form onSubmit={handleContactSubmit} className="space-y-6">
                      {/* Name, Email, Phone */}
                      <div className="grid md:grid-cols-3 gap-6">
                        <div>
                          <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 mb-2">
                            Your Name *
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <User className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                              type="text"
                              id="contact-name"
                              value={contactForm.name}
                              onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                              required
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                              placeholder="John Doe"
                            />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address *
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Mail className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                              type="email"
                              id="contact-email"
                              value={contactForm.email}
                              onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                              required
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                              placeholder="john@example.com"
                            />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="contact-phone" className="block text-sm font-medium text-gray-700 mb-2">
                            Phone (Optional)
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Phone className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                              type="tel"
                              id="contact-phone"
                              value={contactForm.phone}
                              onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                              placeholder="+251 912 345 678"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Subject */}
                      <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                          Subject *
                        </label>
                        <input
                          type="text"
                          id="subject"
                          value={contactForm.subject}
                          onChange={(e) => setContactForm({...contactForm, subject: e.target.value})}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                          placeholder="What is this regarding?"
                        />
                      </div>

                      {/* Message */}
                      <div>
                        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                          Your Message *
                        </label>
                        <textarea
                          id="message"
                          value={contactForm.message}
                          onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                          required
                          rows={8}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900"
                          placeholder="Write your message here..."
                        />
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 px-6 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="h-5 w-5" />
                            Send Message
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mt-20 pt-16 border-t border-gray-200"
          >
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Quick answers to common questions about working with me
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  question: "What's your typical response time?",
                  answer: "I aim to respond to all inquiries within 24 hours, often much sooner. For urgent matters, please include 'URGENT' in your subject line."
                },
                {
                  question: "Do you work with international clients?",
                  answer: "Absolutely! I work with clients worldwide. Time zone differences are managed through flexible scheduling and clear communication."
                },
                {
                  question: "What's your project pricing structure?",
                  answer: "Pricing varies based on project scope and complexity. I provide detailed quotes after understanding your requirements. Options include fixed-price projects or hourly rates."
                },
                {
                  question: "What's included in your development process?",
                  answer: "My process includes discovery, planning, development, testing, deployment, and ongoing support. Each phase includes clear communication and regular updates."
                }
              ].map((faq, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-2xl border border-gray-200 hover:border-blue-300 transition-colors"
                >
                  <h3 className="font-bold text-gray-900 mb-3">{faq.question}</h3>
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

