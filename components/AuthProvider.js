'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function AuthProvider({ children }) {
  const init = useAuthStore((state) => state.init);

  useEffect(() => {
    const unsub = init();
    return () => unsub();
  }, [init]);

  return <>{children}</>;
}
