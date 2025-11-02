'use client';

import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Search, 
  Plus, 
  Eye, 
  Edit,
  Trash2,
  BookOpen,
  FileText,
  Video,
  Link,
  Tag,
  Clock,
  User,
  Star,
  Filter
} from 'lucide-react';

interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  type: 'article' | 'video' | 'link' | 'document';
  tags: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  rating: number;
  featured: boolean;
}

// Mock data for demonstration
const mockArticles: KnowledgeArticle[] = [
  {
    id: 'kb-001',
    title: 'How to Troubleshoot Exchange Server Issues',
    content: 'Complete guide for diagnosing and resolving common Exchange Server problems including connectivity issues, performance problems, and service failures.',
    category: 'Email Systems',
    type: 'article',
    tags: ['exchange', 'email', 'troubleshooting', 'server'],
    author: 'john.doe@company.com',
    createdAt: '2024-10-15T10:30:00Z',
    updatedAt: '2024-11-01T14:20:00Z',
    views: 245,
    rating: 4.8,
    featured: true
  },
  {
    id: 'kb-002',
    title: 'Active Directory Best Practices',
    content: 'Essential best practices for managing Active Directory including user management, group policies, security configurations, and backup strategies.',
    category: 'Active Directory',
    type: 'article',
    tags: ['active-directory', 'security', 'best-practices', 'windows'],
    author: 'jane.smith@company.com',
    createdAt: '2024-10-20T09:15:00Z',
    updatedAt: '2024-10-25T16:45:00Z',
    views: 189,
    rating: 4.6,
    featured: true
  },
  {
    id: 'kb-003',
    title: 'Network Security Fundamentals Video Series',
    content: 'Comprehensive video series covering network security basics, firewall configuration, VPN setup, and intrusion detection systems.',
    category: 'Network Security',
    type: 'video',
    tags: ['network', 'security', 'firewall', 'vpn', 'training'],
    author: 'mike.wilson@company.com',
    createdAt: '2024-10-10T11:00:00Z',
    updatedAt: '2024-10-10T11:00:00Z',
    views: 156,
    rating: 4.9,
    featured: false
  },
  {
    id: 'kb-004',
    title: 'PowerShell Scripting Cheat Sheet',
    content: 'Quick reference guide for PowerShell commands, syntax, and common administrative tasks. Includes examples and best practices.',
    category: 'Scripting',
    type: 'document',
    tags: ['powershell', 'scripting', 'automation', 'reference'],
    author: 'sarah.johnson@company.com',
    createdAt: '2024-09-25T13:30:00Z',
    updatedAt: '2024-10-30T10:15:00Z',
    views: 312,
    rating: 4.7,
    featured: false
  },
  {
    id: 'kb-005',
    title: 'Microsoft Documentation - Windows Server 2022',
    content: 'Official Microsoft documentation for Windows Server 2022 installation, configuration, and management.',
    category: 'Documentation',
    type: 'link',
    tags: ['windows-server', 'documentation', 'microsoft', 'reference'],
    author: 'admin@company.com',
    createdAt: '2024-09-15T08:00:00Z',
    updatedAt: '2024-09-15T08:00:00Z',
    views: 98,
    rating: 4.5,
    featured: false
  }
];

const typeIcons = {
  article: BookOpen,
  video: Video,
  link: Link,
  document: FileText,
};

const typeColors = {
  article: 'bg-blue-100 text-blue-800',
  video: 'bg-purple-100 text-purple-800',
  link: 'bg-green-100 text-green-800',
  document: 'bg-orange-100 text-orange-800',
};

export default function KnowledgePage() {
  const [articles, setArticles] = useState<KnowledgeArticle[]>(mockArticles);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'rating'>('recent');

  const categories = [...new Set(articles.map(article => article.category))];

  const filteredArticles = articles.filter(article => {
    const matchesSearch = !searchTerm || 
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = !selectedCategory || article.category === selectedCategory;
    const matchesType = !selectedType || article.type === selectedType;
    
    return matchesSearch && matchesCategory && matchesType;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.views - a.views;
      case 'rating':
        return b.rating - a.rating;
      case 'recent':
      default:
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
  });

  const featuredArticles = articles.filter(article => article.featured);

  const knowledgeStats = {
    total: articles.length,
    articles: articles.filter(a => a.type === 'article').length,
    videos: articles.filter(a => a.type === 'video').length,
    documents: articles.filter(a => a.type === 'document').length,
    links: articles.filter(a => a.type === 'link').length,
    totalViews: articles.reduce((sum, a) => sum + a.views, 0),
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Knowledge Base</h1>
          <p className="text-text-secondary">Documentation, guides, and resources</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" />
          Add Article
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-600">Total</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{knowledgeStats.total}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">Articles</span>
          </div>
          <div className="text-2xl font-bold text-blue-900 mt-1">{knowledgeStats.articles}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-purple-600">Videos</span>
          </div>
          <div className="text-2xl font-bold text-purple-900 mt-1">{knowledgeStats.videos}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-orange-600">Documents</span>
          </div>
          <div className="text-2xl font-bold text-orange-900 mt-1">{knowledgeStats.documents}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Link className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-600">Links</span>
          </div>
          <div className="text-2xl font-bold text-green-900 mt-1">{knowledgeStats.links}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-indigo-600" />
            <span className="text-sm font-medium text-indigo-600">Views</span>
          </div>
          <div className="text-2xl font-bold text-indigo-900 mt-1">{knowledgeStats.totalViews}</div>
        </div>
      </div>

      {/* Featured Articles */}
      {featuredArticles.length > 0 && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Featured Articles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredArticles.map((article) => {
              const TypeIcon = typeIcons[article.type];
              return (
                <div
                  key={article.id}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedArticle(article)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <TypeIcon className="w-4 h-4 text-gray-600" />
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[article.type]}`}>
                      {article.type}
                    </span>
                    <div className="flex items-center gap-1 ml-auto">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span className="text-xs text-gray-600">{article.rating}</span>
                    </div>
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">{article.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{article.content}</p>
                  <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                    <span>{article.views} views</span>
                    <span>{new Date(article.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-lg border border-border">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search knowledge base..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                !selectedCategory ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Categories
            </button>
            {categories.slice(0, 3).map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedType(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                !selectedType ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Types
            </button>
            {['article', 'video', 'document', 'link'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedType === type ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="recent">Most Recent</option>
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.map((article) => {
          const TypeIcon = typeIcons[article.type];
          
          return (
            <div
              key={article.id}
              className="bg-white rounded-lg border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedArticle(article)}
            >
              {/* Article Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TypeIcon className="w-5 h-5 text-gray-600" />
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[article.type]}`}>
                    {article.type}
                  </span>
                </div>
                {article.featured && (
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                )}
              </div>

              {/* Article Content */}
              <h3 className="font-semibold text-gray-900 mb-2">{article.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-3 mb-3">{article.content}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-3">
                {article.tags.slice(0, 3).map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    {tag}
                  </span>
                ))}
                {article.tags.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    +{article.tags.length - 3}
                  </span>
                )}
              </div>

              {/* Article Meta */}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    <span>{article.views}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    <span>{article.rating}</span>
                  </div>
                </div>
                <span>{new Date(article.updatedAt).toLocaleDateString()}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                <button className="flex-1 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
                  View
                </button>
                <button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {React.createElement(typeIcons[selectedArticle.type], { className: "w-5 h-5 text-gray-600" })}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[selectedArticle.type]}`}>
                    {selectedArticle.type}
                  </span>
                  {selectedArticle.featured && (
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{selectedArticle.title}</h2>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Database className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Content</h3>
                <p className="text-gray-700 leading-relaxed">{selectedArticle.content}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="text-gray-900">{selectedArticle.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Author:</span>
                      <span className="text-gray-900">{selectedArticle.author}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Views:</span>
                      <span className="text-gray-900">{selectedArticle.views}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Rating:</span>
                      <span className="text-gray-900">{selectedArticle.rating}/5</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Timeline</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="text-gray-900">{new Date(selectedArticle.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Updated:</span>
                      <span className="text-gray-900">{new Date(selectedArticle.updatedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedArticle.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
              <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                Open Article
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Edit
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Share
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
