'use client'

import { useMemo, useRef } from 'react'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { store, persistor } from '@/lib/store' // sesuaikan dengan path store Anda

export default function ReduxProvider({
  children,
}: {
  children: React.ReactNode
}) {

  const storeRef = useRef<typeof store | null>(null);
  if (!storeRef.current) {
    storeRef.current = store;
  }

  return (
    
    <Provider store={storeRef.current}>
      {/* Gunakan function child agar {children} tetap dirender saat SSR/Prerender */}
      <PersistGate loading={null} persistor={persistor}>
        {() => children}
      </PersistGate>
    </Provider>
  )
}
