import { Router } from "express";
import { body } from "express-validator";
import sendEmail from "../utils/email.js";
import { validate } from "../middleware/Validator.middleware.js";

const router = Router();

router.post(
  "/test",
  (req, res, next) => {
    if (process.env.NODE_ENV === "production") {
      return res.sendStatus(404);
    }

    next();
  },
  body("to").isEmail().withMessage("Please provide a valid recipient email"),
  validate,
  async (req, res) => {
    try {
      const info = await sendEmail({
        to: req.body.to,
        subject: "Kirana Plus email test",
        html: "<p>Your email configuration is working.</p>",
      });

      return res.status(200).json({
        message: "Test email sent",
        messageId: info.messageId,
      });
    } catch (error) {
      console.error("Email test failed:", error.message);
      return res.status(500).json({
        message: "Email delivery failed",
        error: error.message,
      });
    }
  }
);

export default router;
