import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type InvoiceStatus =
  | "Draft"
  | "Sent"
  | "Partially Paid"
  | "Paid"
  | "Overdue"
  | "Cancelled";

export interface IInvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface IInvoice extends Document {
  ownerId: Types.ObjectId;
  invoiceNumber: string;
  client: Types.ObjectId;
  project?: Types.ObjectId | null;
  issueDate: Date;
  dueDate: Date;
  lineItems: IInvoiceItem[];
  taxRate: number;
  discountAmount: number;
  subtotal: number;
  taxAmount: number;
  total: number;
  paidAmount: number;
  balance: number;
  status: InvoiceStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema: Schema<IInvoice> = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    invoiceNumber: { type: String, required: true },
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    lineItems: [
      {
        description: { type: String, required: true, trim: true },
        quantity: { type: Number, required: true, min: 0.01 },
        unitPrice: { type: Number, required: true, min: 0 },
      },
    ],
    taxRate: { type: Number, default: 0, min: 0, max: 100 },
    discountAmount: { type: Number, default: 0, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    taxAmount: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    balance: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Draft", "Sent", "Partially Paid", "Paid", "Overdue", "Cancelled"],
      default: "Draft",
    },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

InvoiceSchema.index({ ownerId: 1, invoiceNumber: 1 }, { unique: true });

const Invoice: Model<IInvoice> =
  mongoose.models.Invoice || mongoose.model<IInvoice>("Invoice", InvoiceSchema);

export default Invoice;
