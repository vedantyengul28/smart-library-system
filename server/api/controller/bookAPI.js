const bookSchema = require("../models/book");
const userSchema = require("../models/user");

// List of available book cover images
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

exports.addBook = async (req, res) => {
    try {
        const { bookName, author, publisher, srNo, BibNum, Title, Author, ISBN, Publisher, Genre, ItemCount, Subject } = req.body;

        const finalBookName = bookName || Title;
        const finalAuthor = author || Author;
        const finalSrNo = srNo || BibNum || `SR-${Date.now()}`;
        const finalISBN = ISBN || `ISBN-${finalSrNo}`;

        if (!finalBookName || !finalAuthor) {
            return res.status(400).json({ msg: "Book name and Author are required" });
        }

        const existingBook = await bookSchema.findOne({ $or: [{ ISBN: finalISBN }, { srNo: finalSrNo }, { BibNum: finalSrNo }] });
        if (existingBook) {
            return res.status(400).json({ msg: "Book with this ISBN or Serial Number already exists" });
        }

        const book = new bookSchema({
            srNo: finalSrNo,
            bookName: finalBookName,
            author: finalAuthor,
            publisher: publisher || Publisher,
            Title: finalBookName,
            Author: finalAuthor,
            Publisher: publisher || Publisher,
            BibNum: finalSrNo,
            ISBN: finalISBN,
            Genre: Genre,
            Subject: Subject || Genre || "General",
            ItemCount: ItemCount || 1,
            Status: "Available"
        });

        await book.save();
        return res.status(200).json({ msg: "Book Added Successfully" });
    }
    catch (error) {
        console.error("Add Book Error:", error);
        return res.status(500).json({ msg: "Error adding book" });
    }
};

// Helper to get real descriptions based on title/subject
const getRealDescription = (title, subject) => {
    const descriptions = {
        "mining": "Explore the techniques of discovering patterns in large data sets involving methods at the intersection of machine learning, statistics, and database systems. This book covers data preprocessing, mining frequent patterns, association, and correlation.",
        "database": "A comprehensive guide to the design, implementation, and management of database systems. Learn about relational models, SQL, normalization, and advanced database architecture for modern applications.",
        "microcontroller": "Focuses on the architecture, programming, and interfacing of microcontrollers. Ideal for students learning embedded systems, robotics, and hardware control using C and assembly language.",
        "signal": "Covers the fundamental concepts of digital signals and systems, including Z-transforms, discrete Fourier transforms, and digital filter design. Essential for electronics and communication engineering.",
        "machine learning": "An introductory guide to the algorithms and mathematical models used in machine learning. Topics include supervised learning, unsupervised learning, neural networks, and deep learning applications.",
        "communication": "Covers the principles of analog and digital communication systems, including modulation techniques, noise analysis, and information theory for modern wireless and satellite communication.",
        "math": "A thorough exploration of advanced mathematical concepts used in engineering, including differential equations, complex analysis, and linear algebra.",
        "programming": "Learn the core concepts of software development, including data structures, algorithms, and best practices for writing clean, efficient, and scalable code in various languages.",
        "embedded": "An in-depth look at the design and development of embedded hardware and software. Covers real-time operating systems, sensor interfacing, and low-power design.",
        "vlsi": "Introduces the design and analysis of Very Large Scale Integration (VLSI) circuits. Topics include CMOS technology, logic gates, and system-on-chip (SoC) design.",
        "electromagnetics": "Studies the behavior of electric and magnetic fields and their applications in antenna design, microwave engineering, and wave propagation.",
        "electronics": "Fundamental concepts of electronic devices and circuits, including diodes, transistors, and operational amplifiers used in signal processing and power control.",
        "network": "Detailed study of computer networks, protocols, and architecture. Learn about TCP/IP, network security, and distributed systems.",
        "microwave": "Covers microwave theory, components, and systems. Essential for understanding high-frequency electronics and communication.",
        "embedded": "In-depth coverage of embedded system design, including hardware-software co-design, real-time constraints, and peripheral interfacing."
    };

    const combined = (title + " " + (subject || "")).toLowerCase();
    for (const [key, desc] of Object.entries(descriptions)) {
        if (combined.includes(key)) return desc;
    }
    return `An insightful technical resource covering important concepts and practical applications in ${subject || "Engineering"}. This comprehensive guide is designed for students and professionals seeking to deepen their understanding of the subject matter.`;
};

exports.getAllBooks = async (req, res) => {
    try {
        let { search, category, sort, limit = 12, page = 1 } = req.query;
        limit = parseInt(limit);
        page = parseInt(page);
        
        let query = {};
        
        // Search functionality
        if (search) {
            query.$or = [
                { bookName: { $regex: search, $options: "i" } },
                { author: { $regex: search, $options: "i" } },
                { Title: { $regex: search, $options: "i" } },
                { Author: { $regex: search, $options: "i" } }
            ];
        }

        // Category filtering (Genre or Subject)
        if (category && category !== "All") {
            query.$or = [
                { Genre: category },
                { Subject: category }
            ];
        }

        let sortQuery = { createdAt: -1 };
        if (sort === "popularity") sortQuery = { BorrowCount: -1 };
        if (sort === "oldest") sortQuery = { createdAt: 1 };

        const totalBooks = await bookSchema.countDocuments(query);

        const books = await bookSchema.find(query)
            .sort(sortQuery)
            .limit(limit)
            .skip((page - 1) * limit);

        const transactionSchema = require("../models/transaction");

        // Normalize books and add copies/availability logic
        const normalizedBooks = await Promise.all(books.map(async (book) => {
            const bookData = book._doc;
            const title = bookData.bookName || bookData.Title;
            const author = bookData.author || bookData.Author;
            const subject = bookData.Subject || bookData.Genre || "General";
            const srNo = bookData.srNo || bookData.BibNum || "0";

            // 1. Assign deterministic demo copies if ItemCount is suspicious (like 1 or undefined)
            // Use numeric part of srNo for stable 3-5 range
            // Logic: (srNo % 3) + 3 => gives 3, 4, or 5
            if (bookData.ItemCount === undefined || bookData.ItemCount === null || bookData.ItemCount <= 1) {
                const srNoStr = (bookData.srNo || bookData.BibNum || "0").toString();
                const numericSrNo = parseInt(srNoStr.replace(/\D/g, "")) || (book._id.toString().charCodeAt(0) + book._id.toString().charCodeAt(book._id.toString().length - 1));

                // Deterministic value between 3 and 5
                const totalDemoCopies = (numericSrNo % 3) + 3;

                // If it was just 1 or undefined, we initialize it to this demo value
                // We only do this if it's the first time or clearly default
                if (!bookData.ItemCount || bookData.ItemCount <= 1) {
                    book.ItemCount = totalDemoCopies;
                    await book.save();
                }
            }

            // 2. Calculate "Available After" if out of stock
            let nextAvailableDate = null;
            if (book.ItemCount === 0) {
                // Check transactions
                const activeTransaction = await transactionSchema.findOne({
                    book: book._id,
                    status: "Issued"
                }).sort({ dueDate: 1 });

                // Also check approved requests that haven't been completed yet
                const requestSchema = require("../models/request");
                const activeRequest = await requestSchema.findOne({
                    book: book._id,
                    status: "Approved"
                }).sort({ returnDate: 1 });

                const dates = [];
                if (activeTransaction) dates.push(activeTransaction.dueDate);
                if (activeRequest && activeRequest.returnDate) dates.push(activeRequest.returnDate);

                if (dates.length > 0) {
                    nextAvailableDate = new Date(Math.min(...dates.map(d => new Date(d).getTime())));
                } else {
                    // Fallback: 7 days from now
                    const fallbackDate = new Date();
                    fallbackDate.setDate(fallbackDate.getDate() + 7);
                    nextAvailableDate = fallbackDate;
                }
            }

            const image = getMatchedCover(title, subject);
            const description = getRealDescription(title, subject);

            return {
                ...bookData,
                title,
                author,
                publisher: bookData.publisher || bookData.Publisher,
                subject,
                image,
                description,
                availableCopies: book.ItemCount,
                nextAvailableDate
            };
        }));

        // Calculate total copies for stats
        const totalCopies = normalizedBooks.reduce((acc, b) => acc + (b.availableCopies || 0), 0);

        console.log(`Fetched ${normalizedBooks.length} books for page ${page} (Total: ${totalBooks})`);

        return res.status(200).json({
            books: normalizedBooks,
            totalPages: Math.ceil(totalBooks / limit),
            currentPage: page,
            totalBooks,
            totalCopies
        });
    } catch (error) {
        console.error("Fetch Books Error:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

exports.getRecommendations = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await require("../models/user").findById(userId);
        
        // 1. Get user's borrow history subjects
        const historySubjects = user.history.map(h => h.subject).filter(Boolean);
        const preferredSubject = historySubjects.length > 0 ? historySubjects[0] : "General";

        // 2. Recommend books from preferred subject or popular ones
        const recommendations = await bookSchema.find({
            $or: [
                { Subject: preferredSubject },
                { BorrowCount: { $gt: 5 } }
            ],
            ItemCount: { $gt: 0 }
        }).limit(6).sort({ BorrowCount: -1 });

        return res.status(200).json(recommendations.map(book => {
            const title = book.bookName || book.Title;
            const subject = book.Subject || book.Genre || "General";
            return {
                ...book._doc,
                title,
                author: book.author || book.Author,
                subject,
                image: getMatchedCover(title, subject),
                description: book.description || `An insightful technical resource covering important concepts and practical applications in ${subject}.`
            };
        }));
    } catch (error) {
        return res.status(500).json({ msg: "Error fetching recommendations" });
    }
};

exports.bulkImportBooks = async (req, res) => {
    try {
        const booksData = req.body.books;
        if (!booksData || !Array.isArray(booksData)) {
            return res.status(400).json({ msg: "Invalid books data format. Expected an array of books." });
        }

        const sanitizedData = booksData.map((book, index) => {
            // Map the specific JSON fields to our model
            const bookName = book["Book Name"] || book.bookName || book.Title;
            const author = book["Author"] || book.author || book.Author;
            const srNo = book["Sr. No."] || book.srNo || book.BibNum || `SR-${Date.now()}-${index}`;
            const publisher = book["Publisher"] || book.publisher || book.Publisher;

            // Validation: Skip books without name or author
            if (!bookName || !author) {
                return null;
            }

            return {
                srNo,
                bookName,
                author,
                publisher,
                // Backward compatibility mappings
                Title: bookName,
                Author: author,
                Publisher: publisher,
                BibNum: srNo,
                ISBN: book.ISBN || `ISBN-${srNo}`,
                Subject: book.Subject || book.Genre || "General",
                ItemCount: book.ItemCount || 1,
                Status: "Available"
            };
        }).filter(b => b !== null);

        if (sanitizedData.length === 0) {
            return res.status(400).json({ msg: "No valid books found. Ensure 'Book Name' and 'Author' fields are present." });
        }

        const result = await bookSchema.insertMany(sanitizedData, { ordered: false });
        return res.status(200).json({ msg: `${result.length} books imported successfully` });
    } catch (error) {
        if (error.code === 11000) {
            const insertedCount = error.result?.nInserted || 0;
            return res.status(200).json({ 
                msg: `Import completed. ${insertedCount} new books added, duplicates were skipped.` 
            });
        }
        console.error("Bulk Import Error:", error);
        return res.status(500).json({ msg: "Internal server error during import" });
    }
};

exports.searchBooks = async (req, res) => {
    try {
        const searchText = req.params.id;
        const regex = new RegExp(searchText, 'i');
        const books = await bookSchema.find({
            $or: [
                { Title: { $regex: regex } },
                { Author: { $regex: regex } },
                { bookName: { $regex: regex } },
                { author: { $regex: regex } }
            ]
        }).limit(10);
        res.status(200).json({ books });
    } catch (error) {
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};


exports.addToCart = async (req, res) => {
    try {
        const { username } = req.body;
        const books = req.body.books;
        if (!books || !Array.isArray(books) || books.length === 0) {
            return res.status(400).json({ msg: "Invalid books array" });
        }

        const user = await userSchema.findOne({ username });

        if (!user) {
            return res.status(400).json({ msg: "User not found" });
        }

        for (let i = 0; i < books.length; i++) {
            const ISBN = books[i];
            const book = await bookSchema.findOne({ ISBN });

            if (!book) {
                return res.status(400).json({ msg: `Book with ISBN ${ISBN} not found` });
            }

            if (book.ItemCount > 0) {
                // Decrease item count of the book
                // book.ItemCount -= 1;
                // await book.save();

                // Add ISBN to user's cart
                // user.cart.push(ISBN);
                user.cart.push({
                    isbn: book.ISBN
                });
            } else {
                return res.status(400).json({ msg: `Book with ISBN ${ISBN} is out of stock` });
            }
        }

        await user.save();

        return res.status(200).json({ msg: "Books added to cart successfully" });
    } catch (error) {
        throw error;
    }
};




exports.checkout = async (req, res) => {
    try {
        const { username } = req.body;
        const user = await userSchema.findOne({ username });

        if (!user) {
            return res.status(404).json({ msg: "User not found" });
        }

        const borrowedBooks = [];
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 7); // 7 days borrow period as per requirements

        for (const item of user.cart) {
            const book = await bookSchema.findOne({ ISBN: item.isbn });
            if (book && book.ItemCount > 0) {
                book.ItemCount -= 1;
                await book.save();

                borrowedBooks.push({
                    isbn: book.ISBN,
                    title: book.Title,
                    takenDate: new Date(),
                    dueDate: dueDate
                });
            }
        }

        user.borrowed = [...user.borrowed, ...borrowedBooks];
        user.cart = [];
        await user.save();

        return res.status(200).json({ msg: "Checkout successful", borrowedBooks });
    } catch (error) {
        return res.status(500).json({ msg: "Checkout failed" });
    }
};

exports.returnBooks = async (req, res) => {
    try {
        const { uniqueId, isbn } = req.body;
        const user = await userSchema.findOne({ uniqueId });

        if (!user) return res.status(404).json({ msg: "User not found" });

        const bookToReturn = user.borrowed.find(b => b.isbn === isbn);
        if (!bookToReturn) return res.status(404).json({ msg: "Book not found in borrowed list" });

        // Fine calculation
        const now = new Date();
        const dueDate = new Date(bookToReturn.dueDate);
        let fine = 0;
        if (now > dueDate) {
            const diffTime = Math.abs(now - dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            fine = diffDays * 1; // 1 rupee/dollar per day
        }

        // Update book count
        const book = await bookSchema.findOne({ ISBN: isbn });
        if (book) {
            book.ItemCount += 1;
            await book.save();
        }

        // Update user
        user.borrowed = user.borrowed.filter(b => b.isbn !== isbn);
        user.history.push({
            ...bookToReturn,
            returnDate: now,
            finePaid: fine
        });

        await user.save();
        return res.status(200).json({ msg: "Book returned successfully", fine });
    } catch (error) {
        return res.status(500).json({ msg: "Error returning book" });
    }
};


exports.removeFromCart = async (req, res) => {
    try {
        const { username, isbn } = req.body;

        // Find the user
        const user = await userSchema.findOne({ username });

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // Remove the book from the user's cart
        user.cart = user.cart.filter((book) => book.isbn !== isbn);

        // Save the updated user
        await user.save();

        return res.status(200).json({ msg: 'Book removed from cart successfully' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: 'Internal Server Error' });
    }
};

exports.filter = async (req, res) => {
    try {
        const genre = req.params.genre;
        const year = req.params.year;
        const title = req.params.title;

        const query = {};

        // Apply genre filter
        if (genre !== 'all') {
            query.genre = genre;
        }

        // Apply year filter
        if (year !== 'all') {
            query.year = year;
        }

        // Apply title filter
        if (title !== 'all') {
            query.title = { $regex: title, $options: 'i' };
        }

        // Find books based on the filter criteria
        const books = await bookSchema.find(query);

        return res.status(200).json({ books });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

exports.booksInCart = async (req, res) => {
    try {
        const username = req.params.username;

        // Find the user
        const user = await userSchema.findOne({ username });

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // Extract ISBNs from the user's cart
        const isbnList = user.cart.map(book => book.isbn);

        // Find the books based on the extracted ISBNs
        const books = await bookSchema.find({ ISBN: { $in: isbnList } });

        if (books.length === 0) {
            return res.status(404).json({ msg: 'No books found' });
        }

        // Send the book details to the client
        return res.status(200).json({ books });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: 'Internal Server Error' });
    }
};
exports.borrowedBooks = async (req, res) => {
    try {
        const users = await userSchema.find({ borrowed: { $exists: true, $ne: [] } });

        if (users.length === 0) {
            return res.status(404).json({ msg: "No borrowed books found" });
        }

        const borrowedBooks = [];

        for (const user of users) {
            for (const book of user.borrowed) {
                const borrowedBook = {
                    isbn: book.isbn,
                    title: "",
                    author: "",
                    uid: user.uniqueId,
                    borrower: user.name,
                    takenDate: book.takenDate,
                };

                const bookDetails = await bookSchema.findOne({ ISBN: book.isbn });
                console.log(bookDetails);
                if (bookDetails) {
                    borrowedBook.title = bookDetails.Title;
                    borrowedBook.author = bookDetails.Author;
                } else {
                    borrowedBook.title = "Unknown";
                    borrowedBook.author = "Unknown";
                }

                borrowedBooks.push(borrowedBook);
            }
        }

        return res.status(200).json(borrowedBooks);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
}