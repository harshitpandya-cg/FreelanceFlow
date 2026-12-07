import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type DeliverableStatus = "Pending" | "Submitted" | "Approved" | "Revision Required";

export interface IDeliverable extends Document {
  ownerId?: Types.ObjectId | null;
  title: string;
  description?: string;
  project: Types.ObjectId;
  submissionDate?: Date;
  fileUrl?: string;
  status: DeliverableStatus;
  feedback?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DeliverableSchema: Schema<IDeliverable> = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
      default: null,
    },
    title: {
      type: String,
      required: [true, "Deliverable title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Associated project is required"],
    },
    submissionDate: {
      type: Date,
      default: null,
    },
    fileUrl: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["Pending", "Submitted", "Approved", "Revision Required"],
      default: "Pending",
    },
    feedback: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Deliverable: Model<IDeliverable> =
  mongoose.models.Deliverable || mongoose.model<IDeliverable>("Deliverable", DeliverableSchema);

export default Deliverable;
