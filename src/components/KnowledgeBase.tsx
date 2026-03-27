import React, { useState } from 'react';
import { KnowledgeBaseArticle, UserRole } from '@/types';
import {
  Search,
  BookOpen,
  ChevronRight,
  ArrowLeft,
  Monitor,
  Disc,
  Wifi,
  Mail,
  Printer,
  Eye,
  Tag,
  Plus,
  Edit,
  X,
  AlertCircle,
  CheckCircle,
  Save
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface KnowledgeBaseProps {
  articles: KnowledgeBaseArticle[];
  onArticleView?: (articleId: string) => void;
  currentUserRole: UserRole;
  currentUserId: string;
  onArticleAdded?: (newArticle: KnowledgeBaseArticle) => void;
}

const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ 
  articles, 
  onArticleView, 
  currentUserRole,
  currentUserId,
  onArticleAdded 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeBaseArticle | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Form state
  const [newArticle, setNewArticle] = useState({
    title: '',
    category: 'network',
    content: '',
    tags: [] as string[],
    is_published: true,
  });
  const [tagInput, setTagInput] = useState('');

  const categories = [
    { id: 'hardware', label: 'Hardware', icon: Monitor, color: 'bg-blue-100 text-blue-600' },
    { id: 'software', label: 'Software', icon: Disc, color: 'bg-purple-100 text-purple-600' },
    { id: 'network', label: 'Network', icon: Wifi, color: 'bg-green-100 text-green-600' },
    { id: 'email', label: 'Email', icon: Mail, color: 'bg-yellow-100 text-yellow-600' },
    { id: 'printer', label: 'Printer', icon: Printer, color: 'bg-red-100 text-red-600' },
    { id: 'security', label: 'Security', icon: AlertCircle, color: 'bg-cyan-100 text-cyan-600' },
    { id: 'general', label: 'General', icon: BookOpen, color: 'bg-gray-100 text-gray-600' },
  ];

  const isAdminOrOfficer = currentUserRole === 'admin' || currentUserRole === 'officer';

  // Filter articles - only show published articles for all users
  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      !searchQuery ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags?.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = !selectedCategory || article.category === selectedCategory;

    // Only show published articles to all users
    return matchesSearch && matchesCategory && article.is_published;
  });

  const handleArticleClick = (article: KnowledgeBaseArticle) => {
    setSelectedArticle(article);
    if (onArticleView) {
      onArticleView(article.id);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !newArticle.tags.includes(tagInput.trim().toLowerCase())) {
      setNewArticle({
        ...newArticle,
        tags: [...newArticle.tags, tagInput.trim().toLowerCase()]
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setNewArticle({
      ...newArticle,
      tags: newArticle.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSubmitArticle = async () => {
    // Validation
    if (!newArticle.title.trim()) {
      setFormError('Title is required');
      return;
    }
    if (!newArticle.content.trim()) {
      setFormError('Content is required');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const articleData = {
        title: newArticle.title.trim(),
        category: newArticle.category,
        content: newArticle.content.trim(),
        tags: newArticle.tags.length > 0 ? newArticle.tags : null, // Use null for empty array
        is_published: newArticle.is_published,
        view_count: 0,
        created_by: currentUserId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('knowledge_base')
        .insert([articleData])
        .select(`
          id,
          title,
          content,
          category,
          tags,
          view_count,
          is_published,
          created_by,
          created_at,
          updated_at
        `)
        .single();

      if (error) throw error;

      // Reset form and show success
      setNewArticle({
        title: '',
        category: 'network',
        content: '',
        tags: [],
        is_published: true,
      });
      setSubmitSuccess(true);
      setShowAddForm(false);
      
      // Call parent callback to update articles list
      if (onArticleAdded && data) {
        onArticleAdded(data);
      }

      // Auto-hide success message
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 3000);

    } catch (error: any) {
      console.error('Error adding article:', error);
      setFormError(error.message || 'Failed to add article. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const incrementViewCount = async (articleId: string) => {
    try {
      await supabase.rpc('increment_view_count', { article_id: articleId });
    } catch (error) {
      console.error('Error updating view count:', error);
      // Fallback: Use direct update if RPC fails
      try {
        await supabase
          .from('knowledge_base')
          .update({ view_count: supabase.raw('view_count + 1') })
          .eq('id', articleId);
      } catch (fallbackError) {
        console.error('Fallback view count update failed:', fallbackError);
      }
    }
  };

  // Create the RPC function in your database for better performance
  // Run this SQL in your Supabase SQL editor:
  /*
  CREATE OR REPLACE FUNCTION increment_view_count(article_id uuid)
  RETURNS void
  LANGUAGE plpgsql
  AS $$
  BEGIN
    UPDATE knowledge_base 
    SET view_count = view_count + 1 
    WHERE id = article_id;
  END;
  $$;
  */

  const resetForm = () => {
    setNewArticle({
      title: '',
      category: 'network',
      content: '',
      tags: [],
      is_published: true,
    });
    setTagInput('');
    setFormError('');
  };

  if (selectedArticle) {
    // Increment view count when article is viewed
    React.useEffect(() => {
      incrementViewCount(selectedArticle.id);
    }, [selectedArticle.id]);

    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => setSelectedArticle(null)}
          className="flex items-center gap-2 text-green-600 hover:text-green-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Knowledge Base
        </button>

        <article className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-8 text-white">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-white/20 rounded text-sm capitalize">
                {selectedArticle.category}
              </span>
              <span className="flex items-center gap-1 text-sm text-green-100">
                <Eye className="w-4 h-4" />
                {selectedArticle.view_count} views
              </span>
            </div>
            <h1 className="text-2xl font-bold">{selectedArticle.title}</h1>
          </div>

          <div className="p-6">
            <div className="prose max-w-none">
              {selectedArticle.content.split('\n').map((paragraph, idx) => (
                <p key={idx} className="mb-4 text-gray-700 whitespace-pre-wrap">
                  {paragraph}
                </p>
              ))}
            </div>

            {selectedArticle.tags && selectedArticle.tags.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="w-4 h-4 text-gray-400" />
                  {selectedArticle.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {submitSuccess && (
        <div className="fixed top-4 right-4 z-50 animate-slide-down">
          <div className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-2xl shadow-lg">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-emerald-900">Article added successfully!</p>
              <p className="text-sm text-emerald-700">
                {newArticle.is_published 
                  ? 'The article is now visible to all users'
                  : 'Article saved as draft (admins only)'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Knowledge Base</h1>
              <p className="text-green-100">Find solutions to common ICT issues</p>
            </div>
          </div>
          
          {isAdminOrOfficer && !showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-3 bg-white text-green-600 font-medium rounded-lg hover:bg-green-50 transition-all duration-200 hover:scale-105 flex items-center gap-2 shadow-md"
            >
              <Plus className="w-5 h-5" />
              Add New Article
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles, topics, or keywords..."
            className="w-full pl-12 pr-4 py-3 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-white/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Add Article Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Create New Article</h2>
              <p className="text-sm text-gray-600 mt-1">
                Articles will be visible to all users once published
              </p>
            </div>
            <button
              onClick={() => {
                setShowAddForm(false);
                resetForm();
              }}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-red-700">Error</p>
                <p className="text-red-600 text-sm mt-1">{formError}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Article Title *
              </label>
              <input
                type="text"
                value={newArticle.title}
                onChange={(e) => setNewArticle({...newArticle, title: e.target.value})}
                placeholder="e.g., How to connect to VPN"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-lg"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Category *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setNewArticle({...newArticle, category: cat.id})}
                      className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center min-h-[80px] ${
                        newArticle.category === cat.id
                          ? 'border-green-500 bg-green-50 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                      }`}
                    >
                      <div className={`w-10 h-10 ${cat.color} rounded-lg flex items-center justify-center mb-2`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-medium text-gray-900 text-center">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Content *
              </label>
              <textarea
                value={newArticle.content}
                onChange={(e) => setNewArticle({...newArticle, content: e.target.value})}
                placeholder={`Enter step-by-step instructions or troubleshooting guide...

Example:
1. Open the VPN client application
2. Enter your corporate credentials
3. Select "Petroleum-HQ" profile
4. Click Connect

If issues persist, contact ICT support.`}
                rows={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors font-sans text-base leading-relaxed"
                required
              />
              <p className="text-sm text-gray-500 mt-2">
                Use line breaks for readability. Markdown formatting is supported.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Tags (Optional)
              </label>
              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Add relevant keywords (press Enter)"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium min-h-[44px] whitespace-nowrap"
                >
                  Add Tag
                </button>
              </div>
              
              {newArticle.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {newArticle.tags.map((tag) => (
                    <div
                      key={tag}
                      className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 text-green-700 rounded-lg"
                    >
                      <span className="font-medium">{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-green-700 hover:text-green-900 p-0.5 min-h-[24px] min-w-[24px] flex items-center justify-center"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-sm text-gray-500 mt-2">
                Tags help users find articles through search
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-gray-200 gap-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={newArticle.is_published}
                    onChange={(e) => setNewArticle({...newArticle, is_published: e.target.checked})}
                    className="w-5 h-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <div className="absolute inset-0 border-2 border-gray-300 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-900">Publish immediately</span>
                  <p className="text-xs text-gray-500">Article will be visible to all users</p>
                </div>
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    resetForm();
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium min-h-[44px] flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Create Article
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Categories */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          const count = articles.filter((a) => a.category === cat.id && a.is_published).length;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
              className={`p-3 sm:p-4 rounded-xl border-2 transition-all min-h-[80px] sm:min-h-[100px] flex flex-col items-center justify-center ${
                isSelected
                  ? 'border-green-500 bg-green-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <div className={`w-8 h-8 sm:w-10 sm:h-10 ${cat.color} rounded-lg flex items-center justify-center mb-2`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="font-medium text-gray-900 text-center text-sm sm:text-base">{cat.label}</p>
              <p className="text-xs sm:text-sm text-gray-500">{count} articles</p>
            </button>
          );
        })}
      </div>

      {/* Articles List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {selectedCategory
                ? `${categories.find((c) => c.id === selectedCategory)?.label} Articles`
                : 'All Articles'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''} found
            </p>
          </div>
          
          {isAdminOrOfficer && filteredArticles.length > 0 && (
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-sm min-h-[44px] w-full sm:w-auto"
            >
              <Plus className="w-4 h-4" />
              Add Article
            </button>
          )}
        </div>

        {filteredArticles.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
            <p className="text-gray-500 mb-6 text-sm sm:text-base">
              {searchQuery || selectedCategory 
                ? 'Try adjusting your search or browse different categories.'
                : 'The knowledge base is empty. Be the first to add an article!'}
            </p>
            {isAdminOrOfficer && (
              <button
                onClick={() => setShowAddForm(true)}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 mx-auto shadow-md min-h-[44px]"
              >
                <Plus className="w-5 h-5" />
                Create First Article
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredArticles.map((article) => (
              <button
                key={article.id}
                onClick={() => handleArticleClick(article)}
                className="w-full text-left px-4 sm:px-6 py-4 sm:py-5 hover:bg-gray-50 transition-colors flex items-start sm:items-center justify-between gap-3 sm:gap-4 group min-h-[80px]"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-medium capitalize self-start">
                      {article.category}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {article.view_count} views
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 group-hover:text-green-600 text-left">
                    {article.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-3 hidden sm:block">
                    {article.content.substring(0, 200)}...
                  </p>
                  {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {article.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                      {article.tags.length > 3 && (
                        <span className="text-xs text-gray-400 font-medium">
                          +{article.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 flex-shrink-0 group-hover:translate-x-1 transition-transform mt-1 sm:mt-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowledgeBase;