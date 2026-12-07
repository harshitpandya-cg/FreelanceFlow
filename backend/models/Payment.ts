import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type PaymentMethod =
  | "Bank Transfer"
  | "Credit Card"
  | "PayPal"
  | "Stripe"
  | "Cash"
  | "Crypto"
  | "Other";

export interface IPayment extends Document {
  ownerId?: Types.ObjectId | null;
  client: Types.ObjectId;
  project: Types.ObjectId;
  invoiceId?: Types.ObjectId | null;
  amount: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema<IPayment> = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
      default: null,
    },
    client: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client reference is required"],
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project reference is required"],
    },
    invoiceId: {
      type: Schema.Types.ObjectId,
      ref: "Invoice",
      default: null,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, "Payment amount is required"],
      min: [0.01, "Amount must be greater than zero"],
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      enum: [
        "Bank Transfer",
        "Credit Card",
        "PayPal",
        "Stripe",
        "Cash",
        "Crypto",
        "Other",
      ],
      default: "Bank Transfer",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

export default Payment;
