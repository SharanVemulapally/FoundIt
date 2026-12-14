# FoundIt – Smart Campus Lost & Found

A React + TypeScript campus lost-and-found platform with student and desk-admin workspaces, smart item matching, claims, notifications and a campus map.

## Stack
- Frontend: React 19, TypeScript, Vite
- Backend: Django + Django REST Framework
- Database: SQLite for quick local setup; optional MySQL configuration
- Authentication: Django password hashing + DRF token authentication

## Run locally

### Backend (terminal 1)
```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py makemigrations core
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000
```

### Frontend (terminal 2)
```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

In `.env.local`, use `VITE_API_BASE_URL=http://127.0.0.1:8000`. Open `http://localhost:3000`.

For API endpoints, database configuration, access rules and troubleshooting, see [backend/README.md](backend/README.md).

## Notes
- Student accounts are created through the app registration page.
- Create/promote desk administrators through Django admin; public registration never grants admin privileges.
- Demo accounts and local sample data remain available when the API server is offline, for UI demonstration only.
- Before production deployment, set `DEBUG=False`, a strong secret key, HTTPS, production hosts/CORS and a production database.
