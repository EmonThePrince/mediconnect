import { 
  type User, type Hospital, type Department, type Doctor, type Appointment, 
  type Schedule, type Holiday, type DoctorHospital,
  type InsertUser, type InsertHospital, type InsertDepartment, type InsertDoctor, 
  type InsertAppointment, type InsertSchedule, type InsertHoliday, type InsertDoctorHospital,
  users, hospitals, departments, doctors, appointments, schedules, holidays, doctorHospitals
} from "@shared/schema-sqlite";
import { db } from "./db";
import { eq, and, gte, lte, ne, sql } from "drizzle-orm";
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

    // Create sample hospitals with user accounts - Across Bangladesh
    const hospitalData = [
      // Dhaka Division (8 hospitals)
      { 
        name: "Square Hospital Limited", 
        location: "Panthapath, Dhaka", 
        address: "18/F, Bir Uttam Qazi Nuruzzaman Sarak, West Panthapath, Dhaka 1205", 
        phone: "+880-2-8144400", 
        email: "info@squarehospital.com",
        totalIcuBeds: 25,
        availableIcuBeds: 18,
        imageUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&h=400&fit=crop"
      },
      { 
        name: "Apollo Hospital Dhaka", 
        location: "Bashundhara, Dhaka", 
        address: "Plot # 81, Block # E, Bashundhara R/A, Dhaka 1229", 
        phone: "+880-2-8401661", 
        email: "info@apollodhaka.com",
        totalIcuBeds: 30,
        availableIcuBeds: 12,
        imageUrl: "https://images.unsplash.com/photo-1632833239869-a37e3a5806d2?w=800&h=400&fit=crop"
      },
      { 
        name: "BIRDEM General Hospital", 
        location: "Shahbagh, Dhaka", 
        address: "122, Kazi Nazrul Islam Avenue, Shahbagh, Dhaka 1000", 
        phone: "+880-2-9661551", 
        email: "info@birdem.org.bd",
        totalIcuBeds: 20,
        availableIcuBeds: 5,
        imageUrl: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=800&h=400&fit=crop"
      },
      { 
        name: "United Hospital Limited", 
        location: "Gulshan, Dhaka", 
        address: "Plot 15, Road 71, Gulshan, Dhaka 1212", 
        phone: "+880-2-8836000", 
        email: "info@uhlbd.com",
        totalIcuBeds: 28,
        availableIcuBeds: 20,
        imageUrl: "https://images.unsplash.com/photo-1519494140681-03ca042f1b51?w=800&h=400&fit=crop"
      },
      { 
        name: "Evercare Hospital Dhaka", 
        location: "Bashundhara, Dhaka", 
        address: "Plot # 81, Block # E, Bashundhara R/A, Dhaka 1229", 
        phone: "+880-2-5566-8800", 
        email: "info@evercarebd.com",
        totalIcuBeds: 35,
        availableIcuBeds: 25,
        imageUrl: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&h=400&fit=crop"
      },
      { 
        name: "Labaid Specialized Hospital", 
        location: "Dhanmondi, Dhaka", 
        address: "House # 1, Road # 4, Dhanmondi R/A, Dhaka 1205", 
        phone: "+880-2-8616678", 
        email: "info@labaid.com.bd",
        totalIcuBeds: 18,
        availableIcuBeds: 15,
        imageUrl: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&h=400&fit=crop"
      },
      { 
        name: "Dhaka Medical College Hospital", 
        location: "Shahbagh, Dhaka", 
        address: "Secretariat Road, Shahbagh, Dhaka 1000", 
        phone: "+880-2-9667036", 
        email: "info@dmch.gov.bd",
        totalIcuBeds: 40,
        availableIcuBeds: 5,
        imageUrl: "https://images.unsplash.com/photo-1512678080530-7760d81faba6?w=800&h=400&fit=crop"
      },
      { 
        name: "Holy Family Red Crescent Hospital", 
        location: "Eskaton, Dhaka", 
        address: "1 Eskaton Garden Road, Ramna, Dhaka 1000", 
        phone: "+880-2-8314401", 
        email: "info@holyfamilyhospital.org",
        totalIcuBeds: 16,
        availableIcuBeds: 14,
        imageUrl: "https://images.unsplash.com/photo-1625321148717-cf4d06652848?w=800&h=400&fit=crop"
      },
      
      // Chittagong Division (4 hospitals)
      { 
        name: "Chittagong Medical College Hospital", 
        location: "Panchlaish, Chittagong", 
        address: "KB Fazlul Kader Road, Panchlaish, Chittagong 4203", 
        phone: "+880-31-621301", 
        email: "info@cmch.gov.bd",
        totalIcuBeds: 35,
        availableIcuBeds: 22,
        imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&h=400&fit=crop"
      },
      { 
        name: "Chevron Clinical Laboratory Chittagong", 
        location: "Agrabad, Chittagong", 
        address: "61/A, Agrabad C/A, Chittagong 4100", 
        phone: "+880-31-716234", 
        email: "info@chevronctg.com",
        totalIcuBeds: 20,
        availableIcuBeds: 8,
        imageUrl: "https://images.unsplash.com/photo-1504439468489-c8920d796a29?w=800&h=400&fit=crop"
      },
      { 
        name: "Metropolitan Hospital Chittagong", 
        location: "Nasirabad, Chittagong", 
        address: "22, CDA Avenue, Nasirabad, Chittagong 4215", 
        phone: "+880-31-652288", 
        email: "info@metrohos.com",
        totalIcuBeds: 24,
        availableIcuBeds: 19,
        imageUrl: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=800&h=400&fit=crop"
      },
      { 
        name: "Parkview Hospital Chittagong", 
        location: "Khulshi, Chittagong", 
        address: "House # 5, Road # 3, Khulshi, Chittagong 4225", 
        phone: "+880-31-657890", 
        email: "info@parkviewctg.com",
        totalIcuBeds: 18,
        availableIcuBeds: 16,
        imageUrl: "https://images.unsplash.com/photo-1586772002345-339f8042a777?w=800&h=400&fit=crop"
      },
      
      // Rajshahi Division (2 hospitals)
      { 
        name: "Rajshahi Medical College Hospital", 
        location: "Laxmipur, Rajshahi", 
        address: "Laxmipur, Rajshahi 6000", 
        phone: "+880-721-772104", 
        email: "info@rmch.gov.bd",
        totalIcuBeds: 30,
        availableIcuBeds: 11,
        imageUrl: "https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=800&h=400&fit=crop"
      },
      { 
        name: "Popular Diagnostic Centre Rajshahi", 
        location: "Shaheb Bazar, Rajshahi", 
        address: "Alupatti Road, Shaheb Bazar, Rajshahi 6100", 
        phone: "+880-721-775566", 
        email: "info@popularraj.com",
        totalIcuBeds: 15,
        availableIcuBeds: 12,
        imageUrl: "https://images.unsplash.com/photo-1596541223130-5d31a73fb6c6?w=800&h=400&fit=crop"
      },
      
      // Khulna Division (2 hospitals)
      { 
        name: "Khulna Medical College Hospital", 
        location: "Moylapota, Khulna", 
        address: "Medical College Road, Moylapota, Khulna 9000", 
        phone: "+880-41-761317", 
        email: "info@kmch.gov.bd",
        totalIcuBeds: 28,
        availableIcuBeds: 7,
        imageUrl: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&h=400&fit=crop"
      },
      { 
        name: "Gazi Medical College Hospital Khulna", 
        location: "Dakbangla, Khulna", 
        address: "Dakbangla Main Road, Khulna 9100", 
        phone: "+880-41-723456", 
        email: "info@gazimed-khulna.com",
        totalIcuBeds: 22,
        availableIcuBeds: 18,
        imageUrl: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800&h=400&fit=crop"
      },
      
      // Sylhet Division (2 hospitals)
      { 
        name: "Sylhet MAG Osmani Medical College Hospital", 
        location: "Chowhatta, Sylhet", 
        address: "Medical College Road, Chowhatta, Sylhet 3100", 
        phone: "+880-821-713391", 
        email: "info@somch.gov.bd",
        totalIcuBeds: 32,
        availableIcuBeds: 4,
        imageUrl: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&h=400&fit=crop"
      },
      { 
        name: "Mount Adora Hospital Sylhet", 
        location: "Zindabazar, Sylhet", 
        address: "Zindabazar Junction, Sylhet 3100", 
        phone: "+880-821-726789", 
        email: "info@mountadora.com",
        totalIcuBeds: 16,
        availableIcuBeds: 13,
        imageUrl: "https://images.unsplash.com/photo-1632833239869-a37e3a5806d2?w=800&h=400&fit=crop"
      },
      
      // Rangpur Division (2 hospitals)
      { 
        name: "Rangpur Medical College Hospital", 
        location: "Medical Road, Rangpur", 
        address: "Medical College Road, Rangpur 5400", 
        phone: "+880-521-63214", 
        email: "info@rmchr.gov.bd",
        totalIcuBeds: 26,
        availableIcuBeds: 0,
        imageUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&h=400&fit=crop"
      },
      { 
        name: "Central Hospital Rangpur", 
        location: "Station Road, Rangpur", 
        address: "Station Road, Rangpur 5400", 
        phone: "+880-521-66789", 
        email: "info@centralrangpur.com",
        totalIcuBeds: 14,
        availableIcuBeds: 10,
        imageUrl: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=800&h=400&fit=crop"
      },
    ];

    const createdHospitals = [];
    for (const hData of hospitalData) {
      const hospitalPassword = await hashPassword('hospital123');
      const [hospitalUser] = await db.insert(users).values({
        username: hData.name.toLowerCase().replace(/\s+/g, '_').replace(/\./g, ''),
        password: hospitalPassword,
        role: 'hospital'
      }).returning();

      const [hospital] = await db.insert(hospitals).values({
        userId: hospitalUser.id,
        name: hData.name,
        location: hData.location,
        address: hData.address,
        phone: hData.phone,
        email: hData.email,
        totalIcuBeds: hData.totalIcuBeds,
        availableIcuBeds: hData.availableIcuBeds,
        totalDepartments: 8,
        imageUrl: hData.imageUrl
      }).returning();

      createdHospitals.push(hospital);
    }

    console.log(`Created ${hospitalData.length} sample hospitals (password: hospital123)`);

    // Create departments
    const allHospitals = await db.select().from(hospitals);
    const departmentTypes = [
      { 
        name: "Cardiology", 
        icon: "Heart", 
        color: "#ef4444",
        description: "Comprehensive cardiac care with advanced diagnostic and treatment facilities",
        services: ["Angiography", "Angioplasty", "Cardiac Surgery", "ECG", "Echo", "Stress Test"],
        equipment: ["Cath Lab", "Cardiac ICU", "Echo Machine", "Holter Monitor"]
      },
      { 
        name: "Neurology", 
        icon: "Brain", 
        color: "#8b5cf6",
        description: "Expert neurological care for brain, spine, and nervous system disorders",
        services: ["Brain Surgery", "Stroke Treatment", "Epilepsy Care", "EEG", "EMG"],
        equipment: ["MRI Scanner", "CT Scanner", "Neuro ICU", "EEG Machine"]
      },
      { 
        name: "Orthopedics", 
        icon: "Bone", 
        color: "#3b82f6",
        description: "Advanced bone, joint, and musculoskeletal treatment",
        services: ["Joint Replacement", "Fracture Treatment", "Sports Medicine", "Physiotherapy"],
        equipment: ["Digital X-Ray", "Arthroscopy", "C-Arm", "Physiotherapy Unit"]
      },
      { 
        name: "Pediatrics", 
        icon: "Baby", 
        color: "#f59e0b",
        description: "Specialized child healthcare with neonatal and pediatric ICU",
        services: ["Vaccination", "Growth Monitoring", "Neonatal Care", "Child Surgery"],
        equipment: ["NICU", "Pediatric ICU", "Incubators", "Ventilators"]
      },
      { 
        name: "Gynecology", 
        icon: "Activity", 
        color: "#ec4899",
        description: "Comprehensive women's health and maternity services",
        services: ["Antenatal Care", "Normal Delivery", "C-Section", "Gynae Surgery"],
        equipment: ["Labor Room", "OT", "Ultrasound", "Fetal Monitor"]
      },
    ];

    const createdDepartments = [];
    for (const hospital of allHospitals) {
      for (const dept of departmentTypes) {
        const [department] = await db.insert(departments).values({
          hospitalId: hospital.id,
          name: dept.name,
          description: dept.description,
          icon: dept.icon,
          color: dept.color,
          totalDoctors: Math.floor(Math.random() * 3) + 3, // 3-5 doctors
          services: dept.services,
          equipment: dept.equipment,
          operatingHours: "8:00 AM - 10:00 PM (OPD), 24/7 Emergency"
        }).returning();
        createdDepartments.push(department);
      }
    }

    // Create sample doctors - multiple per department for realism
    const doctorProfiles = [
      // Cardiology doctors
      { name: "Dr. Mohammad Rahman", designation: "Senior Consultant, Interventional Cardiology", qualifications: "MBBS, MD (Cardiology), FCPS", specializations: ["Interventional Cardiology", "Heart Failure"], bio: "Specialized in coronary interventions with 18+ years of experience", firstVisitFee: 2000, followUpFee: 1200, experience: "18+ years", image: "1612349317150", chamber: "Popular Diagnostic Centre, Dhanmondi", contact: "+880-1711-123456", hours: "Sat-Thu: 5:00 PM - 9:00 PM" },
      { name: "Dr. Fatima Ahmed", designation: "Consultant, Cardiology", qualifications: "MBBS, MD (Cardiology)", specializations: ["Pediatric Cardiology", "Echocardiography"], bio: "Expert in pediatric heart diseases and cardiac imaging", firstVisitFee: 1800, followUpFee: 1000, experience: "12+ years", image: "1559839734", chamber: "Lab Aid Hospital, Dhanmondi", contact: "+880-1712-234567", hours: "Sat-Thu: 4:00 PM - 8:00 PM" },
      
      // Neurology doctors
      { name: "Dr. Ashraf Khan", designation: "Professor, Neurosurgery", qualifications: "MBBS, MS (Neurosurgery), FRCS", specializations: ["Brain Surgery", "Spine Surgery"], bio: "Leading neurosurgeon specialized in complex brain and spine surgeries", firstVisitFee: 2500, followUpFee: 1500, experience: "20+ years", image: "1582750433449", chamber: "BIRDEM General Hospital, Shahbagh", contact: "+880-1713-345678", hours: "Sun-Thu: 10:00 AM - 2:00 PM" },
      { name: "Dr. Nusrat Jahan", designation: "Consultant, Neurology", qualifications: "MBBS, MD (Neurology)", specializations: ["Stroke", "Epilepsy"], bio: "Expert in stroke management and epilepsy treatment", firstVisitFee: 1500, followUpFee: 900, experience: "15+ years", image: "1594824609347", chamber: "Green Life Medical College, Dhaka", contact: "+880-1714-456789", hours: "Sat-Wed: 5:00 PM - 9:00 PM" },
      
      // Orthopedics doctors
      { name: "Dr. Mahmud Hassan", designation: "Senior Consultant, Orthopedic Surgery", qualifications: "MBBS, MS (Orthopedics), FRCS", specializations: ["Joint Replacement", "Sports Medicine"], bio: "Specialist in knee and hip replacement surgeries", firstVisitFee: 1800, followUpFee: 1100, experience: "16+ years", image: "1551601651", chamber: "Dhaka Medical College Hospital, Dhaka", contact: "+880-1715-567890", hours: "Sat-Thu: 3:00 PM - 7:00 PM" },
      { name: "Dr. Sharmin Akter", designation: "Consultant, Orthopedics", qualifications: "MBBS, MS (Orthopedics)", specializations: ["Fracture", "Pediatric Orthopedics"], bio: "Expert in fracture management and children's bone problems", firstVisitFee: 1500, followUpFee: 900, experience: "10+ years", image: "1573496359897", chamber: "City Hospital, Mohakhali", contact: "+880-1716-678901", hours: "Sun-Thu: 4:00 PM - 8:00 PM" },
      
      // Pediatrics doctors
      { name: "Dr. Kamal Uddin", designation: "Professor, Pediatrics", qualifications: "MBBS, DCH, FCPS (Pediatrics)", specializations: ["Neonatology", "Child Care"], bio: "Experienced in newborn care and childhood diseases", firstVisitFee: 1200, followUpFee: 700, experience: "22+ years", image: "1622253692", chamber: "Shishu Hospital, Mirpur", contact: "+880-1717-789012", hours: "Sat-Thu: 9:00 AM - 1:00 PM" },
      { name: "Dr. Taslima Begum", designation: "Consultant, Pediatrics", qualifications: "MBBS, DCH", specializations: ["Vaccination", "Growth Disorders"], bio: "Specialist in childhood vaccination and growth monitoring", firstVisitFee: 1000, followUpFee: 600, experience: "12+ years", image: "1594824609347", chamber: "Care Hospital, Banani", contact: "+880-1718-890123", hours: "Sun-Thu: 3:00 PM - 7:00 PM" },
      
      // Gynecology doctors
      { name: "Dr. Nasrin Sultana", designation: "Senior Consultant, Obstetrics & Gynecology", qualifications: "MBBS, FCPS (Gynecology)", specializations: ["High Risk Pregnancy", "Infertility"], bio: "Expert in managing complicated pregnancies and infertility treatment", firstVisitFee: 1500, followUpFee: 900, experience: "18+ years", image: "1594824609347", chamber: "Ad-Din Women's Hospital, Moghbazar", contact: "+880-1719-901234", hours: "Sat-Wed: 5:00 PM - 9:00 PM" },
      { name: "Dr. Rehana Khatun", designation: "Consultant, Gynecology", qualifications: "MBBS, FCPS", specializations: ["Normal Delivery", "Gynae Surgery"], bio: "Experienced in normal deliveries and gynecological surgeries", firstVisitFee: 1200, followUpFee: 700, experience: "14+ years", image: "1551601651", chamber: "Comfort Nursing Home, Dhanmondi", contact: "+880-1720-012345", hours: "Sun-Thu: 4:00 PM - 8:00 PM" },
    ];

    let doctorIndex = 0;
    // Assign 2 doctors to each department
    for (const dept of createdDepartments) {
      const doctorsForDept = doctorProfiles.filter(d => 
        d.specializations.some(s => s.toLowerCase().includes(dept.name.toLowerCase())) ||
        dept.name === "Cardiology" && doctorIndex < 2 ||
        dept.name === "Neurology" && doctorIndex >= 2 && doctorIndex < 4 ||
        dept.name === "Orthopedics" && doctorIndex >= 4 && doctorIndex < 6 ||
        dept.name === "Pediatrics" && doctorIndex >= 6 && doctorIndex < 8 ||
        dept.name === "Gynecology" && doctorIndex >= 8
      ).slice(0, 2);

      for (let i = 0; i < 2 && doctorIndex < doctorProfiles.length; i++) {
        const profile = doctorProfiles[doctorIndex];
        const doctorPassword = await hashPassword('doctor123');
        
        const [doctorUser] = await db.insert(users).values({
          username: `doctor${doctorIndex + 1}`,
          password: doctorPassword,
          role: 'doctor'
        }).returning();

        const [doctor] = await db.insert(doctors).values({
          userId: doctorUser.id,
          departmentId: dept.id,
          name: profile.name,
          designation: profile.designation,
          qualifications: profile.qualifications,
          specializations: profile.specializations,
          bio: profile.bio,
          consultationFee: profile.firstVisitFee,
          followUpFee: profile.followUpFee,
          experience: profile.experience,
          chamberAddress: profile.chamber,
          contactNumber: profile.contact,
          visitingHours: profile.hours,
          imageUrl: `https://images.unsplash.com/photo-${profile.image}-e413f6a5b16d?w=200&h=200&fit=crop`,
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
          
          // Not all doctors have evening sessions
          if (doctorIndex % 3 !== 0) { // 2 out of 3 doctors have evening sessions
            await db.insert(schedules).values({
              doctorId: doctor.id,
              dayOfWeek: day,
              session: 'Evening',
              startTime: '16:00',
              endTime: '20:00'
            });
          }
        }

        doctorIndex++;
      }
    }

    console.log(`Created ${doctorIndex} sample doctors (username: doctor1-${doctorIndex}, password: doctor123)`);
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
    const allHospitals = await db.select().from(hospitals);
    
    // Get department counts for each hospital
    const hospitalsWithCounts = await Promise.all(
      allHospitals.map(async (hospital: Hospital) => {
        const deptCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(departments)
          .where(eq(departments.hospitalId, hospital.id));
        
        return {
          ...hospital,
          totalDepartments: Number(deptCount[0]?.count || 0)
        };
      })
    );
    
    return hospitalsWithCounts;
  }

  async getHospital(id: string): Promise<Hospital | undefined> {
    const [hospital] = await db.select().from(hospitals).where(eq(hospitals.id, id));
    
    if (!hospital) return undefined;
    
    // Get actual department count
    const deptCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(departments)
      .where(eq(departments.hospitalId, id));
    
    return {
      ...hospital,
      totalDepartments: Number(deptCount[0]?.count || 0)
    };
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
    // Get current hospital to validate against total beds
    const [hospital] = await db.select().from(hospitals).where(eq(hospitals.id, id));
    
    if (!hospital) {
      throw new Error("Hospital not found");
    }
    
    // Validate: available beds cannot exceed total beds
    if (available < 0) {
      throw new Error("Available beds cannot be negative");
    }
    
    if (available > hospital.totalIcuBeds) {
      throw new Error(`Available beds (${available}) cannot exceed total beds (${hospital.totalIcuBeds})`);
    }
    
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
    // Get departments with dynamic doctor count
    const depts = await db.select().from(departments).where(eq(departments.hospitalId, hospitalId));
    
    // For each department, count the actual number of doctors
    const deptsWithCounts = await Promise.all(
      depts.map(async (dept: Department) => {
        const [result] = await db
          .select({ count: sql<number>`count(*)` })
          .from(doctors)
          .where(eq(doctors.departmentId, dept.id));
        
        return {
          ...dept,
          totalDoctors: result?.count || 0,
        };
      })
    );
    
    return deptsWithCounts;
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

  async getDoctorsByHospital(hospitalId: string): Promise<Doctor[]> {
    // Get all doctor-hospital relationships for this hospital
    const relations = await db.select()
      .from(doctorHospitals)
      .where(eq(doctorHospitals.hospitalId, hospitalId));
    
    if (relations.length === 0) return [];
    
    // Get doctor IDs
    const doctorIds = relations.map((r: DoctorHospital) => r.doctorId);
    
    // Fetch all doctors - SQLite doesn't support IN clause easily, so we filter manually
    const allDoctors = await db.select().from(doctors);
    return allDoctors.filter((d: Doctor) => doctorIds.includes(d.id));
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
    // Important: Serial numbers are unique per doctor, per date, per session
    const existingAppointments = await db.select()
      .from(appointments)
      .where(and(
        eq(appointments.doctorId, appointment.doctorId),
        eq(appointments.session, appointment.session),
        gte(appointments.appointmentDate, startOfDay),
        lte(appointments.appointmentDate, endOfDay),
        // Exclude cancelled appointments from serial count
        ne(appointments.status, 'Cancelled')
      ));

    const nextSerial = existingAppointments.length + 1;

    console.log(`Creating appointment for doctor ${appointment.doctorId}, date ${appointmentDate.toDateString()}, session ${appointment.session}`);
    console.log(`Existing appointments: ${existingAppointments.length}, Next serial: ${nextSerial}`);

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
