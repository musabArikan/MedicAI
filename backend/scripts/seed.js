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
      `${d.name} is a clinical dermatologist (${d.degree}) with ${d.experience} in practice, combining modern dermoscopy with personalized treatment plans for acute and chronic skin disorders.`,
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
    (d) =>
      `${d.name} is a gastroenterology specialist (${d.degree}) with ${d.experience} in practice, offering modern diagnostic evaluations and evidence-based care for gastrointestinal disorders.`,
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

  const isActuallyDavis = /davis/i.test(String(doctor.name || ""));
  return !isActuallyDavis || davisMatches.length > 1;
};

// 12 verified Cloudinary portraits (6 male, 6 female; 2 specialists per department)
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
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211286/drj4idr3kp7zqgr0yion.png",
    address: {
      line1: "Levent Medical Center, Suite 402",
      line2: "Besiktas, Istanbul",
    },
  },
  {
    name: "Dr. Chloe Evans",
    email: "chloe.evans@medicai.com",
    speciality: "General physician",
    degree: "MD, Family Medicine",
    experience: "5 Years",
    fees: 45,
    about:
      "Dr. Chloe Evans is an experienced primary care physician (MD, Family Medicine) with 5 Years in practice, dedicated to evidence-based diagnostics, preventive check-ups, and holistic patient follow-up.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747212133/pvvnbkcfdrjoq4wdmq9e.png",
    address: {
      line1: "Kadikoy Primary Care Clinic, Floor 2",
      line2: "Kadikoy, Istanbul",
    },
  },
  {
    name: "Dr. Emily Larson",
    email: "emily.larson@medicai.com",
    speciality: "Gynecologist",
    degree: "MD, OB-GYN",
    experience: "7 Years",
    fees: 65,
    about:
      "Dr. Emily Larson (MD, OB-GYN) is a dedicated gynecologist with 7 Years of clinical practice, specializing in women's preventive health, prenatal counseling, and minimally invasive gynecological care.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747209724/keflgfvol75wmrujjdfh.png",
    address: {
      line1: "Nisantasi Women's Health Clinic",
      line2: "Sisli, Istanbul",
    },
  },
  {
    name: "Dr. Timothy White",
    email: "timothy.white@medicai.com",
    speciality: "Gynecologist",
    degree: "MD, Obstetrics & Gynecology",
    experience: "8 Years",
    fees: 70,
    about:
      "Dr. Timothy White brings 8 Years of expertise in obstetrics and gynecology (MD, Obstetrics & Gynecology), offering compassionate care across reproductive health, hormonal balance, and routine screenings.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211780/b0nokydfcwtz22jhullj.png",
    address: {
      line1: "Bakirkoy Maternal Care Pavilion",
      line2: "Bakirkoy, Istanbul",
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
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211457/o3pzi3wpld90fnyifz3a.png",
    address: {
      line1: "Caddebostan Dermatology Clinic",
      line2: "Kadikoy, Istanbul",
    },
  },
  {
    name: "Dr. Patrick Harris",
    email: "patrick.harris@medicai.com",
    speciality: "Dermatologist",
    degree: "MD, Clinical Dermatology",
    experience: "6 Years",
    fees: 60,
    about:
      "Dr. Patrick Harris is a clinical dermatologist (MD, Clinical Dermatology) with 6 Years in practice, combining modern dermoscopy with personalized treatment plans for acute and chronic skin disorders.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211966/jhzwumulays4tlnytul1.png",
    address: {
      line1: "Etiler Skin & Allergy Institute",
      line2: "Besiktas, Istanbul",
    },
  },
  {
    name: "Dr. Christopher Lee",
    email: "christopher.lee@medicai.com",
    speciality: "Pediatricians",
    degree: "MD, Pediatrics",
    experience: "5 Years",
    fees: 55,
    about:
      "Dr. Christopher Lee (MD, Pediatrics) has 5 Years of experience in pediatric care, supporting infants, children, and adolescents with developmental assessments, immunization guidance, and acute illness treatment.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211382/byburi59ignep5oqyldu.png",
    address: {
      line1: "Acibadem Pediatric Care Wing",
      line2: "Uskudar, Istanbul",
    },
  },
  {
    name: "Dr. Ava Mitchell",
    email: "ava.mitchell@medicai.com",
    speciality: "Pediatricians",
    degree: "MD, Child Health & Pediatrics",
    experience: "4 Years",
    fees: 50,
    about:
      "Dr. Ava Mitchell is a compassionate pediatrician (MD, Child Health & Pediatrics) with 4 Years in clinical practice, partnering closely with families on preventive childhood health and growth milestones.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211838/hey6uhm2up2kc7sxf7ok.png",
    address: {
      line1: "Beylikduzu Family & Child Health Center",
      line2: "Beylikduzu, Istanbul",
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
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747212020/ycm9qyf36btw29vsfpqm.png",
    address: {
      line1: "Atasehir Neuroscience Center",
      line2: "Atasehir, Istanbul",
    },
  },
  {
    name: "Dr. Andrew Williams",
    email: "andrew.williams@medicai.com",
    speciality: "Neurologist",
    degree: "MD, Clinical Neurology",
    experience: "10 Years",
    fees: 85,
    about:
      "Dr. Andrew Williams is a neurologist (MD, Clinical Neurology) with 10 Years in practice, dedicated to thorough neurological diagnostics and tailored treatment strategies for headache and movement disorders.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211598/gsped08zshzcusmrrjdt.png",
    address: {
      line1: "Sisli Brain & Spine Clinic, Suite 310",
      line2: "Sisli, Istanbul",
    },
  },
  {
    name: "Dr. Daniel Brooks",
    email: "daniel.brooks@medicai.com",
    speciality: "Gastroenterologist",
    degree: "MD, Gastroenterology",
    experience: "7 Years",
    fees: 70,
    about:
      "Dr. Daniel Brooks (MD, Gastroenterology) has 7 Years of specialized experience in gastroenterology, focusing on digestive health, acid reflux, irritable bowel conditions, and preventive liver care.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747211537/crsbvb75hzko8mpjhkgn.png",
    address: {
      line1: "Etiler Digestive Health Clinic",
      line2: "Besiktas, Istanbul",
    },
  },
  {
    name: "Dr. Amelia Hill",
    email: "amelia.hill@medicai.com",
    speciality: "Gastroenterologist",
    degree: "MD, Internal Medicine & GI",
    experience: "5 Years",
    fees: 65,
    about:
      "Dr. Amelia Hill is a gastroenterology specialist (MD, Internal Medicine & GI) with 5 Years in practice, offering modern diagnostic evaluations and evidence-based care for gastrointestinal disorders.",
    image:
      "https://res.cloudinary.com/dfbkewhl8/image/upload/v1747212250/lt6eqhaqvqeq3sbtar5x.png",
    address: {
      line1: "Suadiye Endoscopy & GI Center",
      line2: "Kadikoy, Istanbul",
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

    console.log(
      "Seed script finished safely without deleting any existing data."
    );
  } catch (error) {
    console.error("Seed script failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

seedDatabase();
