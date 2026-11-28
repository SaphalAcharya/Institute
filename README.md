# Mirror Institute

Mirror Institute is a React (JavaScript/JSX) and Django REST Framework application for bakery, culinary arts and café training management. The frontend and backend are independent applications. Institute records are served by authenticated or public API endpoints; the public course list is populated from published database records.

## Features

- Responsive public site: home, about, courses, bakery and café training, trainers, gallery, facilities, admissions, contact and sign-in.
- JWT login and registration, with `admin`, `staff` and `student` roles.
- Student portal for enrolled courses, class sessions, attendance, fees, assessments, certificates and course notes.
- Admin/staff API-backed management for courses, students, admissions, trainers, batches, class sessions, attendance, payments, assessments, certificates, course notes, announcements, gallery and contact enquiries. Admins can also manage staff accounts.
- Published course and content changes appear on the public website without a source-code change.
- MySQL database, Django admin, REST pagination, responsive dashboard, search, validation feedback and delete confirmation.

## Requirements

- Python 3.10+
- Node.js 18+
- MySQL 8+ and a database/user with privileges to create and modify tables

## Backend setup

From `backend/`:

1. Create and activate a Python virtual environment.
2. Install dependencies: `pip install -r requirements.txt`.
3. Copy `.env.example` to `.env`. Set a private random `DJANGO_SECRET_KEY`, the MySQL database/user/password, and allowed hosts. Do not commit `.env`.
4. Create the configured MySQL database and user (for example `mirror_institute` and `mirror_user`) and grant that user database privileges.
5. Apply the checked-in schema migrations: `python manage.py migrate`.
6. Create an administrator: `python manage.py createsuperuser`. Set the account role to `admin` using Django admin (`/django-admin/`) or a trusted Django shell.
7. Start the API: `python manage.py runserver`.

The API is available at `http://127.0.0.1:8000/api/`; health check: `/api/health/`.

## Frontend setup

From `frontend/`:

1. Install packages: `npm install`.
2. Copy `.env.example` to `.env`. Set `VITE_API_URL` if the API is not at `http://127.0.0.1:8000/api`. Configure the public `VITE_INSTITUTE_CONTACT_EMAIL`, `VITE_INSTITUTE_CONTACT_PHONE`, `VITE_INSTITUTE_ADDRESS` and `VITE_INSTITUTE_MAP_EMBED_URL` values with the institute’s real contact details; these settings are optional.
3. Start the development server: `npm run dev`.
4. Create a production bundle with `npm run build`.

## Authentication and roles

- `POST /api/auth/token/` accepts `{ "username": "...", "password": "..." }` and returns SimpleJWT access and refresh tokens.
- `POST /api/auth/token/refresh/` refreshes an access token.
- `GET /api/auth/me/` returns the signed-in user and role.
- `POST /api/auth/register/` creates a student login and student profile. Never use public registration to create staff or administrator accounts.
- Trainers use staff accounts linked to their Trainer profile. An administrator links the account in Trainer management and assigns the trainer to courses. Trainers can upload PDF notes up to 20 MB for their assigned courses; only students enrolled in those courses can download them in the student portal.
- Administrators and staff can upload certificate files as PDF, JPG or PNG (up to 10 MB). Students can open only their own certificate files in the portal.
- Public visitors may list published courses, active trainers, published testimonials and gallery items, and public announcements, and may submit admissions or contact enquiries. Admission supporting documents are limited to 5 MB and can only be downloaded by authenticated staff or administrators.
- Admin and staff can manage institute records. Student access is limited to their own student profile, batches, sessions, attendance, payments, assessments and certificates.
- Create elevated accounts only through a trusted administrator process. Django superusers automatically receive `role=admin`; use the admin-only staff management endpoint for additional accounts.

## API resources

`/api/courses/`, `/trainers/`, `/course-notes/`, `/testimonials/`, `/students/`, `/admissions/`, `/batches/`, `/sessions/`, `/attendance/`, `/payments/`, `/assessments/`, `/certificates/`, `/announcements/`, `/gallery/`, `/inquiries/`, and `/dashboard/`. Staff can fetch an applicant’s private uploaded document from `/api/admissions/{id}/document_download/`; enrolled students and the assigned trainer can open a course note in the browser from `/api/course-notes/{id}/view/`. Certificate files are opened inline from `/api/certificates/{id}/view/` for staff and the certificate’s student.

These are REST resources with list/detail/create/update/delete actions where appropriate. Admissions and contact enquiries do not support deletion. Standard DRF pagination is enabled (20 items per page).

## Tests

From `backend/`, run `python manage.py test --settings=config.test_settings`. This uses a temporary SQLite database for portable API tests; the application default remains MySQL.

## Production notes

- Use HTTPS, a strong unique secret, restricted `DJANGO_ALLOWED_HOSTS` and exact trusted CORS origins.
- Keep database credentials and `.env` out of source control; use a secret manager in deployment.
- Configure production static/media storage and backups. Set `DJANGO_DEBUG=False`.
- Create and review migrations as part of releases. Never expose the Django admin or database to untrusted networks.
