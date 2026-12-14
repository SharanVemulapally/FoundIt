<div align="center">

# 🔍 FoundIt

### Smart Campus Lost & Found Platform

**Lost Something? Find It. Found Something? Return It.**

![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Render](https://img.shields.io/badge/Render-Deployment-000000?style=for-the-badge&logo=render&logoColor=white)

![Tests](https://img.shields.io/badge/Backend_Tests-5_Passed-success?style=flat-square)
![Status](https://img.shields.io/badge/Backend-Deployed-success?style=flat-square)

</div>

---

## 📖 About the Project

FoundIt is a smart campus lost-and-found platform designed to help students report, discover and recover misplaced belongings through a centralized digital system.

The platform aims to simplify communication, reduce the time required to recover lost items and create a more connected campus community.

---

## ✨ Key Features

- User registration and authentication
- Lost and found item reporting
- Item discovery and management
- Image upload support
- Responsive user interface
- REST API integration
- Token-based authentication
- Database-backed application
- Cloud deployment configuration

---

## 🛠️ Technology Stack

| Category | Technologies |
|----------|--------------|
| Frontend | React, TypeScript, HTML, CSS |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Backend | Python, Django |
| REST API | Django REST Framework |
| Authentication | Token Authentication |
| Local Database | SQLite |
| Cloud Database | PostgreSQL |
| Optional Database | MySQL |
| Production Server | Gunicorn |
| Static Files | WhiteNoise |
| Deployment | Render |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Campus Users] --> B[React Frontend]
    B <--> C[Django REST API]
    C <--> D[Authentication]
    C <--> E[Database]
    C --> F[Media Storage]
```

---

## 🔄 Application Workflow

```mermaid
flowchart LR
    A[Register or Login] --> B[Explore Platform]
    B --> C[Report Lost Item]
    B --> D[Report Found Item]
    C --> E[Manage Reports]
    D --> E
    E --> F[Item Recovery]
```

---

## 📁 Project Structure

```text
FoundIt/
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
│
├── backend/
│   ├── config/
│   ├── core/
│   ├── manage.py
│   └── requirements.txt
│
├── render.yaml
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python
- Node.js
- npm
- Git
- VS Code

### 1. Clone the Repository

```bash
git clone https://github.com/SharanVemulapally/FoundIt.git
cd FoundIt
```

### 2. Start the Backend

```bash
cd backend
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend URL: http://127.0.0.1:8000/

### 3. Start the Frontend

Open another terminal.

```bash
cd frontend
npm ci
npm run dev
```

Frontend URL: http://localhost:3000/

---

## 🔐 Environment Variables

### Backend

| Variable | Description |
|----------|-------------|
| DJANGO_SECRET_KEY | Django security key |
| DJANGO_DEBUG | Debug mode configuration |
| DATABASE_URL | Production database connection |
| CORS_ALLOWED_ORIGINS | Allowed frontend origins |

### Frontend

| Variable | Description |
|----------|-------------|
| VITE_API_BASE_URL | Backend API base URL |

Never commit secret keys or database credentials to GitHub.

---

## 🧪 Testing and Verification

| Verification | Status |
|--------------|--------|
| Backend dependency installation | Passed |
| Django system checks | Passed |
| Database migrations | Passed |
| Static files collection | Passed |
| Backend automated tests | 5/5 Passed |
| GitHub integration | Passed |
| Backend deployment | Successful |
| Frontend production build | Pending verification |
| End-to-end testing | Pending verification |

Run backend verification:

```bash
python manage.py check
python manage.py test
python manage.py collectstatic --noinput
```

Run frontend verification:

```bash
npm ci
npm run build
```

---

## 🌐 Cloud Deployment

FoundIt includes a Render Blueprint configuration for deploying:

- React frontend as a Static Site
- Django backend as a Web Service
- PostgreSQL database

### Backend Deployment

[Open Backend Service](https://foundit-api-q3ll.onrender.com)

### Frontend Deployment

Frontend public URL will be updated after verification.

---

## 🔒 Security

- Token-based authentication
- Django password validation
- Environment-based secret management
- CORS configuration
- HTTPS production configuration
- Protected API access

---

## 🔮 Future Enhancements

- AI-powered lost and found item matching
- Real-time notifications
- QR code-based item identification
- Campus location-based search
- Email notification system
- Persistent cloud image storage
- Mobile application support

---

## 🤝 Contributing

Contributions, suggestions and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a pull request.

---

## 👨‍💻 Developer

**FoundIt - Smart Campus Lost & Found**

[![GitHub](https://img.shields.io/badge/GitHub-View_Repository-181717?style=for-the-badge&logo=github)](https://github.com/SharanVemulapally/FoundIt)

---

<div align="center">

### Making Campus Life Smarter, One Recovered Item at a Time.

⭐ Star this repository if you find the project useful!

**Built with Python, Django and React**

</div>
