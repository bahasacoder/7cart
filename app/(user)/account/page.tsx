'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
// Adjust these import paths to match your Redux store and customerSlice
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  updateCustomer,
  logoutCustomer,
  CustomerProfile,
  CustomerLevel,
} from '@/lib/features/customer/customerSlice';

const LEVEL_STYLES: Record<string, { badge: string; label: string }> = {
  bronze: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'Bronze Member',
  },
  silver: {
    badge: 'bg-zinc-100 text-zinc-800 border-zinc-300',
    label: 'Silver Member',
  },
  gold: {
    badge: 'bg-amber-50 text-amber-800 border-amber-300',
    label: 'Gold Member',
  },
  platinum: {
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-300',
    label: 'Platinum Member',
  },
};

export default function CustomerProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { id, level, currentCustomer, isRegistered } = useAppSelector(
    (state) => state.customer
  );

  // Prevent Next.js hydration mismatch when Redux state comes from localStorage
  const [isMounted, setIsMounted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showSecondaryAddress, setShowSecondaryAddress] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);


  const [formData, setFormData] = useState<CustomerProfile>({
    uniqueName: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    avatar: '', // <- Ensure this is present
    address: '',
    city: '',
    province: '',
    postalCode: '',
    notes: '',
    secondaryAddress: '',
    secondaryCity: '',
    secondaryProvince: '',
    secondaryPostalCode: '',
    secondaryNotes: '',
  });
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (currentCustomer) {
      const hasSecondary = Boolean(
        currentCustomer.secondaryAddress ||
          currentCustomer.secondaryCity ||
          currentCustomer.secondaryProvince ||
          currentCustomer.secondaryPostalCode ||
          currentCustomer.secondaryNotes
      );

      setShowSecondaryAddress(hasSecondary);

      setFormData({
        uniqueName: currentCustomer.uniqueName ?? '',
        firstName: currentCustomer.firstName ?? '',
        lastName: currentCustomer.lastName ?? '',
        email: currentCustomer.email ?? '',
        phone: currentCustomer.phone ?? '',
        avatar: String(currentCustomer.avatar ?? ''), // <- Sync from Redux
        address: currentCustomer.address ?? '',
        city: String(currentCustomer.city ?? ''),
        province: String(currentCustomer.province ?? ''),
        postalCode: String(currentCustomer.postalCode ?? ''),
        notes: String(currentCustomer.notes ?? ''),
        secondaryAddress: String(currentCustomer.secondaryAddress ?? ''),
        secondaryCity: String(currentCustomer.secondaryCity ?? ''),
        secondaryProvince: String(currentCustomer.secondaryProvince ?? ''),
        secondaryPostalCode: String(currentCustomer.secondaryPostalCode ?? ''),
        secondaryNotes: String(currentCustomer.secondaryNotes ?? ''),
      });
    }
  }, [currentCustomer]);

  if (!isMounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-800" />
      </div>
    );
  }

  // Fallback view if no customer is registered / logged in
  if (!isRegistered || !currentCustomer) {
    return (
      <div className="max-w-lg mx-auto my-16 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">
            Profil Pelanggan Belum Tersedia
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Silakan daftar atau masuk terlebih dahulu untuk melihat dan mengelola
            informasi akun Anda.
          </p>
          <button
            type="button"
            onClick={() => router.push('/register')}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition"
          >
            Daftar Sekarang
          </button>
        </div>
      </div>
    );
  }

  const activeLevel = (level || currentCustomer.level || 'regular') as CustomerLevel;
  const levelKey = String(activeLevel).toLowerCase();
  const levelStyle = LEVEL_STYLES[levelKey] ?? {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    label: String(activeLevel),
  };

  const displayId = currentCustomer.idCustomer || currentCustomer.id || id || '-';
  const fullName =
    [currentCustomer.firstName, currentCustomer.lastName]
      .filter(Boolean)
      .join(' ') ||
    currentCustomer.uniqueName ||
    'Pelanggan';

  const initials = fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setPhotoError(null);

  if (!file.type.startsWith('image/')) {
    setPhotoError('Format file harus berupa gambar (JPG, PNG, WebP).');
    return;
  }

  // Keep under 2MB so localStorage/Redux state stays lightweight
  if (file.size > 2 * 1024 * 1024) {
    setPhotoError('Ukuran foto maksimal 2MB.');
    return;
  }

  const reader = new FileReader();
  reader.onloadend = () => {
    setFormData((prev) => ({
      ...prev,
      avatar: String(reader.result ?? ''),
    }));
  };
  reader.readAsDataURL(file);
};

const handleRemovePhoto = () => {
  setPhotoError(null);
  setFormData((prev) => ({
    ...prev,
    avatar: '',
  }));
};

  const handleSave = (e: React.FormEvent) => {
  e.preventDefault();
  if (isSaving) return;

  setIsSaving(true);

  // Brief feedback delay so the user sees the saving state clearly
  setTimeout(() => {
    dispatch(updateCustomer(formData));
    setIsSaving(false);
    setIsEditing(false);
    setSaveSuccess(true);

    // Scroll smoothly to top to view updated profile & banner
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Auto-dismiss success banner after 3.5 seconds
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3500);
  }, 400);
};

  const handleLogout = () => {
    dispatch(logoutCustomer());
    router.push('/');
  };

  const handleRemoveSecondaryAddress = () => {
    setFormData((prev) => ({
      ...prev,
      secondaryAddress: '',
      secondaryCity: '',
      secondaryProvince: '',
      secondaryPostalCode: '',
      secondaryNotes: '',
    }));
    setShowSecondaryAddress(false);
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6">
      {saveSuccess && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-900 shadow-sm transition-all duration-300 animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              ✓
            </span>
            <div>
              <p className="font-semibold text-emerald-950">
                Perubahan Profil Disimpan
              </p>
              <p className="text-xs font-normal text-emerald-700">
                Data akun dan alamat pengiriman Anda telah diperbarui.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSaveSuccess(false)}
            aria-label="Tutup notifikasi"
            className="rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition"
          >
            ✕
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white bg-slate-900 shadow-sm">
                    {formData.avatar ? (
                      <img
                        src={String(formData.avatar)}
                        alt={fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl font-bold tracking-wider text-white">
                        {initials}
                      </div>
                    )}
                  </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold tracking-tight">
                    {fullName}
                  </h1>
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${levelStyle.badge}`}
                  >
                    {levelStyle.label}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-300">
                  @{currentCustomer.uniqueName || 'pelanggan'} • ID: {displayId}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* !isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 transition"
                >
                  Edit Profil
                </button>
              ) */}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-red-500/80 hover:border-red-400 transition"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8">
            <form onSubmit={handleSave} className="space-y-6">
                {/* Upload Foto Profil */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white bg-slate-900 shadow-sm">
                    {formData.avatar ? (
                      <img
                        src={String(formData.avatar)}
                        alt={fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl font-bold tracking-wider text-white">
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-slate-900">Foto Profil</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Format JPG, PNG, atau WebP. Ukuran maksimal 2MB.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <label className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-slate-900 hover:text-slate-900">
                        <span>{formData.avatar ? 'Ganti Foto' : 'Pilih Foto'}</span>
                        <input
                          type="file"
                          accept="image/png, image/jpeg, image/webp"
                          onChange={handlePhotoChange}
                          className="hidden"
                        />
                      </label>

                      {formData.avatar && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>

                    {photoError && (
                      <p className="mt-2 text-xs font-medium text-red-600">{photoError}</p>
                    )}
                  </div>
                </div>
                {/* Informasi Pribadi & Alamat Utama */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Nama Depan
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName ?? ''}
                      onChange={handleChange}
                      placeholder={currentCustomer?.firstName || 'Contoh: Andi'}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Nama Belakang
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName ?? ''}
                      onChange={handleChange}
                      placeholder={currentCustomer?.lastName || 'Contoh: Pratama'}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Username (Unique Name)
                    </label>
                    <input
                      type="text"
                      name="uniqueName"
                      value={formData.uniqueName ?? ''}
                      onChange={handleChange}
                      placeholder={currentCustomer?.uniqueName || 'Contoh: andipratama'}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Nomor Telepon / WhatsApp
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone ?? ''}
                      onChange={handleChange}
                      placeholder={currentCustomer?.phone || 'Contoh: 081234567890'}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email ?? ''}
                      onChange={handleChange}
                      placeholder={currentCustomer?.email || 'Contoh: nama@email.com'}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Alamat Pengiriman Utama <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="address"
                      rows={3}
                      required
                      value={formData.address ?? ''}
                      onChange={handleChange}
                      placeholder={
                        currentCustomer?.address ||
                        'Alamat Lengkap (Jalan, RT/RW, Kelurahan, Kecamatan)'
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Kabupaten / Kota
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={String(formData.city ?? '')}
                      onChange={handleChange}
                      placeholder={String(currentCustomer?.city || 'Contoh: Bone')}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Provinsi <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="province"
                      required
                      value={String(formData.province ?? '')}
                      onChange={handleChange}
                      placeholder={
                        String(currentCustomer?.province || 'Contoh: Sulawesi Selatan')
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Kode Pos <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      required
                      value={String(formData.postalCode ?? '')}
                      onChange={handleChange}
                      placeholder={String(currentCustomer?.postalCode || 'Contoh: 92711')}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Catatan Kurir (Opsional)
                    </label>
                    <input
                      type="text"
                      name="notes"
                      value={String(formData.notes ?? '')}
                      onChange={handleChange}
                      placeholder={
                        String(currentCustomer?.notes || 'Contoh: Rumah pagar hitam')
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                 {/* Collapsible Toggle / Alamat Pengiriman Sekunder */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
                      <div
                        onClick={() => setShowSecondaryAddress((prev) => !prev)}
                        className="min-w-0 flex-1 cursor-pointer select-none"
                      >
                        <h3 className="text-sm font-semibold text-slate-900">
                          Alamat Pengiriman Sekunder{' '}
                          <span className="text-xs font-normal text-slate-500">(Opsional)</span>
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {showSecondaryAddress
                            ? 'Klik untuk menyembunyikan form alamat cadangan'
                            : formData.secondaryAddress
                              ? String(formData.secondaryAddress)
                              : 'Klik untuk menambahkan alamat pengiriman cadangan'}
                        </p>
                      </div>

                      {/* Action & Toggle Buttons on the Right */}
                      <div className="ml-auto flex shrink-0 items-center gap-2">
                        {showSecondaryAddress && (
                          <button
                            type="button"
                            onClick={handleRemoveSecondaryAddress}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                          >
                            Hapus
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setShowSecondaryAddress((prev) => !prev)}
                          aria-expanded={showSecondaryAddress}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-slate-900 hover:text-slate-900"
                        >
                          <span>{showSecondaryAddress ? 'Sembunyikan' : 'Buka'}</span>
                          <svg
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              showSecondaryAddress ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {showSecondaryAddress && (
                      <div className="border-t border-slate-200/80 p-4 pt-4 sm:p-5">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Alamat Lengkap Sekunder
                            </label>
                            <textarea
                              name="secondaryAddress"
                              rows={3}
                              value={String(formData.secondaryAddress ?? '')}
                              onChange={handleChange}
                              placeholder={String(
                                currentCustomer?.secondaryAddress ||
                                  'Alamat Lengkap Cadangan (Jalan, RT/RW, Kelurahan, Kecamatan)'
                              )}
                              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Kabupaten / Kota
                            </label>
                            <input
                              type="text"
                              name="secondaryCity"
                              value={String(formData.secondaryCity ?? '')}
                              onChange={handleChange}
                              placeholder={String(currentCustomer?.secondaryCity || 'Contoh: Bone')}
                              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Provinsi
                            </label>
                            <input
                              type="text"
                              name="secondaryProvince"
                              value={String(formData.secondaryProvince ?? '')}
                              onChange={handleChange}
                              placeholder={String(
                                currentCustomer?.secondaryProvince || 'Contoh: Sulawesi Selatan'
                              )}
                              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Kode Pos
                            </label>
                            <input
                              type="text"
                              name="secondaryPostalCode"
                              value={String(formData.secondaryPostalCode ?? '')}
                              onChange={handleChange}
                              placeholder={String(currentCustomer?.secondaryPostalCode || 'Contoh: 92711')}
                              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Catatan Kurir
                            </label>
                            <input
                              type="text"
                              name="secondaryNotes"
                              value={String(formData.secondaryNotes ?? '')}
                              onChange={handleChange}
                              placeholder={String(
                                currentCustomer?.secondaryNotes || 'Contoh: Titip di pos satpam'
                              )}
                              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>


              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setIsEditing(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700"
                >
                  {isSaving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Perubahan</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
  )
}