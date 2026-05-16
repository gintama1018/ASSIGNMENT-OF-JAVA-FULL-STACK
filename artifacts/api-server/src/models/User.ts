import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  identifier: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    identifier: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>("User", UserSchema);
