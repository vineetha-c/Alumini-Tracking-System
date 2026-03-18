import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const alumniTable = pgTable("alumni", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  passoutYear: text("passout_year").notNull(),
  degree: text("degree").notNull(),
  department: text("department").notNull(),
  skills: text("skills").notNull(),
  currentStatus: text("current_status").notNull().default("other"),
  company: text("company"),
  jobRole: text("job_role"),
  higherStudiesInstitution: text("higher_studies_institution"),
  linkedinUrl: text("linkedin_url"),
  phoneNumber: text("phone_number"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAlumniSchema = createInsertSchema(alumniTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAlumni = z.infer<typeof insertAlumniSchema>;
export type Alumni = typeof alumniTable.$inferSelect;

export const adminTable = pgTable("admins", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Admin = typeof adminTable.$inferSelect;
