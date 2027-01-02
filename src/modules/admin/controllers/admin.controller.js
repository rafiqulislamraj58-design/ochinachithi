import asyncHandler from "../../../utils/asyncHandler.js";

import {
  loginAdmin,
  getAdminById,
} from "../services/admin.service.js";

export const adminLogin = asyncHandler(async (req, res) => {
  const result = await loginAdmin(req.body);

  res.status(200).json({
    success: true,
    message: "Admin login successful",
    data: result,
  });
});

export const getAdminProfile = asyncHandler(async (req, res) => {
  const admin = await getAdminById(req.admin.id);

  res.status(200).json({
    success: true,
    message: "Admin profile fetched successfully",
    data: admin,
  });
});

export const adminLogout = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin logged out successfully",
  });
});