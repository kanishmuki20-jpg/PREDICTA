# Predicta – Business Forecasting Platform

Predicta is a MERN application with a Vite/React frontend and an Express/Socket.IO backend.

## Deploying

Deploy the frontend and backend separately. Vercel and Render provide HTTPS for their default project domains; Helmet enables HSTS on the backend. The backend also requires the exact HTTPS frontend origin for API and Socket.IO CORS.

### 1. Create a MongoDB Atlas database

1. Create an Atlas project and cluster.
2. Under **Database Access**, create a database user with a strong password and only the database permissions the app needs.
3. Under **Network Access**, allow connections from Render. If your Render plan has fixed outbound IPs, allow only those IPs. Otherwise, Atlas requires `0.0.0.0/0` for Render’s changing outbound IPs; use a strong database password and restrict the database user’s permissions.
4. Choose **Connect → Drivers**, copy the `mongodb+srv://` connection string, replace its username/password placeholders, and select the `predicta` database in the URI. URL-encode special characters in the password.

### 2. Deploy the backend to Render

1. Create a **Web Service** from this repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add these environment variables in Render (never commit their values):
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = the Atlas connection string
   - `JWT_SECRET` = a long, unique random secret
   - `FRONTEND_URL` = the Vercel HTTPS origin, for example `https://your-project.vercel.app`. Multiple allowed origins can be comma-separated.
   - Add `GEMINI_API_KEY`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` if those features are used.
5. Deploy and copy the HTTPS service URL, for example `https://your-service.onrender.com`.

Render supplies `PORT` at runtime. The server waits for a successful Atlas connection before listening and exits with an error if its database connection or production CORS configuration is missing.

### 3. Deploy the frontend to Vercel

1. Import the repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Add this environment variable for the Production environment:
   - `VITE_API_URL` = the Render service URL followed by `/api`, for example `https://your-service.onrender.com/api`
5. Deploy. Vite variables are embedded at build time, so redeploy after changing them.
6. Copy the resulting Vercel HTTPS origin into Render’s `FRONTEND_URL` and redeploy the backend if necessary.

The Socket.IO client uses `VITE_API_URL` to derive the backend origin. Set `VITE_SOCKET_URL` only if the socket server uses a different origin.

### 4. Verify

- Open the Vercel site over HTTPS and test login, logout, authenticated API requests, and live notifications/chat.
- In browser developer tools, confirm requests go to the Render HTTPS URL, cookies are `HttpOnly`, `Secure`, and `SameSite=None`, and API/socket requests include credentials.
- Confirm requests from an unlisted origin are rejected by the browser’s CORS policy.
- Render’s deployment logs should show a successful MongoDB connection before the server starts.

Because Vercel and Render use different sites by default, production authentication cookies use `SameSite=None; Secure`. Some browsers or privacy settings block third-party cookies. If that affects users, configure custom frontend and API domains under the same registrable domain (for example, `app.example.com` and `api.example.com`).

## Local development

Run the backend from `backend` with `npm run dev`, and run the Vite frontend from `frontend` with `npm run dev`. Configure a local MongoDB connection with `MONGODB_URI` (or the existing `MONGO_URI` alias) and set `JWT_SECRET`. In development, the API and socket clients use `http://localhost:5000` by default.
