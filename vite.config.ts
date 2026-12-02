import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos: o site funciona em qualquer endereço
  // (GitHub Pages em /nome-do-repo/, domínio próprio, Vercel, Netlify).
  base: './',
});
