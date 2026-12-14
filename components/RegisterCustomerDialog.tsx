'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch } from 'react-redux';
import { registerCustomer } from '@/lib/features/customer/customerSlice';

interface RegisterCustomerDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RegisterCustomerDialog({
  isOpen,
  onClose,
}: RegisterCustomerDialogProps) {
  const dispatch = useDispatch();

  const [mounted, setMounted] = useState(false);
  const [loginType, setLoginType] = useState<'member' | 'visitor'>('visitor');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [uniqueName, setUniqueName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  // Add this at the top of the component, with other useState hooks
  const [password, setPassword] = React.useState("");

  useEffect(() => {
    setMounted(true);
  }, []); 
  useEffect(() => {
  if (isOpen) {
    setLoginType('visitor');
  }
}, [isOpen]);

  if (!isOpen || !mounted) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (loginType === 'visitor') {
      const trimmedName = uniqueName.trim() || 'Visitor';
      const nameParts = trimmedName.split(/\s+/);
      const parsedFirstName = nameParts[0] || 'Visitor';
      const parsedLastName = nameParts.slice(1).join(' ');
      const visitorId = `VIS-${Date.now()}`;

      dispatch(
        registerCustomer({
          id: visitorId,
          idCustomer: visitorId,
          uniqueName: trimmedName,
          firstName: parsedFirstName,
          lastName: parsedLastName,
          email: email.trim(),
          phone: contact.trim(),
          level: 'visitor',
        })
      );
      onClose();
      return;
    }

    const generatedId = `CUST-${Date.now()}`;
    const resolvedUniqueName =
      uniqueName.trim() ||
      [firstName, lastName].filter(Boolean).join('').toLowerCase();

    dispatch(
      registerCustomer({
        id: generatedId,
        idCustomer: generatedId,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        uniqueName: resolvedUniqueName,
        phone: contact.trim(),
        email: email.trim(),
        level: 'regular',
      })
    );

    onClose();
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex min-h-dvh w-screen items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            Customer Login / Register
          </h2>
          <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
            Level: Bronze
          </span>
        </div>

        <div className="space-y-4">
          {/* Option Switcher: Visitor vs Member */}
          <div
            role="tablist"
            aria-label="Pilih tipe masuk"
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-gray-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={loginType === 'visitor'}
              onClick={() => setLoginType('visitor')}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                loginType === 'visitor'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Visitor (Tamu)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={loginType === 'member'}
              onClick={() => setLoginType('member')}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                loginType === 'member'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Member
            </button>
          </div>

          {loginType === 'visitor' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600">
                Masuk sebagai <strong>Visitor</strong> tanpa membuat password. Data
                hanya digunakan untuk transaksi saat ini.
              </p>

              <div>
                <label
                  htmlFor="visitor-username"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Nama / Username
                </label>
                <input
                  id="visitor-username"
                  type="text"
                  required
                  value={uniqueName}
                  onChange={(e) => setUniqueName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="visitor-contact"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  id="visitor-contact"
                  type="tel"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Contoh: 08123456789"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="visitor-email"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Email <span className="text-xs font-normal text-gray-400">(Opsional)</span>
                </label>
                <input
                  id="visitor-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Lanjut sebagai Visitor
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="member-username"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Username
                </label>
                <input
                  id="member-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={uniqueName}
                  onChange={(e) => setUniqueName(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="member-contact"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Phone / Email
                </label>
                <input
                  id="member-contact"
                  type="text"
                  required
                  autoComplete="email"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Contoh: 08123456789 atau email@contoh.com"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="member-password"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Password
                </label>
                <input
                  id="member-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Masuk Member
                </button>
              </div>
            </form>
          )}
        </div>


      </div>
    </div>,
    document.body
  );
}

