import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";

await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/indore_jobs");
await Promise.all([Application.deleteMany({}), Job.deleteMany({}), Company.deleteMany({}), User.deleteMany({})]);
const password = await bcrypt.hash("Demo12345!", 12);
const seeker = await User.create({ name: "Demo Job Seeker", email: "seeker@indorejobs.demo", password, role: "jobseeker" });
const employer = await User.create({ name: "Demo Employer", email: "employer@indorejobs.demo", password, role: "employer" });
const companyData = [
  ["BlueKite Technologies", "IT & Software", "Vijay Nagar"], ["Nexora Labs", "Product Design", "Scheme 54"], ["Aarav Logistics", "Logistics", "Rau"], ["GrowMint Media", "Marketing", "Palasia"], ["Cobalt Commerce", "E-commerce", "Bhawarkuan"], ["OrbitFin Services", "Financial Services", "New Palasia"], ["MangoTree Foods", "Food & Hospitality", "MR 10"], ["PixelCraft Studio", "Creative Services", "Geeta Bhawan"], ["Vistara HealthTech", "Health Technology", "Super Corridor"], ["NorthStar Consulting", "Consulting", "AB Road"]
];
const companies = await Company.insertMany(companyData.map(([name, industry, address], i) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), owner: employer._id, industry, address, city: "Indore", approved: true, verified: i < 7, size: i % 2 ? "11–50 employees" : "51–200 employees", description: `${name} is a fictional Indore-based ${industry.toLowerCase()} team focused on thoughtful work, learning and sustainable growth.` })));
const roles = [
  ["React Developer", "Software Development", ["React", "JavaScript", "REST APIs"]], ["Backend Node.js Developer", "Backend Development", ["Node.js", "Express", "MongoDB"]], ["Full Stack Engineer", "Full Stack", ["React", "Node.js", "Git"]], ["UI/UX Designer", "UI/UX Design", ["Figma", "Research", "Prototyping"]], ["Digital Marketing Executive", "Digital Marketing", ["SEO", "Analytics", "Content"]], ["Sales Executive", "Sales", ["CRM", "Communication", "Negotiation"]], ["HR Coordinator", "HR", ["Recruitment", "Onboarding", "Communication"]], ["Operations Associate", "Operations", ["Excel", "Planning", "Coordination"]], ["Customer Support Specialist", "Customer Support", ["Customer Service", "CRM", "English"]], ["Junior Data Analyst", "Data / Analytics", ["SQL", "Excel", "Power BI"]], ["Frontend Developer Intern", "Frontend Development", ["HTML", "CSS", "React"]], ["Content Writer", "Digital Marketing", ["Writing", "SEO", "Research"]], ["Accounts Executive", "Finance", ["Tally", "GST", "Excel"]], ["Quality Assurance Engineer", "Software Development", ["Testing", "Postman", "Jira"]], ["Product Operations Manager", "Operations", ["Strategy", "Analytics", "Leadership"]], ["Talent Acquisition Executive", "HR", ["Sourcing", "Interviewing", "ATS"]], ["Graphic Designer", "UI/UX Design", ["Illustrator", "Photoshop", "Branding"]], ["Business Development Associate", "Sales", ["Lead Generation", "Presentations", "CRM"]], ["Technical Support Engineer", "Customer Support", ["Troubleshooting", "Linux", "Networking"]], ["SEO Analyst", "Digital Marketing", ["SEO", "Search Console", "Analytics"]]
];
const jobs = await Job.insertMany(roles.map(([title, category, skills], i) => ({ title, slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${i + 1}`, company: companies[i % companies.length]._id, description: `Join a collaborative Indore team where you will own meaningful work, learn from experienced colleagues and help deliver reliable outcomes for customers. This is a synthetic role created for the IndoreJobs portfolio demonstration.`, responsibilities: ["Collaborate with cross-functional teammates", "Deliver high-quality work against clear goals", "Share progress and improve team practices"], skills, category, industry: companies[i % companies.length].industry, location: "Indore", locality: companyData[i % companyData.length][2], minExperience: i % 4, maxExperience: (i % 4) + 2, minSalary: 240000 + (i % 6) * 60000, maxSalary: 420000 + (i % 6) * 90000, jobType: i % 7 === 0 ? "Internship" : i % 6 === 0 ? "Contract" : "Full Time", workMode: ["On-site", "Hybrid", "Remote"][i % 3], vacancies: (i % 3) + 1, deadline: new Date(Date.now() + (20 + i) * 86400000), status: "Active", featured: i < 4 })));
await Application.create({ job: jobs[4]._id, candidate: seeker._id, coverLetter: "I am excited to contribute and grow with this team.", status: "Under Review" });
console.log(`Seeded ${jobs.length} jobs, ${companies.length} companies, 2 demo users and 1 application.`);
console.log("Demo job seeker: seeker@indorejobs.demo / Demo12345!");
console.log("Demo employer: employer@indorejobs.demo / Demo12345!");
await mongoose.disconnect();
