import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tw from '@tailwindcss/vite'
export default defineConfig({plugins:[react(),tw()],server:{allowedHosts:true,proxy:{'/api':'http://localhost:8000','/uploads':'http://localhost:8000'}}})
