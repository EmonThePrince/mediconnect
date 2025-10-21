import { sql } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for authentication
export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  username: text("username").notNull().unique(),
  password: text("password").notNull(), // hashed password
  role: text("role").notNull(), // 'admin', 'doctor', 'hospital'
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const hospitals = sqliteTable("hospitals", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").references(() => users.id), // Link to user account
  name: text("name").notNull(),
  location: text("location").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  totalIcuBeds: integer("total_icu_beds").notNull().default(0),
  availableIcuBeds: integer("available_icu_beds").notNull().default(0),
  totalDepartments: integer("total_departments").notNull().default(0),
  isEmergency24x7: integer("is_emergency_24x7", { mode: 'boolean' }).notNull().default(true),
  imageUrl: text("image_url"),
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const departments = sqliteTable("departments", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  hospitalId: text("hospital_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  totalDoctors: integer("total_doctors").notNull().default(0),
  services: text("services", { mode: 'json' }).$type<string[]>(),
  equipment: text("equipment", { mode: 'json' }).$type<string[]>(),
  operatingHours: text("operating_hours"),
});

export const doctors = sqliteTable("doctors", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id), // Link to user account
  departmentId: text("department_id").notNull().references(() => departments.id),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  qualifications: text("qualifications").notNull(),
  specializations: text("specializations", { mode: 'json' }).$type<string[]>(),
  bio: text("bio"),
  consultationFee: integer("consultation_fee").notNull().default(800), // First visit fee
  followUpFee: integer("follow_up_fee").notNull().default(500), // Follow-up visit fee
  experience: text("experience"),
  imageUrl: text("image_url"),
  chamberAddress: text("chamber_address"), // Doctor's chamber/clinic address
  contactNumber: text("contact_number"), // Direct contact
  visitingHours: text("visiting_hours"), // e.g., "Sat-Thu: 5pm-9pm"
  currentSerial: integer("current_serial").notNull().default(0),
  status: text("status").notNull().default('Available'), // 'Available' or 'On Leave'
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Many-to-many relationship: doctors can work at multiple hospitals
export const doctorHospitals = sqliteTable("doctor_hospitals", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  doctorId: text("doctor_id").notNull().references(() => doctors.id),
  hospitalId: text("hospital_id").notNull().references(() => hospitals.id),
});

// Doctor schedules (weekly recurring)
export const schedules = sqliteTable("schedules", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  doctorId: text("doctor_id").notNull().references(() => doctors.id),
  dayOfWeek: text("day_of_week").notNull(), // 'Monday', 'Tuesday', etc.
  session: text("session").notNull(), // 'Morning', 'Evening'
  startTime: text("start_time").notNull(), // '09:00'
  endTime: text("end_time").notNull(), // '14:00'
});

// Doctor holidays (specific dates when doctor is unavailable)
export const holidays = sqliteTable("holidays", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  doctorId: text("doctor_id").notNull().references(() => doctors.id),
  date: integer("date", { mode: 'timestamp' }).notNull(),
  reason: text("reason"),
});

export const appointments = sqliteTable("appointments", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  doctorId: text("doctor_id").notNull().references(() => doctors.id),
  patientName: text("patient_name").notNull(),
  patientAge: integer("patient_age").notNull(),
  patientGender: text("patient_gender").notNull(), // 'Male', 'Female', 'Other'
  patientPhone: text("patient_phone").notNull(),
  appointmentDate: integer("appointment_date", { mode: 'timestamp' }).notNull(), // Specific date
  session: text("session").notNull(), // 'Morning' or 'Evening'
  serialNumber: integer("serial_number").notNull(),
  status: text("status").notNull().default('Normal'), // 'Normal', 'Late', 'Cancelled'
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Schema validators
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertHospitalSchema = createInsertSchema(hospitals).omit({
  id: true,
  createdAt: true,
});

export const insertDepartmentSchema = createInsertSchema(departments).omit({
  id: true,
});

export const insertDoctorSchema = createInsertSchema(doctors).omit({
  id: true,
  createdAt: true,
});

export const insertDoctorHospitalSchema = createInsertSchema(doctorHospitals).omit({
  id: true,
});

export const insertScheduleSchema = createInsertSchema(schedules).omit({
  id: true,
});

export const insertHolidaySchema = createInsertSchema(holidays).omit({
  id: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
  serialNumber: true, // Auto-generated
});

// Custom schemas for login
export const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
});

// Appointment booking schema with validation
export const bookAppointmentSchema = z.object({
  doctorId: z.string(),
  patientName: z.string().min(2),
  patientAge: z.number().min(1).max(150),
  patientGender: z.enum(['Male', 'Female', 'Other']),
  patientPhone: z.string().min(10),
  appointmentDate: z.string().or(z.date()), // Will be validated for 3-day limit
  session: z.enum(['Morning', 'Evening']),
});

// Type exports
export type User = typeof users.$inferSelect;
export type Hospital = typeof hospitals.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type Doctor = typeof doctors.$inferSelect;
export type DoctorHospital = typeof doctorHospitals.$inferSelect;
export type Schedule = typeof schedules.$inferSelect;
export type Holiday = typeof holidays.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type InsertDoctorHospital = z.infer<typeof insertDoctorHospitalSchema>;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;
export type InsertHoliday = z.infer<typeof insertHolidaySchema>;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type BookAppointment = z.infer<typeof bookAppointmentSchema>;
