# 🏥 MediConnect

**MediConnect** is a modern, comprehensive hospital management and appointment booking platform designed to connect patients with healthcare providers across Bangladesh. Built with cutting-edge web technologies, MediConnect offers a seamless experience for patients, doctors, and hospital administrators.

![MediConnect](https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=1200&h=400&fit=crop)

## ✨ Features

### For Patients
- 🔍 **Hospital Search & Discovery** - Browse 20+ hospitals across Bangladesh with advanced filters
- 👨‍⚕️ **Doctor Profiles** - View detailed doctor profiles with specializations, fees, and availability
- 📅 **Appointment Booking** - Book appointments with real-time serial number allocation
- 🏥 **ICU Bed Availability** - Check real-time ICU bed availability across hospitals
- 📍 **Location-Based Search** - Filter hospitals by district (Dhaka, Chittagong, Rajshahi, Khulna, Sylhet, Rangpur)
- 🏢 **Department Browse** - Explore medical departments (Cardiology, Neurology, Orthopedics, etc.)

### For Doctors
- 📊 **Doctor Dashboard** - Manage appointments, schedules, and availability
- ⏰ **Schedule Management** - Create and manage weekly schedules with customizable time slots
- 🚫 **Off-Day Management** - Mark holidays and off days with reasons
- 📋 **Appointment Tracking** - View and manage patient appointments with filtering options
- ✅ **Appointment Actions** - Mark appointments as completed or cancel with confirmation dialogs

### For Hospital Administrators
- 🏥 **Hospital Dashboard** - Manage hospital information and resources
- 🛏️ **ICU Bed Management** - Update ICU bed availability in real-time with validation
- 📈 **Department Overview** - Track department-wise doctor distribution
- 🔔 **Validation & Alerts** - Built-in validation prevents data inconsistencies

## 🚀 Technology Stack

### Frontend
- **React 18.3.1** - Modern UI library
- **TypeScript 5.6.3** - Type-safe JavaScript
- **Vite 6.0.3** - Lightning-fast build tool
- **Wouter 3.3.5** - Lightweight routing
- **TanStack Query 5.60.5** - Powerful data fetching and caching
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **shadcn/ui** - High-quality UI components
- **Lucide React** - Beautiful icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **TypeScript** - Type-safe backend code
- **SQLite** - Lightweight embedded database
- **Drizzle ORM** - Type-safe SQL ORM
- **Passport.js** - Authentication middleware
- **Express Session** - Session management

### Development Tools
- **tsx** - TypeScript execution
- **Drizzle Kit** - Database migrations
- **ESLint** - Code linting
- **PostCSS** - CSS processing

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/mediconnect.git
cd mediconnect
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
Create a `.env` file in the root directory (use `.env.example` as template):
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=./mediconnect.db
SESSION_SECRET=your-secret-key-change-this-in-production
```

### 4. Initialize Database
Push the database schema and seed initial data:
```bash
npx drizzle-kit push --config=drizzle.config.sqlite.ts
```

### 5. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## 📦 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production build
- `npm run check` - Type check the codebase
- `npx drizzle-kit push` - Push database schema changes
- `npx drizzle-kit studio` - Open Drizzle Studio for database management

## 🗄️ Database Schema

### Main Tables

#### Users
- Stores all user accounts (patients, doctors, hospitals, admin)
- Fields: id, username, password, role, createdAt

#### Hospitals
- Hospital information and contact details
- Fields: id, userId, name, location, address, phone, email, totalIcuBeds, availableIcuBeds, imageUrl

#### Departments
- Medical departments within hospitals
- Fields: id, hospitalId, name, description, imageUrl, totalDoctors (dynamically calculated)

#### Doctors
- Doctor profiles and information
- Fields: id, userId, departmentId, name, specialization, qualifications, experience, imageUrl, consultationFee, averageSerialTime

#### Schedules
- Doctor weekly schedules
- Fields: id, doctorId, dayOfWeek, startTime, endTime, maxPatients

#### Appointments
- Patient appointment bookings
- Fields: id, doctorId, patientName, patientPhone, patientEmail, appointmentDate, serialNumber, status, createdAt

#### DoctorHolidays
- Doctor off-days and holidays
- Fields: id, doctorId, date, reason

## 🔐 Default Credentials

After database initialization, you can login with these accounts:

### Admin Account
- **Username:** admin
- **Password:** admin123
- **Access:** Full system administration

### Hospital Accounts
- **Username:** square_hospital, apollo_hospital, etc.
- **Password:** hospital123
- **Access:** Hospital management dashboard

### Doctor Accounts
- **Username:** dr.ahmed, dr.rahman, etc.
- **Password:** doctor123
- **Access:** Doctor dashboard and schedule management

## 🌐 API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user` - Get current user

### Hospitals
- `GET /api/hospitals` - Get all hospitals (with dynamic department counts)
- `GET /api/hospitals/:id` - Get hospital details
- `GET /api/hospitals/:id/departments` - Get hospital departments (with dynamic doctor counts)

### Departments
- `GET /api/departments/:id` - Get department details
- `GET /api/departments/:id/doctors` - Get doctors in department

### Doctors
- `GET /api/doctors/:id` - Get doctor profile
- `GET /api/doctors/:id/schedules` - Get doctor schedules
- `GET /api/doctors/:id/available-dates` - Get available appointment dates
- `GET /api/doctors/:id/next-serial` - Get next available serial number

### Appointments
- `POST /api/appointments` - Create new appointment
- `GET /api/appointments/doctor/:doctorId` - Get doctor's appointments
- `PATCH /api/appointments/:id/complete` - Mark appointment as completed
- `DELETE /api/appointments/:id` - Cancel appointment

### Doctor Dashboard
- `POST /api/schedules` - Create schedule
- `DELETE /api/schedules/:id` - Delete schedule
- `POST /api/doctor-holidays` - Create holiday/off-day
- `GET /api/doctor-holidays/doctor/:doctorId` - Get doctor holidays
- `DELETE /api/doctor-holidays/:id` - Delete holiday

### Hospital Dashboard
- `PATCH /api/hospitals/:id/icu-beds` - Update ICU bed availability

## 🎨 Key Features Explained

### Real-Time ICU Bed Tracking
- Hospitals can update ICU bed availability in real-time
- Frontend and backend validation ensures availability ≤ total beds
- Color-coded status indicators (Available, Limited, Full)

### Smart Appointment System
- Automatic serial number generation based on doctor's schedule
- Time-slot based booking with configurable duration
- Prevents double-booking on the same date
- Respects doctor's off-days and holidays

### Dynamic Data Counting
- Department counts are dynamically calculated from actual data
- Doctor counts per department update in real-time
- No manual updates required for statistics

### Confirmation Dialogs
- All delete operations (schedules, appointments, holidays) require confirmation
- Prevents accidental data loss
- User-friendly toast notifications for all actions

### Responsive Design
- Mobile-first design approach
- Works seamlessly on desktop, tablet, and mobile devices
- Touch-friendly interface with proper spacing

### Geographic Distribution
- 20+ hospitals across 6 major divisions of Bangladesh
- District-based filtering (Dhaka, Chittagong, Rajshahi, Khulna, Sylhet, Rangpur)
- Realistic phone numbers and addresses for each region

## 📱 User Flows

### Patient Journey
1. **Discover** - Browse hospitals by location or search by name
2. **Explore** - View hospital details, departments, and ICU availability
3. **Select** - Choose a department and browse available doctors
4. **View Profile** - Check doctor's qualifications, fees, and schedule
5. **Book** - Select a date and book an appointment with automatic serial number
6. **Confirm** - Receive appointment confirmation with serial number and time

### Doctor Journey
1. **Login** - Access doctor dashboard
2. **Manage Schedule** - Create weekly schedules with time slots
3. **Set Off-Days** - Mark holidays and unavailable dates
4. **View Appointments** - See all upcoming and past appointments
5. **Take Action** - Mark appointments as completed or cancel if needed

### Hospital Admin Journey
1. **Login** - Access hospital dashboard
2. **Update ICU** - Manage real-time ICU bed availability
3. **Monitor** - View department distribution and statistics
4. **Quick Actions** - Access emergency contacts and navigation

## 🔒 Security Features

- **Password Hashing** - Secure password storage with bcrypt
- **Session Management** - Secure session-based authentication
- **Role-Based Access** - Different access levels for patients, doctors, hospitals, and admins
- **Input Validation** - Frontend and backend validation for all inputs
- **SQL Injection Prevention** - Parameterized queries via Drizzle ORM

## 🚧 Future Enhancements

- [ ] Email notifications for appointments
- [ ] SMS reminders
- [ ] Payment gateway integration
- [ ] Telemedicine support
- [ ] Patient medical records
- [ ] Prescription management
- [ ] Doctor rating and reviews
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Multi-language support

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Saim Ahmed Emon**
- GitHub: [@EmonThePrince](https://github.com/EmonThePrince)
- Email: saimahmedemon7@gmail.com
- Contact: +8801733565433

## 🙏 Acknowledgments

- Hospital data and structure inspired by real healthcare systems in Bangladesh
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/) and [Font Awesome](https://fontawesome.com/)
- Images from [Unsplash](https://unsplash.com/)

## 📞 Support

For support, email saimahmedemon7@gmail.com or open an issue in the GitHub repository.

---

**Made with ❤️ for better healthcare access in Bangladesh**
