# Frontend (Quick React Prototype)

This is a small single-file React frontend using the React and Babel CDNs for quick prototyping. It's intended for local development and demos only (not for production).

Files created:
- `index.html` - loads React and Babel, mounts `app.js`.
- `app.js` - React app (login, register, events list, create event) that talks to backend API.
- `styles.css` - minimal styles.

How to run:
1. Ensure backend is running (see `backend/` README or run `npm run dev` in the `backend` folder).
2. Serve the `frontend` folder (or open `frontend/index.html` in the browser). For a simple static server using Node, run from repo root:

# Frontend (Vite + React)

This folder now contains a Vite-based React app for local development and production builds.

Files of interest:
- `index.html` - Vite entry HTML.
- `src/main.jsx` - app bootstrap.
- `src/App.jsx` - main React application (login/register/events).
- `src/styles.css` - styles.
- `package.json` - scripts: `dev`, `build`, `preview`.

How to run (development):

1. Start the backend in a separate terminal (from repo root):

```powershell
npm run dev:backend
```

2. From the `frontend` folder install deps and run Vite dev server:

```powershell
cd frontend
npm install
npm run dev
```

Vite will start on `http://localhost:5173` by default and proxy `/api` requests to `http://localhost:5000` (see `vite.config.js`).

Build for production:

```powershell
cd frontend
npm run build
npm run preview
```

Notes:
- The frontend expects API paths under `/api` and Vite's dev server proxies them to the backend. If the backend runs on a different host, update `vite.config.js` proxy or set `VITE_API_BASE`.
- This app stores JWT in localStorage for simplicity. For production, consider secure cookies and refresh tokens.
