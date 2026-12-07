import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface INotification extends Document {
  ownerId: Types.ObjectId;
  dedupeKey: string;
  type: "deadline" | "overdue" | "payment" | "deliverable" | "task" | "invoice";
  title: string;
  message: string;
  link: string;
  severity: "high" | "medium" | "low" | "info";
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema: Schema<INotification> = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    dedupeKey: { type: String, required: true },
    type: {
      type: String,
      enum: ["deadline", "overdue", "payment", "deliverable", "task", "invoice"],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: "/dashboard" },
    severity: {
      type: String,
      enum: ["high", "medium", "low", "info"],
      default: "info",
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ ownerId: 1, dedupeKey: 1 }, { unique: true });

const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
