'use client';

import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { CartPersistence } from '@/components/cart/CartPersistence';
import { makeStore } from '@/store';
import { theme } from '@/theme';

export function Providers({ children }: { children: ReactNode }) {
  // Uma store por visita: no servidor, uma store global seria compartilhada entre pessoas.
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <CartPersistence />
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </Provider>
  );
}
