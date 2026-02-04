server/
├── config/
│   └── db.js              # MongoDB connection logic
├── controllers/           # Logic for each route
│   ├── authController.js  # Registration, Login, JWT logic
│   ├── jobController.js   # CRUD operations for Job postings
│   ├── userController.js  # Profile updates (Seafarer/Employer)
│   └── docController.js   # Document upload and status logic
├── middleware/            # Security and validation
│   ├── authMiddleware.js  # Verifies JWT tokens
│   └── roleMiddleware.js  # Restricts routes to 'Employer' or 'Seafarer'
├── models/                # Database Schemas (Mongoose)
│   ├── User.js            # Unified User model (with Roles)
│   ├── Job.js             # Job posting details
│   └── Document.js        # Files, Expiry dates, and Status
├── routes/                # Endpoint definitions
│   ├── authRoutes.js      # /api/auth
│   ├── jobRoutes.js       # /api/jobs
│   ├── userRoutes.js      # /api/users
│   └── docRoutes.js       # /api/documents
├── utils/                 # Helper functions (e.g., file validation)
├── uploads/               # Temporary storage for uploaded PDF/Images
├── .env                   # Environment variables (PORT, MONGO_URI, JWT_SECRET)
├── server.js              # Main entry point (Express app)
└── package.json           # Backend dependencies