import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import connectDB from "../config/mongodb.js";
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";

const SPECIALTY_BIO_TEMPLATES = {
  "General physician": [
    (d) =>
      `${d.name} (${d.degree}) brings ${d.experience} of clinical experience in internal and preventive medicine, focusing on comprehensive primary care, early diagnosis, and personalized chronic condition management.`,
    (d) =>
      `${d.name} is an experienced primary care physician (${d.degree}) with ${d.experience} in practice, dedicated to evidence-based diagnostics, preventive check-ups, and holistic patient follow-up.`,
  ],
  Gynecologist: [
    (d) =>
      `${d.name} (${d.degree}) is a dedicated gynecologist with ${d.experience} of clinical practice, specializing in women's preventive health, prenatal counseling, and minimally invasive gynecological care.`,
    (d) =>
      `${d.name} brings ${d.experience} of expertise in obstetrics and gynecology (${d.degree}), offering compassionate care across reproductive health, hormonal balance, and routine screenings.`,
  ],
  Dermatologist: [
    (d) =>
      `${d.name} (${d.degree}) has ${d.experience} of specialized experience in clinical dermatology, treating acne, eczema, allergic skin conditions, and guiding long-term skin health routines.`,
    (d) =>
      `${d.name} is a board-focused dermatologist (${d.degree}) with ${d.experience} in practice, combining modern dermoscopy with personalized treatment plans for acute and chronic skin disorders.`,
  ],
  Pediatricians: [
    (d) =>
      `${d.name} (${d.degree}) has ${d.experience} of experience in pediatric care, supporting infants, children, and adolescents with developmental assessments, immunization guidance, and acute illness treatment.`,
    (d) =>
      `${d.name} is a compassionate pediatrician (${d.degree}) with ${d.experience} in clinical practice, partnering closely with families on preventive childhood health and growth milestones.`,
  ],
  Neurologist: [
    (d) =>
      `${d.name} (${d.degree}) brings ${d.experience} of experience in clinical neurology, focusing on the evaluation and management of migraines, vertigo, seizure disorders, and peripheral nerve conditions.`,
    (d) =>
      `${d.name} is a neurologist (${d.degree}) with ${d.experience} in practice, dedicated to thorough neurological diagnostics and tailored treatment strategies for headache and movement disorders.`,
  ],
  Gastroenterologist: [
    (d) =>
      `${d.name} (${d.degree}) has ${d.experience} of specialized experience in gastroenterology, focusing on digestive health, acid reflux, irritable bowel conditions, and preventive liver care.`,
  ],
};

const generateUniqueBio = (doctor, index) => {
  const templates = SPECIALTY_BIO_TEMPLATES[doctor.speciality];
  if (templates && templates.length > 0) {
    return templates[index % templates.length](doctor);
  }
  return `${doctor.name} (${doctor.degree}) is a dedicated ${doctor.speciality} with ${doctor.experience} of clinical experience, committed to accurate diagnostics and patient-centered medical care.`;
};

const hasBrokenCopyPastedBio = (doctor) => {
  const about = String(doctor.about || "");
  if (!about.trim()) return true;

  const davisMatches = about.match(/Dr\.\s*Davis/gi) || [];
  if (davisMatches.length === 0) return false;

  // Duplicate "Dr. Davis ... Dr. Davis" or wrong doctor name referenced in bio
  const isActuallyDavis = /davis/i.test(String(doctor.name || ""));
  return !isActuallyDavis || davisMatches.length > 1;
};

const SAMPLE_DOCTORS = [
  {
    name: "Dr. Richard James",
    email: "richard@medicai.com",
    speciality: "General physician",
    degree: "MD, Internal Medicine",
    experience: "6 Years",
    fees: 50,
    about:
      "Dr. Richard James (MD, Internal Medicine) brings 6 Years of clinical experience in internal and preventive medicine, focusing on comprehensive primary care, early diagnosis, and personalized chronic condition management.",
    image:
      "https://ui-avatars.com/api/?name=Richard+James&background=5f6fff&color=fff&size=256",
    address: {
      line1: "Levent Medical Center, Suite 402",
      line2: "Besiktas, Istanbul",
    },
  },
  {
    name: "Dr. Emily Larson",
    email: "emily.larson@medicai.com",
    speciality: "Gynecologist",
    degree: "MD, OB-GYN",
    experience: "5 Years",
    fees: 65,
    about:
      "Dr. Emily Larson (MD, OB-GYN) is a dedicated gynecologist with 5 Years of clinical practice, specializing in women's preventive health, prenatal counseling, and minimally invasive gynecological care.",
    image:
      "https://ui-avatars.com/api/?name=Emily+Larson&background=5f6fff&color=fff&size=256",
    address: {
      line1: "Nisantasi Women's Health Clinic",
      line2: "Sisli, Istanbul",
    },
  },
  {
    name: "Dr. Sarah Patel",
    email: "sarah.patel@medicai.com",
    speciality: "Dermatologist",
    degree: "MD, Dermatology",
    experience: "4 Years",
    fees: 55,
    about:
      "Dr. Sarah Patel (MD, Dermatology) has 4 Years of specialized experience in clinical dermatology, treating acne, eczema, allergic skin conditions, and guiding long-term skin health routines.",
    image:
      "https://ui-avatars.com/api/?name=Sarah+Patel&background=5f6fff&color=fff&size=256",
    address: {
      line1: "Caddebostan Dermatology Clinic",
      line2: "Kadikoy, Istanbul",
    },
  },
  {
    name: "Dr. Christopher Lee",
    email: "christopher.lee@medicai.com",
    speciality: "Pediatricians",
    degree: "MD, Pediatrics",
    experience: "7 Years",
    fees: 55,
    about:
      "Dr. Christopher Lee (MD, Pediatrics) has 7 Years of experience in pediatric care, supporting infants, children, and adolescents with developmental assessments, immunization guidance, and acute illness treatment.",
    image:
      "https://ui-avatars.com/api/?name=Christopher+Lee&background=5f6fff&color=fff&size=256",
    address: {
      line1: "Acibadem Pediatric Care Wing",
      line2: "Uskudar, Istanbul",
    },
  },
  {
    name: "Dr. Jennifer Garcia",
    email: "jennifer.garcia@medicai.com",
    speciality: "Neurologist",
    degree: "MD, Neurology",
    experience: "8 Years",
    fees: 75,
    about:
      "Dr. Jennifer Garcia (MD, Neurology) brings 8 Years of experience in clinical neurology, focusing on the evaluation and management of migraines, vertigo, seizure disorders, and peripheral nerve conditions.",
    image:
      "https://ui-avatars.com/api/?name=Jennifer+Garcia&background=5f6fff&color=fff&size=256",
    address: {
      line1: "Atasehir Neuroscience Center",
      line2: "Atasehir, Istanbul",
    },
  },
  {
    name: "Dr. Daniel Brooks",
    email: "daniel.brooks@medicai.com",
    speciality: "Gastroenterologist",
    degree: "MD, Gastroenterology",
    experience: "6 Years",
    fees: 70,
    about:
      "Dr. Daniel Brooks (MD, Gastroenterology) has 6 Years of specialized experience in gastroenterology, focusing on digestive health, acid reflux, irritable bowel conditions, and preventive liver care.",
    image:
      "https://ui-avatars.com/api/?name=Daniel+Brooks&background=5f6fff&color=fff&size=256",
    address: {
      line1: "Etiler Digestive Health Clinic",
      line2: "Besiktas, Istanbul",
    },
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // 1. Ensure demo patient exists (non-destructive)
    const demoEmail = (
      process.env.DEMO_USER_EMAIL || "tester@medicai.com"
    )
      .trim()
      .toLowerCase();
    const demoPassword =
      process.env.DEMO_USER_PASSWORD || "DemoMedicAI#2026";

    const existingDemoUser = await userModel.findOne({ email: demoEmail });
    if (!existingDemoUser) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(demoPassword, salt);
      await userModel.create({
        name: "Demo Patient",
        email: demoEmail,
        password: hashedPassword,
        phone: "+90 555 000 00 00",
        gender: "Not Selected",
        dob: "1995-05-15",
        address: {
          line1: "Medic AI Health Plaza",
          line2: "Istanbul, Turkey",
        },
      });
      console.log(`Created demo patient account: ${demoEmail}`);
    } else {
      console.log(`Demo patient account already exists: ${demoEmail}`);
    }

    // 2. Check doctors: seed only if empty, otherwise repair broken copy-pasted bios & legacy address keys
    const existingDoctors = await doctorModel.find({});
    if (existingDoctors.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const defaultDocPassword = await bcrypt.hash("MedicAIDoc#2026", salt);

      const docsToInsert = SAMPLE_DOCTORS.map((doc) => ({
        ...doc,
        password: defaultDocPassword,
        available: true,
        date: Date.now(),
        slots_booked: {},
      }));

      await doctorModel.insertMany(docsToInsert);
      console.log(`Seeded ${docsToInsert.length} sample doctors.`);
    } else {
      let repairedBios = 0;
      let repairedAddresses = 0;

      for (let i = 0; i < existingDoctors.length; i += 1) {
        const doc = existingDoctors[i];
        const updates = {};

        if (hasBrokenCopyPastedBio(doc)) {
          updates.about = generateUniqueBio(doc, i);
          repairedBios += 1;
        }

        if (
          doc.address &&
          typeof doc.address === "object" &&
          !doc.address.line1 &&
          doc.address.line
        ) {
          updates.address = {
            line1: String(doc.address.line).trim(),
            line2: String(doc.address.line2 || "").trim(),
          };
          repairedAddresses += 1;
        }

        if (Object.keys(updates).length > 0) {
          await doctorModel.findByIdAndUpdate(doc._id, { $set: updates });
        }
      }

      console.log(
        `Doctors already present (${existingDoctors.length}). Repaired ${repairedBios} copy-pasted bios and ${repairedAddresses} legacy addresses.`
      );
    }

    console.log("Seed script finished safely without deleting any existing data.");
  } catch (error) {
    console.error("Seed script failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

seedDatabase();
