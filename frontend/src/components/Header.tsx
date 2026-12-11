'use client';

import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CartButton } from './cart/CartButton';

const pages = [
  { href: '/', label: 'Produtos' },
  { href: '/pedidos', label: 'Compras' },
  { href: '/admin', label: 'Administração' },
];

export function Header() {
  const pathname = usePathname();

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{ borderBottom: 1, borderColor: 'divider' }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          columnGap: 3,
          py: 1,
        }}
      >
        <Typography
          component={Link}
          href="/"
          variant="h2"
          sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 800, py: 1 }}
        >
          Mercado online
        </Typography>

        <Box
          component="nav"
          aria-label="Principal"
          sx={{
            display: 'flex',
            gap: 0.5,
            // No celular, o menu desce para uma segunda linha
            order: { xs: 3, sm: 0 },
            width: { xs: '100%', sm: 'auto' },
            flexGrow: 1,
          }}
        >
          {pages.map(({ href, label }) => {
            const isCurrent = pathname === href;
            return (
              <Button
                key={href}
                component={Link}
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                sx={{
                  px: 1.5,
                  color: isCurrent ? 'primary.main' : 'text.secondary',
                  bgcolor: isCurrent ? 'primary.light' : 'transparent',
                }}
              >
                {label}
              </Button>
            );
          })}
        </Box>

        <CartButton />
      </Container>
    </AppBar>
  );
}
