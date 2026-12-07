import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";

const isPaidAppointment = (item) =>
  item.payment === true || item.payment === "true";

const sanitizeDoctor = (doc) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.password;
  return obj;
};

const changeAvailability = async (req, res) => {
  try {
    const { docId } = req.body;
    if (!docId || !mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({
        success: false,
        message: "Valid doctor ID is required",
      });
    }

    const docData = await doctorModel.findById(docId);
    if (!docData) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    const updatedAvailable = !docData.available;
    await doctorModel.findByIdAndUpdate(docId, {
      available: updatedAvailable,
    });

    return res.json({
      success: true,
      message: "Availability Changed",
      available: updatedAvailable,
    });
  } catch (error) {
    console.error("changeAvailability error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to change availability",
    });
  }
};

const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find({})
      .select("-password -email")
      .lean();
    return res.json({
      success: true,
      doctors,
    });
  } catch (error) {
    console.error("doctorList error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch doctors",
    });
  }
};

const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    let doctor = await doctorModel.findOne({ email: normalizedEmail });
    if (!doctor) {
      doctor = await doctorModel.findOne({ email: String(email).trim() });
    }

    if (!doctor) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(String(password), doctor.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: doctor._id, role: "doctor" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      token,
      doctor: sanitizeDoctor(doctor),
    });
  } catch (error) {
    console.error("loginDoctor error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Doctor login failed",
    });
  }
};

const demoLoginDoctor = async (req, res) => {
  try {
    let doctor = await doctorModel.findOne({ email: "richard@medicai.com" });
    if (!doctor) {
      doctor = await doctorModel.findOne({ available: true });
    }
    if (!doctor) {
      doctor = await doctorModel.findOne({});
    }

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "No doctor account found for demo login",
      });
    }

    const token = jwt.sign(
      { id: doctor._id, role: "doctor", isDemo: true },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      token,
      doctor: sanitizeDoctor(doctor),
      isDemo: true,
    });
  } catch (error) {
    console.error("demoLoginDoctor error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Doctor demo login failed",
    });
  }
};

const appointmentsDoctor = async (req, res) => {
  try {
    const docId = req.docId;
    const appointments = await appointmentModel
      .find({ docId })
      .sort({ date: -1 })
      .lean();

    return res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.error("appointmentsDoctor error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch appointments",
    });
  }
};

const appointmentCancel = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const docId = req.docId;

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

    if (appointmentData.docId.toString() !== docId.toString()) {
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

    // Release booked slot on doctor calendar
    const { slotDate, slotTime } = appointmentData;
    if (slotDate && slotTime) {
      await doctorModel.findByIdAndUpdate(docId, {
        $pull: { [`slots_booked.${slotDate}`]: slotTime },
      });
    }

    return res.json({
      success: true,
      message: "Appointment Cancelled",
    });
  } catch (error) {
    console.error("doctor appointmentCancel error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to cancel appointment",
    });
  }
};

const appointmentComplete = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const docId = req.docId;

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

    if (appointmentData.docId.toString() !== docId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to complete this appointment",
      });
    }

    if (appointmentData.cancelled) {
      return res.status(400).json({
        success: false,
        message: "Cancelled appointments cannot be marked as completed",
      });
    }

    if (appointmentData.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Appointment is already completed",
      });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      isCompleted: true,
    });

    return res.json({
      success: true,
      message: "Appointment Completed",
    });
  } catch (error) {
    console.error("doctor appointmentComplete error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to complete appointment",
    });
  }
};

const doctorDashboard = async (req, res) => {
  try {
    const docId = req.docId;
    const appointments = await appointmentModel
      .find({ docId })
      .sort({ date: -1 })
      .lean();

    let earnings = 0;
    const patientSet = new Set();
    const statusCounts = {
      completed: 0,
      pending: 0,
      cancelled: 0,
      paid: 0,
    };

    for (const item of appointments) {
      if (item.userId) {
        patientSet.add(item.userId.toString());
      }

      const paid = isPaidAppointment(item);
      if (item.cancelled) {
        statusCounts.cancelled += 1;
      } else {
        if (paid) statusCounts.paid += 1;
        if (item.isCompleted) {
          statusCounts.completed += 1;
        } else {
          statusCounts.pending += 1;
        }
        if (item.isCompleted || paid) {
          earnings += Number(item.amount) || 0;
        }
      }
    }

    const dashData = {
      earnings,
      appointments: appointments.length,
      patients: patientSet.size,
      latestAppointments: appointments.slice(0, 5),
      statusCounts,
    };

    return res.json({
      success: true,
      dashData,
    });
  } catch (error) {
    console.error("doctorDashboard error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load doctor dashboard",
    });
  }
};

const doctorProfile = async (req, res) => {
  try {
    const docId = req.docId;
    const profileData = await doctorModel
      .findById(docId)
      .select("-password")
      .lean();

    if (!profileData) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    return res.json({
      success: true,
      profileData,
    });
  } catch (error) {
    console.error("doctorProfile error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch doctor profile",
    });
  }
};

const updateDoctorProfile = async (req, res) => {
  try {
    const docId = req.docId;
    const { fees, address, available } = req.body;

    const updateFields = {};

    if (fees !== undefined) {
      const numericFees = Number(fees);
      if (!Number.isFinite(numericFees) || numericFees <= 0) {
        return res.status(400).json({
          success: false,
          message: "Fees must be a valid positive number",
        });
      }
      updateFields.fees = numericFees;
    }

    if (address !== undefined) {
      if (!address || typeof address !== "object" || Array.isArray(address)) {
        return res.status(400).json({
          success: false,
          message: "Address must be an object with line1 and line2",
        });
      }
      updateFields.address = {
        line1: String(address.line1 ?? address.line ?? "").trim(),
        line2: String(address.line2 ?? "").trim(),
      };
    }

    if (available !== undefined) {
      updateFields.available = Boolean(available);
    }

    const updatedDoctor = await doctorModel
      .findByIdAndUpdate(docId, updateFields, { new: true })
      .select("-password")
      .lean();

    if (!updatedDoctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    return res.json({
      success: true,
      message: "Profile Updated",
      profileData: updatedDoctor,
    });
  } catch (error) {
    console.error("updateDoctorProfile error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update doctor profile",
    });
  }
};

export {
  changeAvailability,
  doctorList,
  loginDoctor,
  demoLoginDoctor,
  appointmentsDoctor,
  appointmentComplete,
  appointmentCancel,
  doctorDashboard,
  doctorProfile,
  updateDoctorProfile,
};
