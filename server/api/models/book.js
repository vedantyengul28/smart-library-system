const mongoose = require("mongoose");

const bookSchema = mongoose.Schema(
    {
        srNo: { type: String, unique: true, sparse: true },
        bookName: { type: String, required: true },
        author: { type: String, required: true },
        publisher: { type: String },
        
        // Backward compatibility fields (made optional)
        BibNum: { type: String, unique: true, sparse: true },
        Title: { type: String },
        Author: { type: String },
        ISBN: { type: String, unique: true, sparse: true },
        Publisher: { type: String },
        Genre: { type: String },
        Subject: { type: String, default: "General" },
        ItemCount: { type: Number, required: true, default: 1 },
        Status: { 
            type: String, 
            enum: ["Available", "Reserved", "Issued", "Out of Stock"], 
            default: "Available" 
        },
        BorrowCount: { type: Number, default: 0 } // For Most Borrowed Analytics
    },
    { timestamps: true }
);

bookSchema.index({ bookName: 'text', author: 'text', Title: 'text', Author: 'text', Genre: 'text', Subject: 'text' });
module.exports = mongoose.model("book", bookSchema);
