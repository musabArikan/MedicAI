import crypto from "crypto";
import fs from "fs/promises";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";

const cleanupTempFile = async (file) => {
  if (file?.path) {
    try {
      await fs.unlink(file.path);
    } catch {
      // Ignore cleanup errors
    }
  }
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const obj = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

const isPaidAppointment = (item) =>
  item.payment === true || item.payment === "true";

const SLOT_DATE_REGEX = /^\d{1,2}_\d{1,2}_\d{4}$/;

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Missing required registration details",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!validator.isEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const existingUser = await userModel.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(String(password), salt);

    const newUser = new userModel({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const user = await newUser.save();
    const token = jwt.sign(
      { id: user._id, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      success: true,
      token,
      userData: sanitizeUser(user),
    });
  } catch (error) {
    console.error("registerUser error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Registration failed",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    let user = await userModel.findOne({ email: normalizedEmail });
    if (!user) {
      user = await userModel.findOne({ email: String(email).trim() });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: user._id, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      token,
      userData: sanitizeUser(user),
    });
  } catch (error) {
    console.error("loginUser error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Login failed",
    });
  }
};

const demoLoginUser = async (req, res) => {
  try {
    const demoEmail = (
      process.env.DEMO_USER_EMAIL || "tester@medicai.com"
    )
      .trim()
      .toLowerCase();
    const demoPassword =
      process.env.DEMO_USER_PASSWORD || "DemoMedicAI#2026";

    let user = await userModel.findOne({ email: demoEmail });
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(demoPassword, salt);
      user = await userModel.create({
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
    }

    const token = jwt.sign(
      { id: user._id, role: "user", isDemo: true },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      token,
      userData: sanitizeUser(user),
      isDemo: true,
    });
  } catch (error) {
    console.error("demoLoginUser error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Demo user login failed",
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const { userId } = req;
    const userData = await userModel.findById(userId).select("-password");

    if (!userData) {
      return res.status(401).json({
        success: false,
        message: "User session invalid",
      });
    }

    return res.json({
      success: true,
      userData,
    });
  } catch (error) {
    console.error("getProfile error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load user profile",
    });
  }
};

const updateProfile = async (req, res) => {
  const imageFile = req.file;
  try {
    const { name, phone, address, dob, gender } = req.body;
    const userId = req.userId;

    if (!name || !phone || !dob || !gender) {
      return res.status(400).json({
        success: false,
        message: "Data Missing",
      });
    }

    const updatePayload = {
      name: String(name).trim(),
      phone: String(phone).trim(),
      dob: String(dob).trim(),
      gender: String(gender).trim(),
    };

    if (address !== undefined && address !== "") {
      try {
        const parsedAddress =
          typeof address === "string" ? JSON.parse(address) : address;
        if (
          !parsedAddress ||
          typeof parsedAddress !== "object" ||
          Array.isArray(parsedAddress)
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid address format",
          });
        }
        updatePayload.address = {
          line1: String(parsedAddress.line1 ?? parsedAddress.line ?? "").trim(),
          line2: String(parsedAddress.line2 ?? "").trim(),
        };
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid address JSON",
        });
      }
    }

    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      updatePayload.image = imageUpload.secure_url;
    }

    const updatedUser = await userModel
      .findByIdAndUpdate(userId, updatePayload, { new: true })
      .select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      message: "Profile Updated",
      userData: updatedUser,
    });
  } catch (error) {
    console.error("updateProfile error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update profile",
    });
  } finally {
    await cleanupTempFile(imageFile);
  }
};

const bookAppointment = async (req, res) => {
  let slotReserved = false;
  let reservedDocId = null;
  let reservedSlotDate = null;
  let reservedSlotTime = null;

  try {
    const { docId, slotDate, slotTime } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User session invalid",
      });
    }

    if (!docId || !mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({
        success: false,
        message: "Valid doctor ID is required",
      });
    }

    if (!slotDate || !slotTime) {
      return res.status(400).json({
        success: false,
        message: "Slot date and time are required",
      });
    }

    const cleanSlotDate = String(slotDate).trim();
    const cleanSlotTime = String(slotTime).trim();

    if (!SLOT_DATE_REGEX.test(cleanSlotDate)) {
      return res.status(400).json({
        success: false,
        message: "Invalid slot date format",
      });
    }

    const docData = await doctorModel
      .findById(docId)
      .select("-password")
      .lean();
    if (!docData) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    if (!docData.available) {
      return res.status(400).json({
        success: false,
        message: "Doctor is not available",
      });
    }

    const userData = await userModel
      .findById(userId)
      .select("-password")
      .lean();
    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Ensure slots_booked is initialized as an object before atomic update
    if (!docData.slots_booked || typeof docData.slots_booked !== "object") {
      await doctorModel.findByIdAndUpdate(docId, {
        $set: { slots_booked: {} },
      });
    }

    // Atomically reserve the slot only if it is not already taken
    const slotKey = `slots_booked.${cleanSlotDate}`;
    const updatedDoctor = await doctorModel.findOneAndUpdate(
      {
        _id: docId,
        available: true,
        [slotKey]: { $ne: cleanSlotTime },
      },
      {
        $push: { [slotKey]: cleanSlotTime },
      },
      { new: true }
    );

    if (!updatedDoctor) {
      return res.status(409).json({
        success: false,
        message: "Slot not available",
      });
    }

    slotReserved = true;
    reservedDocId = docId;
    reservedSlotDate = cleanSlotDate;
    reservedSlotTime = cleanSlotTime;

    // Strip sensitive/unbounded fields from embedded snapshot
    const safeDocSnapshot = { ...docData };
    delete safeDocSnapshot.slots_booked;
    delete safeDocSnapshot.password;

    const safeUserSnapshot = { ...userData };
    delete safeUserSnapshot.password;

    const appointmentData = {
      userId: userId.toString(),
      docId: docId.toString(),
      userData: safeUserSnapshot,
      docData: safeDocSnapshot,
      amount: docData.fees,
      slotTime: cleanSlotTime,
      slotDate: cleanSlotDate,
      date: Date.now(),
      payment: false,
      paidAt: null,
      transactionId: null,
    };

    const newAppointment = new appointmentModel(appointmentData);
    await newAppointment.save();

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment: newAppointment,
    });
  } catch (error) {
    if (slotReserved && reservedDocId && reservedSlotDate && reservedSlotTime) {
      await doctorModel
        .findByIdAndUpdate(reservedDocId, {
          $pull: { [`slots_booked.${reservedSlotDate}`]: reservedSlotTime },
        })
        .catch(() => {});
    }
    console.error("bookAppointment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to book appointment",
    });
  }
};

const listAppointment = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User session invalid",
      });
    }

    const appointments = await appointmentModel
      .find({ userId: userId.toString() })
      .sort({ date: -1 })
      .lean();

    return res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.error("listAppointment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch appointments",
    });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const userId = req.userId;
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

    if (appointmentData.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this appointment",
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
    console.error("cancelAppointment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to cancel appointment",
    });
  }
};

const payAppointment = async (req, res) => {
  try {
    const userId = req.userId;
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

    if (appointmentData.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to pay for this appointment",
      });
    }

    if (appointmentData.cancelled) {
      return res.status(400).json({
        success: false,
        message: "Cancelled appointments cannot be paid",
      });
    }

    if (isPaidAppointment(appointmentData)) {
      return res.status(409).json({
        success: false,
        message: "Appointment is already paid",
      });
    }

    const transactionId = `TXN-${Date.now()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const updatedAppointment = await appointmentModel.findByIdAndUpdate(
      appointmentId,
      {
        payment: true,
        paidAt: new Date(),
        transactionId,
      },
      { new: true }
    );

    return res.json({
      success: true,
      message: "Payment completed successfully",
      appointment: updatedAppointment,
    });
  } catch (error) {
    console.error("payAppointment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Payment failed",
    });
  }
};

export {
  registerUser,
  loginUser,
  demoLoginUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  payAppointment,
};
