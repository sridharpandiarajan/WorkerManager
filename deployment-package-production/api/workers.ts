import { VercelRequest, VercelResponse } from '@vercel/node';
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { pgTable, text, timestamp, boolean, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Define schema directly in the file
const workers = pgTable("workers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  department: text("department"),
  email: text("email"),
  phone: text("phone"),
  dateOfBirth: timestamp("date_of_birth"),
  dateOfExpiry: timestamp("date_of_expiry"),
  status: text("status").default("active"),
  emergencyContact: text("emergency_contact"),
  emergencyPhone: text("emergency_phone"),
  address: text("address"),
  nationality: text("nationality"),
  passportNumber: text("passport_number"),
  workPermit: text("work_permit"),
  medicalCertification: text("medical_certification"),
  notes: text("notes"),
});

const certifications = pgTable("certifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  workerId: uuid("worker_id").notNull(),
  courseId: uuid("course_id").notNull(),
  name: text("name").notNull(),
  certificateNumber: text("certificate_number"),
  issuedDate: timestamp("issued_date"),
  expiryDate: timestamp("expiry_date"),
  status: text("status").default("active"),
});

const insertWorkerSchema = createInsertSchema(workers).omit({ id: true });
const insertCertificationSchema = createInsertSchema(certifications).omit({ id: true });

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (!process.env.DATABASE_URL) {
      return res.status(500).json({ 
        error: 'Database connection not configured',
        message: 'DATABASE_URL environment variable is missing'
      });
    }

    const sql = neon(process.env.DATABASE_URL);
    const db = drizzle(sql);

    if (req.method === 'GET') {
      const allWorkers = await db.select().from(workers);
      return res.status(200).json(allWorkers);
    }

    if (req.method === 'POST') {
      const { worker: workerData, certifications: certificationsData = [] } = req.body;
      
      const validatedWorkerData = insertWorkerSchema.parse(workerData);
      const processedWorkerData = {
        ...validatedWorkerData,
        dateOfExpiry: validatedWorkerData.dateOfExpiry ? new Date(validatedWorkerData.dateOfExpiry) : null,
        dateOfBirth: validatedWorkerData.dateOfBirth ? new Date(validatedWorkerData.dateOfBirth) : null,
      };

      const [worker] = await db.insert(workers).values(processedWorkerData).returning();

      const createdCertifications = [];
      for (const cert of certificationsData) {
        const certificationData = {
          workerId: worker.id,
          courseId: cert.courseId,
          name: cert.name,
          certificateNumber: cert.certificateNumber,
          issuedDate: cert.issuedDate || new Date().toISOString(),
          expiryDate: cert.expiryDate || null,
          status: cert.status || 'active'
        };
        const validatedCertData = insertCertificationSchema.parse(certificationData);
        const processedCertData = {
          ...validatedCertData,
          issuedDate: validatedCertData.issuedDate ? new Date(validatedCertData.issuedDate) : new Date(),
          expiryDate: validatedCertData.expiryDate ? new Date(validatedCertData.expiryDate) : null,
        };
        const [certification] = await db.insert(certifications).values(processedCertData).returning();
        createdCertifications.push(certification);
      }

      return res.status(201).json({ worker, certifications: createdCertifications });
    }

    return res.status(405).json({ error: 'Method not allowed' });

  } catch (error: any) {
    console.error('Workers API Error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.errors,
        code: 'VALIDATION_ERROR'
      });
    }
    
    return res.status(500).json({ 
      error: 'Database operation failed',
      message: error?.message || 'Unknown error',
      code: 'WORKERS_ERROR'
    });
  }
}