import fs from "fs/promises";
import validator from "validator";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import userModel from "../models/userModel.js";

const cleanupTempFile = async (file) => {
  if (file?.path) {
    try {
      await fs.unlink(file.path);
    } catch {
      // Ignore if file was already removed
    }
  }
};

const isPaidAppointment = (item) =>
  item.payment === true || item.payment === "true";

const normalizeAddress = (rawAddress) => {
  let parsed = rawAddress;
  if (typeof rawAddress === "string") {
    parsed = JSON.parse(rawAddress);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid address format");
  }
  return {
    line1: String(parsed.line1 ?? parsed.line ?? "").trim(),
    line2: String(parsed.line2 ?? "").trim(),
  };
};

const addDoctor = async (req, res) => {
  const imageFile = req.file;
  try {
    const {
      name,
      email,
      password,
      speciality,
      degree,
      experience,
      about,
      fees,
      address,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !speciality ||
      !degree ||
      !experience ||
      !about ||
      fees === undefined ||
      fees === "" ||
      !address
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required doctor details",
      });
    }

    if (!imageFile) {
      return res.status(400).json({
        success: false,
        message: "Doctor image is required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!validator.isEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const numericFees = Number(fees);
    if (!Number.isFinite(numericFees) || numericFees <= 0) {
      return res.status(400).json({
        success: false,
        message: "Fees must be a valid positive number",
      });
    }

    let normalizedAddress;
    try {
      normalizedAddress = normalizeAddress(address);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid address JSON format",
      });
    }

    const existingDoctor = await doctorModel.findOne({
      email: normalizedEmail,
    });
    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: "A doctor with this email already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(String(password), salt);

    const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
      resource_type: "image",
    });

    const doctorData = {
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      speciality: String(speciality).trim(),
      degree: String(degree).trim(),
      experience: String(experience).trim(),
      about: String(about).trim(),
      fees: numericFees,
      address: normalizedAddress,
      date: Date.now(),
      image: imageUpload.secure_url,
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();

    const safeDoctor = newDoctor.toObject();
    delete safeDoctor.password;

    return res.status(201).json({
      success: true,
      message: "Doctor added successfully",
      doctor: safeDoctor,
    });
  } catch (error) {
    console.error("addDoctor error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to add doctor",
    });
  } finally {
    await cleanupTempFile(imageFile);
  }
};

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (
      String(email).trim() === process.env.ADMIN_EMAIL &&
      String(password) === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(
        { role: "admin", email: String(email).trim() },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
      return res.json({
        success: true,
        token,
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  } catch (error) {
    console.error("loginAdmin error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Admin login failed",
    });
  }
};

const demoLoginAdmin = async (req, res) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@medicai.com";
    const token = jwt.sign(
      { role: "admin", email: adminEmail, isDemo: true },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      token,
      isDemo: true,
    });
  } catch (error) {
    console.error("demoLoginAdmin error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Admin demo login failed",
    });
  }
};

const allDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find({})
      .select("-password")
      .sort({ date: -1 })
      .lean();
    return res.json({
      success: true,
      doctors,
    });
  } catch (error) {
    console.error("allDoctors error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch doctors",
    });
  }
};

const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel
      .find({})
      .sort({ date: -1 })
      .lean();
    return res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.error("appointmentsAdmin error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch appointments",
    });
  }
};

const appointmentCancel = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId || !mongoose.Types.ObjectId.isValid(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: "Valid appointment ID is required",
      });
    }

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointmentData.cancelled) {
      return res.status(400).json({
        success: false,
        message: "Appointment is already cancelled",
      });
    }

    if (appointmentData.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Completed appointments cannot be cancelled",
      });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
    });

    const { docId, slotDate, slotTime } = appointmentData;
    if (docId && slotDate && slotTime) {
      await doctorModel.findByIdAndUpdate(docId, {
        $pull: { [`slots_booked.${slotDate}`]: slotTime },
      });
    }

    return res.json({
      success: true,
      message: "Appointment cancelled successfully",
    });
  } catch (error) {
    console.error("admin appointmentCancel error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to cancel appointment",
    });
  }
};

const adminDashboard = async (req, res) => {
  try {
    const [
      doctorCount,
      patientCount,
      appointmentCount,
      latestAppointments,
      doctorSpecialtyAgg,
      appointmentSummaryRows,
    ] = await Promise.all([
      doctorModel.countDocuments(),
      userModel.countDocuments(),
      appointmentModel.countDocuments(),
      appointmentModel.find({}).sort({ date: -1 }).limit(5).lean(),
      doctorModel.aggregate([
        { $group: { _id: "$speciality", doctors: { $sum: 1 } } },
      ]),
      appointmentModel
        .find({})
        .select("amount cancelled isCompleted payment docData.speciality")
        .lean(),
    ]);

    let totalRevenue = 0;
    const statusCounts = {
      completed: 0,
      pending: 0,
      cancelled: 0,
      paid: 0,
    };

    const specialtyMap = new Map();
    for (const row of doctorSpecialtyAgg) {
      const key = row._id || "Other";
      specialtyMap.set(key, {
        speciality: key,
        doctors: row.doctors,
        appointments: 0,
      });
    }

    for (const appt of appointmentSummaryRows) {
      const paid = isPaidAppointment(appt);
      if (appt.cancelled) {
        statusCounts.cancelled += 1;
      } else {
        if (paid) {
          statusCounts.paid += 1;
        }
        if (appt.isCompleted) {
          statusCounts.completed += 1;
        } else {
          statusCounts.pending += 1;
        }
        if (paid || appt.isCompleted) {
          totalRevenue += Number(appt.amount) || 0;
        }
      }

      const spec = appt.docData?.speciality || "Other";
      if (!specialtyMap.has(spec)) {
        specialtyMap.set(spec, {
          speciality: spec,
          doctors: 0,
          appointments: 0,
        });
      }
      specialtyMap.get(spec).appointments += 1;
    }

    const specialtyStats = Array.from(specialtyMap.values()).sort(
      (a, b) => b.appointments - a.appointments || b.doctors - a.doctors
    );

    const dashData = {
      doctors: doctorCount,
      appointments: appointmentCount,
      patients: patientCount,
      latestAppointments,
      totalRevenue,
      statusCounts,
      specialtyStats,
    };

    return res.json({
      success: true,
      dashData,
    });
  } catch (error) {
    console.error("adminDashboard error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load admin dashboard",
    });
  }
};

export {
  addDoctor,
  loginAdmin,
  demoLoginAdmin,
  allDoctors,
  appointmentsAdmin,
  appointmentCancel,
  adminDashboard,
};
