# FoundIt API (Django REST Framework)

This backend provides persistent authentication, found-item inventory, lost reports, claims, notifications and campus-block APIs for the React application.

## 1. Setup (Windows PowerShell)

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

Open the Django admin at `http://127.0.0.1:8000/admin/`. Create campus blocks and create a staff user (the superuser is already staff). Public registration always creates a student account; only trusted staff should be promoted through Django admin.

## 2. MySQL (optional)

Install and start MySQL, create a database named `foundit_db`, then update `backend/.env`:

```env
DB_ENGINE=mysql
DB_NAME=foundit_db
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

PyMySQL is used as the MySQL driver, including on Windows. Run `python manage.py makemigrations core` and `python manage.py migrate` after changing the database engine.

## 3. Start the frontend

In a second terminal, from the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set `VITE_API_BASE_URL=http://127.0.0.1:8000` in `.env.local`. The frontend runs at `http://localhost:3000`.

## 4. API routes

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/users/register/` | Public; creates student |
| POST | `/api/users/login/` | Public; username or email |
| GET/PATCH | `/api/users/profile/` | Authenticated |
| POST | `/api/users/password/` | Authenticated |
| GET | `/api/items/` | Public |
| POST/PATCH/DELETE | `/api/items/`, `/api/items/{id}/` | Staff only |
| GET | `/api/items/{id}/matches/` | Authenticated |
| GET/POST | `/api/lost-reports/` | Authenticated; students see own reports, staff see all |
| GET | `/api/lost-reports/{id}/matches/` | Report owner or staff |
| GET/POST | `/api/claims/` | Authenticated; students see own, staff see all |
| PATCH | `/api/claims/{id}/` | Staff only; approve/reject |
| POST | `/api/claims/{id}/withdraw/` | Claim owner |
| GET | `/api/notifications/` | Authenticated; own notifications only |
| POST | `/api/notifications/{id}/read/` | Notification owner |
| GET | `/api/blocks/` | Public |

Authentication uses DRF token authentication. Send `Authorization: Token <token>` on authenticated requests. The React Axios client adds this header after login.

## Security notes

- Passwords are hashed by Django; no raw passwords are stored in the browser for backend accounts.
- Public registration cannot assign an administrator role.
- Item secret answers are write-only and never included in item list/detail responses.
- Students can only access their own lost reports, claims and notifications.
- Claim decisions and item inventory writes are restricted to Django staff users.
- Configure a strong `DJANGO_SECRET_KEY`, `DEBUG=False`, HTTPS, allowed hosts and production CORS origins before deployment.
