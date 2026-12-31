# FixProof frontend

## Run on your computer
    npm install
    npm run dev
Open http://localhost:5173 (start the backend first).

## Put it online (Vercel or Netlify)
1. Push this folder to its own GitHub repository.
2. Import it. Build command: npm run build. Output folder: dist
3. Add the environment variable VITE_API_URL = your backend address, then deploy.
4. Put this site's address into FRONTEND_ORIGIN on the backend.

Camera and location need HTTPS (or localhost). Both hosts give HTTPS.
