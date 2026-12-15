import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

// GitHub Pages のサブパスでも動くように、相対パスで出力する
export default defineConfig({base: './', plugins: [react()]});
