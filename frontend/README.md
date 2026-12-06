# Mali.pk Frontend

React 19 and Vite frontend for the Mali.pk gardening marketplace and community portal.

## Run locally

From the repository root:

```powershell
npm --prefix frontend install
Copy-Item frontend\.env.example frontend\.env
npm --prefix frontend run dev
```

By default, Vite proxies `/api` and `/socket.io` to `http://localhost:5000`. Set `VITE_API_URL` in `frontend\.env` when using a separately hosted API.

The backend setup, MongoDB Atlas configuration, optional Cloudinary/SMTP settings, and API route groups are documented in the root README.

## Checks

```powershell
npm --prefix frontend run build
npm --prefix frontend run lint
```
