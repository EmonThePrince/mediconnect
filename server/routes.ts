import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertAppointmentSchema, insertHospitalSchema, insertDepartmentSchema, 
  insertDoctorSchema, insertScheduleSchema, insertHolidaySchema, 
  loginSchema, bookAppointmentSchema 
} from "@shared/schema-sqlite";
import { z } from "zod";
import { hashPassword, verifyPassword, requireAuth, requireRole } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {

  // ==================== AUTHENTICATION ROUTES ====================
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValid = await verifyPassword(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Set up session
      const sessionUser: any = {
        id: user.id,
        username: user.username,
        role: user.role
      };

      // Get related entity ID based on role
      if (user.role === 'doctor') {
        const doctor = await storage.getDoctorByUserId(user.id);
        if (doctor) sessionUser.doctorId = doctor.id;
      } else if (user.role === 'hospital') {
        const hospital = await storage.getHospitalByUserId(user.id);
        if (hospital) sessionUser.hospitalId = hospital.id;
      }

      req.session.user = sessionUser;

      res.json({
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          doctorId: sessionUser.doctorId,
          hospitalId: sessionUser.hospitalId
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, (req, res) => {
    res.json({ user: req.session.user });
  });

  // ==================== PUBLIC HOSPITAL ROUTES ====================
  app.get("/api/hospitals", async (req, res) => {
    try {
      const hospitals = await storage.getHospitals();
      res.json(hospitals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hospitals" });
    }
  });

  app.get("/api/hospitals/:id", async (req, res) => {
    try {
      const hospital = await storage.getHospital(req.params.id);
      if (!hospital) {
        return res.status(404).json({ message: "Hospital not found" });
      }
      res.json(hospital);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hospital" });
    }
  });

  app.get("/api/hospitals/:hospitalId/departments", async (req, res) => {
    try {
      const departments = await storage.getDepartmentsByHospital(req.params.hospitalId);
      res.json(departments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  // ==================== PUBLIC DEPARTMENT ROUTES ====================
  app.get("/api/departments/:id", async (req, res) => {
    try {
      const department = await storage.getDepartment(req.params.id);
      if (!department) {
        return res.status(404).json({ message: "Department not found" });
      }
      res.json(department);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch department" });
    }
  });

  app.get("/api/departments/:departmentId/doctors", async (req, res) => {
    try {
      const doctors = await storage.getDoctorsByDepartment(req.params.departmentId);
      res.json(doctors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch doctors" });
    }
  });

  // ==================== PUBLIC DOCTOR ROUTES ====================
  app.get("/api/doctors/:id", async (req, res) => {
    try {
      const doctor = await storage.getDoctor(req.params.id);
      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }
      res.json(doctor);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch doctor" });
    }
  });

  app.get("/api/doctors/:id/schedules", async (req, res) => {
    try {
      const schedules = await storage.getDoctorSchedules(req.params.id);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch schedules" });
    }
  });

  app.get("/api/doctors/:id/holidays", async (req, res) => {
    try {
      const holidays = await storage.getDoctorHolidays(req.params.id);
      res.json(holidays);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch holidays" });
    }
  });

  app.get("/api/doctors/:id/available-dates", async (req, res) => {
    try {
      const doctorId = req.params.id;
      const holidays = await storage.getDoctorHolidays(doctorId);
      
      // Generate next 3 days
      const availableDates: { date: string; available: boolean }[] = [];
      const today = new Date();
      
      for (let i = 1; i <= 3; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        const isHoliday = await storage.isHoliday(doctorId, date);
        availableDates.push({
          date: date.toISOString().split('T')[0],
          available: !isHoliday
        });
      }
      
      res.json(availableDates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch available dates" });
    }
  });

  // ==================== PUBLIC APPOINTMENT BOOKING ====================
  app.post("/api/appointments", async (req, res) => {
    try {
      const data = bookAppointmentSchema.parse(req.body);
      
      // Validate appointment date is within next 3 days
      const appointmentDate = new Date(data.appointmentDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const threeDaysLater = new Date(today);
      threeDaysLater.setDate(today.getDate() + 3);

      if (appointmentDate < today || appointmentDate > threeDaysLater) {
        return res.status(400).json({ message: "Appointments can only be booked for the next 3 days" });
      }

      // Check if doctor is on holiday
      const isHoliday = await storage.isHoliday(data.doctorId, appointmentDate);
      if (isHoliday) {
        return res.status(400).json({ message: "Doctor is not available on this date" });
      }

      // Create appointment
      const appointment = await storage.createAppointment({
        doctorId: data.doctorId,
        patientName: data.patientName,
        patientAge: data.patientAge,
        patientGender: data.patientGender,
        patientPhone: data.patientPhone,
        appointmentDate: appointmentDate,
        session: data.session,
      });

      res.json(appointment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid appointment data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create appointment" });
    }
  });

  // ==================== DOCTOR ROUTES (Protected) ====================
  app.get("/api/doctor/dashboard", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const doctor = await storage.getDoctor(doctorId);
      const todayAppointments = await storage.getTodayAppointmentsByDoctor(doctorId);
      const allAppointments = await storage.getAppointmentsByDoctor(doctorId);

      res.json({
        doctor,
        todayAppointments,
        totalAppointments: allAppointments.length,
        currentSerial: doctor?.currentSerial || 0
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.get("/api/doctor/appointments", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const appointments = await storage.getAppointmentsByDoctor(doctorId);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.patch("/api/doctor/appointments/:id", requireRole('doctor'), async (req, res) => {
    try {
      const { status } = req.body;
      
      if (!['Normal', 'Late', 'Cancelled'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const appointment = await storage.updateAppointment(req.params.id, { status });
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Failed to update appointment" });
    }
  });

  app.delete("/api/doctor/appointments/:id", requireRole('doctor'), async (req, res) => {
    try {
      const success = await storage.deleteAppointment(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json({ message: "Appointment deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete appointment" });
    }
  });

  app.post("/api/doctor/next-patient", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const doctor = await storage.incrementDoctorSerial(doctorId);
      res.json({ currentSerial: doctor?.currentSerial });
    } catch (error) {
      res.status(500).json({ message: "Failed to increment serial" });
    }
  });

  app.patch("/api/doctor/serial", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const { serial } = req.body;
      if (typeof serial !== 'number' || serial < 0) {
        return res.status(400).json({ message: "Serial must be a non-negative number" });
      }

      const doctor = await storage.updateDoctorSerial(doctorId, serial);
      res.json({ currentSerial: doctor?.currentSerial });
    } catch (error) {
      res.status(500).json({ message: "Failed to update serial" });
    }
  });

  // Doctor Schedule Management
  app.get("/api/doctor/schedules", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const schedules = await storage.getDoctorSchedules(doctorId);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch schedules" });
    }
  });

  app.post("/api/doctor/schedules", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const data = insertScheduleSchema.parse({ ...req.body, doctorId });
      const schedule = await storage.createSchedule(data);
      res.json(schedule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid schedule data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create schedule" });
    }
  });

  app.put("/api/doctor/schedules/:id", requireRole('doctor'), async (req, res) => {
    try {
      const data = insertScheduleSchema.partial().parse(req.body);
      const schedule = await storage.updateSchedule(req.params.id, data);
      if (!schedule) {
        return res.status(404).json({ message: "Schedule not found" });
      }
      res.json(schedule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid schedule data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update schedule" });
    }
  });

  app.delete("/api/doctor/schedules/:id", requireRole('doctor'), async (req, res) => {
    try {
      const success = await storage.deleteSchedule(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Schedule not found" });
      }
      res.json({ message: "Schedule deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete schedule" });
    }
  });

  // Doctor Holiday Management
  app.get("/api/doctor/holidays", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const holidays = await storage.getDoctorHolidays(doctorId);
      res.json(holidays);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch holidays" });
    }
  });

  app.post("/api/doctor/holidays", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const data = insertHolidaySchema.parse({ ...req.body, doctorId, date: new Date(req.body.date) });
      const holiday = await storage.createHoliday(data);
      res.json(holiday);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid holiday data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create holiday" });
    }
  });

  app.delete("/api/doctor/holidays/:id", requireRole('doctor'), async (req, res) => {
    try {
      const success = await storage.deleteHoliday(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Holiday not found" });
      }
      res.json({ message: "Holiday deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete holiday" });
    }
  });

  app.put("/api/doctor/profile", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const data = insertDoctorSchema.partial().parse(req.body);
      const doctor = await storage.updateDoctor(doctorId, data);
      res.json(doctor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Toggle doctor availability (Available/Unavailable)
  app.patch("/api/doctor/availability", requireRole('doctor'), async (req, res) => {
    try {
      const doctorId = req.session.user?.doctorId;
      if (!doctorId) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }

      const { status } = req.body;
      if (!status || !['Available', 'Unavailable'].includes(status)) {
        return res.status(400).json({ message: "Invalid status. Must be 'Available' or 'Unavailable'" });
      }

      // If switching to Available, reset current serial to 0
      const updateData: any = { status };
      if (status === 'Available') {
        updateData.currentSerial = 0;
      }

      const doctor = await storage.updateDoctor(doctorId, updateData);
      res.json(doctor);
    } catch (error) {
      res.status(500).json({ message: "Failed to update availability" });
    }
  });

  // ==================== HOSPITAL ROUTES (Protected) ====================
  app.get("/api/hospital/dashboard", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      const hospital = await storage.getHospital(hospitalId);
      res.json({ hospital });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.patch("/api/hospital/icu-beds", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      const { available } = req.body;
      if (typeof available !== 'number') {
        return res.status(400).json({ message: "Available beds must be a number" });
      }

      if (available < 0) {
        return res.status(400).json({ message: "Available beds cannot be negative" });
      }

      const hospital = await storage.updateHospitalIcuBeds(hospitalId, available);
      res.json(hospital);
    } catch (error: any) {
      // Handle validation errors with appropriate status code
      if (error.message?.includes("cannot exceed")) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to update ICU beds" });
    }
  });

  // Hospital Department Management
  app.get("/api/hospital/departments", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      const departments = await storage.getDepartmentsByHospital(hospitalId);
      res.json(departments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  app.post("/api/hospital/departments", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      const validatedData = insertDepartmentSchema.parse({
        ...req.body,
        hospitalId
      });
      
      const department = await storage.createDepartment(validatedData);
      res.json(department);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create department" });
    }
  });

  app.put("/api/hospital/departments/:id", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      // Verify department belongs to this hospital
      const existingDept = await storage.getDepartment(req.params.id);
      if (!existingDept || existingDept.hospitalId !== hospitalId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const validatedData = insertDepartmentSchema.partial().parse(req.body);
      const updated = await storage.updateDepartment(req.params.id, validatedData);
      
      if (!updated) {
        return res.status(404).json({ message: "Department not found" });
      }
      
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update department" });
    }
  });

  app.delete("/api/hospital/departments/:id", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      // Verify department belongs to this hospital
      const existingDept = await storage.getDepartment(req.params.id);
      if (!existingDept || existingDept.hospitalId !== hospitalId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const success = await storage.deleteDepartment(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Department not found" });
      }
      
      res.json({ message: "Department deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete department" });
    }
  });

  // Hospital Doctor Management
  app.get("/api/hospital/doctors", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      const doctors = await storage.getDoctorsByHospital(hospitalId);
      res.json(doctors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch doctors" });
    }
  });

  app.get("/api/hospital/stats", requireRole('hospital'), async (req, res) => {
    try {
      const hospitalId = req.session.user?.hospitalId;
      if (!hospitalId) {
        return res.status(404).json({ message: "Hospital profile not found" });
      }

      const [departments, doctors] = await Promise.all([
        storage.getDepartmentsByHospital(hospitalId),
        storage.getDoctorsByHospital(hospitalId)
      ]);

      res.json({
        totalDepartments: departments.length,
        totalDoctors: doctors.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // ==================== ADMIN ROUTES (Protected) ====================
  app.post("/api/admin/users", requireRole('admin'), async (req, res) => {
    try {
      const { username, password, role } = req.body;
      
      if (!username || !password || !role) {
        return res.status(400).json({ message: "Username, password, and role are required" });
      }

      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({ username, password: hashedPassword, role });
      
      res.json({ id: user.id, username: user.username, role: user.role });
    } catch (error) {
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.get("/api/admin/doctors", requireRole('admin'), async (req, res) => {
    try {
      const doctors = await storage.getAllDoctors();
      res.json(doctors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch doctors" });
    }
  });

  app.post("/api/admin/doctor-hospitals", requireRole('admin'), async (req, res) => {
    try {
      const { doctorId, hospitalId } = req.body;
      
      if (!doctorId || !hospitalId) {
        return res.status(400).json({ message: "doctorId and hospitalId are required" });
      }

      const relation = await storage.addDoctorToHospital(doctorId, hospitalId);
      res.json(relation);
    } catch (error) {
      res.status(500).json({ message: "Failed to assign doctor to hospital" });
    }
  });

  app.post("/api/admin/hospitals", requireRole('admin'), async (req, res) => {
    try {
      const validatedData = insertHospitalSchema.parse(req.body);
      const hospital = await storage.createHospital(validatedData);
      res.json(hospital);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid hospital data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create hospital" });
    }
  });

  app.put("/api/admin/hospitals/:id", requireRole('admin'), async (req, res) => {
    try {
      const validatedData = insertHospitalSchema.partial().parse(req.body);
      const hospital = await storage.updateHospital(req.params.id, validatedData);
      if (!hospital) {
        return res.status(404).json({ message: "Hospital not found" });
      }
      res.json(hospital);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid hospital data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update hospital" });
    }
  });

  app.delete("/api/admin/hospitals/:id", requireRole('admin'), async (req, res) => {
    try {
      const success = await storage.deleteHospital(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Hospital not found" });
      }
      res.json({ message: "Hospital deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete hospital" });
    }
  });

  app.post("/api/admin/departments", requireRole('admin'), async (req, res) => {
    try {
      const validatedData = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(validatedData);
      res.json(department);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid department data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create department" });
    }
  });

  app.put("/api/admin/departments/:id", requireRole('admin'), async (req, res) => {
    try {
      const validatedData = insertDepartmentSchema.partial().parse(req.body);
      const department = await storage.updateDepartment(req.params.id, validatedData);
      if (!department) {
        return res.status(404).json({ message: "Department not found" });
      }
      res.json(department);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid department data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update department" });
    }
  });

  app.delete("/api/admin/departments/:id", requireRole('admin'), async (req, res) => {
    try {
      const success = await storage.deleteDepartment(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Department not found" });
      }
      res.json({ message: "Department deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete department" });
    }
  });

  app.post("/api/admin/doctors", requireRole('admin'), async (req, res) => {
    try {
      const validatedData = insertDoctorSchema.parse(req.body);
      const doctor = await storage.createDoctor(validatedData);
      res.json(doctor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid doctor data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create doctor" });
    }
  });

  app.put("/api/admin/doctors/:id", requireRole('admin'), async (req, res) => {
    try {
      const validatedData = insertDoctorSchema.partial().parse(req.body);
      const doctor = await storage.updateDoctor(req.params.id, validatedData);
      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }
      res.json(doctor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid doctor data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update doctor" });
    }
  });

  app.delete("/api/admin/doctors/:id", requireRole('admin'), async (req, res) => {
    try {
      const success = await storage.deleteDoctor(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Doctor not found" });
      }
      res.json({ message: "Doctor deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete doctor" });
    }
  });

  app.get("/api/admin/appointments", requireRole('admin'), async (req, res) => {
    try {
      const appointments = await storage.getAllAppointments();
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
