import User from "../models/User.js";
import sendEmail from "../utils/email.js";

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    const token = user.generateAccessToken();
    let welcomeEmailSent = false;

    try {
      await sendEmail({
        to: user.email,
        subject: "Welcome to Kirana Plus",
        html: "<h1>Welcome to Kirana Plus!</h1><p>Your account has been created successfully.</p>",
      });
      welcomeEmailSent = true;
    } catch (error) {
      console.error("Welcome email delivery failed:", error.message);
    }

    res.status(201).json({
      message: welcomeEmailSent
        ? "User registered"
        : "User registered, but the welcome email could not be sent",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!user.password) {
      return res.status(400).json({
        message: "This account uses Google Sign-In. Please sign in with Google.",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = user.generateAccessToken();

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GOOGLE LOGIN / REGISTER
const googleLogin = async (req, res) => {
  try {
    const { name, email, googleId, picture } = req.body;

    if (!email || !googleId) {
      return res.status(400).json({ message: "Invalid Google credentials" });
    }

    // Find existing user by email
    let user = await User.findOne({ email });

    if (user) {
      // If found but no googleId, link the Google account
      if (!user.googleId) {
        user.googleId = googleId;
        user.picture = picture;
        await user.save();
      }
    } else {
      // Create new user without password
      user = await User.create({
        name,
        email,
        googleId,
        picture,
        password: null,
      });
    }

    const token = user.generateAccessToken();

    res.status(200).json({
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LOGOUT (client-side mainly)
const logout = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $set: { accessToken: null, refreshToken: null },
    });
    res.status(200).json({ message: "Logout successful!!!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// GET CURRENT USER
const getCurrentUser = async (req, res) => {
  res.status(200).json({
    user: req.user,
  });
};


// GET USER ADDRESSES
const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("addresses defaultAddress");
    res.status(200).json({ addresses: user.addresses, defaultAddress: user.defaultAddress });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SAVE / UPDATE ADDRESSES
const saveAddresses = async (req, res) => {
  try {
    const { addresses, defaultAddressId } = req.body;
    if (!Array.isArray(addresses)) {
      return res.status(400).json({ message: "addresses must be an array" });
    }

    const user = await User.findById(req.user._id);
    user.addresses = addresses;
    if (defaultAddressId !== undefined) {
      user.defaultAddress = defaultAddressId || null;
    }
    await user.save();

    res.status(200).json({
      message: "Addresses saved",
      addresses: user.addresses,
      defaultAddress: user.defaultAddress,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export { register, login, logout, getCurrentUser, googleLogin, getAddresses, saveAddresses };

