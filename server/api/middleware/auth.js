const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({ msg: "No token, authorization denied" });
        }

        const decoded = jwt.verify(token, process.env.SECRET || "mySECRET");
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ msg: "Token is not valid" });
    }
};

const adminAuth = (req, res, next) => {
    auth(req, res, () => {
        if (req.user && req.user.userType === "admin") {
            next();
        } else {
            res.status(403).json({ msg: "Access denied. Admin only." });
        }
    });
};

const librarianAuth = (req, res, next) => {
    auth(req, res, () => {
        if (req.user && (req.user.userType === "librarian" || req.user.userType === "admin")) {
            next();
        } else {
            res.status(403).json({ msg: "Access denied. Librarian only." });
        }
    });
};

const studentAuth = (req, res, next) => {
    auth(req, res, () => {
        if (req.user && (req.user.userType === "student" || req.user.userType === "user" || req.user.userType === "admin")) {
            next();
        } else {
            res.status(403).json({ msg: "Access denied. Student only." });
        }
    });
};

module.exports = { auth, adminAuth, librarianAuth, studentAuth };
