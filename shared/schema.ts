import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Investment projects
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  description: text("description"),
  currentStep: integer("current_step").notNull().default(1),
  progress: integer("progress").notNull().default(0),
  status: varchar("status").notNull().default("active"), // active, completed, archived
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Step data for each project
export const projectSteps = pgTable("project_steps", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid("project_id").notNull().references(() => projects.id),
  stepNumber: integer("step_number").notNull(),
  status: varchar("status").notNull().default("locked"), // locked, active, completed
  data: jsonb("data"), // Store step-specific form data
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents uploaded for projects
export const documents = pgTable("documents", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid("project_id").notNull().references(() => projects.id),
  stepNumber: integer("step_number"),
  fileName: varchar("file_name").notNull(),
  originalFileName: varchar("original_file_name").notNull(),
  documentCategory: varchar("document_category").notNull(), // e.g., "revenus_mensuels", "charges_fixes"
  fileType: varchar("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  filePath: varchar("file_path").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Bank tracking for step 3
export const banks = pgTable("banks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid("project_id").notNull().references(() => projects.id),
  name: varchar("name").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, approved, rejected
  rate: decimal("rate", { precision: 5, scale: 3 }),
  duration: integer("duration"), // in years
  fees: decimal("fees", { precision: 10, scale: 2 }),
  insurance: decimal("insurance", { precision: 5, scale: 3 }),
  contactDate: timestamp("contact_date"),
  responseDate: timestamp("response_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  steps: many(projectSteps),
  documents: many(documents),
  banks: many(banks),
}));

export const projectStepsRelations = relations(projectSteps, ({ one }) => ({
  project: one(projects, {
    fields: [projectSteps.projectId],
    references: [projects.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  project: one(projects, {
    fields: [documents.projectId],
    references: [projects.id],
  }),
}));

export const banksRelations = relations(banks, ({ one }) => ({
  project: one(projects, {
    fields: [banks.projectId],
    references: [projects.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectStepSchema = createInsertSchema(projectSteps).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  uploadedAt: true,
});

export const insertBankSchema = createInsertSchema(banks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type ProjectStep = typeof projectSteps.$inferSelect;
export type InsertProjectStep = z.infer<typeof insertProjectStepSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Bank = typeof banks.$inferSelect;
export type InsertBank = z.infer<typeof insertBankSchema>;

// Step definitions
export const STEP_DEFINITIONS = [
  {
    id: 1,
    title: "Calcul de Capacité d'Emprunt",
    description: "Déterminez votre budget d'investissement maximum.",
    icon: "fas fa-calculator",
  },
  {
    id: 2,
    title: "Définition du Projet",
    description: "Précisez vos critères et votre stratégie d'investissement.",
    icon: "fas fa-bullseye",
  },
  {
    id: 3,
    title: "Accord de Principe Bancaire",
    description: "Obtenez vos accords de principe auprès de 2 banques minimum.",
    icon: "fas fa-university",
  },
  {
    id: 4,
    title: "Analyse du Bien",
    description: "Évaluez la rentabilité de votre investissement.",
    icon: "fas fa-chart-line",
  },
  {
    id: 5,
    title: "Négociation du Prix",
    description: "Analysez le marché et négociez le meilleur prix.",
    icon: "fas fa-handshake",
  },
  {
    id: 6,
    title: "Suivi de l'Offre",
    description: "Suivez l'évolution de votre offre d'achat.",
    icon: "fas fa-file-contract",
  },
  {
    id: 7,
    title: "Signature du Compromis",
    description: "Finalisez l'avant-contrat de vente.",
    icon: "fas fa-pen-fancy",
  },
  {
    id: 8,
    title: "Négociation Finale du Prêt",
    description: "Optimisez les conditions de votre crédit.",
    icon: "fas fa-comments-dollar",
  },
  {
    id: 9,
    title: "Finalisation du Prêt",
    description: "Signez votre offre de prêt définitive.",
    icon: "fas fa-file-signature",
  },
  {
    id: 10,
    title: "Déblocage des Fonds",
    description: "Organisez le déblocage des fonds pour l'achat.",
    icon: "fas fa-money-check",
  },
  {
    id: 11,
    title: "Signature Finale",
    description: "Signez l'acte de vente chez le notaire.",
    icon: "fas fa-award",
  },
];
