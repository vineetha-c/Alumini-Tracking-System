import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { alumniTable, adminTable } from "@workspace/db/schema";
import { eq, ilike, or, sql, and, inArray } from "drizzle-orm";
import crypto from "crypto";

const router: IRouter = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "alumni_salt_2024").digest("hex");
}

router.post("/register", async (req, res) => {
  try {
    const {
      name, email, password, passoutYear, degree, department,
      skills, currentStatus, company, jobRole,
      higherStudiesInstitution, linkedinUrl, phoneNumber
    } = req.body;

    if (!name || !email || !password || !passoutYear || !degree || !department || !skills || !currentStatus) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const existing = await db.select().from(alumniTable).where(eq(alumniTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    const passwordHash = hashPassword(password);
    const [alumni] = await db.insert(alumniTable).values({
      name, email, passwordHash, passoutYear, degree, department,
      skills, currentStatus: currentStatus || "other",
      company: company || null, jobRole: jobRole || null,
      higherStudiesInstitution: higherStudiesInstitution || null,
      linkedinUrl: linkedinUrl || null, phoneNumber: phoneNumber || null,
    }).returning();

    const { passwordHash: _, ...safeAlumni } = alumni;
    res.status(201).json({
      ...safeAlumni,
      createdAt: alumni.createdAt.toISOString(),
      updatedAt: alumni.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password required" });
      return;
    }

    const passwordHash = hashPassword(password);
    const [alumni] = await db.select().from(alumniTable)
      .where(and(eq(alumniTable.email, email), eq(alumniTable.passwordHash, passwordHash)))
      .limit(1);

    if (!alumni) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    res.json({ id: alumni.id, name: alumni.name, email: alumni.email, role: "alumni" });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me", async (req, res) => {
  try {
    const alumniId = Number(req.query.alumniId);
    if (!alumniId) {
      res.status(400).json({ error: "alumniId required" });
      return;
    }

    const [alumni] = await db.select().from(alumniTable).where(eq(alumniTable.id, alumniId)).limit(1);
    if (!alumni) {
      res.status(404).json({ error: "Alumni not found" });
      return;
    }

    const { passwordHash: _, ...safeAlumni } = alumni;
    res.json({
      ...safeAlumni,
      createdAt: alumni.createdAt.toISOString(),
      updatedAt: alumni.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/me/update", async (req, res) => {
  try {
    const {
      id, name, passoutYear, degree, department, skills, currentStatus,
      company, jobRole, higherStudiesInstitution, linkedinUrl, phoneNumber
    } = req.body;

    if (!id) {
      res.status(400).json({ error: "id required" });
      return;
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (name !== undefined) updates.name = name;
    if (passoutYear !== undefined) updates.passoutYear = passoutYear;
    if (degree !== undefined) updates.degree = degree;
    if (department !== undefined) updates.department = department;
    if (skills !== undefined) updates.skills = skills;
    if (currentStatus !== undefined) updates.currentStatus = currentStatus;
    if (company !== undefined) updates.company = company;
    if (jobRole !== undefined) updates.jobRole = jobRole;
    if (higherStudiesInstitution !== undefined) updates.higherStudiesInstitution = higherStudiesInstitution;
    if (linkedinUrl !== undefined) updates.linkedinUrl = linkedinUrl;
    if (phoneNumber !== undefined) updates.phoneNumber = phoneNumber;

    const [updated] = await db.update(alumniTable)
      .set(updates)
      .where(eq(alumniTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Alumni not found" });
      return;
    }

    const { passwordHash: _, ...safeAlumni } = updated;
    res.json({
      ...safeAlumni,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
