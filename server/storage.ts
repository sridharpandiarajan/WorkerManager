import { 
  type Worker, 
  type InsertWorker,
  type Course,
  type InsertCourse,
  type Certification,
  type InsertCertification,
  type WorkerWithCertifications
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Workers
  getWorker(id: string): Promise<Worker | undefined>;
  getWorkerByEmployeeId(employeeId: string): Promise<Worker | undefined>;
  getAllWorkers(): Promise<Worker[]>;
  getWorkersWithCertifications(): Promise<WorkerWithCertifications[]>;
  getWorkerWithCertifications(id: string): Promise<WorkerWithCertifications | undefined>;
  createWorker(worker: any): Promise<Worker>;
  updateWorker(id: string, worker: any): Promise<Worker | undefined>;
  deleteWorker(id: string): Promise<boolean>;
  searchWorkers(query: string): Promise<Worker[]>;

  // Courses
  getCourse(id: string): Promise<Course | undefined>;
  getAllCourses(): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course | undefined>;
  deleteCourse(id: string): Promise<boolean>;

  // Certifications
  getCertification(id: string): Promise<Certification | undefined>;
  getAllCertifications(): Promise<Certification[]>;
  getCertificationsByWorker(workerId: string): Promise<(Certification & { course: Course })[]>;
  createCertification(certification: any): Promise<Certification>;
  updateCertification(id: string, certification: any): Promise<Certification | undefined>;
  deleteCertification(id: string): Promise<boolean>;
  getExpiringCertifications(days: number): Promise<(Certification & { worker: Worker; course: Course })[]>;

  // Bulk operations
  createWorkersInBulk(workers: any[]): Promise<Worker[]>;
}

export class MemStorage implements IStorage {
  private workers: Map<string, Worker>;
  private courses: Map<string, Course>;
  private certifications: Map<string, Certification>;

  constructor() {
    this.workers = new Map();
    this.courses = new Map();
    this.certifications = new Map();

    // Initialize with some sample courses
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    const sampleCourses = [
      { name: "HVAC", description: "Heating, Ventilation, and Air Conditioning", duration: 40, isActive: true },
      { name: "Scaffolding", description: "Scaffolding setup and safety", duration: 16, isActive: true },
      { name: "Fall Arrest", description: "Fall arrest systems and safety", duration: 8, isActive: true },
      { name: "First Aid", description: "Basic first aid training", duration: 8, isActive: true },
      { name: "CPR/AED", description: "Cardiopulmonary resuscitation and AED training", duration: 4, isActive: true },
      { name: "Confined Space", description: "Confined space entry procedures", duration: 16, isActive: true },
      { name: "Ladder Safety", description: "Ladder safety and usage", duration: 4, isActive: true },
      { name: "Electrical Safety", description: "Electrical safety procedures", duration: 8, isActive: true },
      { name: "Lockout/Tagout", description: "Lockout/Tagout procedures", duration: 4, isActive: true },
      { name: "Hot Work", description: "Hot work permit procedures", duration: 8, isActive: true },
      { name: "Chemical Safety", description: "Chemical handling and safety", duration: 8, isActive: true },
      { name: "Welding Safety", description: "Welding safety procedures", duration: 16, isActive: true },
      { name: "Crane Operation", description: "Crane operation and safety", duration: 32, isActive: true },
      { name: "Forklift Operation", description: "Forklift operation and safety", duration: 8, isActive: true },
      { name: "Excavation Safety", description: "Excavation and trenching safety", duration: 8, isActive: true },
      { name: "Personal Protective Equipment", description: "PPE selection and usage", duration: 4, isActive: true },
      { name: "Hazard Communication", description: "Hazard communication training", duration: 4, isActive: true },
      { name: "Machine Guarding", description: "Machine guarding safety", duration: 4, isActive: true },
      { name: "Respiratory Protection", description: "Respiratory protection program", duration: 8, isActive: true },
      { name: "Hearing Conservation", description: "Hearing conservation program", duration: 4, isActive: true },
      { name: "Ergonomics", description: "Workplace ergonomics", duration: 4, isActive: true },
      { name: "Bloodborne Pathogens", description: "Bloodborne pathogen safety", duration: 2, isActive: true },
      { name: "Fire Safety", description: "Fire prevention and safety", duration: 4, isActive: true },
      { name: "Emergency Action Plan", description: "Emergency procedures", duration: 4, isActive: true },
      { name: "Material Handling", description: "Safe material handling", duration: 4, isActive: true },
      { name: "Hand and Power Tools", description: "Tool safety", duration: 4, isActive: true },
      { name: "Rigging and Lifting", description: "Rigging and lifting procedures", duration: 16, isActive: true },
      { name: "Asbestos Awareness", description: "Asbestos awareness training", duration: 8, isActive: true },
      { name: "Lead Safety", description: "Lead safety awareness", duration: 8, isActive: true },
      { name: "Silica Awareness", description: "Silica exposure awareness", duration: 4, isActive: true },
      { name: "Working at Height", description: "Working at height safety", duration: 8, isActive: true },
      { name: "Site Safety Orientation", description: "General site safety orientation", duration: 4, isActive: true },
      { name: "Competent Person", description: "Competent person training", duration: 16, isActive: true },
      { name: "Safety Leadership", description: "Safety leadership training", duration: 8, isActive: true },
      { name: "Accident Investigation", description: "Accident investigation procedures", duration: 8, isActive: true },
      { name: "Job Safety Analysis", description: "Job safety analysis", duration: 4, isActive: true },
      { name: "Permit Required Confined Space", description: "PRCS entry procedures", duration: 24, isActive: true },
      { name: "Aerial Lift", description: "Aerial lift operation", duration: 8, isActive: true },
      { name: "Powder Actuated Tools", description: "Powder actuated tool safety", duration: 4, isActive: true },
      { name: "Trenching and Excavation", description: "Trenching safety procedures", duration: 8, isActive: true },
      { name: "Steel Erection", description: "Steel erection safety", duration: 16, isActive: true },
      { name: "Concrete and Masonry", description: "Concrete and masonry safety", duration: 8, isActive: true },
      { name: "Demolition Safety", description: "Demolition procedures", duration: 8, isActive: true },
      { name: "Stairways and Ladders", description: "Stairway and ladder safety", duration: 4, isActive: true },
      { name: "Motor Vehicle Safety", description: "Motor vehicle operation safety", duration: 4, isActive: true },
      { name: "Workplace Violence Prevention", description: "Violence prevention training", duration: 4, isActive: true },
      { name: "Drug and Alcohol Awareness", description: "Substance abuse awareness", duration: 2, isActive: true },
      { name: "Environmental Awareness", description: "Environmental protection", duration: 4, isActive: true },
      { name: "Spill Prevention", description: "Spill prevention and response", duration: 4, isActive: true },
      { name: "Waste Management", description: "Waste management procedures", duration: 4, isActive: true },
      { name: "Storm Water Management", description: "Storm water pollution prevention", duration: 4, isActive: true },
      { name: "Quality Control", description: "Quality control procedures", duration: 8, isActive: true },
      { name: "Blueprint Reading", description: "Construction blueprint reading", duration: 16, isActive: true },
      { name: "OSHA 10-Hour Construction", description: "OSHA 10-hour construction safety", duration: 10, isActive: true },
      { name: "OSHA 30-Hour Construction", description: "OSHA 30-hour construction safety", duration: 30, isActive: true },
      { name: "OSHA 10-Hour General Industry", description: "OSHA 10-hour general industry", duration: 10, isActive: true },
      { name: "OSHA 30-Hour General Industry", description: "OSHA 30-hour general industry", duration: 30, isActive: true },
      { name: "Supervisor Safety Training", description: "Supervisor safety responsibilities", duration: 8, isActive: true },
      { name: "New Employee Orientation", description: "New employee safety orientation", duration: 4, isActive: true },
      { name: "Toolbox Talks", description: "Daily safety toolbox talks", duration: 1, isActive: true },
      { name: "Safety Meeting Training", description: "Safety meeting facilitation", duration: 4, isActive: true },
      { name: "Incident Reporting", description: "Incident reporting procedures", duration: 2, isActive: true },
      { name: "Near Miss Reporting", description: "Near miss reporting", duration: 2, isActive: true },
      { name: "Safety Committee Training", description: "Safety committee operations", duration: 8, isActive: true },
      { name: "Return to Work", description: "Return to work procedures", duration: 4, isActive: true },
      { name: "Workers Compensation", description: "Workers compensation awareness", duration: 2, isActive: true },
      { name: "Right to Know", description: "Employee right to know", duration: 2, isActive: true },
      { name: "Defensive Driving", description: "Defensive driving techniques", duration: 4, isActive: true },
      { name: "Equipment Inspection", description: "Equipment inspection procedures", duration: 4, isActive: true },
      { name: "Pre-Task Planning", description: "Pre-task safety planning", duration: 2, isActive: true },
      { name: "Risk Assessment", description: "Risk assessment procedures", duration: 8, isActive: true },
      { name: "Safety Culture", description: "Building safety culture", duration: 4, isActive: true },
      { name: "Behavioral Based Safety", description: "Behavioral safety programs", duration: 8, isActive: true },
      { name: "Stop Work Authority", description: "Stop work authority training", duration: 2, isActive: true },
      { name: "Emergency Response", description: "Emergency response procedures", duration: 8, isActive: true },
      { name: "Evacuation Procedures", description: "Emergency evacuation", duration: 4, isActive: true },
      { name: "Fire Extinguisher Training", description: "Fire extinguisher usage", duration: 2, isActive: true },
      { name: "Security Awareness", description: "Workplace security awareness", duration: 2, isActive: true },
    ];

    for (const course of sampleCourses) {
      await this.createCourse(course);
    }
  }

  // Workers
  async getWorker(id: string): Promise<Worker | undefined> {
    return this.workers.get(id);
  }

  async getWorkerByEmployeeId(employeeId: string): Promise<Worker | undefined> {
    return Array.from(this.workers.values()).find(
      (worker) => worker.workersId === employeeId,
    );
  }

  async getAllWorkers(): Promise<Worker[]> {
    return Array.from(this.workers.values()).filter(w => w.isActive);
  }

  async getWorkersWithCertifications(): Promise<WorkerWithCertifications[]> {
    const workers = await this.getAllWorkers();
    const result: WorkerWithCertifications[] = [];

    for (const worker of workers) {
      const certifications = await this.getCertificationsByWorker(worker.id);
      result.push({ ...worker, certifications });
    }

    return result;
  }

  async getWorkerWithCertifications(id: string): Promise<WorkerWithCertifications | undefined> {
    const worker = await this.getWorker(id);
    if (!worker) return undefined;

    const certifications = await this.getCertificationsByWorker(id);
    return { ...worker, certifications };
  }

  async createWorker(insertWorker: any): Promise<Worker> {
    const id = randomUUID();
    const worker: Worker = { 
      ...insertWorker, 
      id,
      entity: insertWorker.entity || null,
      serialNumber: insertWorker.serialNumber || null,
      designation: insertWorker.designation || null,
      contactNo: insertWorker.contactNo || null,
      nationality: insertWorker.nationality || null,
      wpNo: insertWorker.wpNo || null,
      nricFinNo: insertWorker.nricFinNo || null,
      dateOfExpiry: insertWorker.dateOfExpiry || null,
      dateOfBirth: insertWorker.dateOfBirth || null,
      isActive: insertWorker.isActive ?? true
    };
    this.workers.set(id, worker);
    return worker;
  }

  async updateWorker(id: string, workerUpdate: any): Promise<Worker | undefined> {
    const existingWorker = this.workers.get(id);
    if (!existingWorker) return undefined;

    const updatedWorker = { ...existingWorker, ...workerUpdate };
    this.workers.set(id, updatedWorker);
    return updatedWorker;
  }

  async deleteWorker(id: string): Promise<boolean> {
    return this.workers.delete(id);
  }

  async searchWorkers(query: string): Promise<Worker[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.workers.values()).filter(worker =>
      worker.isActive && (
        worker.nameOfWorkers.toLowerCase().includes(lowerQuery) ||
        worker.workersId.toLowerCase().includes(lowerQuery) ||
        worker.designation?.toLowerCase().includes(lowerQuery) ||
        worker.contactNo?.toLowerCase().includes(lowerQuery) ||
        worker.nationality?.toLowerCase().includes(lowerQuery) ||
        worker.nricFinNo?.toLowerCase().includes(lowerQuery)
      )
    );
  }

  // Courses
  async getCourse(id: string): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getAllCourses(): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(c => c.isActive);
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = randomUUID();
    const course: Course = { 
      ...insertCourse, 
      id,
      description: insertCourse.description || null,
      duration: insertCourse.duration || null,
      isActive: insertCourse.isActive ?? true
    };
    this.courses.set(id, course);
    return course;
  }

  async updateCourse(id: string, courseUpdate: Partial<InsertCourse>): Promise<Course | undefined> {
    const existingCourse = this.courses.get(id);
    if (!existingCourse) return undefined;

    const updatedCourse = { ...existingCourse, ...courseUpdate };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  async deleteCourse(id: string): Promise<boolean> {
    return this.courses.delete(id);
  }

  // Certifications
  async getCertification(id: string): Promise<Certification | undefined> {
    return this.certifications.get(id);
  }

  async getAllCertifications(): Promise<Certification[]> {
    return Array.from(this.certifications.values());
  }

  async getCertificationsByWorker(workerId: string): Promise<(Certification & { course: Course })[]> {
    const workerCertifications = Array.from(this.certifications.values())
      .filter(cert => cert.workerId === workerId);
    
    const result = [];
    for (const cert of workerCertifications) {
      const course = await this.getCourse(cert.courseId);
      if (course) {
        result.push({ ...cert, course });
      }
    }
    
    return result;
  }

  async createCertification(insertCertification: any): Promise<Certification> {
    const id = randomUUID();
    const certification: Certification = { 
      ...insertCertification, 
      id,
      certificateNumber: insertCertification.certificateNumber || null,
      issuedDate: insertCertification.issuedDate || null,
      expiryDate: insertCertification.expiryDate || null,
      status: insertCertification.status || "active"
    };
    this.certifications.set(id, certification);
    return certification;
  }

  async updateCertification(id: string, certificationUpdate: any): Promise<Certification | undefined> {
    const existingCertification = this.certifications.get(id);
    if (!existingCertification) return undefined;

    const updatedCertification = { ...existingCertification, ...certificationUpdate };
    this.certifications.set(id, updatedCertification);
    return updatedCertification;
  }

  async deleteCertification(id: string): Promise<boolean> {
    return this.certifications.delete(id);
  }

  async getExpiringCertifications(days: number): Promise<(Certification & { worker: Worker; course: Course })[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);

    const result = [];
    for (const cert of Array.from(this.certifications.values())) {
      if (cert.expiryDate && new Date(cert.expiryDate) <= cutoffDate) {
        const worker = await this.getWorker(cert.workerId);
        const course = await this.getCourse(cert.courseId);
        if (worker && course) {
          result.push({ ...cert, worker, course });
        }
      }
    }
    
    return result;
  }

  async createWorkersInBulk(workers: InsertWorker[]): Promise<Worker[]> {
    const createdWorkers = [];
    for (const worker of workers) {
      const created = await this.createWorker(worker);
      createdWorkers.push(created);
    }
    return createdWorkers;
  }
}

export const storage = new MemStorage();
