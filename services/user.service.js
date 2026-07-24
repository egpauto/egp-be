const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
// Use Resend API instead of SMTP (hosting blocks SMTP ports)
const { sendPasswordResetEmail } = require("../utils/resendEmailService");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

exports.createUserInDB = async (data) => {
  const email = data?.email?.toLowerCase()?.trim();
  const isExistsEmail = await User.findOne({ email });
  if (isExistsEmail) {
    throw new Error("Email is already registered.");
  }

  try {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const newUser = { ...data, email, password: hashedPassword };
    const savedUser = await User.create(newUser);
    return savedUser;
  } catch (error) {
    console.error("Error saving user:", error);
    throw error;
  }
};

// Login user - verify credentials and generate JWT token
exports.loginUserInDB = async (email, password) => {
  try {
    const normalizedEmail = email?.toLowerCase()?.trim();
    // Find user by email (not using .lean() as we need to save refresh token)
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      console.warn(`Login attempt for non-existent user: ${normalizedEmail}`);
      throw new Error("Invalid email or password");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.warn(`Password mismatch for user: ${normalizedEmail}`);
      throw new Error("Invalid email or password");
    }

    // Generate JWT access token
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET must be defined in environment variables");
    }

    const token = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    // Generate refresh token
    const refreshToken = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        type: "refresh"
      },
      JWT_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d" }
    );

    // Store refresh token in database (max 10 sessions)
    if (!user.refreshTokens) user.refreshTokens = [];
    user.refreshTokens.push({ token: refreshToken });
    if (user.refreshTokens.length > 10) {
      user.refreshTokens.shift(); // Remove oldest session
    }
    await user.save();

    // Return minimal user data (exclude password and sensitive fields)
    const userData = {
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      district: user.district,
      phone: user.phone,
      whatsApp: user.whatsApp,
      profile: user.profile,
      wallet: user.wallet,
    };

    return {
      success: true,
      token,
      refreshToken,
      user: userData
    };
  } catch (error) {
    console.error("Error in loginUserInDB:", error);
    throw error;
  }
};

// Google Login - verify ID token and create/login user
// Google Login - verify ID token and create/login user
exports.googleLoginInDB = async (tokenString) => {
  try {
    let email, name, googleId, picture;

    try {
      // First try to verify as an ID Token (Standard credential flow)
      const ticket = await googleClient.verifyIdToken({
        idToken: tokenString,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
      googleId = payload.sub;
      picture = payload.picture;
    } catch (idTokenError) {
      // If it fails, it might be an access token (Implicit flow from useGoogleLogin)
      try {
        const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenString}` }
        });
        
        if (!response.ok) {
           throw new Error("Failed to fetch user info with access token");
        }
        
        const userInfo = await response.json();
        email = userInfo.email;
        name = userInfo.name;
        googleId = userInfo.sub;
        picture = userInfo.picture;
      } catch (accessTokenError) {
        console.error("Token verification failed for both ID and Access token formats.");
        throw new Error("Invalid Google token provided");
      }
    }

    if (!email) {
      throw new Error("Email not provided by Google");
    }

    email = email.toLowerCase().trim();

    // Check if user already exists
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user for Google sign up
      const newUser = {
        name,
        email,
        googleId,
        authProvider: "google",
        profile: picture,
        isProfileComplete: false, // Mark profile as incomplete - needs phone, whatsApp, district etc.
      };
      
      // Auto-generate a userId (using timestamp as a simple unique number)
      newUser.userId = Date.now() + Math.floor(Math.random() * 1000);

      user = await User.create(newUser);
    } else {
      // User exists, just update their googleId and authProvider if not set
      if (!user.googleId) {
        user.googleId = googleId;
        user.authProvider = "google";
        // Optionally update profile picture if they don't have one
        if (!user.profile && picture) {
          user.profile = picture;
        }
        await user.save();
      }
    }

    // Generate JWT access token
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET must be defined in environment variables");
    }

    const token = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    // Generate refresh token
    const refreshToken = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        type: "refresh",
      },
      JWT_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d" }
    );

    // Store refresh token in database (max 10 sessions)
    if (!user.refreshTokens) user.refreshTokens = [];
    user.refreshTokens.push({ token: refreshToken });
    if (user.refreshTokens.length > 10) {
      user.refreshTokens.shift(); // Remove oldest session
    }
    await user.save();

    // Determine if profile is truly complete by checking both the flag AND actual required fields.
    // Existing Google users (created before this change) won't have isProfileComplete in the DB so
    // Mongoose returns the schema default (true). We must also verify the fields are actually filled.
    const profileActuallyComplete =
      user.isProfileComplete === true &&
      !!(user.phone) &&
      !!(user.whatsApp) &&
      !!(user.district);

    // If the profile is not actually complete, also persist isProfileComplete: false to fix the DB record
    if (!profileActuallyComplete && user.isProfileComplete !== false) {
      user.isProfileComplete = false;
      await user.save();
    }

    // Return minimal user data
    const userData = {
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      district: user.district,
      phone: user.phone,
      whatsApp: user.whatsApp,
      profile: user.profile,
      wallet: user.wallet,
      isProfileComplete: profileActuallyComplete,
    };

    return {
      success: true,
      token,
      refreshToken,
      user: userData,
      onboardingRequired: !profileActuallyComplete,
    };
  } catch (error) {
    console.error("Error in googleLoginInDB:", error);
    throw new Error("Google authentication failed");
  }
};

// Complete profile after Google sign-up (fill in fields Google doesn't provide)
exports.completeProfileInDB = async (email, { phone, whatsApp, district, address, password }) => {
  const normalizedEmail = email?.toLowerCase()?.trim();
  if (!phone || !whatsApp || !district) {
    throw new Error("phone, whatsApp, and district are required");
  }

  const updateData = {
    phone,
    whatsApp,
    district,
    isProfileComplete: true,
  };

  // address is optional
  if (address) {
    updateData.address = address;
  }

  // If user also wants to set a password, hash and save it
  if (password) {
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters");
    }
    updateData.password = await bcrypt.hash(password, 10);
  }

  // Derive userId from phone last 5 digits if user doesn't have one yet
  const existingUser = await User.findOne({ email });
  if (!existingUser) throw new Error("User not found");
  
  // If userId was not set properly during google signup, fix it using phone
  if (!existingUser.userId) {
    const cleanPhone = phone.replace(/\D/g, "");
    updateData.userId = Number(cleanPhone.slice(-10)) || Date.now();
  }

  const user = await User.findOneAndUpdate(
    { email: normalizedEmail },
    { $set: updateData },
    { new: true, runValidators: true }
  ).select("-password -refreshTokens -resetPasswordToken -resetPasswordExpires");

  if (!user) throw new Error("User not found");
  return user;
};

// get single user
exports.getSingleUserFromDB = async (email) => {
  const normalizedEmail = email?.toLowerCase()?.trim();
  const result = await User.findOne({ email: normalizedEmail }).select("-password -refreshTokens");
  return result;
};
// get single user
exports.getSingleUserByUserIdFromDB = async (userId) => {
  const result = await User.findOne({ userId }).select("-password -refreshTokens");
  return result;
};
exports.updateUserInDB = async (email, updateData) => {
  const normalizedEmail = email?.toLowerCase()?.trim();
  const result = await User.findOneAndUpdate(
    { email: normalizedEmail },
    { $set: updateData },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password -refreshTokens");
  return result;
};
// get all users
exports.getAllUsersFromDB = async (searchTerm) => {
  let query = {};

  if (searchTerm && searchTerm !== "undefined") {
    const numericSearch = !isNaN(searchTerm) ? Number(searchTerm) : null;

    query = {
      $or: [
        { email: { $regex: searchTerm, $options: "i" } },
        { name: { $regex: searchTerm, $options: "i" } },
        { district: { $regex: searchTerm, $options: "i" } },
        { phone: { $regex: searchTerm, $options: "i" } },
        ...(numericSearch !== null ? [{ userId: numericSearch }] : []),
      ],
    };
  }

  const result = await User.find(query).select("-password -refreshTokens");
  return result;
};

// Request password reset - generates token and sends email
exports.requestPasswordResetInDB = async (email) => {
  try {
    const normalizedEmail = email?.toLowerCase()?.trim();
    console.log("Password reset requested for email:", normalizedEmail);

    // Find user by email
    const user = await User.findOne({ email: normalizedEmail });

    // Don't reveal if user exists or not (security best practice)
    if (!user) {
      console.log("User not found for email:", email);
      // Return success even if user doesn't exist
      return { success: true, message: "If email exists, reset link has been sent" };
    }

    console.log("User found, generating reset token...");

    // Generate secure random token (32 bytes = 64 hex characters)
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before saving to database (security best practice)
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Set token and expiration (1 hour from now)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour in milliseconds

    console.log("Saving reset token to database...");
    await user.save();
    console.log("Reset token saved successfully");

    // Send email with unhashed token
    console.log("Attempting to send password reset email...");
    try {
      await sendPasswordResetEmail(email, resetToken);
      console.log("Password reset email sent successfully");
    } catch (emailError) {
      console.error("Failed to send email:", emailError.message);
      console.error("Email error details:", emailError);
      // Don't throw error - token is saved, user can contact support
      // Still return success to not reveal if user exists
    }

    return { success: true, message: "Password reset email sent" };
  } catch (error) {
    console.error("Error in requestPasswordResetInDB:", error);
    console.error("Full error stack:", error.stack);
    throw new Error("Failed to process password reset request");
  }
};

// Reset password with token
exports.resetPasswordWithTokenInDB = async (token, newPassword) => {
  try {
    // Hash the provided token to compare with database
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user with valid token and not expired
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }, // Token not expired
    });

    if (!user) {
      throw new Error("Invalid or expired reset token");
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset fields
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return { success: true, message: "Password reset successful" };
  } catch (error) {
    console.error("Error in resetPasswordWithTokenInDB:", error);
    throw error;
  }
};

// Change password for logged-in users (with old password verification)
exports.changePasswordInDB = async (email, oldPassword, newPassword) => {
  try {
    const normalizedEmail = email?.toLowerCase()?.trim();
    // Find user by email
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      throw new Error("User not found");
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);

    if (!isPasswordValid) {
      throw new Error("Current password is incorrect");
    }

    // Check if new password is same as old password
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new Error("New password must be different from current password");
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;
    await user.save();

    return { success: true, message: "Password changed successfully" };
  } catch (error) {
    console.error("Error in changePasswordInDB:", error);
    throw error;
  }
};

// Refresh access token using refresh token
exports.refreshTokenInDB = async (refreshToken) => {
  try {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET must be defined in environment variables");
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, JWT_SECRET);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        throw new Error("Refresh token expired");
      }
      throw new Error("Invalid refresh token");
    }

    // Check if token is a refresh token
    if (decoded.type !== "refresh") {
      throw new Error("Invalid token type");
    }

    // Find user and check if token exists in their sessions
    const user = await User.findOne({
      email: decoded.email,
      "refreshTokens.token": refreshToken
    });

    if (!user) {
      console.warn(`Refresh attempt with non-existent or revoked token for email: ${decoded.email}`);
      throw new Error("Invalid refresh token");
    }

    // Generate new access token
    const newToken = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    // Return minimal user data
    const userData = {
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      district: user.district,
      phone: user.phone,
      whatsApp: user.whatsApp,
      profile: user.profile,
      wallet: user.wallet,
    };

    return {
      success: true,
      token: newToken,
      user: userData
    };
  } catch (error) {
    console.error("Error in refreshTokenInDB:", error);
    throw error;
  }
};
// Logout user - remove a specific refresh token from database
exports.logoutUserInDB = async (refreshToken) => {
  try {
    const result = await User.findOneAndUpdate(
      { "refreshTokens.token": refreshToken },
      { $pull: { refreshTokens: { token: refreshToken } } },
      { new: true }
    );
    return !!result;
  } catch (error) {
    console.error("Error in logoutUserInDB:", error);
    throw error;
  }
};

// ─── Favorite Tenders ──────────────────────────────────────────

exports.addFavoriteTenderInDB = async (email, tenderId) => {
  const normalizedEmail = email?.toLowerCase()?.trim();
  const result = await User.findOneAndUpdate(
    { email: normalizedEmail },
    { $addToSet: { savedTenders: tenderId } },
    { new: true }
  ).select("savedTenders");
  if (!result) throw new Error("User not found");
  return result.savedTenders;
};

exports.removeFavoriteTenderInDB = async (email, tenderId) => {
  const normalizedEmail = email?.toLowerCase()?.trim();
  const result = await User.findOneAndUpdate(
    { email: normalizedEmail },
    { $pull: { savedTenders: tenderId } },
    { new: true }
  ).select("savedTenders");
  if (!result) throw new Error("User not found");
  return result.savedTenders;
};

exports.getFavoriteTendersFromDB = async (email) => {
  const normalizedEmail = email?.toLowerCase()?.trim();
  const user = await User.findOne({ email: normalizedEmail })
    .select("savedTenders")
    .populate("savedTenders");
  if (!user) throw new Error("User not found");
  return (user.savedTenders || []).filter((t) => t !== null);
};

exports.checkFavoriteTenderInDB = async (email, tenderId) => {
  const normalizedEmail = email?.toLowerCase()?.trim();
  const user = await User.findOne({
    email: normalizedEmail,
    savedTenders: tenderId,
  }).select("_id");
  return !!user;
};