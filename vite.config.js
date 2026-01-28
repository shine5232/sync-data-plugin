import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { functionsScanner, copyFile } from "wpsjs/vite_plugins"

// https://vitejs.dev/config/
export default defineConfig({
  base:'./',
  plugins: [
    copyFile({
      src: 'manifest.xml',
      dest: 'manifest.xml',
    }),
    copyFile({
      src: 'public/ribbon.xml',
      dest: 'ribbon.xml',
    }),
    functionsScanner({
      inputJsPath: 'src/js/functions.js',
      outputJsonPath: 'functions.json',
      namespace: 'HelloEt',
    }),
    vue()
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3889,
    proxy: {
      '/api': {
        changeOrigin: true,
            // 重写路径,去掉 /api 前缀
            rewrite: (path) => path.replace(new RegExp(`^/api`), ''),
            // 代理目标地址
            target: 'http://localhost:8000',
            ws: true,
      }
    }
  }
})
