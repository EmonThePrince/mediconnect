import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const hospitals = pgTable("hospitals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  totalIcuBeds: integer("total_icu_beds").notNull().default(0),
  availableIcuBeds: integer("available_icu_beds").notNull().default(0),
  totalDepartments: integer("total_departments").notNull().default(0),
  isEmergency24x7: boolean("is_emergency_24x7").notNull().default(true),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hospitalId: varchar("hospital_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  totalDoctors: integer("total_doctors").notNull().default(0),
  services: text("services").array(),
  equipment: text("equipment").array(),
  operatingHours: text("operating_hours"),
});

export const doctors = pgTable("doctors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hospitalId: varchar("hospital_id").notNull(),
  departmentId: varchar("department_id").notNull(),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  qualifications: text("qualifications").notNull(),
  specializations: text("specializations").array(),
  experience: text("experience"),
  imageUrl: text("image_url"),
  availability: text("availability"), // JSON string for schedule
  currentSerial: integer("current_serial").notNull().default(1),
  totalPatients: integer("total_patients").notNull().default(0),
  isAvailableToday: boolean("is_available_today").notNull().default(true),
});

export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  doctorId: varchar("doctor_id").notNull(),
  patientName: text("patient_name").notNull(),
  patientPhone: text("patient_phone").notNull(),
  serialNumber: integer("serial_number").notNull(),
  session: text("session").notNull(),
  appointmentDate: timestamp("appointment_date").notNull(),
  status: text("status").notNull().default('pending'), // pending, completed, cancelled
  createdAt: timestamp("created_at").default(sql`now()`),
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
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
});

export type Hospital = typeof hospitals.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type Doctor = typeof doctors.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;

export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
