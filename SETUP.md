# Quick Setup Guide

This guide will help you get MediConnect up and running on your local machine.

## Prerequisites Check

Before starting, verify you have these installed:

```bash
# Check Node.js version (should be 18 or higher)
node --version

# Check npm version (should be 9 or higher)
npm --version
```

If you don't have Node.js installed:
- Download from https://nodejs.org/
- Choose the LTS (Long Term Support) version
- Run the installer and follow the prompts

## Step-by-Step Setup

### 1. Clone or Download the Project

```bash
# If using Git
git clone https://github.com/EmonThePrince/mediconnect.git
cd mediconnect

# Or download the ZIP and extract it, then navigate to the folder
```

### 2. Install Dependencies

```bash
npm install
```

This will take a few minutes to download all required packages.

### 3. Set Up Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# On Windows PowerShell, use:
Copy-Item .env.example .env
```

The default values in `.env.example` are fine for local development. No changes needed!

### 4. Initialize the Database

```bash
npx drizzle-kit push --config=drizzle.config.sqlite.ts
```

This creates the database and populates it with sample data:
- 20 hospitals across Bangladesh
- Multiple departments per hospital
- Sample doctors with schedules
- Default admin, hospital, and doctor accounts

### 5. Start the Development Server

```bash
npm run dev
```

You should see:
```
Using SQLite database for local development
[express] serving on port 5000 (localhost)
```

### 6. Open in Browser

Navigate to: **http://localhost:5000**

You're all set! 🎉

## Default Login Credentials

### Admin Account
- Username: `admin`
- Password: `admin123`

### Hospital Accounts
- Username: `square_hospital` (or any hospital name in lowercase with underscores)
- Password: `hospital123`

### Doctor Accounts
- Username: `dr.ahmed` (or any doctor username)
- Password: `doctor123`

## Common Issues

### Port Already in Use

If port 5000 is already taken:

1. Edit `.env` file
2. Change `PORT=5000` to `PORT=5001` (or any other available port)
3. Restart the server

### Database Errors

If you encounter database issues:

```bash
# Delete the database files
Remove-Item mediconnect.db* -Force

# Recreate the database
npx drizzle-kit push --config=drizzle.config.sqlite.ts

# Restart the server
npm run dev
```

### Module Not Found Errors

If you see "module not found" errors:

```bash
# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

### TypeScript Errors

If you encounter TypeScript errors:

```bash
# Run the type checker
npm run check

# This will show you any type errors that need to be fixed
```

## Next Steps

1. **Explore the Application**
   - Browse hospitals
   - View doctor profiles
   - Book an appointment
   - Try different user roles

2. **Try the Dashboards**
   - Login as admin to see the full system
   - Login as hospital to manage ICU beds
   - Login as doctor to manage schedules

3. **Read the Documentation**
   - Check `README.md` for full documentation
   - See `CONTRIBUTING.md` if you want to contribute

4. **Customize**
   - Add your own hospitals
   - Create custom departments
   - Modify the styling

## Development Commands

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type check the code
npm run check

# Update database schema
npx drizzle-kit push

# Open database GUI
npx drizzle-kit studio
```

## Project Structure

```
mediconnect/
├── client/          # React frontend
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── pages/        # Page components
│       ├── hooks/        # Custom React hooks
│       └── lib/          # Utilities and helpers
├── server/          # Express backend
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API endpoints
│   ├── storage.ts        # Database operations
│   └── auth.ts           # Authentication logic
├── shared/          # Shared TypeScript types
│   └── schema-sqlite.ts  # Database schema
└── package.json     # Dependencies and scripts
```

## Need Help?

- Check the [README.md](README.md) for detailed documentation
- Open an issue on GitHub
- Email: your.email@example.com

Happy coding! 🚀
