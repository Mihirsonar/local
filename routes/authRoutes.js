import { Router } from "express";
import { register, login, logout, forgotPassword, googleLogin, getAddresses, saveAddresses } from "../controllers/authController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { registerValidation, loginValidation } from "../Validators/index.js";
import { validate } from "../middleware/Validator.middleware.js";

const router = Router();

router.post("/register", registerValidation(), validate, register);
router.post("/login", loginValidation(), validate, login);
router.post("/forgot-password", forgotPassword);
router.post("/google", googleLogin);

router.post("/logout",protect, logout);

// Example protected routes
router.get("/profile", protect, (req, res) => {
  res.json(req.user);
});

// Admin only
router.get("/admin-test", protect, authorize("admin"), (req, res) => {
  res.json({ message: "Admin access granted" });
});

// Address routes (protected)
router.get("/addresses", protect, getAddresses);
router.post("/addresses", protect, saveAddresses);

export default router;

