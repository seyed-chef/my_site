import Database from "libsql";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { normalizeOrderData } from "./order-data";
import {
  seedExperiences,
  seedProjects,
  seedServices,
  seedSettings,
  seedSkills,
  skillFingerPlacements,
} from "./seed";
import type {
  Experience,
  MessageRecord,
  OrderFileRecord,
  OrderPromptRecord,
  OrderRecord,
  OrderStatus,
  Project,
  Service,
  SiteSettings,
  Skill,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = path.join(DATA_DIR, "site.db");

declare global {
  var __shsDb: InstanceType<typeof Database> | undefined;
}

type Db = InstanceType<typeof Database>;

// libsql remote mode does not bind @named parameters, so translate them to
// positional ? parameters (expanding repeats) before preparing.
function withPositionalParams(db: Db): Db {
  const origPrepare = db.prepare.bind(db);
  db.prepare = ((sql: string) => {
    const names: string[] = [];
    const translated = sql.replace(/@([A-Za-z_][A-Za-z0-9_]*)/g, (_m, name: string) => {
      names.push(name);
      return "?";
    });
    const stmt = origPrepare(translated);
    if (!names.length) return stmt;
    const expand = (args: unknown[]) => {
      const first = args[0];
      if (args.length === 1 && first && typeof first === "object" && !Buffer.isBuffer(first) && !(first instanceof Uint8Array)) {
        const obj = first as Record<string, unknown>;
        return names.map((n) => obj[n] ?? null);
      }
      return args;
    };
    const origRun = stmt.run.bind(stmt);
    const origGet = stmt.get.bind(stmt);
    const origAll = stmt.all.bind(stmt);
    stmt.run = (...args: unknown[]) => origRun(...expand(args));
    stmt.get = (...args: unknown[]) => origGet(...expand(args));
    stmt.all = (...args: unknown[]) => origAll(...expand(args));
    return stmt;
  }) as Db["prepare"];
  return db;
}

function createSchema(db: InstanceType<typeof Database>) {
  try { db.pragma("journal_mode = WAL"); } catch { /* embedded replica manages its own journal */ }
  try { db.pragma("foreign_keys = ON"); } catch { /* ignore */ }
  for (const stmt of SCHEMA_STATEMENTS) db.prepare(stmt).run();
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`,
  `CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'fullstack',
      summary TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'منتشرشده',
      visibility TEXT NOT NULL DEFAULT 'public',
      featured INTEGER NOT NULL DEFAULT 0,
      needs_confirmation INTEGER NOT NULL DEFAULT 0,
      role TEXT NOT NULL DEFAULT '',
      goal TEXT NOT NULL DEFAULT '',
      problem TEXT NOT NULL DEFAULT '',
      solution TEXT NOT NULL DEFAULT '',
      architecture TEXT NOT NULL DEFAULT '',
      design_notes TEXT NOT NULL DEFAULT '',
      features TEXT NOT NULL DEFAULT '[]',
      tech TEXT NOT NULL DEFAULT '[]',
      sections TEXT NOT NULL DEFAULT '[]',
      live_url TEXT NOT NULL DEFAULT '',
      repo_url TEXT NOT NULL DEFAULT '',
      visual TEXT NOT NULL DEFAULT 'portfolio',
      sort INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
  `CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      name_en TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'frontend',
      level TEXT NOT NULL DEFAULT 'familiar',
      description TEXT NOT NULL DEFAULT '',
      usage TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'Code2',
      related_project TEXT NOT NULL DEFAULT '',
      related_projects TEXT NOT NULL DEFAULT '[]',
      tools TEXT NOT NULL DEFAULT '[]',
      hand TEXT NOT NULL DEFAULT '',
      finger INTEGER NOT NULL DEFAULT 0,
      art TEXT NOT NULL DEFAULT 'auto',
      needs_confirmation INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0
    )`,
  `CREATE TABLE IF NOT EXISTS experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      field TEXT NOT NULL DEFAULT '',
      period TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT '',
      problem TEXT NOT NULL DEFAULT '',
      tech TEXT NOT NULL DEFAULT '[]',
      related_project TEXT NOT NULL DEFAULT '',
      needs_confirmation INTEGER NOT NULL DEFAULT 0,
      sort INTEGER NOT NULL DEFAULT 0
    )`,
  `CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'LayoutTemplate',
      summary TEXT NOT NULL DEFAULT '',
      problem TEXT NOT NULL DEFAULT '',
      audience TEXT NOT NULL DEFAULT '',
      deliverable TEXT NOT NULL DEFAULT '',
      steps TEXT NOT NULL DEFAULT '[]',
      active INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0
    )`,
  `CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      notes TEXT NOT NULL DEFAULT '',
      contact_name TEXT NOT NULL DEFAULT '',
      contact_email TEXT NOT NULL DEFAULT '',
      contact_phone TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
  `CREATE TABLE IF NOT EXISTS order_files (
      id TEXT PRIMARY KEY,
      order_id TEXT,
      original_name TEXT NOT NULL,
      stored_name TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      data BLOB,
      created_at TEXT NOT NULL
    )`,
  `CREATE TABLE IF NOT EXISTS order_prompts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      version INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )`,
  `CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
    )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      reset_at INTEGER NOT NULL
    )`,
];

function seedIfEmpty(db: InstanceType<typeof Database>) {
  const now = new Date().toISOString();

  const settingsCount = db.prepare("SELECT COUNT(*) AS c FROM settings").get() as { c: number };
  if (settingsCount.c === 0) {
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(
      "site",
      JSON.stringify(seedSettings),
    );
  }

  const projectCount = db.prepare("SELECT COUNT(*) AS c FROM projects").get() as { c: number };
  if (projectCount.c === 0) {
    const insertProject = db.prepare(`
      INSERT INTO projects (
        slug, title, kind, category, summary, year, status, visibility, featured,
        needs_confirmation, role, goal, problem, solution, architecture, design_notes,
        features, tech, sections, live_url, repo_url, visual, sort, created_at, updated_at
      ) VALUES (
        @slug, @title, @kind, @category, @summary, @year, @status, @visibility, @featured,
        @needs_confirmation, @role, @goal, @problem, @solution, @architecture, @design_notes,
        @features, @tech, @sections, @live_url, @repo_url, @visual, @sort, @created_at, @updated_at
      )
    `);
    {
      for (const p of seedProjects) {
        insertProject.run({
          slug: p.slug,
          title: p.title,
          kind: p.kind,
          category: p.category,
          summary: p.summary,
          year: p.year,
          status: p.status,
          visibility: p.visibility,
          featured: p.featured ? 1 : 0,
          needs_confirmation: p.needsConfirmation ? 1 : 0,
          role: p.role,
          goal: p.goal,
          problem: p.problem,
          solution: p.solution,
          architecture: p.architecture,
          design_notes: p.designNotes,
          features: JSON.stringify(p.features),
          tech: JSON.stringify(p.tech),
          sections: JSON.stringify(p.sections),
          live_url: p.liveUrl,
          repo_url: p.repoUrl,
          visual: p.visual,
          sort: p.sort,
          created_at: now,
          updated_at: now,
        });
      }
    }
  }

  migrateSkillsTable(db);
  migrateMessagesTable(db);
  migrateSettingsDefaults(db);

  const skillCount = db.prepare("SELECT COUNT(*) AS c FROM skills").get() as { c: number };
  if (skillCount.c === 0) {
    const insertSkill = db.prepare(`
      INSERT INTO skills (
        name, name_en, category, level, description, usage, icon, related_project,
        related_projects, tools, hand, finger, art, needs_confirmation, active, sort
      ) VALUES (
        @name, @name_en, @category, @level, @description, @usage, @icon, @related_project,
        @related_projects, @tools, @hand, @finger, @art, @needs_confirmation, @active, @sort
      )
    `);
    {
      for (const s of seedSkills) {
        const place = skillFingerPlacements[s.nameEn];
        insertSkill.run({
          name: s.name,
          name_en: s.nameEn,
          category: s.category,
          level: s.level,
          description: s.description,
          usage: s.usage,
          icon: s.icon,
          related_project: s.relatedProject,
          related_projects: JSON.stringify(place?.relatedProjects ?? []),
          tools: JSON.stringify(place?.tools ?? []),
          hand: place?.hand ?? "",
          finger: place?.finger ?? 0,
          art: place?.art ?? "auto",
          needs_confirmation: s.needsConfirmation ? 1 : 0,
          active: s.active ? 1 : 0,
          sort: s.sort,
        });
      }
    }
  }

  // Existing databases: place the ten chosen skills on the two hands once.
  const placed = db.prepare("SELECT COUNT(*) AS c FROM skills WHERE hand != ''").get() as {
    c: number;
  };
  if (placed.c === 0) {
    const update = db.prepare(`
      UPDATE skills SET hand = @hand, finger = @finger, art = @art, tools = @tools,
        related_projects = @related_projects WHERE name_en = @name_en
    `);
    {
      for (const [nameEn, place] of Object.entries(skillFingerPlacements)) {
        update.run({
          name_en: nameEn,
          hand: place.hand,
          finger: place.finger,
          art: place.art,
          tools: JSON.stringify(place.tools),
          related_projects: JSON.stringify(place.relatedProjects),
        });
      }
    }
  }

  const experienceCount = db.prepare("SELECT COUNT(*) AS c FROM experiences").get() as { c: number };
  if (experienceCount.c === 0) {
    const insertExp = db.prepare(`
      INSERT INTO experiences (
        title, field, period, type, description, role, problem, tech, related_project,
        needs_confirmation, sort
      ) VALUES (
        @title, @field, @period, @type, @description, @role, @problem, @tech, @related_project,
        @needs_confirmation, @sort
      )
    `);
    {
      for (const e of seedExperiences) {
        insertExp.run({
          title: e.title,
          field: e.field,
          period: e.period,
          type: e.type,
          description: e.description,
          role: e.role,
          problem: e.problem,
          tech: JSON.stringify(e.tech),
          related_project: e.relatedProject,
          needs_confirmation: e.needsConfirmation ? 1 : 0,
          sort: e.sort,
        });
      }
    }
  }

  const serviceCount = db.prepare("SELECT COUNT(*) AS c FROM services").get() as { c: number };
  if (serviceCount.c === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (slug, title, icon, summary, problem, audience, deliverable, steps, active, sort)
      VALUES (@slug, @title, @icon, @summary, @problem, @audience, @deliverable, @steps, @active, @sort)
    `);
    {
      for (const s of seedServices) {
        insertService.run({
          slug: s.slug,
          title: s.title,
          icon: s.icon,
          summary: s.summary,
          problem: s.problem,
          audience: s.audience,
          deliverable: s.deliverable,
          steps: JSON.stringify(s.steps),
          active: s.active ? 1 : 0,
          sort: s.sort,
        });
      }
    }
  }
}

function migrateSettingsDefaults(db: Db) {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'site'").get() as
    | { value: string }
    | undefined;
  if (!row) return;
  const stored = parseJson<Record<string, unknown>>(row.value, {});
  let changed = false;

  /* Order form budgets used to start at 15 million. Move old defaults once to
   * the entry-level ranges so small businesses are not scared away. */
  const legacyBudgetIds = "under-15,15-35,35-80,over-80,unsure";
  const budgets = Array.isArray(stored.budgets)
    ? (stored.budgets as { id?: string }[]).map((b) => b?.id).join(",")
    : "";
  if (budgets === legacyBudgetIds) {
    stored.budgets = seedSettings.budgets;
    changed = true;
  }

  const legacyTimelines = "در اسرع وقت,۱ تا ۲ ماه,۲ تا ۴ ماه,بیش از ۴ ماه,انعطاف‌پذیر";
  if (Array.isArray(stored.timelines) && stored.timelines.join(",") === legacyTimelines) {
    stored.timelines = seedSettings.timelines;
    changed = true;
  }

  if (changed) {
    db.prepare("UPDATE settings SET value = ? WHERE key = 'site'").run(JSON.stringify(stored));
  }
}

function migrateMessagesTable(db: Db) {
  const cols = new Set(
    (db.prepare("PRAGMA table_info(messages)").all() as { name: string }[]).map((c) => c.name),
  );
  if (!cols.has("phone")) {
    db.prepare("ALTER TABLE messages ADD COLUMN phone TEXT NOT NULL DEFAULT ''").run();
  }
}

function migrateSkillsTable(db: InstanceType<typeof Database>) {
  const cols = new Set(
    (db.prepare("PRAGMA table_info(skills)").all() as { name: string }[]).map((c) => c.name),
  );
  const added: [string, string][] = [
    ["related_projects", "TEXT NOT NULL DEFAULT '[]'"],
    ["tools", "TEXT NOT NULL DEFAULT '[]'"],
    ["hand", "TEXT NOT NULL DEFAULT ''"],
    ["finger", "INTEGER NOT NULL DEFAULT 0"],
    ["art", "TEXT NOT NULL DEFAULT 'auto'"],
  ];
  for (const [name, def] of added) {
    if (!cols.has(name)) db.prepare(`ALTER TABLE skills ADD COLUMN ${name} ${def}`).run();
  }
}

function migrateOrderFilesTable(db: InstanceType<typeof Database>) {
  const cols = new Set(
    (db.prepare("PRAGMA table_info(order_files)").all() as { name: string }[]).map((c) => c.name),
  );
  if (!cols.has("data")) db.prepare("ALTER TABLE order_files ADD COLUMN data BLOB").run();
}

export function getDb(): InstanceType<typeof Database> {
  if (globalThis.__shsDb) return globalThis.__shsDb;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const syncUrl = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  // Remote mode: every query goes to the Turso cloud database, so orders,
  // messages and uploads survive restarts on ephemeral hosting.
  const db = withPositionalParams(
    syncUrl && authToken
      ? new Database(syncUrl, { authToken } as { syncUrl?: string; authToken: string })
      : new Database(DB_PATH),
  );
  createSchema(db);
  migrateOrderFilesTable(db);
  seedIfEmpty(db);
  globalThis.__shsDb = db;
  return db;
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export function getSettings(): SiteSettings {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = 'site'").get() as
    | { value: string }
    | undefined;
  const stored = row ? parseJson<Partial<SiteSettings>>(row.value, {}) : {};
  return {
    ...seedSettings,
    ...stored,
    socials: { ...seedSettings.socials, ...(stored.socials ?? {}) },
  };
}

export function saveSettings(next: SiteSettings) {
  getDb()
    .prepare(
      "INSERT INTO settings (key, value) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(JSON.stringify(next));
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

type ProjectRow = Record<string, unknown>;

function rowToProject(row: ProjectRow): Project {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    kind: String(row.kind),
    category: String(row.category),
    summary: String(row.summary),
    year: String(row.year),
    status: String(row.status),
    visibility: row.visibility === "draft" ? "draft" : "public",
    featured: Boolean(row.featured),
    needsConfirmation: Boolean(row.needs_confirmation),
    role: String(row.role),
    goal: String(row.goal),
    problem: String(row.problem),
    solution: String(row.solution),
    architecture: String(row.architecture),
    designNotes: String(row.design_notes),
    features: parseJson<string[]>(String(row.features ?? "[]"), []),
    tech: parseJson<string[]>(String(row.tech ?? "[]"), []),
    sections: parseJson<Project["sections"]>(String(row.sections ?? "[]"), []),
    liveUrl: String(row.live_url),
    repoUrl: String(row.repo_url),
    visual: String(row.visual),
    sort: Number(row.sort),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function listPublicProjects(): Project[] {
  const rows = getDb()
    .prepare("SELECT * FROM projects WHERE visibility = 'public' ORDER BY sort ASC, id ASC")
    .all() as ProjectRow[];
  return rows.map(rowToProject);
}

export function listFeaturedProjects(limit = 3): Project[] {
  const rows = getDb()
    .prepare(
      "SELECT * FROM projects WHERE visibility = 'public' AND featured = 1 ORDER BY sort ASC, id ASC LIMIT ?",
    )
    .all(limit) as ProjectRow[];
  return rows.map(rowToProject);
}

export function listAllProjects(): Project[] {
  const rows = getDb().prepare("SELECT * FROM projects ORDER BY sort ASC, id ASC").all() as ProjectRow[];
  return rows.map(rowToProject);
}

export function getProjectBySlug(slug: string, includeDrafts = false): Project | null {
  const row = getDb().prepare("SELECT * FROM projects WHERE slug = ?").get(slug) as
    | ProjectRow
    | undefined;
  if (!row) return null;
  const project = rowToProject(row);
  if (!includeDrafts && project.visibility !== "public") return null;
  return project;
}

export function getProjectById(id: number): Project | null {
  const row = getDb().prepare("SELECT * FROM projects WHERE id = ?").get(id) as
    | ProjectRow
    | undefined;
  return row ? rowToProject(row) : null;
}

export type ProjectInput = Omit<Project, "id" | "createdAt" | "updatedAt">;

export function createProject(input: ProjectInput): number {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      `INSERT INTO projects (
        slug, title, kind, category, summary, year, status, visibility, featured,
        needs_confirmation, role, goal, problem, solution, architecture, design_notes,
        features, tech, sections, live_url, repo_url, visual, sort, created_at, updated_at
      ) VALUES (
        @slug, @title, @kind, @category, @summary, @year, @status, @visibility, @featured,
        @needs_confirmation, @role, @goal, @problem, @solution, @architecture, @design_notes,
        @features, @tech, @sections, @live_url, @repo_url, @visual, @sort, @created_at, @updated_at
      )`,
    )
    .run({
      slug: input.slug,
      title: input.title,
      kind: input.kind,
      category: input.category,
      summary: input.summary,
      year: input.year,
      status: input.status,
      visibility: input.visibility,
      featured: input.featured ? 1 : 0,
      needs_confirmation: input.needsConfirmation ? 1 : 0,
      role: input.role,
      goal: input.goal,
      problem: input.problem,
      solution: input.solution,
      architecture: input.architecture,
      design_notes: input.designNotes,
      features: JSON.stringify(input.features),
      tech: JSON.stringify(input.tech),
      sections: JSON.stringify(input.sections),
      live_url: input.liveUrl,
      repo_url: input.repoUrl,
      visual: input.visual,
      sort: input.sort,
      created_at: now,
      updated_at: now,
    });
  return Number(result.lastInsertRowid);
}

export function updateProject(id: number, input: ProjectInput): boolean {
  const result = getDb()
    .prepare(
      `UPDATE projects SET
        slug = @slug, title = @title, kind = @kind, category = @category, summary = @summary,
        year = @year, status = @status, visibility = @visibility, featured = @featured,
        needs_confirmation = @needs_confirmation, role = @role, goal = @goal, problem = @problem,
        solution = @solution, architecture = @architecture, design_notes = @design_notes,
        features = @features, tech = @tech, sections = @sections, live_url = @live_url,
        repo_url = @repo_url, visual = @visual, sort = @sort, updated_at = @updated_at
      WHERE id = @id`,
    )
    .run({
      id,
      slug: input.slug,
      title: input.title,
      kind: input.kind,
      category: input.category,
      summary: input.summary,
      year: input.year,
      status: input.status,
      visibility: input.visibility,
      featured: input.featured ? 1 : 0,
      needs_confirmation: input.needsConfirmation ? 1 : 0,
      role: input.role,
      goal: input.goal,
      problem: input.problem,
      solution: input.solution,
      architecture: input.architecture,
      design_notes: input.designNotes,
      features: JSON.stringify(input.features),
      tech: JSON.stringify(input.tech),
      sections: JSON.stringify(input.sections),
      live_url: input.liveUrl,
      repo_url: input.repoUrl,
      visual: input.visual,
      sort: input.sort,
      updated_at: new Date().toISOString(),
    });
  return result.changes > 0;
}

/** Logical delete: the project is hidden from the site and kept in the database. */
export function hideProject(id: number): boolean {
  const result = getDb()
    .prepare("UPDATE projects SET visibility = 'draft', updated_at = ? WHERE id = ?")
    .run(new Date().toISOString(), id);
  return result.changes > 0;
}

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

type SkillRow = Record<string, unknown>;

function rowToSkill(row: SkillRow): Skill {
  return {
    id: Number(row.id),
    name: String(row.name),
    nameEn: String(row.name_en),
    category: String(row.category),
    level: (String(row.level) as Skill["level"]) ?? "familiar",
    description: String(row.description),
    usage: String(row.usage),
    icon: String(row.icon),
    relatedProject: String(row.related_project),
    relatedProjects: parseJson<string[]>(String(row.related_projects ?? "[]"), []),
    tools: parseJson<string[]>(String(row.tools ?? "[]"), []),
    hand: (String(row.hand ?? "") as Skill["hand"]) || "",
    finger: Number(row.finger ?? 0),
    art: String(row.art ?? "auto") || "auto",
    needsConfirmation: Boolean(row.needs_confirmation),
    active: Boolean(row.active),
    sort: Number(row.sort),
  };
}

export function listPublicSkills(): Skill[] {
  const rows = getDb()
    .prepare("SELECT * FROM skills WHERE active = 1 ORDER BY sort ASC, id ASC")
    .all() as SkillRow[];
  return rows.map(rowToSkill);
}

export function listAllSkills(): Skill[] {
  const rows = getDb().prepare("SELECT * FROM skills ORDER BY sort ASC, id ASC").all() as SkillRow[];
  return rows.map(rowToSkill);
}

export type SkillInput = Omit<Skill, "id">;

export function createSkill(input: SkillInput): number {
  const result = getDb()
    .prepare(
      `INSERT INTO skills (name, name_en, category, level, description, usage, icon, related_project,
        related_projects, tools, hand, finger, art, needs_confirmation, active, sort)
       VALUES (@name, @name_en, @category, @level, @description, @usage, @icon, @related_project,
        @related_projects, @tools, @hand, @finger, @art, @needs_confirmation, @active, @sort)`,
    )
    .run({
      name: input.name,
      name_en: input.nameEn,
      category: input.category,
      level: input.level,
      description: input.description,
      usage: input.usage,
      icon: input.icon,
      related_project: input.relatedProject,
      related_projects: JSON.stringify(input.relatedProjects ?? []),
      tools: JSON.stringify(input.tools ?? []),
      hand: input.hand ?? "",
      finger: input.finger ?? 0,
      art: input.art ?? "auto",
      needs_confirmation: input.needsConfirmation ? 1 : 0,
      active: input.active ? 1 : 0,
      sort: input.sort,
    });
  return Number(result.lastInsertRowid);
}

export function updateSkill(id: number, input: SkillInput): boolean {
  const result = getDb()
    .prepare(
      `UPDATE skills SET name = @name, name_en = @name_en, category = @category, level = @level,
        description = @description, usage = @usage, icon = @icon, related_project = @related_project,
        related_projects = @related_projects, tools = @tools, hand = @hand, finger = @finger, art = @art,
        needs_confirmation = @needs_confirmation, active = @active, sort = @sort WHERE id = @id`,
    )
    .run({
      id,
      name: input.name,
      name_en: input.nameEn,
      category: input.category,
      level: input.level,
      description: input.description,
      usage: input.usage,
      icon: input.icon,
      related_project: input.relatedProject,
      related_projects: JSON.stringify(input.relatedProjects ?? []),
      tools: JSON.stringify(input.tools ?? []),
      hand: input.hand ?? "",
      finger: input.finger ?? 0,
      art: input.art ?? "auto",
      needs_confirmation: input.needsConfirmation ? 1 : 0,
      active: input.active ? 1 : 0,
      sort: input.sort,
    });
  return result.changes > 0;
}

export function deleteSkill(id: number): boolean {
  return getDb().prepare("DELETE FROM skills WHERE id = ?").run(id).changes > 0;
}

/* ------------------------------------------------------------------ */
/* Experiences                                                         */
/* ------------------------------------------------------------------ */

type ExperienceRow = Record<string, unknown>;

function rowToExperience(row: ExperienceRow): Experience {
  return {
    id: Number(row.id),
    title: String(row.title),
    field: String(row.field),
    period: String(row.period),
    type: String(row.type),
    description: String(row.description),
    role: String(row.role),
    problem: String(row.problem),
    tech: parseJson<string[]>(String(row.tech ?? "[]"), []),
    relatedProject: String(row.related_project),
    needsConfirmation: Boolean(row.needs_confirmation),
    sort: Number(row.sort),
  };
}

export function listExperiences(): Experience[] {
  const rows = getDb()
    .prepare("SELECT * FROM experiences ORDER BY sort ASC, id ASC")
    .all() as ExperienceRow[];
  return rows.map(rowToExperience);
}

export type ExperienceInput = Omit<Experience, "id">;

export function getExperienceById(id: number): Experience | null {
  const row = getDb().prepare("SELECT * FROM experiences WHERE id = ?").get(id) as
    | ExperienceRow
    | undefined;
  return row ? rowToExperience(row) : null;
}

export function createExperience(input: ExperienceInput): number {
  const result = getDb()
    .prepare(
      `INSERT INTO experiences (title, field, period, type, description, role, problem, tech,
        related_project, needs_confirmation, sort)
       VALUES (@title, @field, @period, @type, @description, @role, @problem, @tech,
        @related_project, @needs_confirmation, @sort)`,
    )
    .run({
      title: input.title,
      field: input.field,
      period: input.period,
      type: input.type,
      description: input.description,
      role: input.role,
      problem: input.problem,
      tech: JSON.stringify(input.tech),
      related_project: input.relatedProject,
      needs_confirmation: input.needsConfirmation ? 1 : 0,
      sort: input.sort,
    });
  return Number(result.lastInsertRowid);
}

export function updateExperience(id: number, input: ExperienceInput): boolean {
  const result = getDb()
    .prepare(
      `UPDATE experiences SET title = @title, field = @field, period = @period, type = @type,
        description = @description, role = @role, problem = @problem, tech = @tech,
        related_project = @related_project, needs_confirmation = @needs_confirmation, sort = @sort
       WHERE id = @id`,
    )
    .run({
      id,
      title: input.title,
      field: input.field,
      period: input.period,
      type: input.type,
      description: input.description,
      role: input.role,
      problem: input.problem,
      tech: JSON.stringify(input.tech),
      related_project: input.relatedProject,
      needs_confirmation: input.needsConfirmation ? 1 : 0,
      sort: input.sort,
    });
  return result.changes > 0;
}

export function deleteExperience(id: number): boolean {
  return getDb().prepare("DELETE FROM experiences WHERE id = ?").run(id).changes > 0;
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

type ServiceRow = Record<string, unknown>;

function rowToService(row: ServiceRow): Service {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    icon: String(row.icon),
    summary: String(row.summary),
    problem: String(row.problem),
    audience: String(row.audience),
    deliverable: String(row.deliverable),
    steps: parseJson<string[]>(String(row.steps ?? "[]"), []),
    active: Boolean(row.active),
    sort: Number(row.sort),
  };
}

export function listPublicServices(): Service[] {
  const rows = getDb()
    .prepare("SELECT * FROM services WHERE active = 1 ORDER BY sort ASC, id ASC")
    .all() as ServiceRow[];
  return rows.map(rowToService);
}

export function listAllServices(): Service[] {
  const rows = getDb().prepare("SELECT * FROM services ORDER BY sort ASC, id ASC").all() as ServiceRow[];
  return rows.map(rowToService);
}

export function getServiceById(id: number): Service | null {
  const row = getDb().prepare("SELECT * FROM services WHERE id = ?").get(id) as
    | ServiceRow
    | undefined;
  return row ? rowToService(row) : null;
}

export type ServiceInput = Omit<Service, "id">;

export function updateService(id: number, input: ServiceInput): boolean {
  const result = getDb()
    .prepare(
      `UPDATE services SET title = @title, icon = @icon, summary = @summary, problem = @problem,
        audience = @audience, deliverable = @deliverable, steps = @steps, active = @active, sort = @sort
       WHERE id = @id`,
    )
    .run({
      id,
      title: input.title,
      icon: input.icon,
      summary: input.summary,
      problem: input.problem,
      audience: input.audience,
      deliverable: input.deliverable,
      steps: JSON.stringify(input.steps),
      active: input.active ? 1 : 0,
      sort: input.sort,
    });
  return result.changes > 0;
}

export function deleteService(id: number): boolean {
  return getDb().prepare("DELETE FROM services WHERE id = ?").run(id).changes > 0;
}

export function createService(input: ServiceInput): number {
  const base = input.slug || `service-${Date.now()}`;
  let slug = base;
  let n = 1;
  while (
    getDb().prepare("SELECT 1 FROM services WHERE slug = ?").get(slug)
  ) {
    slug = `${base}-${n++}`;
  }
  const result = getDb()
    .prepare(
      `INSERT INTO services (slug, title, icon, summary, problem, audience, deliverable, steps, active, sort)
       VALUES (@slug, @title, @icon, @summary, @problem, @audience, @deliverable, @steps, @active, @sort)`,
    )
    .run({
      slug,
      title: input.title,
      icon: input.icon,
      summary: input.summary,
      problem: input.problem,
      audience: input.audience,
      deliverable: input.deliverable,
      steps: JSON.stringify(input.steps),
      active: input.active ? 1 : 0,
      sort: input.sort,
    });
  return Number(result.lastInsertRowid);
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

type OrderRow = Record<string, unknown>;

function rowToOrder(row: OrderRow): OrderRecord {
  return {
    id: String(row.id),
    data: normalizeOrderData(parseJson<unknown>(String(row.data), {})),
    status: String(row.status) as OrderStatus,
    notes: String(row.notes),
    contactName: String(row.contact_name),
    contactEmail: String(row.contact_email),
    contactPhone: String(row.contact_phone),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function makeOrderId(): string {
  const year = new Date().getFullYear();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 20; attempt++) {
    const bytes = crypto.randomBytes(5);
    let suffix = "";
    for (let i = 0; i < 5; i++) suffix += alphabet[bytes[i] % alphabet.length];
    const id = `SHS-${year}-${suffix}`;
    const exists = getDb().prepare("SELECT 1 FROM orders WHERE id = ?").get(id);
    if (!exists) return id;
  }
  return `SHS-${year}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function createOrder(
  data: OrderRecord["data"],
  fileIds: string[] = [],
): OrderRecord {
  const db = getDb();
  const id = makeOrderId();
  const now = new Date().toISOString();
  {
    db.prepare(
      `INSERT INTO orders (id, data, status, notes, contact_name, contact_email, contact_phone, created_at, updated_at)
       VALUES (?, ?, 'new', '', ?, ?, ?, ?, ?)`,
    ).run(
      id,
      JSON.stringify(data),
      data.contact.name,
      data.contact.email,
      data.contact.phone,
      now,
      now,
    );
    const bind = db.prepare(
      "UPDATE order_files SET order_id = ? WHERE id = ? AND order_id IS NULL",
    );
    for (const fileId of fileIds) bind.run(id, fileId);
  }
  return getOrder(id)!;
}

export function getOrder(id: string): OrderRecord | null {
  const row = getDb().prepare("SELECT * FROM orders WHERE id = ?").get(id) as
    | OrderRow
    | undefined;
  return row ? rowToOrder(row) : null;
}

export function listOrders(): OrderRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM orders ORDER BY created_at DESC")
    .all() as OrderRow[];
  return rows.map(rowToOrder);
}

export function updateOrder(
  id: string,
  patch: { status?: OrderStatus; notes?: string },
): boolean {
  const current = getOrder(id);
  if (!current) return false;
  const result = getDb()
    .prepare("UPDATE orders SET status = ?, notes = ?, updated_at = ? WHERE id = ?")
    .run(
      patch.status ?? current.status,
      patch.notes ?? current.notes,
      new Date().toISOString(),
      id,
    );
  return result.changes > 0;
}

export function deleteOrder(id: string): boolean {
  const db = getDb();
  const files = listOrderFiles(id);
  db.prepare("DELETE FROM order_files WHERE order_id = ?").run(id);
  db.prepare("DELETE FROM order_prompts WHERE order_id = ?").run(id);
  const deleted = db.prepare("DELETE FROM orders WHERE id = ?").run(id).changes > 0;
  for (const f of files) {
    const p = path.join(UPLOAD_DIR, f.storedName);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  return deleted;
}

export function orderStats() {
  const orders = listOrders();
  const count = (status: OrderStatus) => orders.filter((o) => o.status === status).length;
  const unreadMessages = (
    getDb().prepare("SELECT COUNT(*) AS c FROM messages WHERE read = 0").get() as { c: number }
  ).c;
  return {
    totalOrders: orders.length,
    newOrders: count("new"),
    reviewingOrders: count("reviewing"),
    approvedOrders: count("approved"),
    inProgressOrders: count("in_progress"),
    doneOrders: count("done"),
    unreadMessages,
  };
}

/* ------------------------------------------------------------------ */
/* Uploaded files                                                      */
/* ------------------------------------------------------------------ */

type FileRow = Record<string, unknown>;

function rowToFile(row: FileRow): OrderFileRecord {
  return {
    id: String(row.id),
    orderId: row.order_id ? String(row.order_id) : null,
    originalName: String(row.original_name),
    storedName: String(row.stored_name),
    mime: String(row.mime),
    size: Number(row.size),
    createdAt: String(row.created_at),
  };
}

export function createUploadFile(record: {
  id: string;
  originalName: string;
  storedName: string;
  mime: string;
  size: number;
  data?: Buffer;
}): OrderFileRecord {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO order_files (id, order_id, original_name, stored_name, mime, size, data, created_at)
       VALUES (?, NULL, ?, ?, ?, ?, ?, ?)`,
    )
    .run(record.id, record.originalName, record.storedName, record.mime, record.size, record.data ?? null, now);
  return {
    id: record.id,
    originalName: record.originalName,
    storedName: record.storedName,
    mime: record.mime,
    size: record.size,
    orderId: null,
    createdAt: now,
  };
}

export function createUploadFiles(
  records: {
    id: string;
    originalName: string;
    storedName: string;
    mime: string;
    size: number;
    data?: Buffer;
  }[],
): OrderFileRecord[] {
  const db = getDb();
  const now = new Date().toISOString();
  const insert = db.prepare(
    `INSERT INTO order_files (id, order_id, original_name, stored_name, mime, size, data, created_at)
     VALUES (?, NULL, ?, ?, ?, ?, ?, ?)`,
  );
  for (const r of records) {
    insert.run(r.id, r.originalName, r.storedName, r.mime, r.size, r.data ?? null, now);
  }
  return records.map((r) => ({
    id: r.id,
    originalName: r.originalName,
    storedName: r.storedName,
    mime: r.mime,
    size: r.size,
    orderId: null,
    createdAt: now,
  }));
}

export function getFileById(id: string): OrderFileRecord | null {
  const row = getDb().prepare("SELECT * FROM order_files WHERE id = ?").get(id) as
    | FileRow
    | undefined;
  return row ? rowToFile(row) : null;
}

export function getFileData(id: string): Buffer | null {
  const row = getDb().prepare("SELECT data, stored_name FROM order_files WHERE id = ?").get(id) as
    | { data: ArrayBuffer | Uint8Array | null; stored_name: string }
    | undefined;
  if (!row) return null;
  if (row.data) return Buffer.from(row.data as ArrayBuffer);
  const p = path.join(UPLOAD_DIR, row.stored_name);
  return fs.existsSync(p) ? fs.readFileSync(p) : null;
}

export function listOrderFiles(orderId: string): OrderFileRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM order_files WHERE order_id = ? ORDER BY created_at ASC")
    .all(orderId) as FileRow[];
  return rows.map(rowToFile);
}

/* Draft files stay 7 days, so a customer can come back to an old draft
 * without losing the files they already uploaded. */
export function cleanupOrphanUploads(maxAgeHours = 7 * 24) {
  const cutoff = new Date(Date.now() - maxAgeHours * 3600 * 1000).toISOString();
  const rows = getDb()
    .prepare("SELECT * FROM order_files WHERE order_id IS NULL AND created_at < ?")
    .all(cutoff) as FileRow[];
  for (const row of rows) {
    const f = rowToFile(row);
    const p = path.join(UPLOAD_DIR, f.storedName);
    if (fs.existsSync(p)) fs.unlinkSync(p);
    getDb().prepare("DELETE FROM order_files WHERE id = ?").run(f.id);
  }
}

/* ------------------------------------------------------------------ */
/* Prompt versions                                                     */
/* ------------------------------------------------------------------ */

export function listPromptVersions(orderId: string): OrderPromptRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM order_prompts WHERE order_id = ? ORDER BY version DESC")
    .all(orderId) as Record<string, unknown>[];
  return rows.map((row) => ({
    id: Number(row.id),
    orderId: String(row.order_id),
    version: Number(row.version),
    content: String(row.content),
    createdAt: String(row.created_at),
  }));
}

export function createPromptVersion(orderId: string, content: string): OrderPromptRecord {
  const db = getDb();
  const max = db
    .prepare("SELECT COALESCE(MAX(version), 0) AS v FROM order_prompts WHERE order_id = ?")
    .get(orderId) as { v: number };
  const version = max.v + 1;
  const now = new Date().toISOString();
  const result = db
    .prepare(
      "INSERT INTO order_prompts (order_id, version, content, created_at) VALUES (?, ?, ?, ?)",
    )
    .run(orderId, version, content, now);
  return {
    id: Number(result.lastInsertRowid),
    orderId,
    version,
    content,
    createdAt: now,
  };
}

export function updatePromptVersion(id: number, content: string): boolean {
  return (
    getDb().prepare("UPDATE order_prompts SET content = ? WHERE id = ?").run(content, id).changes >
    0
  );
}

export function getPromptVersion(id: number): OrderPromptRecord | null {
  const row = getDb().prepare("SELECT * FROM order_prompts WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    orderId: String(row.order_id),
    version: Number(row.version),
    content: String(row.content),
    createdAt: String(row.created_at),
  };
}

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

export function createMessage(input: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  body: string;
}): number {
  const result = getDb()
    .prepare(
      "INSERT INTO messages (name, email, phone, subject, body, read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)",
    )
    .run(
      input.name,
      input.email,
      input.phone ?? "",
      input.subject,
      input.body,
      new Date().toISOString(),
    );
  return Number(result.lastInsertRowid);
}

export function listMessages(): MessageRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM messages ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone ?? ""),
    subject: String(row.subject),
    body: String(row.body),
    read: Boolean(row.read),
    createdAt: String(row.created_at),
  }));
}

export function setMessageRead(id: number, read: boolean): boolean {
  return getDb().prepare("UPDATE messages SET read = ? WHERE id = ?").run(read ? 1 : 0, id)
    .changes > 0;
}

export function deleteMessage(id: number): boolean {
  return getDb().prepare("DELETE FROM messages WHERE id = ?").run(id).changes > 0;
}
