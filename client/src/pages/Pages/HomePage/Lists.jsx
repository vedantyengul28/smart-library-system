import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Search, Filter, ShoppingCart, ChevronLeft, ChevronRight, X, BookOpen, User, Building, Calendar, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import "./Lists.css";

const Lists = ({ user }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [selectedBookDetails, setSelectedBookDetails] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`https://smart-library-system-bhoy.onrender.com/allBook`, {
        params: { page, search, genre, limit: 8 }
      });
      setBooks(res.data.books);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error("Error fetching books");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchData, 500);
    return () => clearTimeout(timer);
  }, [page, search, genre]);

  const handleAddToCart = async () => {
    if (selectedBooks.length === 0) {
      toast.warn("Please select at least one book");
      return;
    }
    try {
      await axios.post(`https://smart-library-system-bhoy.onrender.com/addToCart`, {
        username: user.username,
        books: selectedBooks
      });
      toast.success("Added to cart!");
      setSelectedBooks([]);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Error adding to cart");
    }
  };

  const handleRequest = async (e, bookId) => {
    e.stopPropagation();
    try {
      const res = await axios.post(`https://smart-library-system-bhoy.onrender.com/request`, { bookId });
      toast.success(res.data.msg || "Book requested successfully!");
      if (selectedBookDetails) closeBookDetails();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Request failed");
    }
  };

  const openBookDetails = (book) => {
    setSelectedBookDetails(book);
    document.body.style.overflow = 'hidden';
  };

  const closeBookDetails = () => {
    setSelectedBookDetails(null);
    document.body.style.overflow = 'unset';
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const options = { month: 'long', day: 'numeric', year: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="books-explorer">
      <div className="explorer-header">
        <div className="search-bar">
          <Search size={20} />
          <input 
            type="text" 
            placeholder="Search by title or author..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <Filter size={20} />
          <select value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="">All Genres</option>
            <option value="Signal Processing">Signal Processing</option>
            <option value="Electronics">Electronics</option>
            <option value="Telecommunication">Telecommunication</option>
            <option value="VLSI">VLSI</option>
            <option value="Embedded Systems">Embedded Systems</option>
            <option value="Data Mining">Data Mining</option>
            <option value="Database">Database</option>
            <option value="Machine Learning">Machine Learning</option>
          </select>
        </div>
        <button className="cart-action-btn" onClick={handleAddToCart}>
          <ShoppingCart size={20} />
          Add to Cart ({selectedBooks.length})
        </button>
      </div>

      {loading ? (
        <div className="loader">Loading books...</div>
      ) : (
        <div className="books-grid">
          {books.map(book => (
            <div 
              key={book.ISBN} 
              className={`book-card ${selectedBooks.includes(book.ISBN) ? 'selected' : ''}`}
              onClick={() => openBookDetails(book)}
            >
              <div className="book-card-inner">
                <div className="book-image">
                  <img 
                    src={book.image || "/book-covers/defaultCover.png"} 
                    alt={book.title}
                    onError={(e) => { e.target.src = "/book-covers/defaultCover.png"; }}
                  />
                  <span className="genre-tag">{book.subject || book.Genre}</span>
                </div>
                <div className="book-info">
                  <h3>{book.title || book.Title}</h3>
                  <p className="author">by {book.author || book.Author}</p>
                  <p className="description-preview">{book.description}</p>
                  <div className="book-footer">
                    <div className="availability-status">
                      <span className="badge copies">Available Copies: {book.availableCopies}</span>
                      {book.availableCopies > 0 ? (
                        <span className="badge available">Status: Available</span>
                      ) : (
                        <div className="unavailable-info">
                          <span className="badge unavailable">Status: Currently Unavailable</span>
                          <p className="next-available"><Calendar size={14} /> Available After: {formatDate(book.nextAvailableDate)}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book Details Modal */}
      <AnimatePresence>
        {selectedBookDetails && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay" 
            onClick={closeBookDetails}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="book-modal-v2" 
              onClick={e => e.stopPropagation()}
            >
              <button className="close-modal-v2" onClick={closeBookDetails}>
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
                        <span className="badge-v2 genre">{selectedBookDetails.subject || selectedBookDetails.Genre}</span>
                        <span className="badge-v2 copies">Available Copies: {selectedBookDetails.availableCopies}</span>
                        <span className={`badge-v2 status ${selectedBookDetails.availableCopies > 0 ? 'available' : 'unavailable'}`}>
                          {selectedBookDetails.availableCopies > 0 ? 'Available' : 'Currently Unavailable'}
                        </span>
                      </div>
                      <h1>{selectedBookDetails.title || selectedBookDetails.Title}</h1>
                      <div className="modal-meta-v2">
                        <span><User size={18} /> {selectedBookDetails.author || selectedBookDetails.Author}</span>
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
                        <div className="info-icon"><Info size={20} /></div>
                        <div className="info-text">
                          <label>ISBN</label>
                          <p>{selectedBookDetails.ISBN || "N/A"}</p>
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
                      onClick={(e) => handleRequest(e, selectedBookDetails._id)}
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

      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>
          <ChevronLeft size={20} /> Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
          Next <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default Lists;
