# Publishing Rolly’s Cake (All-in-One Cloud Guide)

Your project is configured as a unified full-stack app: in production, **Node.js + Express** (`backend/server.js`) serves the API (`/api/*`), uploaded reference images (`/uploads/*`), and the built React frontend (`dist/`) from a single service.

---

## Option 1: Deploy to Railway (Recommended — Includes MySQL)

1. **Push your code to GitHub** (if not already pushed).
   > Make sure `backend/.env` and `node_modules/` are NOT committed (`.gitignore` already ignores `node_modules` and `dist`; double-check that `backend/.env` is ignored before pushing).
2. **Create a new project on [Railway](https://railway.app)**:
   - Click **New Project → Deploy from GitHub repo** and select your repository.
   - Click **+ New → Database → Add MySQL** in the same Railway project.
3. **Configure Build & Start commands** on the web service (Settings → Build / Deploy):
   - **Build Command**: `npm run build:full`
   - **Start Command**: `npm start`
4. **Add Environment Variables** on the web service (Variables tab):
   - `MYSQL_URL` = `${{MySQL.MYSQL_URL}}` *(Railway variable reference to your MySQL service)*
   - `DB_NAME` = `rollys_cake_db`
   - `JWT_SECRET` = *(a long random secret string, e.g. 32+ characters)*
   - `NODE_ENV` = `production`
5. **Initialize & Seed the Database** (one-time step after MySQL is running):
   - Open the Railway web service **Shell** (or use Railway CLI `railway run npm run db:init`), or connect **MySQL Workbench** to Railway's public MySQL host/port and execute `database.sql` followed by `seed.sql`.
6. **Generate Public Domain**:
   - In Railway → Web Service → **Settings → Networking → Generate Domain**.
   - Your website (including `/menu`, `/gallery`, `/custom-order`, `/track-order`, and `/admin`) will be live at `https://your-app.up.railway.app`!

---

## Option 2: Deploy to Render (Web Service + External MySQL)

1. Create a free/managed MySQL database (e.g., on **Aiven**, **Railway**, or **Clever Cloud**) and run `database.sql` + `seed.sql` on it.
2. On [Render](https://render.com), create a **New Web Service** connected to your GitHub repo:
   - **Build Command**: `npm run build:full`
   - **Start Command**: `npm start`
   - **Environment Variables**: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`.

---

## Important Security & Storage Notes Before Going Live
1. **Change the Default Admin Password**: Log in to `/admin` with `admin@rollyscake.com` / `admin123` or update the `admins` table password hash in your production database.
2. **Persistent Storage for Uploaded Images**: Cloud containers reset local disk on redeploy. For long-term production use on Railway, mount a **Railway Volume** at `/app/backend/uploads` so customer reference images persist across redeploys.
