import type { NextConfig } from 'next';

// Endereço da API visto pelo servidor do Next. No Docker, é o nome do serviço: http://backend:3001
const apiUrl = process.env.API_URL ?? 'http://localhost:3001';

const nextConfig: NextConfig = {
  // Gera um servidor com só o necessário para produção, o que deixa a imagem Docker menor
  output: 'standalone',
  poweredByHeader: false,
  // O navegador chama /api na própria porta 3000 e o Next repassa para o backend.
  // Assim não é preciso CORS nem embutir o endereço da API no JavaScript da página.
  rewrites: () => Promise.resolve([{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }]),
};

export default nextConfig;
