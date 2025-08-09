import { pgTable, text, timestamp, boolean, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const workers = pgTable("workers", {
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

export const courses = pgTable("courses", {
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

export const certifications = pgTable("certifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  workerId: uuid("worker_id").notNull(),
  courseId: uuid("course_id").notNull(),
  name: text("name").notNull(),
  certificateNumber: text("certificate_number"),
  issuedDate: timestamp("issued_date"),
  expiryDate: timestamp("expiry_date"),
  status: text("status").default("active"),
});

// Insert schemas
export const insertWorkerSchema = createInsertSchema(workers).omit({ id: true });
export const insertCourseSchema = createInsertSchema(courses).omit({ id: true });
export const insertCertificationSchema = createInsertSchema(certifications).omit({ id: true });

// Types
export type InsertWorker = z.infer<typeof insertWorkerSchema>;
export type SelectWorker = typeof workers.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type SelectCourse = typeof courses.$inferSelect;
export type InsertCertification = z.infer<typeof insertCertificationSchema>;
export type SelectCertification = typeof certifications.$inferSelect;