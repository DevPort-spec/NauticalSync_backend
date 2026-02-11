# Seafarer Registration & Recruitment System

A comprehensive RESTful API for managing seafarer registration, recruitment, job postings, and applications using Express.js, MongoDB, and ES Modules.

## 🚀 Features

### 👤 Multi-Role Authentication
- **Seafarers**: Apply for jobs, manage profile and documents
- **Recruiters**: Post jobs, manage company profile, review applications
- **Admins**: Full system access and management
- Secure JWT-based authentication with bcrypt password hashing

### 🧑‍✈️ Seafarer Management
- Complete profile management with personal and professional information
- Search, filter, and pagination
- Document/certificate management with expiry tracking
- Application tracking and history

### 🏢 Recruiter Management
- Company profile creation and verification
- Multiple company types (Shipping Company, Manning Agency, Crewing Agency)
- Company statistics and performance tracking
- Verification system for trusted recruiters

### 💼 Job Posting System
- Create and manage job postings
- 20+ vessel types and maritime ranks
- Detailed job requirements and descriptions
- Contract details with salary information
- Application deadline management
- Job statistics and analytics
- Search and advanced filtering

### 📝 Application Management
- Seafarers apply to jobs with cover letters and documents
- Application status tracking (Submitted → Interview → Offer → Accepted/Rejected)
- Interview scheduling
- Recruiter notes and ratings
- Application withdrawal
- Statistics for both seafarers and recruiters

### 📄 Document Management
- 15+ certificate types (STCW, Medical, Passport, etc.)
- Automatic status tracking (Valid, Expired, Expiring Soon)
- Document verification workflow
- Expiry notifications

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🔧 Installation

1. **Clone or extract the files**

2. **Install dependencies:**
```bash
npm install
```

3. **Create environment file:**
```bash
cp .env.example .env
```

4. **Configure your .env file:**
```env
MONGODB_URI=mongodb://localhost:27017/seafarer_db
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

5. **Start MongoDB:**
```bash
mongod
```

6. **Start the server:**
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:5000`

## 📚 API Endpoints Overview

### Base URL: `http://localhost:5000/api`

- **Authentication** (`/api/auth`) - Login, register, profile management
- **Seafarers** (`/api/seafarers`) - Seafarer CRUD operations
- **Recruiters** (`/api/recruiters`) - Recruiter/company management
- **Jobs** (`/api/jobs`) - Job posting and search
- **Applications** (`/api/applications`) - Application submission and tracking
- **Documents** (`/api/documents`) - Certificate management

For detailed API documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## 🔐 Quick Start Examples

### Register as Seafarer
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123",
    "role": "seafarer",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-05-15",
    "nationality": "Philippines",
    "gender": "Male",
    "phone": "+1234567890",
    "seamanBookNumber": "SB123456",
    "passportNumber": "P1234567",
    "passportExpiry": "2028-12-31",
    "rank": "Deck Officer"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

### Browse Jobs
```bash
curl http://localhost:5000/api/jobs/active
```

### Apply to Job
```bash
curl -X POST http://localhost:5000/api/applications \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "job": "<job_id>",
    "seafarer": "<seafarer_id>",
    "coverLetter": "I am interested in this position...",
    "applicantInfo": { ... }
  }'
```

## 🗄️ Database Models

### User/Seafarer
- Authentication & role management
- Personal & contact information
- Professional details
- Medical information

### Recruiter
- Company information
- Verification status
- Statistics tracking

### Job
- Job details & requirements
- Vessel information
- Salary & contract details
- Application tracking

### Application
- Status tracking
- Interview scheduling
- Recruiter notes
- Document references

### Document
- Certificate management
- Expiry tracking
- Verification workflow

## 🛠️ Project Structure

```
seafarer-registration/
├── models/           # Mongoose models (ES Modules)
├── routes/           # Express routes (ES Modules)
├── middleware/       # Authentication middleware
├── server.js         # Main application (ES Module)
├── package.json      # Dependencies with "type": "module"
└── .env.example      # Environment template
```

## 🎯 User Roles & Permissions

### Seafarer
✅ Apply to jobs  
✅ Manage profile  
✅ Upload documents  
✅ Track applications  

### Recruiter
✅ Post jobs  
✅ Review applications  
✅ Schedule interviews  
✅ Manage company profile  

### Admin
✅ Full system access  
✅ Verify recruiters  
✅ Manage users  
✅ View analytics  

## 🚀 Production Checklist

- [ ] Set strong JWT_SECRET
- [ ] Use production MongoDB
- [ ] Enable HTTPS
- [ ] Implement rate limiting
- [ ] Add file upload system
- [ ] Configure email notifications
- [ ] Set up logging
- [ ] Implement caching
- [ ] Configure monitoring
- [ ] Set up backups

## 📝 License

ISC

---

**Version:** 3.0.0 (ES Modules)  
**Technology Stack:** Node.js, Express.js, MongoDB, JWT, ES Modules
