import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import morgan from "morgan";
import { z } from "zod";
import User from "./models/User.js";
import Job from "./models/Job.js";
import Company from "./models/Company.js";
import Application from "./models/Application.js";
import { auth, roles } from "./middleware/auth.js";

const app = express();
const isProduction = process.env.NODE_ENV === "production";
if (isProduction && !process.env.MONGODB_URI) throw new Error("MONGODB_URI is required in production");
if (isProduction && !process.env.JWT_SECRET) throw new Error("JWT_SECRET is required in production");
app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(v => v.trim()) }));
app.use(express.json({ limit: "1mb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
const ok = (res, data, message = "Operation completed", status = 200) => res.status(status).json({ success: true, message, data });
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const authSchema = z.object({ email: z.string().email().transform(v => v.toLowerCase()), password: z.string().min(8) });
const registerSchema = authSchema.extend({ name: z.string().trim().min(2).max(80), role: z.enum(["jobseeker", "employer"]).default("jobseeker"), companyName: z.string().trim().max(100).optional() });
const jobSchema = z.object({ title: z.string().trim().min(3).max(120), description: z.string().trim().min(30).max(5000), category: z.string().trim().min(2), location: z.string().trim().default("Indore"), locality: z.string().trim().optional(), minExperience: z.coerce.number().min(0).max(50), maxExperience: z.coerce.number().min(0).max(50), minSalary: z.coerce.number().min(0), maxSalary: z.coerce.number().min(0), jobType: z.enum(["Full Time", "Part Time", "Internship", "Contract", "Freelance", "Temporary"]), workMode: z.enum(["On-site", "Remote", "Hybrid"]), skills: z.array(z.string().trim()).max(15).default([]), responsibilities: z.array(z.string().trim()).max(15).default([]) });
const tokenFor = (user, companyId) => jwt.sign({ id: user._id, role: user.role, companyId }, process.env.JWT_SECRET || "dev-secret-change-me", { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

app.get("/api/health", asyncRoute(async (req, res) => ok(res, { server: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected", environment: process.env.NODE_ENV || "development", timestamp: new Date().toISOString(), uptime: process.uptime() })));
app.get("/api/version", (req, res) => ok(res, { version: "1.1.0", name: "IndoreJobs API" }));
app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const input = registerSchema.parse(req.body);
  if (await User.exists({ email: input.email })) return res.status(409).json({ success: false, message: "Email already registered" });
  const user = await User.create({ name: input.name, email: input.email, password: await bcrypt.hash(input.password, 12), role: input.role });
  let company;
  if (input.role === "employer") company = await Company.create({ name: input.companyName || `${input.name}'s Company`, owner: user._id, slug: `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`, city: "Indore", approved: true });
  ok(res, { token: tokenFor(user, company?._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, companyId: company?._id } }, "Account created", 201);
}));
app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const input = authSchema.parse(req.body);
  const user = await User.findOne({ email: input.email }).select("+password");
  if (!user || !(await bcrypt.compare(input.password, user.password))) return res.status(401).json({ success: false, message: "Invalid email or password" });
  if (!user.active) return res.status(403).json({ success: false, message: "Account is inactive" });
  const company = user.role === "employer" ? await Company.findOne({ owner: user._id }) : null;
  ok(res, { token: tokenFor(user, company?._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, companyId: company?._id } }, "Signed in");
}));

app.get("/api/companies", asyncRoute(async (req, res) => ok(res, await Company.find({ approved: true }).select("name slug logo description industry city verified").sort({ verified: -1, name: 1 }))));
app.get("/api/jobs", asyncRoute(async (req, res) => {
  const q = { status: "Active" };
  if (req.query.keyword) q.$text = { $search: String(req.query.keyword).slice(0, 100) };
  if (req.query.location) q.$or = [{ location: new RegExp(String(req.query.location).slice(0, 60), "i") }, { locality: new RegExp(String(req.query.location).slice(0, 60), "i") }];
  if (req.query.jobType) q.jobType = req.query.jobType;
  if (req.query.workMode) q.workMode = req.query.workMode;
  if (req.query.category) q.category = req.query.category;
  if (req.query.experience !== undefined && req.query.experience !== "") q.minExperience = { $lte: Number(req.query.experience) };
  const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(50, Number(req.query.limit) || 12);
  const sort = req.query.sort === "salary" ? { maxSalary: -1 } : req.query.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
  const [items, total] = await Promise.all([Job.find(q).populate("company", "name logo city verified description industry").sort(sort).skip((page - 1) * limit).limit(limit), Job.countDocuments(q)]);
  ok(res, { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));
app.get("/api/jobs/:slug", asyncRoute(async (req, res) => { const job = await Job.findOne({ slug: req.params.slug, status: "Active" }).populate("company"); return job ? ok(res, job) : res.status(404).json({ success: false, message: "This job is no longer available" }); }));
app.get("/api/employer/jobs", auth, roles("employer"), asyncRoute(async (req, res) => ok(res, await Job.find({ company: req.user.companyId }).sort({ createdAt: -1 }))));
app.post("/api/jobs", auth, roles("employer", "admin"), asyncRoute(async (req, res) => {
  const input = jobSchema.parse(req.body);
  if (input.maxExperience < input.minExperience || input.maxSalary < input.minSalary) return res.status(400).json({ success: false, message: "Maximum values must be greater than minimum values" });
  if (req.user.role === "employer" && !req.user.companyId) return res.status(400).json({ success: false, message: "Employer company profile is missing" });
  const job = await Job.create({ ...input, company: req.user.companyId, status: req.user.role === "admin" ? "Active" : "Active", slug: `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}` });
  ok(res, job, "Job published", 201);
}));
app.post("/api/applications", auth, roles("jobseeker"), asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.job)) return res.status(400).json({ success: false, message: "Invalid job" });
  if (!(await Job.exists({ _id: req.body.job, status: "Active" }))) return res.status(404).json({ success: false, message: "This job is no longer available" });
  if (await Application.exists({ job: req.body.job, candidate: req.user.id })) return res.status(409).json({ success: false, message: "You have already applied to this job" });
  const application = await Application.create({ job: req.body.job, candidate: req.user.id, coverLetter: String(req.body.coverLetter || "").slice(0, 2000) });
  ok(res, application, "Application submitted", 201);
}));
app.get("/api/applications", auth, asyncRoute(async (req, res) => {
  if (req.user.role === "jobseeker") return ok(res, await Application.find({ candidate: req.user.id }).populate({ path: "job", populate: { path: "company", select: "name" } }).sort({ createdAt: -1 }));
  if (req.user.role === "employer") { const jobIds = await Job.find({ company: req.user.companyId }).distinct("_id"); return ok(res, await Application.find({ job: { $in: jobIds } }).populate("job", "title").populate("candidate", "name email").sort({ createdAt: -1 })); }
  ok(res, await Application.find().populate("job candidate"));
}));
app.use("/api", (req, res) => res.status(404).json({ success: false, message: "API route not found" }));
app.use((err, req, res, next) => { if (err instanceof z.ZodError) return res.status(400).json({ success: false, message: err.issues[0]?.message || "Invalid input" }); if (err?.code === 11000) return res.status(409).json({ success: false, message: "This record already exists" }); console.error(err); res.status(err.status || 500).json({ success: false, message: process.env.NODE_ENV === "production" ? "Something went wrong" : err.message }); });
const port = process.env.PORT || 5000;
const databaseUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/indore_jobs";
const startServer = () => app.listen(port, "0.0.0.0", () => console.log(`API running on ${port}`));
mongoose.connect(databaseUri).then(startServer).catch(e => {
  console.error("MongoDB connection failed", e.message);
  if (isProduction) process.exit(1);
  else app.listen(port, "0.0.0.0", () => console.log(`API running on ${port} without database`));
});
process.on("SIGTERM", () => mongoose.connection.close().then(() => process.exit(0)));
