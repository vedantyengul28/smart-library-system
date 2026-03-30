const mongoose = require("mongoose");

const requestSchema = mongoose.Schema(
    {
        student: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: "user", 
            required: true 
        },
        book: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: "book", 
            required: true 
        },
        status: { 
            type: String, 
            enum: ["Pending", "Approved", "Rejected", "Completed"], 
            default: "Pending" 
        },
        requestDate: { type: Date, default: Date.now },
        approvalDate: { type: Date },
        issueDate: { type: Date },
        returnDate: { type: Date },
        fine: { type: Number, default: 0 },
        remarks: String
    },
    { timestamps: true }
);

module.exports = mongoose.model("request", requestSchema);
