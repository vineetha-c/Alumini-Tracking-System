import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const industryPartnersTable = pgTable("industry_partners", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  type: text("type").notNull(), // software_developer | hardware_developer | startup
  companyOrOrg: text("company_or_org").notNull(),
  designation: text("designation"),
  description: text("description").notNull(),
  technologies: text("technologies").notNull(), // comma-separated
  website: text("website"),
  linkedinUrl: text("linkedin_url"),
  openToMentor: boolean("open_to_mentor").notNull().default(true),
  openToHire: boolean("open_to_hire").notNull().default(false),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPartnerSchema = createInsertSchema(industryPartnersTable).omit({ id: true, createdAt: true });
export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type IndustryPartner = typeof industryPartnersTable.$inferSelect;

export const contactMessagesTable = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  partnerId: serial("partner_id").notNull(),
  senderName: text("sender_name").notNull(),
  senderEmail: text("sender_email").notNull(),
  senderPhone: text("sender_phone"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ContactMessage = typeof contactMessagesTable.$inferSelect;
