
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";
import createNotification from "../utils/createNotification.js";

// ========================================
// GENERATE JWT TOKEN
// ========================================

const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { id: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ========================================
// SAFE IN-APP NOTIFICATION HELPER
// ========================================

const sendInAppNotification = async ({
  recipient,
  title,
  message,
  type = "account",
  link = "/profile",
}) => {
  try {
    await createNotification({
      recipient,
      title,
      message,
      type,
      link,
    });
  } catch (error) {
    console.error("In-App Notification Error:", error.message);
  }
};

// ========================================
// EMAIL VERIFICATION HELPER
// ========================================

const createEmailVerification = async (user) => {
  const verificationToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000;

  await user.save();

  const frontendURL = process.env.FRONTEND_URL?.replace(/\/+$/, "");

  if (!frontendURL) {
    throw new Error("FRONTEND_URL is not configured.");
  }

  const verificationURL =
    `${frontendURL}/verify-email/${verificationToken}`;

  await sendEmail({
    to: user.email,
    subject: "TypeMaster - Verify Your Email",

    text: `Welcome to TypeMaster! Verify your email using this link: ${verificationURL}. This link expires in 24 hours.`,

    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;background:#11111b;color:#ffffff;border-radius:15px;">
        <h2 style="color:#a78bfa;">TypeMaster</h2>
        <h3>Verify Your Email Address</h3>
        <p>Thank you for registering with TypeMaster.</p>
        <p>Please verify your email address to activate your account.</p>
        <a
          href="${verificationURL}"
          style="display:inline-block;padding:14px 25px;background:#7c3aed;color:white;text-decoration:none;border-radius:8px;font-weight:bold;"
        >
          Verify Email
        </a>
        <p style="margin-top:25px;color:#aaaaaa;">
          This verification link expires in 24 hours.
        </p>
        <p style="color:#aaaaaa;">
          If you did not create this account, you can ignore this email.
        </p>
      </div>
    `,
  });
};

// ========================================
// REGISTER USER
// ========================================

export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name, email and password are required.",
      });
    }

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 2 || normalizedName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 80 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and no more than 72 bytes.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: existingUser.isEmailVerified
          ? "Email is already registered. Please login."
          : "Email is already registered but not verified. Please resend verification email.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      isEmailVerified: false,
    });

    try {
      await createEmailVerification(user);
    } catch (emailError) {
      console.error("Verification Email Error:", emailError.message);

      return res.status(503).json({
        success: false,
        message:
          "Account created, but verification email could not be sent. Please use resend verification email.",
        email: user.email,
      });
    }

    return res.status(201).json({
      success: true,
      message:
        "Registration successful! Please check your email and verify your account before logging in.",
    });
  } catch (error) {
    console.error("Register Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed.",
    });
  }
};

// ========================================
// VERIFY EMAIL
// ========================================

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (typeof token !== "string" || !token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is required.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    }).select("+emailVerificationToken +emailVerificationExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "Verification link is invalid or expired. Please request a new one.",
      });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save();

    await sendInAppNotification({
      recipient: user._id,
      title: "Welcome to TypeMaster! 🎉",
      message:
        "Your email has been verified successfully. Your TypeMaster account is now active.",
      type: "account",
      link: "/dashboard",
    });

    return res.status(200).json({
      success: true,
      message: "Email verified successfully! You can now login.",
    });
  } catch (error) {
    console.error("Verify Email Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify email right now.",
    });
  }
};

// ========================================
// RESEND VERIFICATION EMAIL
// ========================================

export const resendVerificationEmail = async (req, res) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const genericMessage =
      "If an unverified account exists with this email, a verification link will be sent.";

    const user = await User.findOne({ email });

    if (!user || user.isEmailVerified) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    await createEmailVerification(user);

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Resend Verification Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to send verification email right now.",
    });
  }
};

// ========================================
// LOGIN USER
// ========================================

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is deactivated.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isEmailVerified !== true) {
      return res.status(403).json({
        success: false,
        code: "EMAIL_NOT_VERIFIED",
        message: "Please verify your email address before logging in.",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
};

// ========================================
// GET LOGGED-IN USER PROFILE
// ========================================

export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Profile Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
    });
  }
};

// ========================================
// UPDATE USER PROFILE
// ========================================

export const updateMyProfile = async (req, res) => {
  try {
    const { fullName, email, bio, location } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      !fullName.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail !== req.user.email) {
      return res.status(400).json({
        success: false,
        message:
          "Email changes require a separate verification process.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          fullName: fullName.trim(),
          bio: typeof bio === "string" ? bio.trim() : "",
          location: typeof location === "string" ? location.trim() : "",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    await sendInAppNotification({
      recipient: user._id,
      title: "Profile Updated",
      message:
        "Your TypeMaster profile information was updated successfully.",
      type: "account",
      link: "/profile",
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user,
    });
  } catch (error) {
    console.error("Update Profile Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};

// ========================================
// FORGOT PASSWORD
// ========================================

export const forgotPassword = async (req, res) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const successMessage =
      "If an account exists with this email, password reset instructions will be sent.";

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: successMessage,
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const frontendURL = process.env.FRONTEND_URL?.replace(/\/+$/, "");

    if (!frontendURL) {
      throw new Error("FRONTEND_URL is not configured.");
    }

    const resetURL = `${frontendURL}/reset-password/${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: "TypeMaster - Password Reset Request",

        text: `You requested a password reset. Open this link: ${resetURL}. This link expires in 15 minutes.`,

        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;background:#11111b;color:#ffffff;border-radius:15px;">
            <h2 style="color:#a78bfa;">TypeMaster</h2>
            <h3>Password Reset Request</h3>
            <p>You requested to reset your TypeMaster account password.</p>
            <a
              href="${resetURL}"
              style="display:inline-block;padding:14px 25px;background:#7c3aed;color:white;text-decoration:none;border-radius:8px;font-weight:bold;"
            >
              Reset Password
            </a>
            <p style="margin-top:25px;color:#aaaaaa;">
              This link expires in 15 minutes.
            </p>
            <p style="color:#aaaaaa;">
              If you did not request this, ignore this email.
            </p>
          </div>
        `,
      });
    } catch (emailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: successMessage,
    });
  } catch (error) {
    console.error("Forgot Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request right now.",
    });
  }
};

// ========================================
// RESET PASSWORD
// ========================================

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Reset token is required.",
      });
    }

    if (
      typeof password !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Password and confirm password are required.",
      });
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters and no more than 72 bytes.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "Reset link is invalid or expired. Please request a new one.",
      });
    }

    user.password = await bcrypt.hash(password, 12);

    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.passwordChangedAt = new Date();

    await user.save();

    await sendInAppNotification({
      recipient: user._id,
      title: "Password Changed Successfully 🔐",
      message:
        "Your TypeMaster account password has been changed. If you did not perform this action, please contact support.",
      type: "account",
      link: "/settings",
    });

    return res.status(200).json({
      success: true,
      message:
        "Password reset successful. Please login with your new password.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password right now.",
    });
  }
};
