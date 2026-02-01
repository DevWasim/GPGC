# GPGC Backend API - Complete Documentation

## Overview
This is a secure, production-ready backend for the Government Post Graduate College (GPGC) Bannu Management System. Built with Node.js, Express.js, MySQL, and Sequelize ORM featuring role-based access control for Admin, Teacher, and Student roles.

## Technology Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL 8.0+
- **ORM**: Sequelize
- **Authentication**: JWT (Access + Refresh Tokens)
- **Password Hashing**: bcrypt
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting

## Project Structure
```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.js  # Database configuration
│   │   └── jwt.js       # JWT configuration
│   ├── models/          # Sequelize models
│   ├── migrations/      # Database migrations
│   ├── seeders/         # Database seeders
│   ├── routes/          # API routes
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── middlewares/     # Custom middleware
│   ├── validators/      # Request validators
│   ├── utils/           # Utility functions
│   ├── scripts/         # Helper scripts
│   ├── app.js           # Express app setup
│   └── server.js        # Server entry point
├── .env                 # Environment variables
├── .sequelizerc         # Sequelize CLI config
└── package.json         # Dependencies
```

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- MySQL 8.0+ running on localhost
- Git (optional)

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Environment Configuration
The `.env` file is already configured with secure JWT secrets. Default settings:
```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=gpgc_db
DB_USER=root
DB_PASSWORD=
```

### Step 3: Database Setup
```bash
# Create database, run migrations, and seed initial data
npm run db:setup
```

This will create:
- ✅ `gpgc_db` database
- ✅ All tables with proper relationships
- ✅ Default admin user: `admin@gpgc.edu.pk` / `admin123`
- ✅ 8 semesters (Semester 1-8)

### Step 4: Start Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:5000`

## Database Commands

```bash
# Create database only
npm run db:create

# Run migrations only
npm run db:migrate

# Run seeders only  
npm run db:seed

# Reset database (undo, migrate, seed)
npm run db:reset

# Full setup (create, migrate, seed)
npm run db:setup
```

## Default Credentials

### Admin Account
- **Email**: `admin@gpgc.edu.pk`
- **Password**: `admin123`
- **Role**: admin

⚠️ **IMPORTANT**: Change the admin password immediately after first login!

## API Endpoints

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints (`/api/auth`)

#### 1. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@gpgc.edu.pk",
  "password": "admin123"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "System Administrator",
      "email": "admin@gpgc.edu.pk",
      "role": "admin",
      "status": "active",
      "profile": null
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

#### 2. Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 3. Logout (Protected)
```http
POST /api/auth/logout
Authorization: Bearer <accessToken>
```

#### 4. Change Password (Protected)
```http
POST /api/auth/change-password
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "currentPassword": "admin123",
  "newPassword": "newSecurePassword123",
  "confirmPassword": "newSecurePassword123"
}
```

#### 5. Get Current User (Protected)
```http
GET /api/auth/me
Authorization: Bearer <accessToken>
```

---

### Admin Endpoints (`/api/admin`)
**All admin endpoints require `Authorization: Bearer <accessToken>` with admin role**

#### User Management

**Get All Users**
```http
GET /api/admin/users?role=teacher&status=active&page=1&limit=10&search=john
```

**Get Single User**
```http
GET /api/admin/users/:id
```

**Create User**
```http
POST /api/admin/users
Content-Type: application/json

// For Admin
{
  "name": "John Doe",
  "email": "john@gpgc.edu.pk",
  "password": "password123",
  "role": "admin",
  "status": "active"
}

// For Teacher
{
  "name": "Jane Smith",
  "email": "jane@gpgc.edu.pk",
  "password": "password123",
  "role": "teacher",
  "designation": "Professor",
  "status": "active"
}

// For Student
{
  "name": "Alice Johnson",
  "email": "alice@gpgc.edu.pk",
  "password": "password123",
  "role": "student",
  "semester_id": 1,
  "status": "active"
}
```

**Update User**
```http
PUT /api/admin/users/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "status": "inactive"
}
```

**Update User Password**
```http
PUT /api/admin/users/:id/password
Content-Type: application/json

{
  "password": "newPassword123"
}
```

**Delete User**
```http
DELETE /api/admin/users/:id
```

#### Semester Management

**Get All Semesters**
```http
GET /api/admin/semesters
```

**Get Single Semester**
```http
GET /api/admin/semesters/:id
```

**Create Semester**
```http
POST /api/admin/semesters
Content-Type: application/json

{
  "name": "Semester 9"
}
```

**Update Semester**
```http
PUT /api/admin/semesters/:id
Content-Type: application/json

{
  "name": "Updated Semester Name"
}
```

**Delete Semester**
```http
DELETE /api/admin/semesters/:id
```

#### Subject Management

**Get All Subjects**
```http
GET /api/admin/subjects?semester_id=1
```

**Get Single Subject**
```http
GET /api/admin/subjects/:id
```

**Create Subject**
```http
POST /api/admin/subjects
Content-Type: application/json

{
  "name": "Computer Science",
  "semester_id": 1
}
```

**Update Subject**
```http
PUT /api/admin/subjects/:id
Content-Type: application/json

{
  "name": "Updated Subject Name"
}
```

**Delete Subject**
```http
DELETE /api/admin/subjects/:id
```

#### Teacher-Semester Assignments

**Assign Teacher to Semester**
```http
POST /api/admin/teacher-semester
Content-Type: application/json

{
  "teacher_id": 1,
  "semester_id": 1
}
```

**Remove Teacher from Semester**
```http
DELETE /api/admin/teacher-semester
Content-Type: application/json

{
  "teacher_id": 1,
  "semester_id": 1
}
```

**Get Teacher's Semesters**
```http
GET /api/admin/teachers/:id/semesters
```

---

### Teacher Endpoints (`/api/teacher`)
**All teacher endpoints require `Authorization: Bearer <accessToken>` with teacher role**

#### Semester & Students

**Get Assigned Semesters**
```http
GET /api/teacher/semesters
```

**Get Students in Semester**
```http
GET /api/teacher/semesters/:semesterId/students
```

#### Attendance Management

**Mark Attendance (Batch)**
```http
POST /api/teacher/attendance
Content-Type: application/json

{
  "semester_id": 1,
  "subject_id": 1,
  "date": "2026-01-28",
  "attendance": [
    { "student_id": 1, "status": "present" },
    { "student_id": 2, "status": "absent" },
    { "student_id": 3, "status": "present" }
  ]
}
```

**Get Attendance Records**
```http
GET /api/teacher/attendance?semester_id=1&subject_id=1&date=2026-01-28
```

#### Test Management

**Create Test**
```http
POST /api/teacher/tests
Content-Type: application/json

{
  "title": "Mid-Term Exam",
  "subject_id": 1,
  "semester_id": 1,
  "total_marks": 100,
  "due_date": "2026-02-15T10:00:00Z"
}
```

**Get All Tests**
```http
GET /api/teacher/tests?semester_id=1&subject_id=1
```

**Get Single Test**
```http
GET /api/teacher/tests/:id
```

**Update Test**
```http
PUT /api/teacher/tests/:id
Content-Type: application/json

{
  "title": "Updated Test Title",
  "total_marks": 150
}
```

**Delete Test**
```http
DELETE /api/teacher/tests/:id
```

**Grade Test Submissions**
```http
POST /api/teacher/tests/:id/grade
Content-Type: application/json

{
  "submissions": [
    { "student_id": 1, "obtained_marks": 85 },
    { "student_id": 2, "obtained_marks": 92 }
  ]
}
```

#### Homework Management

**Create Homework**
```http
POST /api/teacher/homeworks
Content-Type: application/json

{
  "title": "Chapter 1 Assignment",
  "subject_id": 1,
  "semester_id": 1,
  "due_date": "2026-02-01T23:59:59Z",
  "description": "Complete exercises 1-10"
}
```

**Get All Homeworks**
```http
GET /api/teacher/homeworks?semester_id=1&subject_id=1
```

**Get Single Homework**
```http
GET /api/teacher/homeworks/:id
```

**Update Homework**
```http
PUT /api/teacher/homeworks/:id
Content-Type: application/json

{
  "title": "Updated Homework Title",
  "due_date": "2026-02-05T23:59:59Z"
}
```

**Delete Homework**
```http
DELETE /api/teacher/homeworks/:id
```

---

### Student Endpoints (`/api/student`)
**All student endpoints require `Authorization: Bearer <accessToken>` with student role**

#### Profile & Dashboard

**Get Profile**
```http
GET /api/student/profile
```

**Get Dashboard Summary**
```http
GET /api/student/dashboard
```

**Response**:
```json
{
  "success": true,
  "data": {
    "semester": { "id": 1, "name": "Semester 1" },
    "attendance": {
      "totalClasses": 20,
      "present": 18,
      "absent": 2,
      "percentage": 90.00
    },
    "pendingTests": 2,
    "pendingHomeworks": 3,
    "totalTests": 5,
    "totalHomeworks": 7
  }
}
```

#### Attendance

**Get My Attendance**
```http
GET /api/student/attendance?subject_id=1
```

#### Tests

**Get All Tests**
```http
GET /api/student/tests
```

**Get Single Test**
```http
GET /api/student/tests/:id
```

**Submit Test**
```http
POST /api/student/tests/:id/submit
Content-Type: application/json

{
  "obtained_marks": 0
}
```

#### Homework

**Get All Homeworks**
```http
GET /api/student/homeworks
```

**Get Single Homework**
```http
GET /api/student/homeworks/:id
```

**Submit Homework**
```http
POST /api/student/homeworks/:id/submit
Content-Type: application/json

{
  "file_path": "/uploads/homework_123.pdf"
}
```

#### Results

**Get My Results**
```http
GET /api/student/results
```

---

## Security Features

### ✅ Implemented Security Measures

1. **JWT Authentication**
   - Access tokens (15 min expiry)
   - Refresh tokens (7 day expiry)
   - Token rotation on refresh

2. **Password Security**
   - bcrypt hashing (10 rounds)
   - Password strength validation
   - Secure password updates

3. **HTTP Security Headers (Helmet)**
   - XSS Protection
   - Content Security Policy
   - Frame protection (clickjacking)
   - MIME type sniffing prevention

4. **Rate Limiting**
   - 100 requests per 15 minutes per IP
   - Prevents brute force attacks

5. **CORS**
   - Configurable origins
   - Credentials support

6. **SQL Injection Protection**
   - Sequelize parameterized queries
   - No raw SQL queries

7. **Input Validation**
   - Joi schema validation
   - Type checking
   - Sanitization

8. **Role-Based Access Control (RBAC)**
   - Middleware-level enforcement
   - Resource ownership validation

9. **Database Security**
   - Foreign key constraints
   - Unique constraints
   - Connection pooling

10. **Error Handling**
    - No stack traces in production
    - Consistent error responses

---

## Database Schema

### Entities

1. **users** - All system users
2. **teachers** - Teacher profiles
3. **students** - Student profiles
4. **semesters** - Academic semesters (1-8)
5. **subjects** - Subjects per semester
6. **teacher_semesters** - Teacher → Semester assignments
7. **attendance** - Daily attendance records
8. **tests** - Test assignments
9. **test_submissions** - Student test submissions
10. **homeworks** - Homework assignments
11. **homework_submissions** - Student homework submissions
12. **results** - Student results
13. **chats** - Communication (future feature)

### Key Relationships

- User → Teacher/Student (1:1)
- Student → Semester (N:1)
- Teacher ↔ Semester (M:N via teacher_semesters)
- Semester → Subject (1:N)
- Subject → Test/Homework (1:N)
- Student → Attendance/Submissions (1:N)

---

## Error Handling

### Standard Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (e.g., duplicate email)
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

---

## Testing

### Health Check
```bash
curl http://localhost:5000/health
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gpgc.edu.pk","password":"admin123"}'
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] Change default admin password
- [ ] Update `.env` with production database credentials
- [ ] Set `NODE_ENV=production`
- [ ] Configure `FRONTEND_URL` for CORS
- [ ] Enable MySQL SSL connection
- [ ] Setup reverse proxy (nginx/Apache)
- [ ] Enable HTTPS
- [ ] Setup database backups
- [ ] Configure logging service
- [ ] Setup monitoring (PM2, New Relic, etc.)

### Environment Variables
```env
NODE_ENV=production
PORT=5000
DB_HOST=your-db-host
DB_PORT=3306
DB_NAME=gpgc_production
DB_USER=your-db-user
DB_PASSWORD=strong-password
JWT_ACCESS_SECRET=generated-secret
JWT_REFRESH_SECRET=generated-secret
FRONTEND_URL=https://your-frontend.com
```

### PM2 Deployment
```bash
npm install -g pm2
pm2 start src/server.js --name gpgc-backend
pm2 save
pm2 startup
```

---

## Support & Maintenance

### Logs
Development logs appear in console. For production, integrate with logging services like Winston, Morgan, or cloud providers.

### Database Migrations
Always use migrations for schema changes:
```bash
npx sequelize-cli migration:generate --name description-of-change
```

### Backup Strategy
- Daily automated backups recommended
- Test restore procedures regularly

---

## License
Proprietary - GPGC Bannu

## Contact
Government Post Graduate College, Bannu
