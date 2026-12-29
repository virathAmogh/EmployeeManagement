# Employee Management System — Deployment Ready MERN Project

This project contains:
- React + Vite frontend (deploy on Vercel)
- Node.js + Express backend (deploy on Render)
- MongoDB Atlas database
- Mongoose models
- JWT registration/login and protected employee CRUD APIs
- bcryptjs password hashing, dotenv and Axios

## Project structure

```text
EmployeeManagementMERN_DeployReady/
├── backend/
│   ├── middleware/authMiddleware.js
│   ├── models/Employee.js
│   ├── models/User.js
│   ├── routes/authRoutes.js
│   ├── routes/employeeRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/App.jsx
│   ├── src/api.js
│   ├── src/main.jsx
│   ├── src/style.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## A. Create MongoDB Atlas database

1. Sign in at https://cloud.mongodb.com/
2. Create a cluster and a database user.
3. Under Network Access, allow your deployment to connect. For a simple classroom test, `0.0.0.0/0` allows access from any IP; restrict access where possible.
4. Select Connect > Drivers and copy the connection string.
5. Replace the username/password placeholders. URL-encode special characters in the password.
6. Use a database name such as `EmployeeDB` in the URI.

Example format:

```text
mongodb+srv://DB_USER:DB_PASSWORD@cluster-name.xxxxx.mongodb.net/EmployeeDB?retryWrites=true&w=majority
```

Do not put this URI in frontend files or upload it to GitHub.

## B. Upload project to GitHub

From the extracted project root in VS Code terminal:

```bash
git init
git add .
git commit -m "Initial employee management MERN project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/EmployeeManagementMERN.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. Create the GitHub repository first. Do not upload real `.env` files.

## C. Deploy backend on Render

1. Open https://render.com/ and connect your GitHub account.
2. Select New > Web Service and choose this repository.
3. Configure:

| Render setting | Value |
|---|---|
| Name | employee-management-backend |
| Runtime | Node |
| Branch | main |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

4. Add these Environment Variables in Render:

| Key | Value |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A long, random, private secret |
| `JWT_EXPIRES_IN` | `1d` |
| `CLIENT_URL` | Your Vercel frontend URL (add after frontend deploy) |

Do not set a fixed `PORT`; Render supplies it. Deploy the service.

The backend URL will look like:

```text
https://employee-management-backend.onrender.com
```

Test the root URL in a browser. It should return:

```json
{"message":"Employee Management API is running"}
```

## D. Deploy frontend on Vercel

1. Open https://vercel.com/ and import the same GitHub repository.
2. Set Root Directory to `frontend`.
3. Set Framework Preset to `Vite`.
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Add the environment variable:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://YOUR-RENDER-SERVICE.onrender.com/api` |

Replace the example with your actual Render URL. Deploy.

Vercel will provide a frontend URL such as:

```text
https://employee-management.vercel.app
```

## E. Connect Vercel frontend to Render backend

1. Copy the exact Vercel deployment URL.
2. Open Render > your backend service > Environment.
3. Set `CLIENT_URL` to the exact Vercel URL, including `https://` and no trailing slash.
4. Save and redeploy/restart the backend if prompted.
5. If you change `VITE_API_URL` in Vercel, redeploy the frontend.

## F. Run locally (optional)

Backend terminal:

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env`, then set a local or Atlas URI and a private JWT secret. Run:

```bash
npm run dev
```

Frontend terminal:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`. For local development:

```env
VITE_API_URL=http://localhost:5000/api
```

Run:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## G. API endpoints

Registration and login:

| Method | Endpoint |
|---|---|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |

Protected employee endpoints (send `Authorization: Bearer YOUR_JWT_TOKEN`):

| Method | Endpoint |
|---|---|
| GET | `/api/employees` |
| GET | `/api/employees/:id` |
| POST | `/api/employees` |
| PUT | `/api/employees/:id` |
| DELETE | `/api/employees/:id` |

Example registration JSON:

```json
{"name":"Admin User","email":"admin@example.com","password":"admin123"}
```

Example login JSON:

```json
{"email":"admin@example.com","password":"admin123"}
```

Example employee JSON:

```json
{
  "employeeId": "EMP001",
  "name": "Ravi Kumar",
  "email": "ravi@example.com",
  "department": "IT",
  "designation": "Software Developer",
  "salary": 45000,
  "phone": "9876543210",
  "joiningDate": "2026-01-15"
}
```

In Postman, after login copy the `token`, then choose Authorization > Bearer Token for employee API requests.

## Important security notes

- Never commit `.env` files, MongoDB credentials or JWT secrets.
- `VITE_` variables are visible in browser bundles. Only put the public backend API URL there, never database credentials or JWT signing secrets.
- This teaching project stores the JWT in browser localStorage. For production, consider HttpOnly secure cookies, refresh-token rotation, rate limiting, role-based authorization, HTTPS and stronger validation.
- The first registered user is not automatically assigned an administrator role; this starter app has no role-based access control.
- Free hosting services may sleep when idle, so the first request after inactivity can take longer.
