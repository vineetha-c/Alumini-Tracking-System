import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { alumniTable, adminTable } from "@workspace/db/schema";
import { eq, ilike, or, sql, and } from "drizzle-orm";
import crypto from "crypto";

const router: IRouter = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "alumni_salt_2024").digest("hex");
}

async function ensureAdminExists() {
  const existing = await db.select().from(adminTable).where(eq(adminTable.email, "admin@college.edu")).limit(1);
  if (existing.length === 0) {
    await db.insert(adminTable).values({
      name: "Admin",
      email: "admin@college.edu",
      passwordHash: hashPassword("admin123"),
    });
  }
}

router.post("/login", async (req, res) => {
  try {
    await ensureAdminExists();
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password required" });
      return;
    }

    const passwordHash = hashPassword(password);
    const [admin] = await db.select().from(adminTable)
      .where(and(eq(adminTable.email, email), eq(adminTable.passwordHash, passwordHash)))
      .limit(1);

    if (!admin) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    res.json({ id: admin.id, name: admin.name, email: admin.email, role: "admin" });
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/alumni", async (req, res) => {
  try {
    const { department, batch, skill, status, search, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (department) conditions.push(eq(alumniTable.department, department));
    if (batch) conditions.push(eq(alumniTable.passoutYear, batch));
    if (status) conditions.push(eq(alumniTable.currentStatus, status));
    if (skill) conditions.push(ilike(alumniTable.skills, `%${skill}%`));
    if (search) {
      conditions.push(
        or(
          ilike(alumniTable.name, `%${search}%`),
          ilike(alumniTable.email, `%${search}%`),
          ilike(alumniTable.company, `%${search}%`),
          ilike(alumniTable.jobRole, `%${search}%`)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(alumniTable)
      .where(whereClause);

    const alumniRows = await db.select().from(alumniTable)
      .where(whereClause)
      .orderBy(alumniTable.createdAt)
      .limit(limitNum)
      .offset(offset);

    const alumni = alumniRows.map(({ passwordHash: _, ...a }) => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    }));

    res.json({ alumni, total: countResult.count, page: pageNum, limit: limitNum });
  } catch (err) {
    console.error("List alumni error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/alumni/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [alumni] = await db.select().from(alumniTable).where(eq(alumniTable.id, id)).limit(1);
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
    console.error("Get alumni error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const allAlumni = await db.select({
      id: alumniTable.id,
      currentStatus: alumniTable.currentStatus,
      department: alumniTable.department,
      passoutYear: alumniTable.passoutYear,
      skills: alumniTable.skills,
    }).from(alumniTable);

    const totalAlumni = allAlumni.length;
    const placedCount = allAlumni.filter(a => a.currentStatus === "placed").length;
    const studyingCount = allAlumni.filter(a => a.currentStatus === "studying").length;
    const otherCount = allAlumni.filter(a => a.currentStatus === "other").length;

    const deptMap = new Map<string, number>();
    const batchMap = new Map<string, number>();
    const skillMap = new Map<string, number>();

    for (const a of allAlumni) {
      deptMap.set(a.department, (deptMap.get(a.department) || 0) + 1);
      batchMap.set(a.passoutYear, (batchMap.get(a.passoutYear) || 0) + 1);
      const skills = a.skills.split(",").map(s => s.trim()).filter(Boolean);
      for (const skill of skills) {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      }
    }

    const departmentBreakdown = Array.from(deptMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const batchBreakdown = Array.from(batchMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const topSkills = Array.from(skillMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({ totalAlumni, placedCount, studyingCount, otherCount, departmentBreakdown, batchBreakdown, topSkills });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/departments", async (_req, res) => {
  try {
    const rows = await db.selectDistinct({ department: alumniTable.department }).from(alumniTable).orderBy(alumniTable.department);
    res.json({ items: rows.map(r => r.department) });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/batches", async (_req, res) => {
  try {
    const rows = await db.selectDistinct({ passoutYear: alumniTable.passoutYear }).from(alumniTable).orderBy(alumniTable.passoutYear);
    res.json({ items: rows.map(r => r.passoutYear) });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/skills", async (_req, res) => {
  try {
    const rows = await db.select({ skills: alumniTable.skills }).from(alumniTable);
    const skillSet = new Set<string>();
    for (const row of rows) {
      row.skills.split(",").map(s => s.trim()).filter(Boolean).forEach(s => skillSet.add(s));
    }
    res.json({ items: Array.from(skillSet).sort() });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
