import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Globe,
  LockKey,
  PencilSimple,
  Plus,
  SignOut,
  Trash,
  WarningCircle,
} from '@phosphor-icons/react';
import { AlhagLogo } from '../components/AlhagLogo';
import { useApp } from '../context/AppContext';
import type { Category, Product, StoreSetting } from '../types/store';

const ADMIN_TOKEN_KEY = 'alhag_admin_token_v1';

interface ProductFormState {
  id: number | null;
  category_id: number;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  badge_ar: string;
  badge_en: string;
  sizes_ar: string;
  sizes_en: string;
  price: string;
  image_url: string;
  source_post_url: string;
  is_active: boolean;
}

/**
 * Admin Dashboard Page — Strictly Light Theme Only (No dark: utility classes per architectural rules).
 */
export const AdminPage: React.FC = () => {
  const { t, toggleLocale, isRtl } = useApp();

  const [token, setToken] = useState<string | null>(() => localStorage.getItem(ADMIN_TOKEN_KEY));
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<'products' | 'settings'>('products');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settingsForm, setSettingsForm] = useState<(StoreSetting & { new_password?: string }) | null>(null);

  const [editingProduct, setEditingProduct] = useState<ProductFormState | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadOverview = useCallback(async (activeToken: string) => {
    try {
      const resp = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (resp.status === 401) {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken(null);
        return;
      }
      if (!resp.ok) throw new Error('Failed overview');
      const json = await resp.json();
      setCategories(json.categories || []);
      setProducts(json.products || []);
      setSettingsForm({ ...json.settings, new_password: '' });
    } catch {
      setBannerMsg({ type: 'err', text: t.admin.saveError });
    }
  }, [t.admin.saveError]);

  useEffect(() => {
    if (token) {
      loadOverview(token);
    }
  }, [token, loadOverview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(false);
    setSubmitting(true);
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!resp.ok) {
        setAuthError(true);
        return;
      }
      const json = await resp.json();
      localStorage.setItem(ADMIN_TOKEN_KEY, json.token);
      setToken(json.token);
      setPassword('');
    } catch {
      setAuthError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken(null);
  };

  const openNewProductForm = () => {
    setUploadFile(null);
    setEditingProduct({
      id: null,
      category_id: categories[0]?.id || 1,
      title_ar: '',
      title_en: '',
      description_ar: '',
      description_en: '',
      badge_ar: '',
      badge_en: '',
      sizes_ar: '',
      sizes_en: '',
      price: '',
      image_url: '/images/products/bridal-turkish-towels.jpg',
      source_post_url: '',
      is_active: true,
    });
  };

  const openEditProductForm = (p: Product) => {
    setUploadFile(null);
    setEditingProduct({
      id: p.id,
      category_id: p.category_id,
      title_ar: p.title_ar,
      title_en: p.title_en,
      description_ar: p.description_ar,
      description_en: p.description_en,
      badge_ar: p.badge_ar || '',
      badge_en: p.badge_en || '',
      sizes_ar: p.sizes_ar || '',
      sizes_en: p.sizes_en || '',
      price: p.price !== null ? String(p.price) : '',
      image_url: p.image_url,
      source_post_url: p.source_post_url || '',
      is_active: p.is_active,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !token) return;
    setSubmitting(true);
    setBannerMsg(null);

    const formData = new FormData();
    formData.append('category_id', String(editingProduct.category_id));
    formData.append('title_ar', editingProduct.title_ar);
    formData.append('title_en', editingProduct.title_en);
    formData.append('description_ar', editingProduct.description_ar);
    formData.append('description_en', editingProduct.description_en);
    formData.append('badge_ar', editingProduct.badge_ar);
    formData.append('badge_en', editingProduct.badge_en);
    formData.append('sizes_ar', editingProduct.sizes_ar);
    formData.append('sizes_en', editingProduct.sizes_en);
    if (editingProduct.price.trim() !== '') {
      formData.append('price', editingProduct.price.trim());
    }
    if (editingProduct.image_url) {
      formData.append('image_url', editingProduct.image_url);
    }
    if (editingProduct.source_post_url) {
      formData.append('source_post_url', editingProduct.source_post_url);
    }
    formData.append('is_active', editingProduct.is_active ? '1' : '0');
    if (uploadFile) {
      formData.append('image', uploadFile);
    }

    const endpoint = editingProduct.id
      ? `/api/admin/products/${editingProduct.id}`
      : '/api/admin/products';

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        body: formData,
      });
      if (!resp.ok) throw new Error('Save failed');
      setEditingProduct(null);
      setBannerMsg({ type: 'ok', text: t.admin.savedSuccess });
      await loadOverview(token);
    } catch {
      setBannerMsg({ type: 'err', text: t.admin.saveError });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!token) return;
    try {
      const resp = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) throw new Error('Delete failed');
      setConfirmDeleteId(null);
      setBannerMsg({ type: 'ok', text: t.admin.savedSuccess });
      await loadOverview(token);
    } catch {
      setBannerMsg({ type: 'err', text: t.admin.saveError });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm || !token) return;
    setSubmitting(true);
    setBannerMsg(null);
    try {
      const resp = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(settingsForm),
      });
      if (!resp.ok) throw new Error('Settings save failed');
      setBannerMsg({ type: 'ok', text: t.admin.savedSuccess });
      await loadOverview(token);
    } catch {
      setBannerMsg({ type: 'err', text: t.admin.saveError });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Light Admin Header */}
      <header className="border-b border-slate-200 bg-white px-4 sm:px-8 py-4">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#07152B]">
              <AlhagLogo size={28} />
            </div>
            <h1 className="title-1 text-slate-900">{t.admin.pageTitle}</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="button-sm inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 hover:bg-slate-100"
            >
              <Globe size={16} />
              <span>{t.nav.switchLang}</span>
            </button>

            <Link
              to="/"
              className="button-sm inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 hover:bg-slate-100"
            >
              <span>{t.admin.backToStore}</span>
              {isRtl ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </Link>

            {token ? (
              <button
                type="button"
                onClick={handleLogout}
                className="button-sm inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-slate-800 hover:bg-slate-200"
              >
                <SignOut size={16} />
                <span>{t.admin.logoutBtn}</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-8 py-10">
        {!token ? (
          /* Light Theme Login Card */
          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#07152B] text-[#E5C97E]">
              <LockKey size={24} />
            </div>
            <h2 className="heading-5 mt-4 text-slate-900">{t.admin.loginHeading}</h2>
            <p className="body-6 mt-2 text-slate-600">{t.admin.loginSub}</p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-pass" className="body-4 block text-slate-800">
                  {t.admin.passwordLabel}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.admin.passwordPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-[#07152B] focus:outline-none focus:ring-2 focus:ring-[#07152B]/20"
                />
              </div>

              {authError ? (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700 body-5">
                  <WarningCircle size={18} />
                  <span>{t.admin.loginError}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="button-md w-full rounded-lg bg-[#07152B] px-4 py-2.5 text-[#F3DDA1] hover:bg-[#0D2347] disabled:opacity-60"
              >
                {t.admin.loginBtn}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Admin Workspace (Strictly Light Theme) */
          <div>
            {bannerMsg ? (
              <div
                className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 body-5 ${
                  bannerMsg.type === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-800'
                }`}
              >
                {bannerMsg.type === 'ok' ? <CheckCircle size={19} /> : <WarningCircle size={19} />}
                <span>{bannerMsg.text}</span>
              </div>
            ) : null}

            {/* Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className={`button-sm rounded-lg px-4 py-2 border ${
                    activeTab === 'products'
                      ? 'border-[#07152B] bg-[#07152B] text-[#F3DDA1]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.admin.tabs.products}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`button-sm rounded-lg px-4 py-2 border ${
                    activeTab === 'settings'
                      ? 'border-[#07152B] bg-[#07152B] text-[#F3DDA1]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.admin.tabs.settings}
                </button>
              </div>

              {activeTab === 'products' && !editingProduct ? (
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="button-sm inline-flex items-center gap-1.5 rounded-lg bg-[#C9A24D] px-3 py-2 text-[#07152B] hover:bg-[#D7B25E]"
                >
                  <Plus size={17} weight="bold" />
                  <span>{t.admin.addProductBtn}</span>
                </button>
              ) : null}
            </div>

            {activeTab === 'products' ? (
              editingProduct ? (
                /* Add / Edit Product Form */
                <form
                  onSubmit={handleSaveProduct}
                  className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm"
                >
                  <h2 className="heading-6 text-slate-900">
                    {editingProduct.id ? t.admin.editProductTitle : t.admin.newProductTitle}
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.category}</label>
                      <select
                        value={editingProduct.category_id}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            category_id: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {isRtl ? c.name_ar : c.name_en}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.price}</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, price: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.titleAr}</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.title_ar}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, title_ar: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.titleEn}</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.title_en}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, title_en: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.descAr}</label>
                      <textarea
                        rows={3}
                        required
                        value={editingProduct.description_ar}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, description_ar: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.descEn}</label>
                      <textarea
                        rows={3}
                        required
                        value={editingProduct.description_en}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, description_en: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.badgeAr}</label>
                      <input
                        type="text"
                        value={editingProduct.badge_ar}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, badge_ar: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.badgeEn}</label>
                      <input
                        type="text"
                        value={editingProduct.badge_en}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, badge_en: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.sizesAr}</label>
                      <input
                        type="text"
                        value={editingProduct.sizes_ar}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, sizes_ar: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.sizesEn}</label>
                      <input
                        type="text"
                        value={editingProduct.sizes_en}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, sizes_en: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">
                        {t.admin.fields.imageUpload}
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-700"
                      />
                    </div>

                    <div>
                      <label className="body-4 block text-slate-800">{t.admin.fields.imageUrl}</label>
                      <input
                        type="text"
                        value={editingProduct.image_url}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, image_url: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingProduct.is_active}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, is_active: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span className="body-5 text-slate-800">{t.admin.fields.isActive}</span>
                  </label>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="button-sm rounded-lg bg-[#07152B] px-4 py-2 text-[#F3DDA1] hover:bg-[#0E2448]"
                    >
                      {t.admin.fields.saveBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="button-sm rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
                    >
                      {t.admin.fields.cancelBtn}
                    </button>
                  </div>
                </form>
              ) : (
                /* Products List */
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={prod.image_url}
                          alt={isRtl ? prod.title_ar : prod.title_en}
                          className="h-16 w-16 rounded-lg object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0">
                          <div className="title-3 text-slate-900 truncate">
                            {isRtl ? prod.title_ar : prod.title_en}
                          </div>
                          <div className="caption-2 text-slate-500 truncate">
                            {prod.category
                              ? isRtl
                                ? prod.category.name_ar
                                : prod.category.name_en
                              : ''}
                          </div>
                          <div className="caption-3 mt-1 text-[#8A681D]">
                            {prod.price !== null
                              ? `${prod.price} ${t.catalog.priceCurrency}`
                              : t.catalog.inquirePriceLabel}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditProductForm(prod)}
                          aria-label={t.admin.editProductTitle}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100"
                        >
                          <PencilSimple size={17} />
                        </button>

                        {confirmDeleteId === prod.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="button-xsm rounded-lg bg-red-600 px-2.5 py-2 text-white"
                          >
                            {t.admin.fields.confirmDelete}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(prod.id)}
                            aria-label={t.admin.fields.deleteBtn}
                            className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100"
                          >
                            <Trash size={17} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : settingsForm ? (
              /* Store & Business Card Settings Form */
              <form
                onSubmit={handleSaveSettings}
                className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.nameAr}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.name_ar}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, name_ar: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.nameEn}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.name_en}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, name_en: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.subtitleAr}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.subtitle_ar}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, subtitle_ar: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.subtitleEn}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.subtitle_en}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, subtitle_en: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.addressAr}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.address_ar}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, address_ar: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.addressEn}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.address_en}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, address_en: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.phonePrimary}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.phone_primary}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, phone_primary: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.phoneSecondary}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.phone_secondary || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, phone_secondary: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.whatsapp}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.whatsapp}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsapp: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.facebookUrl}
                    </label>
                    <input
                      type="url"
                      required
                      value={settingsForm.facebook_url}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, facebook_url: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.hoursAr}
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.working_hours_ar}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, working_hours_ar: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="body-4 block text-slate-800">
                      {t.admin.settingsFields.newPassword}
                    </label>
                    <input
                      type="password"
                      value={settingsForm.new_password || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, new_password: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="button-sm rounded-lg bg-[#07152B] px-5 py-2.5 text-[#F3DDA1] hover:bg-[#0D2347]"
                >
                  {t.admin.fields.saveBtn}
                </button>
              </form>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
};
