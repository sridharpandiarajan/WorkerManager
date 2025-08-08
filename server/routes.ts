import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkerSchema, insertCourseSchema, insertCertificationSchema } from "@shared/schema";
import multer from "multer";
import * as XLSX from "xlsx";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  // Workers routes
  app.get("/api/workers", async (req, res) => {
    try {
      const workers = await storage.getWorkersWithCertifications();
      res.json(workers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workers" });
    }
  });

  app.get("/api/workers/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      const workers = await storage.searchWorkers(query);
      res.json(workers);
    } catch (error) {
      res.status(500).json({ message: "Failed to search workers" });
    }
  });

  app.get("/api/workers/:id", async (req, res) => {
    try {
      const worker = await storage.getWorkerWithCertifications(req.params.id);
      if (!worker) {
        return res.status(404).json({ message: "Worker not found" });
      }
      res.json(worker);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch worker" });
    }
  });

  app.post("/api/workers", async (req, res) => {
    try {
      const validatedData = insertWorkerSchema.parse(req.body);
      const worker = await storage.createWorker(validatedData);
      res.status(201).json(worker);
    } catch (error) {
      res.status(400).json({ message: "Invalid worker data" });
    }
  });

  app.patch("/api/workers/:id", async (req, res) => {
    try {
      const validatedData = insertWorkerSchema.partial().parse(req.body);
      const worker = await storage.updateWorker(req.params.id, validatedData);
      if (!worker) {
        return res.status(404).json({ message: "Worker not found" });
      }
      res.json(worker);
    } catch (error) {
      res.status(400).json({ message: "Invalid worker data" });
    }
  });

  app.delete("/api/workers/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWorker(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Worker not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete worker" });
    }
  });

  // Courses routes
  app.get("/api/courses", async (req, res) => {
    try {
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post("/api/courses", async (req, res) => {
    try {
      const validatedData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(validatedData);
      res.status(201).json(course);
    } catch (error) {
      res.status(400).json({ message: "Invalid course data" });
    }
  });

  // Certifications routes
  app.get("/api/certifications", async (req, res) => {
    try {
      const certifications = await storage.getAllCertifications();
      res.json(certifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certifications" });
    }
  });

  app.get("/api/certifications/expiring/:days", async (req, res) => {
    try {
      const days = parseInt(req.params.days);
      const certifications = await storage.getExpiringCertifications(days);
      res.json(certifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expiring certifications" });
    }
  });

  app.post("/api/certifications", async (req, res) => {
    try {
      const validatedData = insertCertificationSchema.parse(req.body);
      const certification = await storage.createCertification(validatedData);
      res.status(201).json(certification);
    } catch (error) {
      res.status(400).json({ message: "Invalid certification data" });
    }
  });

  // Excel import route
  app.post("/api/import/excel", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      const workers = [];
      for (const row of data as any[]) {
        const worker = {
          employeeId: row['Employee ID'] || row['employeeId'] || '',
          name: row['Name'] || row['name'] || '',
          email: row['Email'] || row['email'] || '',
          phone: row['Phone'] || row['phone'] || '',
          position: row['Position'] || row['position'] || '',
          department: row['Department'] || row['department'] || '',
          startDate: row['Start Date'] || row['startDate'] ? new Date(row['Start Date'] || row['startDate']) : null,
          isActive: true,
        };

        if (worker.employeeId && worker.name) {
          workers.push(worker);
        }
      }

      const createdWorkers = await storage.createWorkersInBulk(workers);
      res.json({ 
        message: `Successfully imported ${createdWorkers.length} workers`,
        workers: createdWorkers 
      });
    } catch (error) {
      console.error('Import error:', error);
      res.status(500).json({ message: "Failed to import Excel file" });
    }
  });

  // Excel export route
  app.get("/api/export/workers", async (req, res) => {
    try {
      const workers = await storage.getWorkersWithCertifications();
      
      const exportData = workers.map(worker => ({
        'Employee ID': worker.employeeId,
        'Name': worker.name,
        'Email': worker.email || '',
        'Phone': worker.phone || '',
        'Position': worker.position || '',
        'Department': worker.department || '',
        'Start Date': worker.startDate ? new Date(worker.startDate).toLocaleDateString() : '',
        'Certifications Count': worker.certifications.length,
        'Active Certifications': worker.certifications.filter(c => c.status === 'active').length,
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Workers');

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      res.setHeader('Content-Disposition', 'attachment; filename=workers.xlsx');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.send(buffer);
    } catch (error) {
      res.status(500).json({ message: "Failed to export workers data" });
    }
  });

  // Statistics route
  app.get("/api/stats", async (req, res) => {
    try {
      const workers = await storage.getAllWorkers();
      const courses = await storage.getAllCourses();
      const certifications = await storage.getAllCertifications();
      const expiring = await storage.getExpiringCertifications(30);

      const stats = {
        totalWorkers: workers.length,
        activeCourses: courses.length,
        totalCertifications: certifications.length,
        expiringSoon: expiring.length,
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
