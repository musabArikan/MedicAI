import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  docId: { type: String, required: true },
  slotDate: { type: String, required: true },
  slotTime: { type: String, required: true },
  userData: { type: Object, required: true },
  docData: { type: Object, required: true },
  amount: { type: Number, required: true },
  date: { type: Number, required: true },
  cancelled: { type: Boolean, default: false },
  payment: { type: Boolean, default: false },
  paidAt: { type: Date, default: null },
  transactionId: { type: String, default: null },
  isCompleted: { type: Boolean, default: false },
});

appointmentSchema.index({ docId: 1, slotDate: 1 });
appointmentSchema.index({ userId: 1, date: -1 });

const appointmentModel =
  mongoose.models.appointments ||
  mongoose.model("appointments", appointmentSchema);

export default appointmentModel;
