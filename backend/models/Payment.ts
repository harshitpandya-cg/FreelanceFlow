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
  client: Types.ObjectId;
  project: Types.ObjectId;
  amount: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema<IPayment> = new Schema(
  {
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
