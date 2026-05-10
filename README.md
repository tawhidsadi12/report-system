# রিপোর্ট সিস্টেম — Deployment Guide

## Architecture
- **Frontend + API**: Next.js (deployed on Vercel)
- **Database**: Vercel Postgres (PostgreSQL)
- **Auth**: Phone + Password → JWT in HttpOnly cookie
- **Roles**: admin > upozela > pouroshova_union > unit

## Role Access
| Role | Can Access |
|------|-----------|
| `admin` | Admin dashboard (all users, all reports) |
| `upozela` | Upozela report form |
| `pouroshova_union` | Pouroshova/Union report form |
| `unit` | Unit report form (male + female) |

---

## Step-by-Step Vercel Deployment

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/report-system.git
git push -u origin main
```

### 2. Import to Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repo
3. Framework: **Next.js** (auto-detected)
4. Click **Deploy**

### 3. Add Vercel Postgres Database
1. In your Vercel project → **Storage** tab
2. Click **Create Database** → **Postgres**
3. Name it (e.g. `report-db`) → **Create**
4. Click **Connect to Project** — this auto-adds env vars

### 4. Add JWT_SECRET environment variable
1. Vercel project → **Settings** → **Environment Variables**
2. Add:
   - Key: `JWT_SECRET`
   - Value: (generate with `openssl rand -base64 32` or any strong random string)
3. Save and **Redeploy**

### 5. Initialize Database (run once)
```bash
# Install dependencies locally first
npm install

# Copy env vars from Vercel (use Vercel CLI)
npx vercel env pull .env.local

# Run DB init script
node scripts/init-db.js
```

**Default admin credentials (change immediately!):**
- Phone: `01700000000`
- Password: `Admin@1234`

---

## Local Development
```bash
npm install
npx vercel env pull .env.local   # pulls DB credentials from Vercel
npm run dev
# open http://localhost:3000
```

---

## File Structure
```
report-system/
├── pages/
│   ├── index.js          ← Login page
│   ├── admin.js          ← Admin dashboard (user management + reports)
│   ├── unit.js           ← Unit report (male/female) - role: unit
│   ├── pouroshova-union.js ← Pouroshova/Union form - role: pouroshova_union
│   ├── upozela.js        ← Upozela form - role: upozela
│   └── api/
│       ├── auth/
│       │   ├── login.js          ← POST: login
│       │   ├── logout.js         ← POST: logout
│       │   ├── me.js             ← GET: current user
│       │   └── change-password.js ← POST: change password
│       ├── admin/
│       │   └── users.js          ← GET/POST/PATCH/DELETE users (admin only)
│       └── reports/
│           └── index.js          ← GET/POST reports
├── components/
│   └── Layout.js         ← Shared layout with auth guard
├── public/
│   └── forms/
│       ├── unit_male.html        ← Original unit form (male)
│       ├── unit_female.html      ← Unit form (female)
│       ├── pourashava_union.html ← Pouroshova/Union form
│       └── upozela.html          ← Upozela form
├── lib/
│   └── auth.js           ← JWT sign/verify helpers
├── scripts/
│   └── init-db.js        ← Database initialization
└── styles/
    └── globals.css
```

---

## Admin Workflow
1. Login as admin → goes to `/admin`
2. Click **"+ নতুন ব্যবহারকারী"**
3. Fill: Name, Phone, Password, Role, Area Name
4. Click **"✅ তৈরি করুন"**
5. Share phone + password with the user

## Security Notes
- Passwords are hashed with bcrypt (12 rounds)
- JWT tokens expire in 7 days (HttpOnly cookie, not accessible by JS)
- Role checks enforced server-side on every API call
- Admin cannot delete themselves
- Inactive users cannot login
