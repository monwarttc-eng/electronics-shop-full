import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true },
});
// The whole shop is one document. `version` stops one screen overwriting another's changes.
const stateSchema = new Schema({
  _id: String,
  version: { type: Number, required: true },
  data: { type: String, required: true },
});

export const User: mongoose.Model<any> = mongoose.models.User || mongoose.model("User", userSchema);
export const State: mongoose.Model<any> = mongoose.models.State || mongoose.model("State", stateSchema);
