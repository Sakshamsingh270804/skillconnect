# SkillConnect

A full-stack training course platform. Students browse and enroll in courses; admins manage the course catalog. Built with a Spring Boot microservice backend, JWT authentication and MySQL.

## Features

**Student**
- Register and log in
- View, search and filter courses
- Enroll in a course (duplicate enrollment is blocked)
- View "My Enrollments"

**Admin**
- Log in with an admin account
- Add, update and delete courses

## Architecture

| Part | Port | Description |
|---|---|---|
| Course Service | 8081 | Course CRUD and search. Reads are public; writes need an ADMIN token. |
| Enrollment Service | 8082 | Register, login (JWT), enrollments. Calls the Course Service to verify a course exists. |
| Frontend (React) | 5173 | Web app for students and admins: browse and enroll in courses, manage the catalog. Calls both services through a Vite proxy. |
| MySQL | 3306 | One database per service: `skillconnect_course` and `skillconnect_enrollment`. |

## Tech stack
Java 21, Spring Boot, Spring Data JPA, Spring Security, JWT (jjwt), MySQL, Maven, React (Vite), React Router, TanStack Query, Axios, Tailwind CSS.

## Getting started

**Prerequisites:** JDK 21, MySQL 8 running on port 3306.

1. Clone the repository.
2. In both `course-service` and `enrollment-service`, copy `local.properties.example` to `local.properties` and put your MySQL root password in it. This file is git-ignored.
3. Start each service from its own folder:

```
cd course-service
.\mvnw.cmd spring-boot:run
```
```
cd enrollment-service
.\mvnw.cmd spring-boot:run
```

The databases and tables are created automatically on first run.

## Demo accounts
- Admin: `admin@skillconnect.com` / `admin123` (created automatically on startup)
- Students: create one with the register endpoint below

## API reference

**Auth** (Enrollment Service, port 8082)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a student: `{name, email, password}` |
| POST | `/api/auth/login` | Log in: `{email, password}`. Returns a JWT. |

**Courses** (Course Service, port 8081)

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/courses` (optional `?search=`) | Public |
| GET | `/api/courses/{id}` | Public |
| POST | `/api/courses` | Admin |
| PUT | `/api/courses/{id}` | Admin |
| DELETE | `/api/courses/{id}` | Admin |

**Enrollments** (Enrollment Service, port 8082). Send the token as `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/enrollments` | Enroll the logged-in student: `{courseId}` |
| GET | `/api/enrollments/my` | List the logged-in student's enrollments |
| GET | `/api/enrollments/check/{courseId}` | Is the student already enrolled? |

## Example

```
Invoke-RestMethod -Uri http://localhost:8082/api/auth/login -Method Post -ContentType "application/json" -Body '{"email":"admin@skillconnect.com","password":"admin123"}'
```
## Frontend

A React single-page app (Vite) that talks to both microservices. In development, a Vite proxy forwards `/course-api` to the Course Service (8081) and `/enroll-api` to the Enrollment Service (8082), so no CORS setup is needed.

**Run it** (after both services are running):

```
cd frontend
npm install
npm run dev
```

Open https://skillconnect-rho-sage.vercel.app/

### Pages

| Route | Page | Access |
|---|---|---|
| `/` | Course listing with search and category filter | Public |
| `/courses/:id` | Course details and Enroll button | Public (enrolling needs login) |
| `/login`, `/register` | Authentication forms | Public |
| `/my-enrollments` | The student's enrollments | Student |
| `/admin/courses` | Admin dashboard: add, update, delete courses | Admin |

### Frontend highlights

- Components, props and state, controlled forms, React Router and API calls with Axios.
- JWT stored after login; the token is attached to every request automatically.
- Role-based routes: students cannot open the admin dashboard.
- Form validation with inline messages (email format, password length, matching passwords, required course fields, non-negative fee).
- Success and error notices for login, sign-up, enrolling and every course change.
- Duplicate enrollment is handled: an enrolled course shows "You are enrolled" instead of the Enroll button.
- Loading skeletons, responsive layout, fees shown in INR.


## Screenshots

### Home
![Home](docs/screenshots/home.png)

### Login
![Login](docs/screenshots/login.png)

### Course Details
![Course Details](docs/screenshots/course-details.png)

### My Enrollments
![My Enrollments](docs/screenshots/my-enrollments.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Form Validation
![Form Validation](docs/screenshots/validation.png)


## Frontend test cases

| # | Test | Expected result | Result |
|---|---|---|---|
| 1 | Log in with empty email | "Email is required." | Pass |
| 2 | Log in with a wrong password | "Invalid email or password" | Pass |
| 3 | Add a course with fee -99 | "Fee must be 0 or more." and nothing is saved | Pass |
| 4 | Log in as admin | Opens the admin dashboard with a welcome notice | Pass |
| 5 | Register with mismatched passwords | "Passwords do not match." | Pass |
| 6 | Register a new student | Success notice, then redirect to Log in | Pass |
| 7 | Add a course with valid data | "Course added." and the row appears | Pass |
| 8 | Edit a course | "Course updated." and the table changes | Pass |
| 9 | Delete a course | Confirmation, then "Course deleted." | Pass |
| 10 | Search for "Programming" | Matching courses are listed | Pass |
| 11 | Enroll in a course as a student | "You are enrolled in ..." notice | Pass |
| 12 | Open the same course again | Shows "You are enrolled", no Enroll button | Pass |
| 13 | Open My enrollments | Course listed with date and ENROLLED status | Pass |
| 14 | Student opens `/admin/courses` | Redirected to the home page | Pass |

## Status
- [x] Course Service
- [x] Enrollment and Auth Service (JWT, roles)
- [x] Backend tests
- [x] React frontend
Then open https://skillconnect-rho-sage.vercel.app/
- Contributors email- sakshamsingh270804@gmail.com