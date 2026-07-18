'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Edit,
  Settings,
  Sparkles,
  ShieldAlert,
  ArrowLeft,
  Grid,
  Tag,
  CircleDollarSign,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, Category, Item } from '../api';

export default function AdminPage() {
  const { user } = useApp();
  const router = useRouter();

  // Redirect non-admins
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user]);

  // States
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  // Form inputs for Products
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingItemId, setEditingItemId] = useState<number | null>(null);

  const [itemName, setItemName] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategoryId, setItemCategoryId] = useState('');
  const [itemImages, setItemImages] = useState<FileList | null>(null);
  const [autoGenerateMock, setAutoGenerateMock] = useState(false);

  // Form inputs for Categories
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');
  const [categoryFormMode, setCategoryFormMode] = useState<'create' | 'edit'>('create');
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categoryImage, setCategoryImage] = useState<FileList | null>(null);
  const [autoGenerateCategoryMock, setAutoGenerateCategoryMock] = useState(false);

  // Status logs
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && user.role === 'Admin') {
      loadAdminData();
    }
  }, [user]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const cats = await api.categories.list();
      setCategories(cats);
      const allItems = await api.items.list();
      setItems(allItems);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'Admin') {
    return (
      <div className="flex-1 bg-[#faf9f6] flex flex-col items-center justify-center py-20 px-4 text-center">
        <ShieldAlert className="w-16 h-16 text-brand-gold mb-4" />
        <h2 className="font-serif text-2xl text-brand-teal font-semibold">Access Restricted</h2>
        <p className="text-sm text-gray-500 max-w-md mt-2 mb-6">
          This secure terminal is dedicated to authorized brand administrators. Please log in with admin privileges.
        </p>
        <div className="flex space-x-4">
          <Link href="/login" className="bg-brand-teal hover:bg-brand-teal-light text-brand-cream text-xs uppercase tracking-widest px-6 py-3 rounded font-semibold transition-colors">
            Login Page
          </Link>
          <Link href="/" className="border border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white text-xs uppercase tracking-widest px-6 py-3 rounded font-semibold transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const createMockFile = (name: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    return new File([blob], name, { type });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!itemName || !itemDescription || !itemPrice || !itemCategoryId) {
      setError('All fields marked with an asterisk (*) are required.');
      setSubmitting(false);
      return;
    }

    const parsedPrice = parseFloat(itemPrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Please provide a valid price greater than $0.');
      setSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append('Name', itemName.trim());
    formData.append('Description', itemDescription.trim());
    formData.append('Price', parsedPrice.toString());
    formData.append('CategoryId', itemCategoryId);

    if (formMode === 'create') {
      if (autoGenerateMock) {
        // Append 5 mock blobs which CloudinaryMock bypasses to return real stock images
        for (let i = 1; i <= 5; i++) {
          const file = createMockFile(`mock_ring_image_${i}.jpg`, `data${i}`, 'image/jpeg');
          formData.append('Images', file);
        }
      } else {
        if (!itemImages || itemImages.length !== 5) {
          setError('Exactly 5 detail images must be provided.');
          setSubmitting(false);
          return;
        }
        for (let i = 0; i < itemImages.length; i++) {
          formData.append('Images', itemImages[i]);
        }
      }
    } else {
      // Edit Mode
      if (itemImages && itemImages.length > 0) {
        if (itemImages.length !== 5) {
          setError('If uploading new images, you must supply exactly 5.');
          setSubmitting(false);
          return;
        }
        for (let i = 0; i < itemImages.length; i++) {
          formData.append('Images', itemImages[i]);
        }
      }
    }

    try {
      if (formMode === 'create') {
        await api.items.create(formData);
        setSuccess('Product successfully created and added to inventory.');
      } else if (formMode === 'edit' && editingItemId) {
        await api.items.update(editingItemId, formData);
        setSuccess('Product details successfully updated.');
      }

      // Reset Form fields
      setItemName('');
      setItemDescription('');
      setItemPrice('');
      setItemCategoryId('');
      setItemImages(null);
      setEditingItemId(null);
      setFormMode('create');

      // Reload items
      loadAdminData();
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving the inventory item.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditInit = (item: Item) => {
    setFormMode('edit');
    setEditingItemId(item.id);
    setItemName(item.name);
    setItemDescription(item.description);
    setItemPrice(item.price.toString());
    setItemCategoryId(item.categoryId.toString());
    setError('');
    setSuccess('');
    // Scroll to form
    const formEl = document.getElementById('inventory-form');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (itemId: number) => {
    if (!confirm('Are you sure you want to permanently delete this product from the database?')) return;
    try {
      await api.items.delete(itemId);
      setSuccess('Product successfully deleted.');
      loadAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete inventory item.');
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!categoryName || !categoryDescription) {
      setError('All fields marked with an asterisk (*) are required.');
      setSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append('Name', categoryName.trim());
    formData.append('Description', categoryDescription.trim());

    if (categoryFormMode === 'create') {
      if (autoGenerateCategoryMock) {
        const file = createMockFile('mock_category_image.jpg', 'dummydata', 'image/jpeg');
        formData.append('Image', file);
      } else {
        if (!categoryImage || categoryImage.length === 0) {
          setError('A category banner image file is required.');
          setSubmitting(false);
          return;
        }
        formData.append('Image', categoryImage[0]);
      }
    } else {
      // Edit Mode
      if (categoryImage && categoryImage.length > 0) {
        formData.append('Image', categoryImage[0]);
      }
    }

    try {
      if (categoryFormMode === 'create') {
        await api.categories.create(formData);
        setSuccess('Category successfully created.');
      } else if (categoryFormMode === 'edit' && editingCategoryId) {
        await api.categories.update(editingCategoryId, formData);
        setSuccess('Category successfully updated.');
      }

      setCategoryName('');
      setCategoryDescription('');
      setCategoryImage(null);
      setEditingCategoryId(null);
      setCategoryFormMode('create');

      loadAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategoryEditInit = (cat: Category) => {
    setCategoryFormMode('edit');
    setEditingCategoryId(cat.id);
    setCategoryName(cat.name);
    setCategoryDescription(cat.description);
    setError('');
    setSuccess('');
    const formEl = document.getElementById('category-form-container');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCategoryDelete = async (catId: number) => {
    if (!confirm('Are you sure you want to delete this category? Associated items will remain in the database.')) return;
    try {
      await api.categories.delete(catId);
      setSuccess('Category successfully deleted.');
      loadAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-beige pb-6 mb-8 gap-4">
        <div>
          <h2 className="font-serif text-3xl text-brand-teal font-semibold">Inventory Administration</h2>
          <p className="text-xs text-gray-500 mt-1.5 uppercase tracking-wider">Manage products, pricing, and category classifications</p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center text-xs text-brand-gold hover:underline uppercase tracking-widest font-semibold"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span>Return Storefront</span>
        </Link>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-brand-beige mb-8 space-x-6 text-xs uppercase tracking-widest font-semibold text-gray-400">
        <button 
          onClick={() => { setActiveTab('products'); setError(''); setSuccess(''); }}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'products' ? 'border-brand-teal text-brand-teal' : 'border-transparent hover:text-brand-teal'
          }`}
        >
          Products Panel
        </button>
        <button 
          onClick={() => { setActiveTab('categories'); setError(''); setSuccess(''); }}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'categories' ? 'border-brand-teal text-brand-teal' : 'border-transparent hover:text-brand-teal'
          }`}
        >
          Categories Panel
        </button>
      </div>

      {activeTab === 'products' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Left Side: Product Form (5 Columns) */}
          <div className="lg:col-span-5">
            <div id="inventory-form" className="bg-white p-6 rounded-lg border border-brand-beige shadow-lg space-y-6">

              <div className="border-b border-brand-beige pb-3">
                <h3 className="font-serif text-xl text-brand-teal font-semibold">
                  {formMode === 'create' ? 'Add Inventory Product' : `Modify Product (ID: ${editingItemId})`}
                </h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Specify detailing configurations below</p>
              </div>

              {error && activeTab === 'products' && (
                <div className="bg-red-50 text-red-700 text-xs p-3.5 rounded border border-red-200">
                  {error}
                </div>
              )}

              {success && activeTab === 'products' && (
                <div className="bg-emerald-50 text-emerald-700 text-xs p-3.5 rounded border border-emerald-200">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-1.5 font-bold">Product Name *</label>
                  <div className="relative">
                    <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={itemName}
                      onChange={e => setItemName(e.target.value)}
                      placeholder="e.g. Svenson Diamond Tennis Bracelet"
                      className="w-full border border-brand-beige pl-9 pr-4 py-2.5 text-xs focus:border-brand-gold focus:outline-none rounded"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-1.5 font-bold">Price (USD) *</label>
                    <div className="relative">
                      <CircleDollarSign className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        step="0.01"
                        value={itemPrice}
                        onChange={e => setItemPrice(e.target.value)}
                        placeholder="Price"
                        className="w-full border border-brand-beige pl-9 pr-4 py-2.5 text-xs focus:border-brand-gold focus:outline-none rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-1.5 font-bold">Category *</label>
                    <select
                      value={itemCategoryId}
                      onChange={e => setItemCategoryId(e.target.value)}
                      className="w-full border border-brand-beige px-3 py-2.5 text-xs focus:border-brand-gold focus:outline-none bg-white rounded"
                    >
                      <option value="">Select</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-1.5 font-bold">Description *</label>
                  <textarea
                    value={itemDescription}
                    onChange={e => setItemDescription(e.target.value)}
                    placeholder="Summarize metal band, carat weight, claw/prongs styling, details..."
                    rows={3}
                    className="w-full border border-brand-beige p-3 text-xs focus:border-brand-gold focus:outline-none rounded"
                  />
                </div>

                <div className="pt-2">
                  <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-2 font-bold">Images Configuration</label>
                  <div className="bg-[#faf9f6] p-3 border border-brand-beige/50 rounded space-y-3">
                    <div>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={e => setItemImages(e.target.files)}
                        className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-[10px] file:font-bold file:bg-brand-beige file:text-brand-teal hover:file:bg-brand-gold hover:file:text-white transition-colors"
                      />
                      <span className="text-[9px] text-gray-400 mt-1 block">Exactly 5 images required</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t border-brand-beige/50">
                  {formMode === 'edit' && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormMode('create');
                        setEditingItemId(null);
                        setItemName('');
                        setItemDescription('');
                        setItemPrice('');
                        setItemCategoryId('');
                      }}
                      className="border border-brand-beige px-4 py-2 text-[10px] uppercase font-bold text-gray-500 hover:bg-gray-50 rounded"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-brand-teal hover:bg-brand-teal-light text-brand-cream px-6 py-2.5 text-[10px] uppercase tracking-widest font-bold rounded shadow transition-colors flex items-center"
                  >
                    {submitting ? (
                      <span className="w-3.5 h-3.5 border-2 border-brand-cream border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <span>{formMode === 'create' ? 'Create Product' : 'Save Details'}</span>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </div>

          {/* Right Side: Inventory List Table (7 Columns) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-lg border border-brand-beige shadow-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#faf9f6] border-b border-brand-beige flex items-center justify-between">
                <h3 className="font-serif text-lg text-brand-teal font-semibold flex items-center">
                  <Grid className="w-4.5 h-4.5 text-brand-gold mr-2" />
                  <span>Active Inventory ({items.length})</span>
                </h3>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-2">
                  <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-[10px] uppercase tracking-wider text-brand-gold font-bold">Querying SQLite...</p>
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                  <p className="text-sm">No items in database.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 border-b border-brand-beige/50 text-[10px] uppercase tracking-wider font-semibold">
                        <th className="py-3.5 px-4">Item Details</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Price</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-beige/25">
                      {items.map(item => (
                        <tr key={item.id} className="hover:bg-[#faf9f6]/40 transition-colors">
                          <td className="py-4 px-4 flex items-center space-x-3 min-w-[220px]">
                            <div className="w-10 h-10 bg-brand-cream rounded overflow-hidden border border-brand-beige/25 flex-shrink-0">
                              <img src={item.imageUrls[0]} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-brand-teal truncate">{item.name}</p>
                              <p className="text-[10px] text-gray-400 mt-0.5 font-mono">ID: {item.id}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-500 whitespace-nowrap">
                            {item.categoryName}
                          </td>
                          <td className="py-4 px-4 font-mono font-medium whitespace-nowrap">
                            ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleEditInit(item)}
                                className="p-1.5 border border-brand-beige hover:bg-brand-cream text-gray-500 rounded"
                                title="Edit item details"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="p-1.5 border border-red-100 hover:bg-red-50 text-red-500 rounded"
                                title="Delete item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Left Side: Category Form (5 Columns) */}
          <div className="lg:col-span-5">
            <div id="category-form-container" className="bg-white p-6 rounded-lg border border-brand-beige shadow-lg space-y-6">
              
              <div className="border-b border-brand-beige pb-3">
                <h3 className="font-serif text-xl text-brand-teal font-semibold">
                  {categoryFormMode === 'create' ? 'Add Class Category' : `Modify Category (ID: ${editingCategoryId})`}
                </h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Specify category configurations below</p>
              </div>

              {error && activeTab === 'categories' && (
                <div className="bg-red-50 text-red-700 text-xs p-3.5 rounded border border-red-200">
                  {error}
                </div>
              )}

              {success && activeTab === 'categories' && (
                <div className="bg-emerald-50 text-emerald-700 text-xs p-3.5 rounded border border-emerald-200">
                  {success}
                </div>
              )}

              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-1.5 font-bold">Category Name *</label>
                  <div className="relative">
                    <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={categoryName}
                      onChange={e => setCategoryName(e.target.value)}
                      placeholder="e.g. Gemstone Rings"
                      className="w-full border border-brand-beige pl-9 pr-4 py-2.5 text-xs focus:border-brand-gold focus:outline-none rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-1.5 font-bold">Description *</label>
                  <textarea
                    value={categoryDescription}
                    onChange={e => setCategoryDescription(e.target.value)}
                    placeholder="Tell the design statement for this specific category..."
                    rows={3}
                    className="w-full border border-brand-beige p-3 text-xs focus:border-brand-gold focus:outline-none rounded"
                  />
                </div>

                <div className="pt-2">
                  <label className="block text-[10px] uppercase text-gray-500 tracking-wider mb-2 font-bold">Category Image</label>
                  <div className="bg-[#faf9f6] p-3 border border-brand-beige/50 rounded space-y-3">
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => setCategoryImage(e.target.files)}
                        className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-[10px] file:font-bold file:bg-brand-beige file:text-brand-teal hover:file:bg-brand-gold hover:file:text-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t border-brand-beige/50">
                  {categoryFormMode === 'edit' && (
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFormMode('create');
                        setEditingCategoryId(null);
                        setCategoryName('');
                        setCategoryDescription('');
                      }}
                      className="border border-brand-beige px-4 py-2 text-[10px] uppercase font-bold text-gray-500 hover:bg-gray-50 rounded"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-brand-teal hover:bg-brand-teal-light text-brand-cream px-6 py-2.5 text-[10px] uppercase tracking-widest font-bold rounded shadow transition-colors flex items-center"
                  >
                    {submitting ? (
                      <span className="w-3.5 h-3.5 border-2 border-brand-cream border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <span>{categoryFormMode === 'create' ? 'Create Category' : 'Save Details'}</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Side: Category List Table (7 Columns) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-lg border border-brand-beige shadow-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#faf9f6] border-b border-brand-beige">
                <h3 className="font-serif text-lg text-brand-teal font-semibold flex items-center">
                  <Grid className="w-4.5 h-4.5 text-brand-gold mr-2" />
                  <span>Categories Catalog ({categories.length})</span>
                </h3>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-2">
                  <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-[10px] uppercase tracking-wider text-brand-gold font-bold">Querying SQLite...</p>
                </div>
              ) : categories.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                  <p className="text-sm">No categories in database.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 border-b border-brand-beige/50 text-[10px] uppercase tracking-wider font-semibold">
                        <th className="py-3.5 px-4">Category Details</th>
                        <th className="py-3.5 px-4">Description</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-beige/25">
                      {categories.map(cat => (
                        <tr key={cat.id} className="hover:bg-[#faf9f6]/40 transition-colors">
                          <td className="py-4 px-4 flex items-center space-x-3 min-w-[200px]">
                            <div className="w-10 h-10 bg-brand-cream rounded overflow-hidden border border-brand-beige/25 flex-shrink-0">
                              <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="font-semibold text-brand-teal">{cat.name}</p>
                              <p className="text-[10px] text-gray-400 mt-0.5 font-mono">ID: {cat.id}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-500 max-w-[240px] truncate">
                            {cat.description}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleCategoryEditInit(cat)}
                                className="p-1.5 border border-brand-beige hover:bg-brand-cream text-gray-500 rounded"
                                title="Edit category details"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleCategoryDelete(cat.id)}
                                className="p-1.5 border border-red-100 hover:bg-red-50 text-red-500 rounded"
                                title="Delete category"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          </div>
        </div>
      )}
    </div>
  );
}
