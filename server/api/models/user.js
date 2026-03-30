const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
    {
        name: { type: String, required: true },
        username: {
            type: String,
            required: true,
            unique: true,
            match:
                /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
        },
        password: { type: String, required: true },
        userType: { 
            type: String, 
            enum: ["student", "librarian", "admin", "user"],
            default: "student"
        },
        phone: { type: String, required: true },
        dob: { type: String },
        address: { type: String },
        uniqueId: { type: String, required: true, unique: true },
        borrowed: [],
        history: [],
        cart: [],
        notifications: [
            {
                message: String,
                date: { type: Date, default: Date.now },
                read: { type: Boolean, default: false },
                type: String // 'request', 'due', 'overdue'
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("user", userSchema);
