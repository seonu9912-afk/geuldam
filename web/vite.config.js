import { defineConfig } from 'vite';
export default defineConfig({server:{proxy:{'/api':{target:'https://geuldam.rhy7228.workers.dev',changeOrigin:true,secure:true}}}});
