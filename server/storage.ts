import {
  users,
  projects,
  projectSteps,
  documents,
  banks,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type ProjectStep,
  type InsertProjectStep,
  type Document,
  type InsertDocument,
  type Bank,
  type InsertBank,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Project operations
  getUserProjects(userId: string): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<InsertProject>): Promise<Project>;
  
  // Project steps operations
  getProjectSteps(projectId: string): Promise<ProjectStep[]>;
  getProjectStep(projectId: string, stepNumber: number): Promise<ProjectStep | undefined>;
  upsertProjectStep(step: InsertProjectStep): Promise<ProjectStep>;
  
  // Document operations
  getProjectDocuments(projectId: string, stepNumber?: number): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<void>;
  
  // Bank operations
  getProjectBanks(projectId: string): Promise<Bank[]>;
  createBank(bank: InsertBank): Promise<Bank>;
  updateBank(id: string, updates: Partial<InsertBank>): Promise<Bank>;
  deleteBank(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async getUserProjects(userId: string): Promise<Project[]> {
    return db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.updatedAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    
    // Initialize all steps as locked except step 1
    const stepPromises = Array.from({ length: 11 }, (_, i) => {
      const stepNumber = i + 1;
      return db.insert(projectSteps).values({
        projectId: newProject.id,
        stepNumber,
        status: stepNumber === 1 ? "active" : "locked",
      });
    });
    
    await Promise.all(stepPromises);
    return newProject;
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  // Project steps operations
  async getProjectSteps(projectId: string): Promise<ProjectStep[]> {
    return db.select().from(projectSteps).where(eq(projectSteps.projectId, projectId));
  }

  async getProjectStep(projectId: string, stepNumber: number): Promise<ProjectStep | undefined> {
    const [step] = await db
      .select()
      .from(projectSteps)
      .where(and(eq(projectSteps.projectId, projectId), eq(projectSteps.stepNumber, stepNumber)));
    return step;
  }

  async upsertProjectStep(step: InsertProjectStep): Promise<ProjectStep> {
    const existing = await this.getProjectStep(step.projectId, step.stepNumber);
    
    if (existing) {
      const [updated] = await db
        .update(projectSteps)
        .set({ ...step, updatedAt: new Date() })
        .where(eq(projectSteps.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(projectSteps).values(step).returning();
      return created;
    }
  }

  // Document operations
  async getProjectDocuments(projectId: string, stepNumber?: number): Promise<Document[]> {
    if (stepNumber !== undefined) {
      return db.select().from(documents).where(and(eq(documents.projectId, projectId), eq(documents.stepNumber, stepNumber)));
    }
    
    return db.select().from(documents).where(eq(documents.projectId, projectId));
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDocument] = await db.insert(documents).values(document).returning();
    return newDocument;
  }

  async deleteDocument(id: string): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // Bank operations
  async getProjectBanks(projectId: string): Promise<Bank[]> {
    return db.select().from(banks).where(eq(banks.projectId, projectId)).orderBy(desc(banks.createdAt));
  }

  async createBank(bank: InsertBank): Promise<Bank> {
    const [newBank] = await db.insert(banks).values(bank).returning();
    return newBank;
  }

  async updateBank(id: string, updates: Partial<InsertBank>): Promise<Bank> {
    const [bank] = await db
      .update(banks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(banks.id, id))
      .returning();
    return bank;
  }

  async deleteBank(id: string): Promise<void> {
    await db.delete(banks).where(eq(banks.id, id));
  }
}

export const storage = new DatabaseStorage();
