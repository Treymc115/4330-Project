
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const local = p => fileURLToPath(
    new URL(p, import.meta.url)
);

export default defineConfig({
    plugins: [react()],

    resolve: {
        extensions: [
            '.web.js',
            '.web.jsx',
            '.mjs',
            '.js',
            '.mts',
            '.ts',
            '.jsx',
            '.tsx',
            '.json'
        ],

        alias: [
            {
                find: /^react-native$/,
                replacement: 'react-native-web'
            },
            {
                find: '@react-native-vector-icons/ionicons',
                replacement: local('./web/icons.jsx')
            },
            {
                find: 'react-native-image-picker',
                replacement: local('./web/picker.js')
            },
            {
                find: '@react-native-async-storage/async-storage',
                replacement: local('./web/storage.js')
            },
            {
                find: 'react-native-svg',
                replacement: local('./web/svg.jsx')
            }
        ]
    },

    server: {
        host: '0.0.0.0',

        proxy: {
            '/api': {
                target: 'http://127.0.0.1:3001',
                changeOrigin: true,
                rewrite: path => path.replace(/^\/api/, '')
            }
        }
    }
});
