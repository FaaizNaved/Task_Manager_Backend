const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

/**
 * @desc    Register a new user
 * @route   POST /auth/register
 * @access  Public
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Check if all fields are filled
    if (!name || !email || !password || !confirmPassword) {
      return res.status(403).json({
        success: false,
        message: "Please fill all the required field properly",
      });
    }

    // Check if passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message:
          "Password and Confirm password didn't matched, please try again",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exist",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const userData = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Create JWT token
    const payload = {
      email: userData.email,
      id: userData._id,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "72h",
    });

    // Send success response
    return res.status(200).json({
      success: true,
      message: "User is registered successfully",
      data: userData,
      token,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "User can't be registered, please try again",
    });
  }
};

/**
 * @desc    Login an existing user
 * @route   POST /auth/login
 * @access  Public
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input fields
    if (!email || !password) {
      return res.status(403).json({
        success: false,
        message: "All fields are required, please try again",
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User is not registered, please signup first",
      });
    }

    // Compare entered password with hashed password
    if (await bcrypt.compare(password, user.password)) {
      const payload = {
        email: user.email,
        id: user._id,
      };

      // Sign JWT token
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "72h",
      });

      return res.status(200).json({
        success: true,
        message: "Logged in successfully",
        user,
        token,
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Invalid Password",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error, please try again",
    });
  }
};

/**
 * @desc    Get details of the logged-in user
 * @route   GET /auth/me
 * @access  Private
 */
exports.getUserDetails = async (req, res) => {
  try {
    const id = req.user.id;

    // Fetch user by ID and populate tasks if any
    const userDetails = await User.findById(id).populate("tasks").exec();

    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User details can't be fetched",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User details fetched successfully",
      data: userDetails,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

/**
 * @desc    Edit user details (currently only name)
 * @route   PUT /auth/edit
 * @access  Private
 */
exports.editUserDetails = async (req, res) => {
  try {
    const { name } = req.body;
    const id = req.user.id;

    // Check if name is provided
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Update user name
    const user = await User.findByIdAndUpdate(
      id,
      {
        $set: { name },
      },
      { new: true }
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Unable to update changes",
      });
    }

    req.user = user;

    return res.status(200).json({
      success: true,
      message: "User Details updated successfully",
      user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server error",
    });
  }
};
