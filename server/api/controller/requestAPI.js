const requestSchema = require("../models/request");
const bookSchema = require("../models/book");
const userSchema = require("../models/user");

// List of available book cover images (same as in bookAPI)
const AVAILABLE_COVERS = [
    "DataMining.PNG",
    "DatabaseManagementSystems.PNG",
    "DatabaseSystemConcepts.PNG",
    "DigitalCommunication.PNG",
    "DigitalSignalProcessing.PNG",
    "EmbeddedSystems.PNG",
    "Gate2023.PNG",
    "IntroductionToMachineLearningWithPython.PNG",
    "MicrowaveEngineering.PNG",
    "NeuralNetworksandLearningMachines.PNG",
    "ProgrammingInC.PNG",
    "RadiationAndMicroWaveTechniques.PNG",
    "The8051Microcontroller and embedded system.PNG",
    "WirelessCommunication.PNG"
];

// Helper to find the best matching cover image
const getMatchedCover = (title, subject) => {
    if (!title) return "/book-covers/defaultCover.png";

    const normalize = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, "");
    const normalizedTitle = normalize(title);
    const normalizedSubject = subject ? normalize(subject) : "";

    // 1. Check for exact or substring match in title
    for (const cover of AVAILABLE_COVERS) {
        const coverName = normalize(cover.split(".")[0]);
        if (normalizedTitle.includes(coverName) || coverName.includes(normalizedTitle)) {
            return `/book-covers/${cover}`;
        }
    }

    // 2. Check for match in subject
    if (normalizedSubject) {
        for (const cover of AVAILABLE_COVERS) {
            const coverName = normalize(cover.split(".")[0]);
            if (normalizedSubject.includes(coverName) || coverName.includes(normalizedSubject)) {
                return `/book-covers/${cover}`;
            }
        }
    }

    // 3. Fallback to keyword matching for common technical topics
    const keywords = {
        "database": "DatabaseSystemConcepts.PNG",
        "signal": "DigitalSignalProcessing.PNG",
        "communication": "DigitalCommunication.PNG",
        "embedded": "EmbeddedSystems.PNG",
        "microcontroller": "The8051Microcontroller and embedded system.PNG",
        "wireless": "WirelessCommunication.PNG",
        "microwave": "MicrowaveEngineering.PNG",
        "programming": "ProgrammingInC.PNG",
        "python": "IntroductionToMachineLearningWithPython.PNG",
        "mining": "DataMining.PNG",
        "gate": "Gate2023.PNG",
        "network": "NeuralNetworksandLearningMachines.PNG"
    };

    for (const [key, img] of Object.entries(keywords)) {
        if (normalizedTitle.includes(key) || normalizedSubject.includes(key)) {
            return `/book-covers/${img}`;
        }
    }

    return "/book-covers/defaultCover.png";
};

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

        // Decrease available copies immediately on request
        book.ItemCount -= 1;
        if (book.ItemCount === 0) book.Status = "Issued";
        await book.save();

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
            .populate("book", "bookName Title author Author ISBN Subject Genre")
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
            // Add cover image to book object
            let bookWithCover = req.book.toObject();
            bookWithCover.image = getMatchedCover(bookWithCover.bookName || bookWithCover.Title, bookWithCover.Subject || bookWithCover.Genre);
            return { ...req._doc, book: bookWithCover, fine };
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

            // Update BorrowCount (ItemCount was already reduced at request stage)
            const book = await bookSchema.findById(request.book._id);
            if (book) {
                book.BorrowCount += 1;
                await book.save();
            }
        }

        if (status === "Rejected") {
            // Restore book stock if rejected
            const book = await bookSchema.findById(request.book._id);
            if (book) {
                book.ItemCount += 1;
                book.Status = "Available";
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
        console.log('=== GETTING STUDENT REQUESTS ===');
        console.log('Student ID from token:', studentId);
        
        // First, log ALL requests in DB to verify
        const allRequests = await requestSchema.find();
        console.log('Total requests in DB:', allRequests.length);
        allRequests.forEach(req => {
            console.log(`Request ${req._id} - Student: ${req.student}, Status: ${req.status}`);
        });

        // Now fetch this student's requests
        const requests = await requestSchema.find({ student: studentId })
            .populate("book", "bookName Title author Author ISBN Subject Genre ItemCount")
            .sort({ createdAt: -1 });

        console.log('Requests found for this student:', requests.length);
        requests.forEach(r => console.log(`- ${r.book?.bookName || r.book?.Title} (${r.status})`));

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
            // Add cover image to book object
            let bookWithCover = req.book ? { ...req.book.toObject(), image: getMatchedCover(req.book.bookName || req.book.Title, req.book.Subject || req.book.Genre) } : null;
            return { ...req._doc, book: bookWithCover, fine };
        });

        return res.status(200).json(updatedRequests);
    } catch (error) {
        console.error("Get Student Requests Error:", error);
        return res.status(500).json({ msg: "Error fetching your requests" });
    }
};
