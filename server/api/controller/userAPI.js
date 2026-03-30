const passport = require("passport");
const userSchema = require("../models/user");
const bcrypt = require("bcryptjs");
const genUID = require("./generateUID");
const { checkvalidation } = require("./checkValid");
const jwt = require("jsonwebtoken");

// Initialize Default Admin & Librarian
exports.initAdmin = async () => {
    try {
        const adminEmail = "admin@library.com";
        const adminExists = await userSchema.findOne({ username: adminEmail });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash("admin123", 10);
            const admin = new userSchema({
                name: "Admin User",
                username: adminEmail,
                password: hashedPassword,
                userType: "admin",
                phone: "0000000000",
                uniqueId: "ADMIN001"
            });
            await admin.save();
            console.log("Default Admin Created: admin@library.com / admin123");
        }

        const librarianEmail = "librarian@library.com";
        const libExists = await userSchema.findOne({ username: librarianEmail });
        if (!libExists) {
            const hashedPassword = await bcrypt.hash("lib123", 10);
            const librarian = new userSchema({
                name: "ENTC Librarian",
                username: librarianEmail,
                password: hashedPassword,
                userType: "librarian",
                phone: "9999999999",
                uniqueId: "LIB001"
            });
            await librarian.save();
            console.log("Default Librarian Created: librarian@library.com / lib123");
        }
    } catch (error) {
        console.error("Error creating default accounts:", error);
    }
};

exports.allUser = async (req, res) => {
    try {
        const users = await userSchema.find({ userType: { $ne: "admin" } });
        return res.status(200).json(users);
    } catch (error) {
        return res.status(500).json({ msg: 'Internal Server Error' });
    }
};

exports.registerUser = async (req, res) => {
    try {
        const { name, username, password, phone, userType } = req.body;

        // Unified validation
        const check = checkvalidation(req.body);
        if (check.status == 400) {
            return res.status(400).json({ msg: check.message });
        }

        let existingUser = await userSchema.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ msg: "Email address already registered" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const role = userType || "student"; 
        const uniqueId = genUID();

        const user = new userSchema({
            name,
            username,
            password: hashedPassword,
            userType: role,
            phone,
            uniqueId
        });
        await user.save();
        return res.status(200).json({ msg: "Registration Successful! You can now login." });
    } catch (error) {
        console.error("Registration Error:", error);
        return res.status(500).json({ msg: "Something went wrong during registration" });
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ msg: "Email and password are required" });
        }

        const user = await userSchema.findOne({ username });

        if (!user) {
            return res.status(400).json({ msg: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: "Invalid credentials" });
        }

        const accessToken = jwt.sign(
            { id: user._id, userType: user.userType, username: user.username },
            process.env.SECRET || "mySECRET",
            { expiresIn: "1d" }
        );

        const refreshToken = jwt.sign(
            { id: user._id },
            process.env.REFRESH_SECRET || "refreshSECRET",
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            token: accessToken,
            refreshToken,
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                userType: user.userType,
                uniqueId: user.uniqueId,
                borrowed: user.borrowed || [],
                notifications: user.notifications || []
            }
        });
    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({ msg: "Login failed. Please try again." });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { username, newPassword } = req.body;
        const user = await userSchema.findOne({ username });

        if (!user) {
            return res.status(404).json({ msg: "User not found" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return res.status(200).json({ msg: "Password reset successful" });
    } catch (error) {
        return res.status(500).json({ msg: "Error resetting password" });
    }
};


exports.updateUser = async (req, res) => {
    try {
        const { name, username, uniqueId, phone, address } = req.body;
        const user = await userSchema.findOne({ uniqueId });

        if (!user) {
            return res.status(404).json({ msg: "User not found" });
        }

        user.name = name || user.name;
        user.username = username || user.username;
        user.phone = phone || user.phone;
        user.address = address || user.address;

        await user.save();
        return res.status(200).json({ msg: "User information updated successfully", user });
    } catch (error) {
        return res.status(500).json({ msg: "Internal server error" });
    }
};

exports.userDetails = (req, res) => {
    res.send(req.user);
};
exports.logout = (req, res, nect) => {
    req.logout(function (err) {
        if (err) { return next(err); }
        else {
            res.status(200).json({ msg: "Logged Out" })
        }
    });
};
exports.getAdminStats = async (req, res) => {
    try {
        const bookSchema = require("../models/book");
        const transactionSchema = require("../models/transaction");
        
        const totalBooks = await bookSchema.countDocuments();
        const totalUsers = await userSchema.countDocuments({ userType: { $ne: "admin" } });
        const issuedBooks = await transactionSchema.countDocuments({ status: "Issued" });
        const availableBooks = await bookSchema.countDocuments({ Status: "Available" });
        
        const now = new Date();
        const overdueBooks = await transactionSchema.countDocuments({ 
            status: "Issued", 
            dueDate: { $lt: now } 
        });

        return res.status(200).json({
            totalBooks,
            totalUsers,
            issuedBooks,
            availableBooks,
            overdueBooks
        });
    } catch (error) {
        return res.status(500).json({ msg: "Error fetching stats" });
    }
};

exports.userDetail = async (req, res) => {
    const uniqueId = req.params.id;

    try {
        // Find the user based on the uniqueId
        const user = await userSchema.findOne({ uniqueId });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Return the user data as the API response
        return res.status(200).json(user);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};






