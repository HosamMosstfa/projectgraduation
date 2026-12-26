import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    img: { type: String },
    isAdmin: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    // UI customization that follows the account between devices.
    preferences: {
      lang: { type: String, enum: ["en", "ar"], default: "en" },
      theme: { type: String, enum: ["system", "light", "dark"], default: "system" },
      density: { type: String, enum: ["comfortable", "compact"], default: "comfortable" },
      accent: { type: String, enum: ["lagoon", "violet", "sunset"], default: "lagoon" },
      motion: { type: String, enum: ["full", "reduce"], default: "full" },
      pageSize: { type: Number, default: 7 },
    },
    // Only apply account preferences at login once the user has
    // actually chosen some; defaults must not override the device.
    preferencesSaved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// A reservation plan: title, age group, price, days and time.
// The collection keeps its original name (products) so existing
// data stays exactly where it is.
const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 120,
    },
    desc: { type: String, required: true, trim: true },
    cat: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    day: { type: String, required: true, trim: true },
    img: { type: String },
    time: { type: String, trim: true },
    // String, not Number: phone numbers keep their leading zero.
    phone: { type: String, trim: true },
  },
  { timestamps: true }
);

// A client's subscription to a reservation plan. Title and price
// are snapshotted at subscribe time, so history stays truthful even
// if the plan is later edited or deleted. One "active" row per user
// is the current subscription; older rows are kept as history with
// status "changed" or "cancelled".
const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    planTitle: { type: String, required: true, trim: true, maxlength: 120 },
    price: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["active", "cancelled", "changed"],
      default: "active",
      index: true,
    },
    startedAt: { type: Date, required: true, default: Date.now },
    endsAt: { type: Date, required: true },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);
subscriptionSchema.index({ user: 1, status: 1, createdAt: -1 });

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);
export const Booking = Product;
export const Subscription =
  mongoose.models.Subscription ||
  mongoose.model("Subscription", subscriptionSchema);
