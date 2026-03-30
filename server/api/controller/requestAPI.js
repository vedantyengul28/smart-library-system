const requestSchema = require("../models/request");
const bookSchema = require("../models/book");
const userSchema = require("../models/user");

exports.createRequest = async (req, res) => {
    try {
        const { bookId } = req.body;
        const studentId = req.user.id;

        console.log(`Request creation for book ${bookId} by user ${studentId}`);

        const book = await bookSchema.findById(bookId);
        if (!book) return res.status(404).json({ msg: "Book not found" });
        if (book.ItemCount <= 0) return res.status(400).json({ msg: "Book out of stock" });

        const existingRequest = await requestSchema.findOne({ 
            student: studentId, 
            book: bookId, 
            status: "Pending" 
        });
        if (existingRequest) return res.status(400).json({ msg: "Request already pending for this book" });

        const newRequest = new requestSchema({
            student: studentId,
            book: bookId,
            status: "Pending"
        });
        await newRequest.save();

        return res.status(201).json({ msg: "Book request submitted successfully", request: newRequest });
    } catch (error) {
        console.error("Create Request Error:", error);
        return res.status(500).json({ msg: "Error creating request" });
    }
};

exports.getAllRequests = async (req, res) => {
    try {
        const requests = await requestSchema.find()
            .populate("student", "name username uniqueId")
            .populate("book", "bookName Title author Author ISBN")
            .sort({ createdAt: -1 });

        const now = new Date();
        const updatedRequests = requests.map(req => {
            let fine = 0;
            if (req.status === "Approved" && req.returnDate) {
                const returnDate = new Date(req.returnDate);
                if (now > returnDate) {
                    const diffTime = Math.abs(now - returnDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    fine = diffDays * 1; // ₹1/day
                }
            }
            return { ...req._doc, fine };
        });

        return res.status(200).json(updatedRequests);
    } catch (error) {
        console.error("Get All Requests Error:", error);
        return res.status(500).json({ msg: "Error fetching requests" });
    }
};

const { sendMail, templates } = require("../utils/mailer");

exports.updateRequestStatus = async (req, res) => {
    try {
        const { requestId, status, remarks } = req.body;
        console.log(`Updating request ${requestId} to status: ${status}. Remarks: ${remarks}`);

        const request = await requestSchema.findById(requestId).populate("student").populate("book");

        if (!request) return res.status(404).json({ msg: "Request not found" });

        request.status = status;
        request.remarks = remarks;
        
        if (status === "Approved") {
            request.approvalDate = new Date();
            request.issueDate = new Date();
            const returnDate = new Date();
            returnDate.setDate(returnDate.getDate() + 7); // +7 days
            request.returnDate = returnDate;

            // Reduce book stock
            const book = await bookSchema.findById(request.book._id);
            if (book && book.ItemCount > 0) {
                book.ItemCount -= 1;
                book.BorrowCount += 1;
                if (book.ItemCount === 0) book.Status = "Issued";
                await book.save();
            }
        }
        
        await request.save();

        // Normalize book title for notifications/email
        const bookTitle = request.book.bookName || request.book.Title;

        // Add notification for student
        const student = await userSchema.findById(request.student._id);
        if (student) {
            let notifType = "request";
            if (status === "Approved") notifType = "approval";
            else if (status === "Rejected") notifType = "rejection";

            student.notifications.push({
                message: `Your request for "${bookTitle}" has been ${status.toLowerCase()}.`,
                type: notifType
            });
            await student.save();

            // Send Email (optional, wrapped in try-catch to prevent failure if mailer fails)
            try {
                await sendMail(
                    student.username, 
                    `Request ${status} - ENTC Smart Library`, 
                    templates.requestUpdate(student.name, bookTitle, status, remarks)
                );
            } catch (mailErr) {
                console.warn("Mail sending failed:", mailErr.message);
            }
        }

        return res.status(200).json({ msg: `Request ${status.toLowerCase()} successfully`, request });
    } catch (error) {
        console.error("Update Request Status Error:", error);
        return res.status(500).json({ msg: "Error updating request status" });
    }
};

exports.getStudentRequests = async (req, res) => {
    try {
        const studentId = req.user.id;
        const requests = await requestSchema.find({ student: studentId })
            .populate("book", "bookName Title author Author ISBN Subject Genre ItemCount")
            .sort({ createdAt: -1 });

        const now = new Date();
        const updatedRequests = requests.map(req => {
            let fine = 0;
            if (req.status === "Approved" && req.returnDate) {
                const returnDate = new Date(req.returnDate);
                if (now > returnDate) {
                    const diffTime = Math.abs(now - returnDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    fine = diffDays * 1; // ₹1/day
                }
            }
            return { ...req._doc, fine };
        });

        return res.status(200).json(updatedRequests);
    } catch (error) {
        console.error("Get Student Requests Error:", error);
        return res.status(500).json({ msg: "Error fetching your requests" });
    }
};
