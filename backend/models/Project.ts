import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ProjectPriority = "Low" | "Medium" | "High";
export type ProjectStatus = "Planning" | "In Progress" | "On Hold" | "Completed" | "Cancelled";

export interface IProject extends Document {
  ownerId?: Types.ObjectId | null;
  title: string;
  description?: string;
  client: Types.ObjectId;
  budget: number;
  startDate?: Date;
  deadline?: Date;
  priority: ProjectPriority;
  status: ProjectStatus;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema: Schema<IProject> = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
      default: null,
    },
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    client: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Associated client is required"],
    },
    budget: {
      type: Number,
      required: [true, "Project budget is required"],
      min: [0, "Budget cannot be negative"],
      default: 0,
    },
    startDate: {
      type: Date,
      default: null,
    },
    deadline: {
      type: Date,
      default: null,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Planning", "In Progress", "On Hold", "Completed", "Cancelled"],
      default: "Planning",
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);

export default Project;
