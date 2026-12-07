import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICalendarEvent extends Document {
  ownerId: Types.ObjectId;
  title: string;
  description?: string;
  start: Date;
  end?: Date | null;
  allDay: boolean;
  type: "meeting" | "milestone" | "reminder" | "other";
  createdAt: Date;
  updatedAt: Date;
}

const CalendarEventSchema: Schema<ICalendarEvent> = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    start: { type: Date, required: true, index: true },
    end: { type: Date, default: null },
    allDay: { type: Boolean, default: false },
    type: {
      type: String,
      enum: ["meeting", "milestone", "reminder", "other"],
      default: "meeting",
    },
  },
  { timestamps: true }
);

const CalendarEvent: Model<ICalendarEvent> =
  mongoose.models.CalendarEvent ||
  mongoose.model<ICalendarEvent>("CalendarEvent", CalendarEventSchema);

export default CalendarEvent;
