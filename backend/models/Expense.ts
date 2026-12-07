import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IExpense extends Document {
  ownerId: Types.ObjectId;
  title: string;
  amount: number;
  category: string;
  date: Date;
  project?: Types.ObjectId | null;
  receiptUrl?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema: Schema<IExpense> = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, trim: true, default: "Software" },
    date: { type: Date, default: Date.now, index: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    receiptUrl: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

const Expense: Model<IExpense> =
  mongoose.models.Expense || mongoose.model<IExpense>("Expense", ExpenseSchema);

export default Expense;
