// User.js
// Purpose: MongoDB schema for user accounts.
//
// Key security decisions:
//   - Passwords are NEVER stored in plain text.
//   - We use bcrypt to hash passwords before saving them.
//   - The email field must be unique (no duplicate accounts).

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // The user's display name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    // Email is used for login — must be unique across all users
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true, // always store as lowercase to avoid duplicates
      trim: true,
    },

    // Password is stored as a bcrypt hash — never the raw password
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
  },
  {
    // Automatically adds createdAt and updatedAt
    timestamps: true,
  }
);

// --- Pre-save Hook ---
// This runs BEFORE every save. If the password field was changed, hash it.
// This way we never have to remember to hash manually.
userSchema.pre("save", async function (next) {
  // Only hash if password was modified (prevents double-hashing)
  if (!this.isModified("password")) return next();

  // bcrypt salt rounds = 10 (higher = slower + more secure; 10 is industry standard)
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// --- Instance Method ---
// comparePassword allows us to check a plain-text password against the hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
