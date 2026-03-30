const transactionSchema = require("../models/transaction");
const bookSchema = require("../models/book");
const userSchema = require("../models/user");

const { sendMail, templates } = require("../utils/mailer");

exports.issueBook = async (req, res) => {
    try {
        const { userId, bookId } = req.body;
        const book = await bookSchema.findById(bookId);
        if (!book || book.ItemCount <= 0) return res.status(400).json({ msg: "Book out of stock" });

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 7); // 7 days borrow period as per requirements

        const newTransaction = new transactionSchema({
            user: userId,
            book: bookId,
            dueDate: dueDate
        });
        await newTransaction.save();

        book.ItemCount -= 1;
        book.BorrowCount += 1;
        if (book.ItemCount === 0) book.Status = "Issued";
        await book.save();

        const student = await userSchema.findById(userId);
        const bookTitle = book.bookName || book.Title;

        student.borrowed.push({
            isbn: book.ISBN,
            title: bookTitle,
            takenDate: new Date(),
            dueDate: dueDate,
            transactionId: newTransaction._id
        });
        student.notifications.push({
            message: `Book "${bookTitle}" has been issued to you. Due date: ${dueDate.toLocaleDateString()}`,
            type: "due"
        });
        await student.save();

        // Send Email
        try {
            await sendMail(
                student.username, 
                `Book Issued - ${bookTitle}`, 
                templates.dueReminder(student.name, bookTitle, dueDate) 
            );
        } catch (mailErr) {
            console.warn("Mail sending failed:", mailErr.message);
        }

        return res.status(200).json({ msg: "Book issued successfully", transaction: newTransaction });
    } catch (error) {
        return res.status(500).json({ msg: "Error issuing book" });
    }
};

exports.returnBook = async (req, res) => {
    try {
        const { transactionId } = req.body;
        const transaction = await transactionSchema.findById(transactionId).populate("user").populate("book");
        if (!transaction || transaction.status === "Returned") return res.status(404).json({ msg: "Transaction not found or already returned" });

        const now = new Date();
        const dueDate = new Date(transaction.dueDate);
        let fine = 0;
        if (now > dueDate) {
            const diffTime = Math.abs(now - dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            fine = diffDays * 1; // ₹1/day fine
        }

        transaction.returnDate = now;
        transaction.fine = fine;
        transaction.status = "Returned";
        await transaction.save();

        const book = await bookSchema.findById(transaction.book._id);
        const bookTitle = book.bookName || book.Title;
        book.ItemCount += 1;
        book.Status = "Available";
        await book.save();

        const student = await userSchema.findById(transaction.user._id);
        student.borrowed = student.borrowed.filter(b => b.transactionId?.toString() !== transactionId);
        student.history.push({
            isbn: book.ISBN,
            title: bookTitle,
            takenDate: transaction.issueDate,
            returnDate: now,
            finePaid: fine
        });
        student.notifications.push({
            message: `Book "${bookTitle}" has been returned. Fine paid: ₹${fine}`,
            type: "request"
        });
        await student.save();

        return res.status(200).json({ msg: "Book returned successfully", fine });
    } catch (error) {
        return res.status(500).json({ msg: "Error returning book" });
    }
};

exports.getAllTransactions = async (req, res) => {
    try {
        const transactions = await transactionSchema.find()
            .populate("user", "name username uniqueId")
            .populate("book", "bookName Title author Author ISBN")
            .sort({ createdAt: -1 });

        const now = new Date();
        const updatedTransactions = transactions.map(t => {
            let fine = 0;
            if (t.status === "Issued" && t.dueDate) {
                const dueDate = new Date(t.dueDate);
                if (now > dueDate) {
                    const diffTime = Math.abs(now - dueDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    fine = diffDays * 1; // ₹1/day
                }
            }
            return { ...t._doc, fine: t.status === "Returned" ? t.fine : fine };
        });

        return res.status(200).json(updatedTransactions);
    } catch (error) {
        return res.status(500).json({ msg: "Error fetching transactions" });
    }
};

exports.getOverdueTransactions = async (req, res) => {
    try {
        const now = new Date();
        const overdue = await transactionSchema.find({
            status: "Issued",
            dueDate: { $lt: now }
        }).populate("user", "name username uniqueId").populate("book", "bookName Title author Author ISBN");

        const updatedOverdue = overdue.map(t => {
            const dueDate = new Date(t.dueDate);
            const diffTime = Math.abs(now - dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const fine = diffDays * 1; // ₹1/day
            return { ...t._doc, fine };
        });

        return res.status(200).json(updatedOverdue);
    } catch (error) {
        return res.status(500).json({ msg: "Error fetching overdue items" });
    }
};
