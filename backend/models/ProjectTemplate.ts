import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IProjectTemplate extends Document {
  ownerId: Types.ObjectId;
  name: string;
  description?: string;
  priority: "Low" | "Medium" | "High";
  suggestedDurationDays: number;
  defaultTasks: { title: string; priority: "Low" | "Medium" | "High" }[];
  defaultDeliverables: { title: string; description?: string }[];
  createdAt: Date;
  updatedAt: Date;
}

const ProjectTemplateSchema: Schema<IProjectTemplate> = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    suggestedDurationDays: { type: Number, default: 30, min: 1 },
    defaultTasks: [
      {
        title: { type: String, required: true, trim: true },
        priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
      },
    ],
    defaultDeliverables: [
      {
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true, default: "" },
      },
    ],
  },
  { timestamps: true }
);

const ProjectTemplate: Model<IProjectTemplate> =
  mongoose.models.ProjectTemplate ||
  mongoose.model<IProjectTemplate>("ProjectTemplate", ProjectTemplateSchema);

export default ProjectTemplate;
