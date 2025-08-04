import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertProjectSchema, insertProjectStepSchema, insertBankSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG, JPEG, and PNG files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Project routes
  app.get("/api/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projects = await storage.getUserProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      // Check if user owns the project
      if (project.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectData = insertProjectSchema.parse({ ...req.body, userId });
      const project = await storage.createProject(projectData);
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.put("/api/projects/:id", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      if (project.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updates = insertProjectSchema.partial().parse(req.body);
      const updatedProject = await storage.updateProject(req.params.id, updates);
      res.json(updatedProject);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  // Project steps routes
  app.get("/api/projects/:id/steps", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project || project.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const steps = await storage.getProjectSteps(req.params.id);
      res.json(steps);
    } catch (error) {
      console.error("Error fetching steps:", error);
      res.status(500).json({ message: "Failed to fetch steps" });
    }
  });

  app.get("/api/projects/:id/steps/:stepNumber", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project || project.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const step = await storage.getProjectStep(req.params.id, parseInt(req.params.stepNumber));
      if (!step) {
        return res.status(404).json({ message: "Step not found" });
      }
      
      res.json(step);
    } catch (error) {
      console.error("Error fetching step:", error);
      res.status(500).json({ message: "Failed to fetch step" });
    }
  });

  app.put("/api/projects/:id/steps/:stepNumber", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project || project.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const stepData = insertProjectStepSchema.parse({
        projectId: req.params.id,
        stepNumber: parseInt(req.params.stepNumber),
        ...req.body,
        completedAt: req.body.completedAt ? new Date(req.body.completedAt) : undefined,
      });
      
      const step = await storage.upsertProjectStep(stepData);
      
      // Update project progress if step is completed
      if (stepData.status === "completed") {
        const allSteps = await storage.getProjectSteps(req.params.id);
        const completedSteps = allSteps.filter(s => s.status === "completed").length;
        const progress = Math.round((completedSteps / 11) * 100);
        
        await storage.updateProject(req.params.id, {
          progress,
          currentStep: Math.min(stepData.stepNumber + 1, 11),
        });
        
        // Unlock next step
        if (stepData.stepNumber < 11) {
          await storage.upsertProjectStep({
            projectId: req.params.id,
            stepNumber: stepData.stepNumber + 1,
            status: "active",
          });
        }
      }
      
      res.json(step);
    } catch (error) {
      console.error("Error updating step:", error);
      res.status(500).json({ message: "Failed to update step" });
    }
  });

  // Document routes
  app.get("/api/projects/:id/documents", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project || project.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const stepNumber = req.query.step ? parseInt(req.query.step as string) : undefined;
      const documents = await storage.getProjectDocuments(req.params.id, stepNumber);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post("/api/projects/:id/documents", isAuthenticated, upload.single("file"), async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project || project.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // Generate structured filename: stepNumber_category_originalFileName
      const stepNumber = req.body.stepNumber ? parseInt(req.body.stepNumber) : 0;
      const category = req.body.documentCategory || "general";
      const extension = req.file.originalname.split('.').pop();
      const structuredFileName = `${stepNumber}_${category}_${req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      
      const document = await storage.createDocument({
        projectId: req.params.id,
        stepNumber: req.body.stepNumber ? parseInt(req.body.stepNumber) : null,
        fileName: structuredFileName,
        originalFileName: req.file.originalname,
        documentCategory: category,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        filePath: req.file.path,
      });
      
      res.status(201).json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  app.delete("/api/documents/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteDocument(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Bank routes
  app.get("/api/projects/:id/banks", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project || project.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const banks = await storage.getProjectBanks(req.params.id);
      res.json(banks);
    } catch (error) {
      console.error("Error fetching banks:", error);
      res.status(500).json({ message: "Failed to fetch banks" });
    }
  });

  app.post("/api/projects/:id/banks", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project || project.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const bankData = insertBankSchema.parse({
        ...req.body,
        projectId: req.params.id,
        contactDate: req.body.contactDate ? new Date(req.body.contactDate) : undefined,
      });
      
      const bank = await storage.createBank(bankData);
      res.status(201).json(bank);
    } catch (error) {
      console.error("Error creating bank:", error);
      res.status(500).json({ message: "Failed to create bank" });
    }
  });

  app.put("/api/banks/:id", isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertBankSchema.partial().parse(req.body);
      const bank = await storage.updateBank(req.params.id, updates);
      res.json(bank);
    } catch (error) {
      console.error("Error updating bank:", error);
      res.status(500).json({ message: "Failed to update bank" });
    }
  });

  app.delete("/api/banks/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteBank(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting bank:", error);
      res.status(500).json({ message: "Failed to delete bank" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
