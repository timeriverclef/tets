import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 使用 './' 可以让资源路径变成相对路径，
  // 这样无论你的仓库名叫什么 (例如 https://user.github.io/repo-name/) 都能正常显示
  base: './', 
  build: {
    outDir: 'dist',
  }
});