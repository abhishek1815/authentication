import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import fs from "node:fs";

// Load local .env file during development (Render provides env vars directly)
if (fs.existsSync(".env") && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(".env");
}

const app = express();
app.use(express.json());

// Configure CORS: set FRONTEND_URL on Render (supports comma-separated origins)
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
  })
);

const PORT = process.env.PORT || 3000;

// Set MONGO_URI in Backend/.env (local) or Render Environment Variables (Atlas)
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/authentication";

// Set JWT_SECRET in Backend/.env (local) or Render Environment Variables
const JWT_SECRET =
  process.env.JWT_SECRET || "put_your_own_long_random_secret_here";

if (
  process.env.NODE_ENV === "production" &&
  JWT_SECRET === "put_your_own_long_random_secret_here"
) {
  console.warn("WARNING: Set a strong JWT_SECRET environment variable.");
}

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: ""
  },
  state: {
    type: String,
    default: ""
  },
  postcode: {
    type: String,
    default: ""
  },
  country: {
    type: String,
    default: ""
  },
  bio: {
    type: String,
    default: ""
  },
});

const User = mongoose.model("User", userSchema);

app.get("/", (req, res) => {
  res.send("Authentication API is running");
});

// Signup route
app.post("/signup", async (req, res) => {
  const { name, email, password, city } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      city,
    });

    await user.save();

    const token = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(201).json({
      success: true,
      message: "Signup successful",
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Login route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with the hashed password in MongoDB
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // JWT contains the MongoDB user ID. Token expires after 1 hour.
    const token = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// JWT middleware: checks the token before allowing access to protected routes
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Token required",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}

// Protected route: send the logged-in user's information
app.get("/profile", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Protected route: the logged-in user's profile details
app.put("/profile", verifyToken, async (req, res) => {
  const { name, city, phone, state, postcode, country, bio } = req.body;

  if (!name?.trim() || !city?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Name and city are required",
    });
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        name: name.trim(),
        city: city.trim(),
        phone: typeof phone === "string" ? phone.trim() : "",
        state: typeof state === "string" ? state.trim() : "",
        postcode: typeof postcode === "string" ? postcode.trim() : "",
        country: typeof country === "string" ? country.trim() : "",
        bio: typeof bio === "string" ? bio.trim() : "",
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      message: "Profile updated",
      user: updatedUser,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Start server only after MongoDB connects
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error);
  });
