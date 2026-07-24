const {
  createUserInDB,
  getSingleUserFromDB,
  getAllUsersFromDB,
  getSingleUserByUserIdFromDB,
  updateUserInDB,
  requestPasswordResetInDB,
  resetPasswordWithTokenInDB,
  changePasswordInDB,
  loginUserInDB,
  refreshTokenInDB,
  googleLoginInDB,
  completeProfileInDB,
  logoutUserInDB,
  addFavoriteTenderInDB,
  removeFavoriteTenderInDB,
  getFavoriteTendersFromDB,
  checkFavoriteTenderInDB,
} = require("../services/user.service");

exports.createUser = async (req, res) => {

  try {
    const data = req.body;

    const result = await createUserInDB(data);

    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Login user
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required"
      });
    }

    // Call login service
    const result = await loginUserInDB(email, password);

    // Cookie settings for production and development
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction, // HTTPS only in production
      sameSite: isProduction ? "none" : "lax", // "none" for cross-site in production, "lax" for same-site in dev
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    // Set JWT token in httpOnly cookie (secure)
    res.cookie("token", result.token, cookieOptions);

    // Set refresh token in httpOnly cookie (secure)
    const refreshCookieOptions = {
      ...cookieOptions,
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    };
    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    // Return success with user data and tokens
    res.status(200).json({
      success: true,
      message: "Login successful",
      token: result.token,
      refreshToken: result.refreshToken,
      user: result.user,
    });
  } catch (error) {
    console.error("Error in loginUser:", error);

    // Handle authentication errors
    if (error.message === "Invalid email or password") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
};

// Google Login
exports.googleLogin = async (req, res) => {
  try {
    const { idToken, tokenString } = req.body;
    
    // Accept either format since frontend might send accessToken or idToken under either key
    const tokenToVerify = idToken || tokenString;
    
    if (!tokenToVerify) {
        return res.status(400).json({
          success: false,
          message: "Google token is required",
        });
    }

    // Call google login service
    const result = await googleLoginInDB(tokenToVerify);

    // Cookie settings for production and development
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction, // HTTPS only in production
      sameSite: isProduction ? "none" : "lax", // "none" for cross-site in production, "lax" for same-site in dev
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    // Set JWT token in httpOnly cookie (secure)
    res.cookie("token", result.token, cookieOptions);

    // Set refresh token in httpOnly cookie (secure)
    const refreshCookieOptions = {
      ...cookieOptions,
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    };
    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    // Return success with user data and tokens
    res.status(200).json({
      success: true,
      message: "Google login successful",
      token: result.token,
      refreshToken: result.refreshToken,
      user: result.user,
      onboardingRequired: result.onboardingRequired,
    });
  } catch (error) {
    console.error("Error in googleLogin:", error);

    res.status(401).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};

// get single user
exports.getSingleUser = async (req, res) => {
  try {
    const { email } = req?.query;
    const result = await getSingleUserFromDB(email);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// get single user by userId
exports.getSingleUserByUserId = async (req, res) => {
  try {
    const { userId } = req?.query;
    const result = await getSingleUserByUserIdFromDB(userId);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleUser = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const userRole = req.user.role;
    const { email: targetEmail, role: newRole, ...otherData } = req.body;

    const isAdmin = userRole === "admin";
    const isUpdatingSelf = !targetEmail || targetEmail === userEmail;

    // Determine target email
    const finalTargetEmail = isAdmin && targetEmail ? targetEmail : userEmail;

    // Filter update data
    let updateData = { ...otherData };

    // Only admins can update roles
    if (isAdmin && newRole) {
      updateData.role = newRole;
    }

    const result = await updateUserInDB(finalTargetEmail, updateData);

    if (!result) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllUsersFromDB(searchTerm);

    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Request password reset - sends email with reset token
exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const result = await requestPasswordResetInDB(email);

    res.status(200).json({
      success: true,
      message: "If email exists, reset link has been sent"
    });
  } catch (error) {
    console.error("Error in requestPasswordReset:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process password reset request"
    });
  }
};

// Reset password with token
exports.resetPasswordWithToken = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    // Validate inputs
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Reset token is required"
      });
    }

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password is required"
      });
    }

    // Validate password strength (optional)
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"
      });
    }

    const result = await resetPasswordWithTokenInDB(token, newPassword);

    res.status(200).json({
      success: true,
      message: "Password reset successful. You can now login with your new password."
    });
  } catch (error) {
    console.error("Error in resetPasswordWithToken:", error);

    // Check if it's a token error
    if (error.message.includes("Invalid or expired")) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token. Please request a new password reset."
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to reset password"
    });
  }
};

// Change password for logged-in users (requires old password)
exports.changePassword = async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    // Validate inputs
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    if (!oldPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password is required"
      });
    }

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password is required"
      });
    }

    // Validate password strength
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long"
      });
    }

    const result = await changePasswordInDB(email, oldPassword, newPassword);

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    console.error("Error in changePassword:", error);

    // Handle specific errors
    if (error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (error.message === "Current password is incorrect") {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    if (error.message === "New password must be different from current password") {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password"
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to change password"
    });
  }
};

// Refresh access token
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    // Validate refresh token
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required"
      });
    }

    // Call refresh token service
    const result = await refreshTokenInDB(refreshToken);

    // Cookie settings for production and development
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction, // HTTPS only in production
      sameSite: isProduction ? "none" : "lax", // "none" for cross-site in production, "lax" for same-site in dev
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    // Set new access token in httpOnly cookie (secure)
    res.cookie("token", result.token, cookieOptions);

    // Return success with new access token
    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    console.error("Error in refreshToken:", error);

    // Handle specific errors
    if (error.message === "Invalid refresh token" ||
      error.message === "Invalid token type" ||
      error.message === "Refresh token expired") {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to refresh token. Please try again."
    });
  }
};

// Complete profile for Google users who are missing required fields
exports.completeProfile = async (req, res) => {
  try {
    const email = req.user.email; // extracted from JWT by authenticate middleware
    const { phone, whatsApp, district, address, password } = req.body;

    const user = await completeProfileInDB(email, { phone, whatsApp, district, address, password });

    res.status(200).json({
      success: true,
      message: "Profile completed successfully",
      data: user,
    });
  } catch (error) {
    console.error("Error in completeProfile:", error);
    if (
      error.message === "phone, whatsApp, and district are required" ||
      error.message === "Password must be at least 6 characters"
    ) {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error.message === "User not found") {
      return res.status(404).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Failed to complete profile" });
  }
};

// Logout user
exports.logoutUser = async (req, res) => {
  try {
    const refreshToken = req.body.refreshToken || (req.cookies && req.cookies.refreshToken);

    if (refreshToken) {
      await logoutUserInDB(refreshToken);
    }

    // Cookie options (must match the ones used during login)
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
    };

    // Clear cookies
    res.clearCookie("token", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    res.status(200).json({
      success: true,
      message: "Logged out successfully"
    });
  } catch (error) {
    console.error("Error in logoutUser:", error);
    res.status(500).json({
      success: false,
      message: "Failed to logout. Please try again."
    });
  }
};

// ─── Favorite Tenders ──────────────────────────────────────────

exports.addFavoriteTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    if (!tenderId) {
      return res.status(400).json({ success: false, message: "Tender ID is required" });
    }
    const result = await addFavoriteTenderInDB(req.user.email, tenderId);
    res.status(200).json({ success: true, message: "Tender added to favorites", data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.removeFavoriteTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    if (!tenderId) {
      return res.status(400).json({ success: false, message: "Tender ID is required" });
    }
    const result = await removeFavoriteTenderInDB(req.user.email, tenderId);
    res.status(200).json({ success: true, message: "Tender removed from favorites", data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getFavoriteTenders = async (req, res) => {
  try {
    const result = await getFavoriteTendersFromDB(req.user.email);
    res.status(200).json({ success: true, data: result, count: result.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.checkFavoriteTender = async (req, res) => {
  try {
    const { tenderMongoId } = req.params;
    const isFavorite = await checkFavoriteTenderInDB(req.user.email, tenderMongoId);
    res.status(200).json({ success: true, isFavorite });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
