import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ITimeEntry extends Document {
  ownerId: Types.ObjectId;
  project?: Types.ObjectId | null;
  description: string;
  startedAt?: Date | null;
  pausedAt?: Date | null;
  accumulatedSeconds: number;
  isRunning: boolean;
  billable: boolean;
  hourlyRate: number;
  entryDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TimeEntrySchema: Schema<ITimeEntry> = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    description: { type: String, required: true, trim: true },
    startedAt: { type: Date, default: null },
    pausedAt: { type: Date, default: null },
    accumulatedSeconds: { type: Number, default: 0, min: 0 },
    isRunning: { type: Boolean, default: false },
    billable: { type: Boolean, default: true },
    hourlyRate: { type: Number, default: 0, min: 0 },
    entryDate: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

TimeEntrySchema.index(
  { ownerId: 1 },
  { unique: true, partialFilterExpression: { isRunning: true } }
);

const TimeEntry: Model<ITimeEntry> =
  mongoose.models.TimeEntry || mongoose.model<ITimeEntry>("TimeEntry", TimeEntrySchema);

export default TimeEntry;
