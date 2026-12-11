import '@fontsource-variable/archivo';
import Container from '@mui/material/Container';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Header } from '@/components/Header';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: { default: 'Mercado online', template: '%s | Mercado online' },
  description: 'Escolha os produtos, monte o carrinho e finalize a compra.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <AppRouterCacheProvider>
          <Providers>
            <Header />
            <Container component="main" maxWidth="lg" sx={{ py: { xs: 3, sm: 5 } }}>
              {children}
            </Container>
            <CartDrawer />
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
