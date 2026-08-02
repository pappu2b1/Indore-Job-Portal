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
  { name: "Hexaloom Systems", industry: "IT & Software", address: "Vijay Nagar", size: "51–200 employees", description: "A fictional product engineering studio building practical software for growing businesses." },
  { name: "Quillora Design House", industry: "Product Design", address: "Scheme No. 54", size: "11–50 employees", description: "A fictional design team creating clear digital products and brand experiences." },
  { name: "RouteMint Logistics", industry: "Logistics", address: "Rau", size: "51–200 employees", description: "A fictional logistics company focused on dependable regional fulfilment operations." },
  { name: "AdMosaic Works", industry: "Marketing", address: "Palasia", size: "11–50 employees", description: "A fictional marketing studio helping local brands grow through measurable campaigns." },
  { name: "CartNexa Commerce", industry: "E-commerce", address: "Scheme No. 78", size: "51–200 employees", description: "A fictional commerce team operating customer-first digital retail experiences." },
  { name: "LedgerSprout Services", industry: "Financial Services", address: "AB Road", size: "11–50 employees", description: "A fictional business services firm supporting finance and compliance operations." },
  { name: "Plateful Orbit", industry: "Food & Hospitality", address: "Vijay Nagar", size: "51–200 employees", description: "A fictional hospitality group known for organised service and people-focused operations." },
  { name: "PixelTide Studio", industry: "Creative Services", address: "New Palasia", size: "11–50 employees", description: "A fictional creative studio producing thoughtful visual identities and campaign assets." },
  { name: "CareCircuit Technologies", industry: "Health Technology", address: "Super Corridor", size: "51–200 employees", description: "A fictional health technology team improving everyday clinic administration workflows." },
  { name: "WorkNest Advisory", industry: "Consulting", address: "AB Road", size: "11–50 employees", description: "A fictional consulting practice helping small teams improve people and business operations." }
];

const companies = await Company.insertMany(companyData.map((company, index) => ({
  ...company,
  slug: company.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  owner: employer._id,
  city: "Indore",
  state: "Madhya Pradesh",
  approved: true,
  verified: index < 7
})));

const jobData = [
  { title: "React Developer", company: 0, category: "Frontend Development", locality: "Vijay Nagar", experience: [1, 3], salary: [450000, 750000], jobType: "Full Time", workMode: "Hybrid", skills: ["React", "JavaScript", "REST APIs", "Git"], postedDaysAgo: 2, featured: true, description: "Build responsive product interfaces for business workflow tools used by small and mid-sized teams." },
  { title: "Backend Node.js Developer", company: 0, category: "Backend Development", locality: "Vijay Nagar", experience: [2, 4], salary: [600000, 950000], jobType: "Full Time", workMode: "Hybrid", skills: ["Node.js", "Express", "MongoDB", "API Design"], postedDaysAgo: 5, featured: true, description: "Develop reliable APIs and data services for a growing suite of workflow products." },
  { title: "UI/UX Designer", company: 1, category: "UI/UX Design", locality: "Scheme No. 54", experience: [1, 3], salary: [400000, 700000], jobType: "Full Time", workMode: "On-site", skills: ["Figma", "User Research", "Wireframing", "Prototyping"], postedDaysAgo: 3, featured: true, description: "Turn product requirements into accessible user flows, polished interfaces and clear prototypes." },
  { title: "Graphic Designer", company: 1, category: "UI/UX Design", locality: "Scheme No. 54", experience: [0, 2], salary: [300000, 480000], jobType: "Full Time", workMode: "On-site", skills: ["Illustrator", "Photoshop", "Typography", "Branding"], postedDaysAgo: 9, description: "Create brand systems, social campaign assets and presentation-ready visual communication." },
  { title: "Operations Executive", company: 2, category: "Operations", locality: "Rau", experience: [1, 3], salary: [300000, 450000], jobType: "Full Time", workMode: "On-site", skills: ["Excel", "Vendor Coordination", "Reporting", "Planning"], postedDaysAgo: 1, featured: true, description: "Coordinate daily dispatch activity, vendor updates and operational reporting for regional deliveries." },
  { title: "Warehouse Coordinator", company: 2, category: "Operations", locality: "Rau", experience: [2, 5], salary: [360000, 540000], jobType: "Full Time", workMode: "On-site", skills: ["Inventory", "Team Coordination", "Excel", "Safety Procedures"], postedDaysAgo: 12, description: "Support inventory accuracy, shift planning and safe movement of goods across the warehouse." },
  { title: "Digital Marketing Executive", company: 3, category: "Digital Marketing", locality: "Palasia", experience: [1, 3], salary: [320000, 520000], jobType: "Full Time", workMode: "Hybrid", skills: ["Google Ads", "SEO", "Analytics", "Content Planning"], postedDaysAgo: 4, description: "Plan and optimise practical digital campaigns for a portfolio of fictional local brands." },
  { title: "Content Writer", company: 3, category: "Digital Marketing", locality: "Palasia", experience: [0, 2], salary: [240000, 400000], jobType: "Contract", workMode: "Remote", skills: ["Content Writing", "SEO", "Research", "Editing"], postedDaysAgo: 8, description: "Write useful website, campaign and social content with a consistent and approachable voice." },
  { title: "Customer Support Specialist", company: 4, category: "Customer Support", locality: "Scheme No. 78", experience: [0, 2], salary: [280000, 420000], jobType: "Full Time", workMode: "On-site", skills: ["Customer Service", "CRM", "Email Support", "Hindi & English"], postedDaysAgo: 2, description: "Resolve order questions across email and phone while maintaining clear customer records." },
  { title: "E-commerce Catalogue Associate", company: 4, category: "Operations", locality: "Scheme No. 78", experience: [0, 1], salary: [240000, 340000], jobType: "Full Time", workMode: "On-site", skills: ["Excel", "Product Listings", "Data Accuracy", "Written English"], postedDaysAgo: 14, description: "Maintain accurate product listings, pricing details and catalogue quality across online channels." },
  { title: "Accounts Executive", company: 5, category: "Finance", locality: "AB Road", experience: [1, 3], salary: [300000, 480000], jobType: "Full Time", workMode: "On-site", skills: ["Tally", "GST", "Excel", "Reconciliation"], postedDaysAgo: 6, description: "Manage routine bookkeeping, reconciliations and GST documentation for small business clients." },
  { title: "Junior Data Analyst", company: 5, category: "Data / Analytics", locality: "AB Road", experience: [0, 2], salary: [360000, 600000], jobType: "Full Time", workMode: "Hybrid", skills: ["SQL", "Excel", "Power BI", "Data Cleaning"], postedDaysAgo: 10, description: "Prepare operational reports and translate business data into simple, decision-ready insights." },
  { title: "Restaurant Operations Supervisor", company: 6, category: "Operations", locality: "Vijay Nagar", experience: [2, 5], salary: [360000, 540000], jobType: "Full Time", workMode: "On-site", skills: ["Shift Planning", "Guest Service", "Inventory", "Team Leadership"], postedDaysAgo: 7, description: "Lead daily floor operations, service standards and shift coordination at a busy demo outlet." },
  { title: "HR Coordinator", company: 6, category: "HR", locality: "Vijay Nagar", experience: [1, 3], salary: [300000, 450000], jobType: "Full Time", workMode: "On-site", skills: ["Onboarding", "HR Operations", "Attendance", "Communication"], postedDaysAgo: 13, description: "Support hiring coordination, onboarding, attendance records and employee documentation." },
  { title: "Motion Graphics Intern", company: 7, category: "UI/UX Design", locality: "New Palasia", experience: [0, 1], salary: [180000, 240000], jobType: "Internship", workMode: "On-site", skills: ["After Effects", "Premiere Pro", "Storyboarding", "Design Basics"], postedDaysAgo: 3, description: "Assist the creative team with short-form motion assets for campaigns and product stories." },
  { title: "Business Development Associate", company: 7, category: "Sales", locality: "New Palasia", experience: [1, 3], salary: [300000, 500000], jobType: "Full Time", workMode: "Hybrid", skills: ["Lead Generation", "Presentations", "CRM", "Negotiation"], postedDaysAgo: 11, description: "Build a qualified prospect pipeline and present creative services to growing Indore businesses." },
  { title: "Full Stack Engineer", company: 8, category: "Full Stack", locality: "Super Corridor", experience: [3, 5], salary: [800000, 1200000], jobType: "Full Time", workMode: "Hybrid", skills: ["React", "Node.js", "PostgreSQL", "Testing"], postedDaysAgo: 1, description: "Build secure administrative tools that simplify scheduling and clinic workflow management." },
  { title: "Technical Support Engineer", company: 8, category: "Customer Support", locality: "Super Corridor", experience: [1, 3], salary: [400000, 650000], jobType: "Full Time", workMode: "On-site", skills: ["Troubleshooting", "SQL Basics", "APIs", "Customer Communication"], postedDaysAgo: 6, description: "Investigate product issues, guide users and document reliable solutions for the support team." },
  { title: "Talent Acquisition Executive", company: 9, category: "HR", locality: "AB Road", experience: [1, 3], salary: [320000, 500000], jobType: "Full Time", workMode: "Hybrid", skills: ["Sourcing", "Screening", "Interview Coordination", "ATS"], postedDaysAgo: 4, description: "Coordinate structured hiring projects for fictional small and mid-sized business clients." },
  { title: "Sales Operations Analyst", company: 9, category: "Sales", locality: "AB Road", experience: [2, 4], salary: [480000, 720000], jobType: "Full Time", workMode: "Remote", skills: ["Advanced Excel", "CRM", "Reporting", "Forecasting"], postedDaysAgo: 15, description: "Improve pipeline reporting, CRM accuracy and practical sales planning for consulting clients." }
];

const jobs = await Job.insertMany(jobData.map((job, index) => {
  const postedAt = new Date(Date.now() - job.postedDaysAgo * 86400000);
  return {
    title: job.title,
    slug: `${job.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index + 1}`,
    company: companies[job.company]._id,
    description: job.description,
    responsibilities: ["Own assigned work and communicate progress clearly", "Collaborate with teammates to deliver reliable outcomes", "Document work and suggest practical improvements"],
    skills: job.skills,
    category: job.category,
    industry: companies[job.company].industry,
    location: "Indore",
    locality: job.locality,
    minExperience: job.experience[0],
    maxExperience: job.experience[1],
    minSalary: job.salary[0],
    maxSalary: job.salary[1],
    salaryPeriod: "year",
    jobType: job.jobType,
    workMode: job.workMode,
    vacancies: index % 5 === 0 ? 2 : 1,
    deadline: new Date(Date.now() + (21 + index) * 86400000),
    status: "Active",
    featured: Boolean(job.featured),
    createdAt: postedAt,
    updatedAt: postedAt
  };
}));

await Application.create({ job: jobs[0]._id, candidate: seeker._id, coverLetter: "I am interested in contributing my frontend development experience to this demo role.", status: "Under Review" });
console.log(`Seeded ${jobs.length} jobs, ${companies.length} fictional companies, 2 demo users and 1 application.`);
console.log("Demo job seeker: seeker@indorejobs.demo / Demo12345!");
console.log("Demo employer: employer@indorejobs.demo / Demo12345!");
await mongoose.disconnect();
