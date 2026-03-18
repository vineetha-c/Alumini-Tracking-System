import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { industryPartnersTable, contactMessagesTable } from "@workspace/db/schema";
import { eq, ilike, or, and } from "drizzle-orm";

const router: IRouter = Router();

router.post("/register", async (req, res) => {
  try {
    const {
      name, email, phone, type, companyOrOrg, designation,
      description, technologies, website, linkedinUrl,
      openToMentor, openToHire, location,
    } = req.body;

    if (!name || !email || !type || !companyOrOrg || !description || !technologies) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const validTypes = ["software_developer", "hardware_developer", "startup"];
    if (!validTypes.includes(type)) {
      res.status(400).json({ error: "Invalid type. Must be software_developer, hardware_developer, or startup" });
      return;
    }

    const existing = await db.select().from(industryPartnersTable).where(eq(industryPartnersTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    const [partner] = await db.insert(industryPartnersTable).values({
      name, email, phone: phone || null, type, companyOrOrg,
      designation: designation || null, description, technologies,
      website: website || null, linkedinUrl: linkedinUrl || null,
      openToMentor: openToMentor ?? true,
      openToHire: openToHire ?? false,
      location: location || null,
    }).returning();

    res.status(201).json({
      ...partner,
      createdAt: partner.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("Partner register error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { type, search, openToMentor, openToHire } = req.query as Record<string, string>;

    const conditions = [];
    if (type) conditions.push(eq(industryPartnersTable.type, type));
    if (openToMentor === "true") conditions.push(eq(industryPartnersTable.openToMentor, true));
    if (openToHire === "true") conditions.push(eq(industryPartnersTable.openToHire, true));
    if (search) {
      conditions.push(
        or(
          ilike(industryPartnersTable.name, `%${search}%`),
          ilike(industryPartnersTable.companyOrOrg, `%${search}%`),
          ilike(industryPartnersTable.technologies, `%${search}%`),
          ilike(industryPartnersTable.description, `%${search}%`)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const partners = await db.select().from(industryPartnersTable)
      .where(whereClause)
      .orderBy(industryPartnersTable.createdAt);

    res.json({
      partners: partners.map(p => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
      })),
      total: partners.length,
    });
  } catch (err) {
    console.error("List partners error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [partner] = await db.select().from(industryPartnersTable)
      .where(eq(industryPartnersTable.id, id)).limit(1);

    if (!partner) {
      res.status(404).json({ error: "Partner not found" });
      return;
    }

    res.json({ ...partner, createdAt: partner.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/contact", async (req, res) => {
  try {
    const partnerId = parseInt(req.params.id);
    const { senderName, senderEmail, senderPhone, message } = req.body;

    if (!senderName || !senderEmail || !message) {
      res.status(400).json({ error: "senderName, senderEmail, and message are required" });
      return;
    }

    const [partner] = await db.select().from(industryPartnersTable)
      .where(eq(industryPartnersTable.id, partnerId)).limit(1);

    if (!partner) {
      res.status(404).json({ error: "Partner not found" });
      return;
    }

    const [msg] = await db.insert(contactMessagesTable).values({
      partnerId, senderName, senderEmail,
      senderPhone: senderPhone || null, message,
    }).returning();

    res.status(201).json({ ...msg, createdAt: msg.createdAt.toISOString() });
  } catch (err) {
    console.error("Contact error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
