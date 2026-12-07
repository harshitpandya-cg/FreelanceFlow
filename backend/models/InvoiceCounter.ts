import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IInvoiceCounter extends Document {
  ownerId: Types.ObjectId;
  seq: number;
}

const InvoiceCounterSchema: Schema<IInvoiceCounter> = new Schema({
  ownerId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
});

const InvoiceCounter: Model<IInvoiceCounter> =
  mongoose.models.InvoiceCounter ||
  mongoose.model<IInvoiceCounter>("InvoiceCounter", InvoiceCounterSchema);

export default InvoiceCounter;
