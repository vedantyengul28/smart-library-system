import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book, Search, Bell, Clock, Info, ShoppingCart, Star, TrendingUp, Filter, SortAsc, X, User, Building, Calendar, BookOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import './Dashboard.css';

const StudentDashboard = ({ user }) => {
    const [books, setBooks] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [sort, setSort] = useState("recent");
    const [loading, setLoading] = useState(true);
    const [requests, setRequests] = useState([]);
    const [notifications, setNotifications] = useState(user.notifications || []);
    const [borrowed, setBorrowed] = useState(user.borrowed || []);
    const [selectedBookDetails, setSelectedBookDetails] = useState(null);
    
    // Pagination states
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBooks, setTotalBooks] = useState(0);
    const [totalCopies, setTotalCopies] = useState(0);

    const BOOKS_PER_PAGE = 20;

    const getPaginationNumbers = () => {
        const pageNumbers = [];
        const showAround = 2;

        if (totalPages <= 10) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
            return pageNumbers;
        }

        if (page <= 5) {
            for (let i = 1; i <= 6; i++) {
                pageNumbers.push(i);
            }
            pageNumbers.push('...');
            pageNumbers.push(totalPages);
        } else if (page >= totalPages - 4) {
            pageNumbers.push(1);
            pageNumbers.push('...');
            for (let i = totalPages - 5; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            pageNumbers.push(1);
            pageNumbers.push('...');
            for (let i = page - showAround; i <= page + showAround; i++) {
                pageNumbers.push(i);
            }
            pageNumbers.push('...');
            pageNumbers.push(totalPages);
        }

        return pageNumbers;
    };

    useEffect(() => {
        fetchBooks();
        fetchRecommendations();
        fetchRequests();
        fetchUserDetails();
    }, [search, category, sort, page]);

    const fetchUserDetails = async () => {
        try {
            const res = await axios.get(`https://smart-library-system-bhoy.onrender.com/userDetail/${user.uniqueId}`);
            setNotifications(res.data.notifications || []);
            setBorrowed(res.data.borrowed || []);
        } catch (err) {}
    };

    const fetchRecommendations = async () => {
        try {
            const res = await axios.get('https://smart-library-system-bhoy.onrender.com/recommendations');
            setRecommendations(res.data);
        } catch (err) {}
    };

    const fetchBooks = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`https://smart-library-system-bhoy.onrender.com/allBook`, {
                params: { search, category, sort, page, limit: BOOKS_PER_PAGE }
            });
            setBooks(res.data.books);
            setTotalPages(res.data.totalPages);
            setTotalBooks(res.data.totalBooks);
            setTotalCopies(res.data.totalCopies);
        } catch (err) {
            toast.error("Error fetching books");
        } finally {
            setLoading(false);
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await axios.get('https://smart-library-system-bhoy.onrender.com/requests/student');
            setRequests(res.data);
        } catch (err) {}
    };

    const handleRequest = async (bookId) => {
        try {
            const res = await axios.post('https://smart-library-system-bhoy.onrender.com/request', { bookId });
            toast.success(res.data.msg);
            fetchRequests();
            if (selectedBookDetails) setSelectedBookDetails(null);
        } catch (err) {
            toast.error(err.response?.data?.msg || "Request failed");
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "";
        const options = { month: 'long', day: 'numeric', year: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const calculateFine = (dueDate) => {
        const now = new Date();
        const due = new Date(dueDate);
        if (now <= due) return 0;
        const diffTime = Math.abs(now - due);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays * 1; // ₹1/day
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="student-dashboard"
        >
            <div className="welcome-banner">
                <div className="banner-content">
                    <h1>Hello, {user.name}! 👋</h1>
                    <p>TSSM BSCOER</p>
                    <p>What would you like to learn today? Search through our extensive collection.</p>
                    <div className="search-box">
                        <Search size={20} />
                        <input 
                            type="text" 
                            placeholder="Search by title, author, or subject..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="banner-stats">
                    <div className="mini-stat">
                        <Clock size={18} />
                        <span>{borrowed.length} Issued</span>
                    </div>
                    <div className="mini-stat">
                        <Bell size={18} />
                        <span>{notifications.filter(n => !n.read).length} Alerts</span>
                    </div>
                </div>
            </div>

            <div className="total-books-available-banner">
                <div className="badge-container">
                    <div className="badge-item">
                        <Book size={20} className="text-primary" />
                        <span className="count-text">Unique Books: <strong>{totalBooks}</strong></span>
                    </div>
                    <div className="badge-divider"></div>
                    <div className="badge-item">
                        <ShoppingCart size={20} className="text-primary" />
                        <span className="count-text">Total Copies Available: <strong>{totalCopies}</strong></span>
                    </div>
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="main-content">
                    {/* Recommendations Section */}
                    {recommendations.length > 0 && (
                        <div className="recommendations-section">
                            <div className="section-header">
                                <h2 className="flex items-center gap-2"><Star size={20} className="text-yellow-500" /> Recommended For You</h2>
                            </div>
                            <div className="rec-scroll-container">
                                {recommendations.map(book => (
                                    <motion.div 
                                        whileHover={{ scale: 1.05 }}
                                        key={book._id} 
                                        className="rec-card"
                                    >
                                        <div className="rec-badge">{book.Subject}</div>
                                        <h4>{book.bookName || book.Title}</h4>
                                        <p>{book.author || book.Author}</p>
                                        <button onClick={() => handleRequest(book._id)}>Request</button>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}

                    {borrowed.length > 0 && (
                        <div className="borrowed-section-mini">
                            <h2>My Active Fines</h2>
                            <div className="borrowed-grid-mini">
                                {borrowed.map((book, i) => {
                                    const fine = calculateFine(book.dueDate);
                                    return (
                                        <div key={i} className="mini-borrowed-card">
                                            <div className="mini-info">
                                                <strong>{book.title}</strong>
                                                <span>Due: {new Date(book.dueDate).toLocaleDateString()}</span>
                                            </div>
                                            {fine > 0 && <span className="fine-tag">Fine: ₹{fine}</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="section-header explorer-header-v3">
                        <div className="title-area">
                            <h2>Explore Books</h2>
                            <p className="total-count">Showing {Math.min((page - 1) * BOOKS_PER_PAGE + 1, totalBooks)}–{Math.min(page * BOOKS_PER_PAGE, totalBooks)} of {totalBooks} books</p>
                        </div>
                        <div className="explorer-controls">
                            <div className="filter-pill">
                                <Filter size={16} />
                                <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
                                    <option value="All">All Subjects</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Telecommunication">Telecommunication</option>
                                    <option value="VLSI">VLSI Design</option>
                                    <option value="Signal Processing">DSP</option>
                                    <option value="Embedded Systems">Embedded Systems</option>
                                    <option value="Programming">Programming</option>
                                </select>
                            </div>
                            <div className="filter-pill">
                                <SortAsc size={16} />
                                <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
                                    <option value="recent">Recently Added</option>
                                    <option value="popularity">Popularity</option>
                                    <option value="oldest">Oldest</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading technical resources...</p>
                        </div>
                    ) : books.length === 0 ? (
                        <div className="empty-state-v2">
                            <Search size={48} />
                            <h3>No books found</h3>
                            <p>Try adjusting your search or category filters.</p>
                            <button onClick={() => { setSearch(""); setCategory("All"); setPage(1); }}>Clear Filters</button>
                        </div>
                    ) : (
                        <>
                            <div className="books-grid">
                                <AnimatePresence>
                                    {books.map(book => (
                                        <motion.div 
                                            layout
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            key={book._id} 
                                            className="book-card-v2"
                                            onClick={() => {
                                                setSelectedBookDetails(book);
                                                document.body.style.overflow = 'hidden';
                                            }}
                                        >
                                            <div className="book-card-content">
                                                <div className="book-image-container">
                                                    <img
                                                        src={book.image || "/book-covers/defaultCover.png"}
                                                        alt={book.title}
                                                        className="book-cover-img"
                                                        onError={(e) => { e.target.src = "/book-covers/defaultCover.png"; }}
                                                    />
                                                    <div className="book-badge">{book.subject}</div>
                                                </div>
                                                <div className="book-details">
                                                    <h3>{book.title}</h3>
                                                    <p className="author">by {book.author}</p>
                                                    <p className="description">{book.description}</p>
                                                    <div className="book-footer-v2">
                                                        <div className="availability-info">
                                                            <span className="copies-badge-mini">Available Copies: {book.availableCopies}</span>
                                                            <span className={`status-pill ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
                                                                {book.availableCopies > 0 ? 'Available' : 'Currently Unavailable'}
                                                            </span>
                                                        </div>
                                                        <button
                                                            className="request-btn-mini"
                                                            disabled={book.availableCopies <= 0}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleRequest(book._id);
                                                            }}
                                                        >
                                                            Request
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>

                                    {/* Book Details Modal */}
                                    <AnimatePresence>
                                        {selectedBookDetails && (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="modal-overlay"
                                                onClick={() => {
                                                    setSelectedBookDetails(null);
                                                    document.body.style.overflow = 'unset';
                                                }}
                                            >
                                                <motion.div
                                                    initial={{ scale: 0.9, opacity: 0, y: 30 }}
                                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                                    exit={{ scale: 0.9, opacity: 0, y: 30 }}
                                                    className="book-modal-v2"
                                                    onClick={e => e.stopPropagation()}
                                                >
                                                    <button className="close-modal-v2" onClick={() => {
                                                        setSelectedBookDetails(null);
                                                        document.body.style.overflow = 'unset';
                                                    }}>
                                                        <X size={24} />
                                                    </button>

                                                    <div className="modal-body-v2">
                                                        <div className="modal-left-v2">
                                                            <div className="modal-cover-wrapper">
                                                                <img
                                                                    src={selectedBookDetails.image || "/book-covers/defaultCover.png"}
                                                                    alt={selectedBookDetails.title}
                                                                    onError={(e) => { e.target.src = "/book-covers/defaultCover.png"; }}
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="modal-right-v2">
                                                            <div className="modal-scroll-content">
                                                                <div className="modal-header-v2">
                                                                    <div className="modal-badges-v2">
                                                                        <span className="badge-v2 genre">{selectedBookDetails.subject}</span>
                                                                        <span className="badge-v2 copies">Available Copies: {selectedBookDetails.availableCopies}</span>
                                                                        <span className={`badge-v2 status ${selectedBookDetails.availableCopies > 0 ? 'available' : 'unavailable'}`}>
                                                                            {selectedBookDetails.availableCopies > 0 ? 'Available' : 'Currently Unavailable'}
                                                                        </span>
                                                                    </div>
                                                                    <h1>{selectedBookDetails.title}</h1>
                                                                    <div className="modal-meta-v2">
                                                                        <span><User size={18} /> {selectedBookDetails.author}</span>
                                                                        {selectedBookDetails.availableCopies === 0 && (
                                                                            <span className="available-date-v2">
                                                                                <Calendar size={18} /> Available After: {formatDate(selectedBookDetails.nextAvailableDate)}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <div className="modal-info-grid-v2">
                                                                    <div className="info-item-v2">
                                                                        <div className="info-icon"><Building size={20} /></div>
                                                                        <div className="info-text">
                                                                            <label>Publisher</label>
                                                                            <p>{selectedBookDetails.publisher || "N/A"}</p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="info-item-v2">
                                                                        <div className="info-icon"><BookOpen size={20} /></div>
                                                                        <div className="info-text">
                                                                            <label>Availability</label>
                                                                            <p className={selectedBookDetails.availableCopies > 0 ? "success" : "danger"}>
                                                                                {selectedBookDetails.availableCopies > 0 ? "Ready to Borrow" : "Currently Out"}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="info-item-v2">
                                                                        <div className="info-icon"><ShoppingCart size={20} /></div>
                                                                        <div className="info-text">
                                                                            <label>Inventory</label>
                                                                            <p>{selectedBookDetails.availableCopies} Copies Left</p>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="modal-description-v2">
                                                                    <h3>About the Book</h3>
                                                                    <div className="description-text">
                                                                        {selectedBookDetails.description}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="modal-footer-v2">
                                                                <button
                                                                    className={`request-action-btn ${selectedBookDetails.availableCopies === 0 ? 'disabled' : ''}`}
                                                                    disabled={selectedBookDetails.availableCopies === 0}
                                                                    onClick={() => handleRequest(selectedBookDetails._id)}
                                                                >
                                                                    {selectedBookDetails.availableCopies > 0 ? "Request to Borrow Now" : "Currently Unavailable"}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                            {totalPages > 1 && (
                                <div className="pagination-v2">
                                    <button 
                                        disabled={page === 1} 
                                        onClick={() => setPage(p => p - 1)}
                                        className="pag-btn"
                                    >
                                        Previous
                                    </button>
                                    <div className="page-numbers">
                                                {getPaginationNumbers().map((num, index) => (
                                                    num === '...' ? (
                                                        <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                                                            ...
                                                        </span>
                                                    ) : (
                                                        <button 
                                                        key={num}
                                                        onClick={() => setPage(num)}
                                                        className={`page-num ${page === num ? 'active' : ''}`}
                                                    >
                                                        {num}
                                                    </button>
                                                )
                                        ))}
                                    </div>
                                    <button 
                                        disabled={page === totalPages} 
                                        onClick={() => setPage(p => p + 1)}
                                        className="pag-btn"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="sidebar">
                    <div className="sidebar-card">
                        <h3>Active Fines & Fines</h3>
                        <div className="request-list">
                            {requests.filter(r => r.status === 'Approved').length === 0 ? <p className="empty">No active Fines</p> : (
                                requests.filter(r => r.status === 'Approved').map(req => (
                                    <div key={req._id} className={`request-item ${req.fine > 0 ? 'overdue-item' : 'active-item'}`}>
                                        <div className="req-info">
                                            <strong>{req.book?.bookName || req.book?.Title || 'N/A'}</strong>
                                            <div className="req-dates">
                                                <span>Due: {new Date(req.returnDate).toLocaleDateString()}</span>
                                                <span className={`fine-tag ${req.fine > 0 ? 'danger' : 'success'}`}>
                                                    Fine: ₹{req.fine}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="sidebar-card">
                        <h3>Recent Requests</h3>
                        <div className="request-list">
                            {requests.filter(r => r.status !== 'Approved').length === 0 ? <p className="empty">No recent requests</p> : (
                                requests.filter(r => r.status !== 'Approved').slice(0, 5).map(req => (
                                    <div key={req._id} className="request-item">
                                        <div className="req-info">
                                            <strong>{req.book?.bookName || req.book?.Title || 'N/A'}</strong>
                                            <span>{new Date(req.requestDate).toLocaleDateString()}</span>
                                        </div>
                                        <span className={`status-tag ${req.status.toLowerCase()}`}>
                                            {req.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="sidebar-card notification-card">
                        <h3>Notifications</h3>
                        <div className="notif-list">
                            {notifications.length === 0 ? <p className="empty">No new alerts</p> : (
                                notifications.slice(-5).reverse().map((n, i) => (
                                    <div key={i} className={`notif-item ${n.read ? 'read' : 'unread'}`}>
                                        <div className="notif-icon"><Info size={14} /></div>
                                        <p>{n.message}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default StudentDashboard;
