import React, { useState } from 'react';
import { TicketCategory, TicketPriority } from '@/types';
import {
  Send,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  Monitor,
  Disc,
  Wifi,
  Mail,
  Phone,
  Printer,
  MoreHorizontal,
} from 'lucide-react';

interface NewTicketFormProps {
  onSubmit: (ticket: {
    title: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
    requester_name: string;
    requester_email: string;
    requester_department: string;
    requester_location: string;
    requester_phone: string;
  }) => Promise<void>;
  defaultValues?: {
    requester_name: string;
    requester_email: string;
    requester_department: string;
    requester_location: string;
    requester_phone: string;
  };
}

const NewTicketForm: React.FC<NewTicketFormProps> = ({ onSubmit, defaultValues }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '' as TicketCategory | '',
    priority: 'medium' as TicketPriority,
    requester_name: defaultValues?.requester_name || '',
    requester_email: defaultValues?.requester_email || '',
    requester_department: defaultValues?.requester_department || '',
    requester_location: defaultValues?.requester_location || '',
    requester_phone: defaultValues?.requester_phone || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const categories: { value: TicketCategory; label: string; icon: React.ReactNode; description: string }[] = [
    { value: 'hardware', label: 'Hardware', icon: <Monitor className="w-5 h-5" />, description: 'Computer, laptop, monitor issues' },
    { value: 'software', label: 'Software', icon: <Disc className="w-5 h-5" />, description: 'Application installation, errors' },
    { value: 'network', label: 'Network', icon: <Wifi className="w-5 h-5" />, description: 'Internet, VPN, shared drives' },
    { value: 'email', label: 'Email', icon: <Mail className="w-5 h-5" />, description: 'Email access, configuration' },
    { value: 'phone', label: 'Phone', icon: <Phone className="w-5 h-5" />, description: 'Desk phone, mobile setup' },
    { value: 'printer', label: 'Printer', icon: <Printer className="w-5 h-5" />, description: 'Printing, scanning issues' },
    { value: 'other', label: 'Other', icon: <MoreHorizontal className="w-5 h-5" />, description: 'Other ICT requests' },
  ];

  const priorities: { value: TicketPriority; label: string; description: string; color: string }[] = [
    { value: 'low', label: 'Low', description: 'Minor issue, no urgency', color: 'border-gray-300 bg-gray-50' },
    { value: 'medium', label: 'Medium', description: 'Affects work but has workaround', color: 'border-blue-300 bg-blue-50' },
    { value: 'high', label: 'High', description: 'Significantly impacts productivity', color: 'border-orange-300 bg-orange-50' },
    { value: 'critical', label: 'Critical', description: 'Complete work stoppage', color: 'border-red-300 bg-red-50' },
  ];

  const departments = [
    'ICT',
    'Planning',
    'Audits',
    'HR',
    'Engineering',
    'Technical',
    'Supply Chain Management',
    'Finance',
    'Legal',
    'Administration',
    'Planning',
    'Records',
    'Communications',
    'Other',
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Please select a category';
    if (!formData.requester_name.trim()) newErrors.requester_name = 'Name is required';
    if (!formData.requester_email.trim()) newErrors.requester_email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.requester_email)) {
      newErrors.requester_email = 'Invalid email format';
    }
    if (!formData.requester_department) newErrors.requester_department = 'Department is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        category: formData.category as TicketCategory,
      });
      setSubmitSuccess(true);
      setFormData({
        title: '',
        description: '',
        category: '',
        priority: 'medium',
        requester_name: defaultValues?.requester_name || '',
        requester_email: defaultValues?.requester_email || '',
        requester_department: defaultValues?.requester_department || '',
        requester_location: defaultValues?.requester_location || '',
        requester_phone: defaultValues?.requester_phone || '',
      });
    } catch (error) {
      console.error('Error submitting ticket:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">Ticket Submitted Successfully!</h2>
          <p className="text-green-600 mb-6">
            Your ticket has been received and will be assigned to an ICT officer shortly.
            You will receive email updates on the progress.
          </p>
          <button
            onClick={() => setSubmitSuccess(false)}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Submit Another Ticket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-8 text-white">
          <h1 className="text-2xl font-bold mb-2">Submit a Support Ticket</h1>
          <p className="text-green-100">
            Describe your ICT issue and we'll get it resolved as quickly as possible.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              What type of issue are you experiencing? *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: cat.value })}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    formData.category === cat.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`mb-2 ${formData.category === cat.value ? 'text-green-600' : 'text-gray-400'}`}>
                    {cat.icon}
                  </div>
                  <p className={`font-medium text-sm ${formData.category === cat.value ? 'text-green-700' : 'text-gray-700'}`}>
                    {cat.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{cat.description}</p>
                </button>
              ))}
            </div>
            {errors.category && (
              <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.category}
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
              Brief Summary *
            </label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Computer not starting, Cannot access email"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.title ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
              Detailed Description *
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={5}
              placeholder="Please describe the issue in detail. Include any error messages, when the issue started, and what you have already tried."
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.description ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.description}
              </p>
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Priority Level
            </label>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {priorities.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: p.value })}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    formData.priority === p.value
                      ? `${p.color} border-current`
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-medium text-sm">{p.label}</p>
                  <p className="text-xs text-gray-500 mt-1">{p.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Contact Information */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.requester_name}
                  onChange={(e) => setFormData({ ...formData, requester_name: e.target.value })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                    errors.requester_name ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.requester_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.requester_name}</p>
                )}
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.requester_email}
                  onChange={(e) => setFormData({ ...formData, requester_email: e.target.value })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                    errors.requester_email ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.requester_email && (
                  <p className="mt-1 text-sm text-red-600">{errors.requester_email}</p>
                )}
              </div>
              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
                  Department *
                </label>
                <select
                  id="department"
                  value={formData.requester_department}
                  onChange={(e) => setFormData({ ...formData, requester_department: e.target.value })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                    errors.requester_department ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                {errors.requester_department && (
                  <p className="mt-1 text-sm text-red-600">{errors.requester_department}</p>
                )}
              </div>
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                  Office Location
                </label>
                <input
                  type="text"
                  id="location"
                  value={formData.requester_location}
                  onChange={(e) => setFormData({ ...formData, requester_location: e.target.value })}
                  placeholder="e.g., Room No."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.requester_phone}
                  onChange={(e) => setFormData({ ...formData, requester_phone: e.target.value })}
                  placeholder="+254 7XX XXX XXX"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Submit Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTicketForm;
