/**
 * Seeds demo data for the Admin & Employee portal (safe to run more than once):
 *
 *   1. A demo ADMIN account and a demo EMPLOYEE account that can log in to the React app.
 *   2. A few sample employee accounts, so the admin's Employees page has some rows.
 *   3. Company accounts, each with a logo stored exactly the way POST /user/uploadImage
 *      stores images. These appear in the employees' Company Showcase (GET /user/images).
 *   4. Job postings (shown on the employees' Jobs page via GET /jobs).
 *
 * Usage:  npm run seed
 *
 * Existing accounts (e.g. the ones created in Assignments 8/9) are never overwritten;
 * accounts without a type are migrated to "employee" first.
 */
require('dotenv').config({ quiet: true });

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const config = require('../src/config');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Job = require('../src/models/Job');
const { saveImageFile } = require('../src/utils/imageFiles');
const { migrateLegacyUsers } = require('../src/utils/migrations');

const LOGO_DIR = path.join(__dirname, '..', 'seed', 'company-logos');

// Demo logins (documented in the README)
const DEMO_ADMIN = { fullName: 'Admin User', email: 'admin@example.com', password: 'Admin@1234', type: 'admin' };
const DEMO_EMPLOYEE = { fullName: 'Demo User', email: 'demo.user@example.com', password: 'Demo@1234', type: 'employee' };

// Sample employees for the admin's Employees table (random passwords - they are not used to log in).
const SAMPLE_EMPLOYEES = [
  { fullName: 'Priya Sharma', email: 'priya.sharma@example.com' },
  { fullName: 'Marcus Lee', email: 'marcus.lee@example.com' },
  { fullName: 'Sofia Martinez', email: 'sofia.martinez@example.com' },
  { fullName: 'Daniel Kim', email: 'daniel.kim@example.com' },
];

// Fictional companies. Names follow the Assignment 8 full-name rule (letters and single spaces).
const COMPANIES = [
  { fullName: 'Northwind Labs', email: 'careers@northwindlabs.example.com', logo: 'northwind-labs.png' },
  { fullName: 'Bluepeak Systems', email: 'careers@bluepeak.example.com', logo: 'bluepeak-systems.png' },
  { fullName: 'Crestline Health', email: 'careers@crestlinehealth.example.com', logo: 'crestline-health.png' },
  { fullName: 'Lumen Analytics', email: 'careers@lumenanalytics.example.com', logo: 'lumen-analytics.png' },
  { fullName: 'Harbor Finance', email: 'careers@harborfinance.example.com', logo: 'harbor-finance.png' },
  { fullName: 'Evergreen Energy', email: 'careers@evergreenenergy.example.com', logo: 'evergreen-energy.png' },
  { fullName: 'Orbit Logistics', email: 'careers@orbitlogistics.example.com', logo: 'orbit-logistics.png' },
  { fullName: 'Pixel Forge Studios', email: 'careers@pixelforge.example.com', logo: 'pixel-forge-studios.png' },
];

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/**
 * Job postings. The first six are the Assignment 9 job posts (same titles and descriptions),
 * now stored in MongoDB with a company and an annual salary. `age` = how long ago it was posted.
 */
const JOBS = [
  {
    companyName: 'Northwind Labs',
    title: 'Full Stack Developer',
    description:
      'Join our dynamic team to work on cutting-edge technologies. Develop and maintain sophisticated web applications for our diverse client base.',
    salary: 110000,
    age: 2 * DAY,
  },
  {
    companyName: 'Harbor Finance',
    title: 'Digital Marketing Specialist',
    description:
      'Elevate our digital marketing strategies to promote our innovative products. Proficiency in SEO, SEM, and social media marketing is highly valued.',
    salary: 70000,
    age: 1 * DAY,
  },
  {
    companyName: 'Pixel Forge Studios',
    title: 'UX/UI Designer',
    description:
      'Shape engaging user experiences and create visually captivating designs. Work alongside cross-functional teams to turn ideas into reality.',
    salary: 88000,
    age: 4 * HOUR,
  },
  {
    companyName: 'Lumen Analytics',
    title: 'Data Scientist',
    description:
      'Leverage advanced analytics and machine learning to uncover insights from vast data sets. Proficiency with Python and R is a must.',
    salary: 125000,
    age: 3 * DAY,
  },
  {
    companyName: 'Orbit Logistics',
    title: 'Customer Support Representative',
    description:
      'Deliver unparalleled customer service and support. Exceptional communication skills and a knack for solving problems are key.',
    salary: 46000,
    age: 6 * HOUR,
  },
  {
    companyName: 'Bluepeak Systems',
    title: 'Project Manager',
    description:
      'Guide and coordinate project teams to ensure successful project delivery. Strong organizational and leadership skills are required.',
    salary: 102000,
    age: 7 * DAY,
  },
  {
    companyName: 'Bluepeak Systems',
    title: 'Cloud Infrastructure Engineer',
    description:
      'Design, automate and operate our cloud platform on AWS and Kubernetes. Experience with Terraform and CI/CD pipelines is a plus.',
    salary: 135000,
    age: 30 * 60 * 1000,
  },
  {
    companyName: 'Crestline Health',
    title: 'Clinical Data Analyst',
    description:
      'Turn clinical and operational data into dashboards and reports that help our care teams make faster, better decisions.',
    salary: 82000,
    age: 5 * DAY,
  },
  {
    companyName: 'Evergreen Energy',
    title: 'Renewable Energy Engineer',
    description:
      'Plan and model solar and wind installations, from site assessment to grid connection, with a team that cares about sustainability.',
    salary: 98000,
    age: 9 * DAY,
  },
  {
    companyName: 'Northwind Labs',
    title: 'QA Automation Engineer',
    description:
      'Build and maintain automated test suites for our web and mobile apps, and help the team ship reliable releases every week.',
    salary: 92000,
    age: 12 * HOUR,
  },
];

/** Accounts that are not used to log in get a random strong password. */
const randomStrongPassword = () => `${crypto.randomBytes(12).toString('base64url')}Aa1!`;

const fileExists = (filePath) =>
  fs.access(filePath).then(
    () => true,
    () => false
  );

/** Creates the user if the email is not registered yet. Returns the (new or existing) user. */
async function ensureUser({ fullName, email, password = randomStrongPassword(), type }, { showPassword = false } = {}) {
  const existing = await User.findOne({ email });
  if (existing) {
    const note = existing.type === type ? '' : ` (kept its existing type "${existing.type}")`;
    console.log(`- ${type} already exists: ${email}${note}`);
    return existing;
  }
  const user = await User.create({ fullName, email, password, type }); // password is hashed with bcrypt by the model
  console.log(`+ Created ${type}: ${email}${showPassword ? ` / ${password}` : ''}`);
  return user;
}

async function seedCompany({ fullName, email, logo }) {
  const logoBuffer = await fs.readFile(path.join(LOGO_DIR, logo));
  const user = await ensureUser({ fullName, email, type: 'employee' });

  if (user.imagePath) {
    // Image already registered - make sure the file is still on disk (e.g. after clearing /images).
    const filePath = path.join(config.imagesDir, path.basename(user.imagePath));
    if (!(await fileExists(filePath))) await fs.writeFile(filePath, logoBuffer);
    return;
  }

  // Same file naming and storage as POST /user/uploadImage
  const fileName = `${user._id}-${Date.now()}${path.extname(logo).toLowerCase()}`;
  await saveImageFile(fileName, logoBuffer);
  user.imagePath = `/images/${fileName}`;
  await user.save();
  console.log(`  ${fullName}: image saved to ${user.imagePath}`);
}

async function seedJobs(admin) {
  const now = Date.now();
  let created = 0;

  for (const { age, ...job } of JOBS) {
    // eslint-disable-next-line no-await-in-loop
    if (await Job.exists({ companyName: job.companyName, title: job.title })) continue;

    const postedAt = new Date(now - age);
    // timestamps: false so the "posted ... ago" dates stay realistic instead of all being "just now"
    // eslint-disable-next-line no-await-in-loop
    await Job.create([{ ...job, postedBy: admin._id, createdAt: postedAt, updatedAt: postedAt }], { timestamps: false });
    created += 1;
  }

  console.log(created ? `+ Created ${created} job posting(s)` : '- Job postings already exist');
}

async function seed() {
  await fs.mkdir(config.imagesDir, { recursive: true });
  await connectDB(config.mongoUri);
  await Promise.all([User.init(), Job.init()]);

  const migrated = await migrateLegacyUsers();
  if (migrated) console.log(`~ Migrated ${migrated} existing user(s) without a type to "employee"`);

  const admin = await ensureUser(DEMO_ADMIN, { showPassword: true });
  await ensureUser(DEMO_EMPLOYEE, { showPassword: true });

  for (const employee of SAMPLE_EMPLOYEES) {
    // eslint-disable-next-line no-await-in-loop
    await ensureUser({ ...employee, type: 'employee' });
  }
  for (const company of COMPANIES) {
    // eslint-disable-next-line no-await-in-loop
    await seedCompany(company);
  }
  await seedJobs(admin);

  console.log('\nSeeding complete.');
  console.log(`  Admin login:    ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}`);
  console.log(`  Employee login: ${DEMO_EMPLOYEE.email} / ${DEMO_EMPLOYEE.password}`);
}

seed()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
