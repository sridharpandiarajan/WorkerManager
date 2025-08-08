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
    const courseNames = [
      "HVAC", "Scaffolding", "Fall Arrest", "First Aid", "CPR/AED", "Confined Space", "Ladder Safety", 
      "Electrical Safety", "Lockout/Tagout", "Hot Work", "Chemical Safety", "Welding Safety", 
      "Crane Operation", "Forklift Operation", "Excavation Safety", "Personal Protective Equipment", 
      "Hazard Communication", "Machine Guarding", "Respiratory Protection", "Hearing Conservation", 
      "Ergonomics", "Bloodborne Pathogens", "Fire Safety", "Emergency Action Plan", "Material Handling", 
      "Hand and Power Tools", "Rigging and Lifting", "Asbestos Awareness", "Lead Safety", 
      "Silica Awareness", "Working at Height", "Site Safety Orientation", "Competent Person", 
      "Safety Leadership", "Accident Investigation", "Job Safety Analysis", "Permit Required Confined Space", 
      "Aerial Lift", "Powder Actuated Tools", "Trenching and Excavation", "Steel Erection", 
      "Concrete and Masonry", "Demolition Safety", "Stairways and Ladders", "Motor Vehicle Safety", 
      "Workplace Violence Prevention", "Drug and Alcohol Awareness", "Environmental Awareness", 
      "Spill Prevention", "Waste Management", "Storm Water Management", "Quality Control", 
      "Blueprint Reading", "OSHA 10-Hour Construction", "OSHA 30-Hour Construction", 
      "OSHA 10-Hour General Industry", "OSHA 30-Hour General Industry", "Supervisor Safety Training", 
      "New Employee Orientation", "Toolbox Talks", "Safety Meeting Training", "Incident Reporting", 
      "Near Miss Reporting", "Safety Committee Training", "Return to Work", "Workers Compensation", 
      "Right to Know", "Defensive Driving", "Equipment Inspection", "Pre-Task Planning", 
      "Risk Assessment", "Safety Culture", "Behavioral Based Safety", "Stop Work Authority", 
      "Emergency Response", "Evacuation Procedures", "Fire Extinguisher Training", "Security Awareness"
    ];

    for (const courseName of courseNames) {
      await this.createCourse({ name: courseName, isActive: true });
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
