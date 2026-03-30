const express = require("express")
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const passport = require("passport");
const cookieParser = require("cookie-parser");
// const bcrypt = require("bcryptjs");
const session = require("express-session");
const bodyParser = require("body-parser");
const morgan = require("morgan");
const app = express();
const dotenv = require("dotenv")
const routes = require("./api/routes/index");
const userController = require("./api/controller/userAPI");
dotenv.config();

app.use(morgan("dev"));

// Rate Limiting
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 login requests per windowMs
    message: { msg: "Too many login attempts, please try again after 15 minutes" }
});

//database connection
require("./db_connection");

// Initialize Admin
userController.initAdmin();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(
    cors({
        origin: ["http://localhost:3000", process.env.CLIENT_URL],
        credentials: true,
    })
);
app.use(cookieParser(process.env.SECRET));

// Apply limiter to login route
app.use("/login", loginLimiter);

// ✅ ADD THIS LINE
app.use(express.json());

// agar form-data bhi use karega toh:
app.use(express.urlencoded({ extended: true }));
//Route
app.use(routes);




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log("Server Is Connected to Port " + PORT);
})