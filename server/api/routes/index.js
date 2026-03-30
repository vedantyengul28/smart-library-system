const router = require("express").Router();


const userController = require("../controller/userAPI");
const bookController = require("../controller/bookAPI");
const chatbotController = require("../controller/chatbotAPI");
const requestController = require("../controller/requestAPI");
const transactionController = require("../controller/transactionAPI");

const { auth, adminAuth, librarianAuth, studentAuth } = require("../middleware/auth");

// Chatbot api
router.post("/api/chatbot", chatbotController.chat);

// request api
router.post("/request", studentAuth, requestController.createRequest);
router.get("/requests/all", librarianAuth, requestController.getAllRequests);
router.post("/requests/update", librarianAuth, requestController.updateRequestStatus);
router.get("/requests/student", studentAuth, requestController.getStudentRequests);

// transaction api
router.post("/issueBook", librarianAuth, transactionController.issueBook);
router.post("/returnBook", librarianAuth, transactionController.returnBook);
router.get("/transactions/all", librarianAuth, transactionController.getAllTransactions);
router.get("/transactions/overdue", librarianAuth, transactionController.getOverdueTransactions);

// user api
router.get("/allUser", adminAuth, userController.allUser);
router.post("/register", userController.registerUser);
router.post("/updateUser", auth, userController.updateUser);
router.post("/login", userController.loginUser);
router.post("/reset-password", adminAuth, userController.resetPassword);
router.get("/admin-stats", adminAuth, userController.getAdminStats);
router.get("/logedinuser", auth, userController.userDetails);
router.get("/userDetail/:id", auth, userController.userDetail);

router.post("/addBook", adminAuth, bookController.addBook);
router.post("/bulkImport", bookController.bulkImportBooks);
router.get("/allBook", bookController.getAllBooks);
router.get("/recommendations", auth, bookController.getRecommendations);
router.get("/search/:id", bookController.searchBooks);
router.post("/addToCart", auth, bookController.addToCart);
router.post("/checkout", auth, bookController.checkout);
router.post("/returnBooks", adminAuth, bookController.returnBooks);
router.post("/removeFromCart", auth, bookController.removeFromCart);
router.get("/booksInCart/:username", auth, bookController.booksInCart);
router.get("/borrowedBooks", auth, bookController.borrowedBooks);




module.exports = router;