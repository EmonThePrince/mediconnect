import { 
  type User, type Hospital, type Department, type Doctor, type Appointment, 
  type Schedule, type Holiday, type DoctorHospital,
  type InsertUser, type InsertHospital, type InsertDepartment, type InsertDoctor, 
  type InsertAppointment, type InsertSchedule, type InsertHoliday, type InsertDoctorHospital,
  users, hospitals, departments, doctors, appointments, schedules, holidays, doctorHospitals
} from "@shared/schema-sqlite";
import { db } from "./db";
import { eq, and, gte, lte } from "drizzle-orm";
import { hashPassword } from "./auth";

export class DatabaseStorage {
  
  // ==================== INITIALIZATION ====================
  async initializeDatabase(): Promise<void> {
    try {
      // Check if admin user exists
      const existingAdmin = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
      if (existingAdmin.length > 0) {
        return; // Already initialized
      }
      
      console.log('Initializing database with seed data...');
      await this.createSeedData();
      console.log('Database initialized successfully!');
    } catch (error) {
      console.error('Error initializing database:', error);
    }
  }

  private async createSeedData() {
    // Create admin user
    const adminPassword = await hashPassword('admin123');
    const [admin] = await db.insert(users).values({
      username: 'admin',
      password: adminPassword,
      role: 'admin'
    }).returning();

    console.log('Created admin user (username: admin, password: admin123)');

    // Create sample hospitals with user accounts
    const hospitalData = [
      { name: "Square Hospital Limited", location: "Panthapath, Dhaka", address: "18/F, Bir Uttam Qazi Nuruzzaman Sarak, West Panthapath, Dhaka 1205", phone: "+880-2-8144400", email: "info@squarehospital.com" },
      { name: "Apollo Hospital Dhaka", location: "Bashundhara, Dhaka", address: "Plot # 81, Block # E, Bashundhara R/A, Dhaka 1229", phone: "+880-2-8401661", email: "info@apollodhaka.com" },
    ];

    for (const hData of hospitalData) {
      const hospitalPassword = await hashPassword('hospital123');
      const [hospitalUser] = await db.insert(users).values({
        username: hData.name.toLowerCase().replace(/\s+/g, '_'),
        password: hospitalPassword,
        role: 'hospital'
      }).returning();

      await db.insert(hospitals).values({
        userId: hospitalUser.id,
        name: hData.name,
        location: hData.location,
        address: hData.address,
        phone: hData.phone,
        email: hData.email,
        totalIcuBeds: 20,
        availableIcuBeds: 15,
        totalDepartments: 10,
        imageUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&h=400&fit=crop"
      });
    }

    console.log('Created 2 sample hospitals (password: hospital123)');

    // Create departments
    const allHospitals = await db.select().from(hospitals);
    const departmentTypes = [
      { name: "Cardiology", icon: "Heart", color: "#ef4444" },
      { name: "Neurology", icon: "Brain", color: "#8b5cf6" },
      { name: "Orthopedics", icon: "Bone", color: "#3b82f6" },
    ];

    for (const hospital of allHospitals) {
      for (const dept of departmentTypes) {
        await db.insert(departments).values({
          hospitalId: hospital.id,
          name: dept.name,
          description: `Expert ${dept.name} care with advanced treatment`,
          icon: dept.icon,
          color: dept.color,
          totalDoctors: 3,
          services: ["Consultation", "Treatment", "Surgery"],
          equipment: ["Advanced Equipment", "Modern Facility"],
          operatingHours: "8:00 AM - 8:00 PM"
        });
      }
    }

    // Create sample doctors
    const allDepartments = await db.select().from(departments).limit(3);
    
    for (let i = 0; i < allDepartments.length; i++) {
      const dept = allDepartments[i];
      const doctorPassword = await hashPassword('doctor123');
      
      const [doctorUser] = await db.insert(users).values({
        username: `doctor${i + 1}`,
        password: doctorPassword,
        role: 'doctor'
      }).returning();

      const [doctor] = await db.insert(doctors).values({
        userId: doctorUser.id,
        departmentId: dept.id,
        name: `Dr. ${['Ahmed', 'Rahman', 'Khan'][i]} ${['Hossain', 'Ali', 'Islam'][i]}`,
        designation: "Senior Consultant",
        qualifications: "MBBS, MD, FCPS",
        specializations: [dept.name, "General Medicine"],
        bio: `Experienced ${dept.name} specialist with 15+ years of practice`,
        consultationFee: 1500,
        experience: "15+ years",
        imageUrl: `https://images.unsplash.com/photo-${['1612349317150', '1559839734', '1582750433449'][i]}-e413f6a5b16d?w=200&h=200&fit=crop`,
        currentSerial: 0,
        status: 'Available'
      }).returning();

      // Link doctor to hospital
      await db.insert(doctorHospitals).values({
        doctorId: doctor.id,
        hospitalId: dept.hospitalId
      });

      // Create weekly schedule
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'];
      for (const day of days) {
        await db.insert(schedules).values({
          doctorId: doctor.id,
          dayOfWeek: day,
          session: 'Morning',
          startTime: '09:00',
          endTime: '14:00'
        });
        
        await db.insert(schedules).values({
          doctorId: doctor.id,
          dayOfWeek: day,
          session: 'Evening',
          startTime: '16:00',
          endTime: '20:00'
        });
      }
    }

    console.log('Created 3 sample doctors (username: doctor1/doctor2/doctor3, password: doctor123)');
  }

  // ==================== USER MANAGEMENT ====================
  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return (result as any).changes > 0;
  }

  // ==================== HOSPITAL MANAGEMENT ====================
  async getHospitals(): Promise<Hospital[]> {
    return await db.select().from(hospitals);
  }

  async getHospital(id: string): Promise<Hospital | undefined> {
    const [hospital] = await db.select().from(hospitals).where(eq(hospitals.id, id));
    return hospital;
  }

  async getHospitalByUserId(userId: string): Promise<Hospital | undefined> {
    const [hospital] = await db.select().from(hospitals).where(eq(hospitals.userId, userId));
    return hospital;
  }

  async createHospital(hospital: InsertHospital): Promise<Hospital> {
    const [newHospital] = await db.insert(hospitals).values(hospital).returning();
    return newHospital;
  }

  async updateHospital(id: string, hospital: Partial<InsertHospital>): Promise<Hospital | undefined> {
    const [updated] = await db.update(hospitals).set(hospital).where(eq(hospitals.id, id)).returning();
    return updated;
  }

  async updateHospitalIcuBeds(id: string, available: number): Promise<Hospital | undefined> {
    const [updated] = await db.update(hospitals)
      .set({ availableIcuBeds: available })
      .where(eq(hospitals.id, id))
      .returning();
    return updated;
  }

  async deleteHospital(id: string): Promise<boolean> {
    const result = await db.delete(hospitals).where(eq(hospitals.id, id));
    return (result as any).changes > 0;
  }

  // ==================== DEPARTMENT MANAGEMENT ====================
  async getDepartmentsByHospital(hospitalId: string): Promise<Department[]> {
    return await db.select().from(departments).where(eq(departments.hospitalId, hospitalId));
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    const [department] = await db.select().from(departments).where(eq(departments.id, id));
    return department;
  }

  async createDepartment(department: InsertDepartment): Promise<Department> {
    const [newDept] = await db.insert(departments).values(department).returning();
    return newDept;
  }

  async updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department | undefined> {
    const [updated] = await db.update(departments).set(department).where(eq(departments.id, id)).returning();
    return updated;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    const result = await db.delete(departments).where(eq(departments.id, id));
    return (result as any).changes > 0;
  }

  // ==================== DOCTOR MANAGEMENT ====================
  async getDoctorsByDepartment(departmentId: string): Promise<Doctor[]> {
    return await db.select().from(doctors).where(eq(doctors.departmentId, departmentId));
  }

  async getDoctor(id: string): Promise<Doctor | undefined> {
    const [doctor] = await db.select().from(doctors).where(eq(doctors.id, id));
    return doctor;
  }

  async getDoctorByUserId(userId: string): Promise<Doctor | undefined> {
    const [doctor] = await db.select().from(doctors).where(eq(doctors.userId, userId));
    return doctor;
  }

  async getAllDoctors(): Promise<Doctor[]> {
    return await db.select().from(doctors);
  }

  async createDoctor(doctor: InsertDoctor): Promise<Doctor> {
    const [newDoctor] = await db.insert(doctors).values(doctor).returning();
    return newDoctor;
  }

  async updateDoctor(id: string, doctor: Partial<InsertDoctor>): Promise<Doctor | undefined> {
    const [updated] = await db.update(doctors).set(doctor).where(eq(doctors.id, id)).returning();
    return updated;
  }

  async updateDoctorSerial(id: string, serial: number): Promise<Doctor | undefined> {
    const [updated] = await db.update(doctors)
      .set({ currentSerial: serial })
      .where(eq(doctors.id, id))
      .returning();
    return updated;
  }

  async incrementDoctorSerial(id: string): Promise<Doctor | undefined> {
    const doctor = await this.getDoctor(id);
    if (!doctor) return undefined;
    return await this.updateDoctorSerial(id, doctor.currentSerial + 1);
  }

  async deleteDoctor(id: string): Promise<boolean> {
    const result = await db.delete(doctors).where(eq(doctors.id, id));
    return (result as any).changes > 0;
  }

  // ==================== DOCTOR-HOSPITAL RELATIONSHIPS ====================
  async addDoctorToHospital(doctorId: string, hospitalId: string): Promise<DoctorHospital> {
    const [relation] = await db.insert(doctorHospitals).values({ doctorId, hospitalId }).returning();
    return relation;
  }

  async removeDoctorFromHospital(doctorId: string, hospitalId: string): Promise<boolean> {
    const result = await db.delete(doctorHospitals)
      .where(and(
        eq(doctorHospitals.doctorId, doctorId),
        eq(doctorHospitals.hospitalId, hospitalId)
      ));
    return (result as any).changes > 0;
  }

  async getDoctorHospitals(doctorId: string): Promise<Hospital[]> {
    const relations = await db.select()
      .from(doctorHospitals)
      .where(eq(doctorHospitals.doctorId, doctorId));
    
    const hospitalIds = relations.map((r: DoctorHospital) => r.hospitalId);
    if (hospitalIds.length === 0) return [];
    
    return await db.select().from(hospitals).where(eq(hospitals.id, hospitalIds[0]));
  }

  // ==================== SCHEDULE MANAGEMENT ====================
  async getDoctorSchedules(doctorId: string): Promise<Schedule[]> {
    return await db.select().from(schedules).where(eq(schedules.doctorId, doctorId));
  }

  async createSchedule(schedule: InsertSchedule): Promise<Schedule> {
    const [newSchedule] = await db.insert(schedules).values(schedule).returning();
    return newSchedule;
  }

  async updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule | undefined> {
    const [updated] = await db.update(schedules).set(schedule).where(eq(schedules.id, id)).returning();
    return updated;
  }

  async deleteSchedule(id: string): Promise<boolean> {
    const result = await db.delete(schedules).where(eq(schedules.id, id));
    return (result as any).changes > 0;
  }

  // ==================== HOLIDAY MANAGEMENT ====================
  async getDoctorHolidays(doctorId: string): Promise<Holiday[]> {
    return await db.select().from(holidays).where(eq(holidays.doctorId, doctorId));
  }

  async createHoliday(holiday: InsertHoliday): Promise<Holiday> {
    const [newHoliday] = await db.insert(holidays).values(holiday).returning();
    return newHoliday;
  }

  async deleteHoliday(id: string): Promise<boolean> {
    const result = await db.delete(holidays).where(eq(holidays.id, id));
    return (result as any).changes > 0;
  }

  async isHoliday(doctorId: string, date: Date): Promise<boolean> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const [holiday] = await db.select()
      .from(holidays)
      .where(and(
        eq(holidays.doctorId, doctorId),
        gte(holidays.date, startOfDay),
        lte(holidays.date, endOfDay)
      ))
      .limit(1);

    return !!holiday;
  }

  // ==================== APPOINTMENT MANAGEMENT ====================
  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    // Generate serial number for this doctor, date, and session
    const appointmentDate = new Date(appointment.appointmentDate);
    const startOfDay = new Date(appointmentDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(appointmentDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Get existing appointments for this doctor, date, and session
    const existingAppointments = await db.select()
      .from(appointments)
      .where(and(
        eq(appointments.doctorId, appointment.doctorId),
        eq(appointments.session, appointment.session),
        gte(appointments.appointmentDate, startOfDay),
        lte(appointments.appointmentDate, endOfDay)
      ));

    const nextSerial = existingAppointments.length + 1;

    const [newAppointment] = await db.insert(appointments).values({
      ...appointment,
      serialNumber: nextSerial
    }).returning();

    return newAppointment;
  }

  async getAppointmentsByDoctor(doctorId: string, date?: Date): Promise<Appointment[]> {
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      return await db.select()
        .from(appointments)
        .where(and(
          eq(appointments.doctorId, doctorId),
          gte(appointments.appointmentDate, startOfDay),
          lte(appointments.appointmentDate, endOfDay)
        ));
    }
    
    return await db.select().from(appointments).where(eq(appointments.doctorId, doctorId));
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment;
  }

  async updateAppointment(id: string, data: Partial<InsertAppointment & { status: string }>): Promise<Appointment | undefined> {
    const [updated] = await db.update(appointments).set(data).where(eq(appointments.id, id)).returning();
    return updated;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    const result = await db.delete(appointments).where(eq(appointments.id, id));
    return (result as any).changes > 0;
  }

  async getAllAppointments(): Promise<Appointment[]> {
    return await db.select().from(appointments);
  }

  async getTodayAppointmentsByDoctor(doctorId: string): Promise<Appointment[]> {
    const today = new Date();
    return await this.getAppointmentsByDoctor(doctorId, today);
  }
}

export const storage = new DatabaseStorage();
