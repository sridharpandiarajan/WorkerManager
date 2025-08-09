import { VercelRequest, VercelResponse } from '@vercel/node';
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { pgTable, text, timestamp, boolean, uuid } from "drizzle-orm/pg-core";

// Define schema directly in the file to avoid import issues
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

const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  duration: text("duration"),
  provider: text("provider"),
  isActive: boolean("is_active").default(true),
  requirements: text("requirements"),
  expiryMonths: text("expiry_months"),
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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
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

    const [allWorkers, allCourses, allCertifications] = await Promise.all([
      db.select().from(workers),
      db.select().from(courses), 
      db.select().from(certifications)
    ]);

    const expiringSoon = allCertifications.filter(cert => {
      if (!cert.expiryDate) return false;
      const expiry = new Date(cert.expiryDate);
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      return expiry <= thirtyDaysFromNow;
    });

    const stats = {
      totalWorkers: allWorkers.length,
      activeCourses: allCourses.filter(c => c.isActive).length,
      totalCertifications: allCertifications.length,
      expiringSoon: expiringSoon.length
    };

    return res.status(200).json(stats);

  } catch (error: any) {
    console.error('Stats API Error:', error);
    
    return res.status(500).json({
      error: 'Database connection failed',
      message: error?.message || 'Unknown error',
      code: 'STATS_ERROR'
    });
  }
}