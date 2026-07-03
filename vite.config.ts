import federation from '@originjs/vite-plugin-federation';
import react from '@vitejs/plugin-react';
import externalGlobals from 'rollup-plugin-external-globals';
import { defineConfig } from 'vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'custom-component',
      filename: 'remoteEntry.js',
      exposes: {
        './main': './src/components',
      },
      shared: [
        'react',
        'react-dom',
        'zvm-code-context',
      ],
    }),
  ],
  build: {
    modulePreload: false,
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    rollupOptions: {
      external: ['react', 'react-dom'],
      plugins: [
        externalGlobals({
          react: 'React',
          'react-dom': 'ReactDOM',
        }),
      ],
    },
  },
  server: {
    port: 5819,
  },
  preview: {
    host: true,
    port: 6326,
    strictPort: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
});
