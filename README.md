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
Java 21, Spring Boot, Spring Data JPA, Spring Security, JWT (jjwt), MySQL, Maven, React (Vite).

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

## Status
- [x] Course Service
- [x] Enrollment and Auth Service (JWT, roles)
- [x] Backend tests
- [x] React frontend
Then open http://localhost:5173