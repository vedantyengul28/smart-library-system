import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Search, Filter, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import "./Lists.css";

const Lists = ({ user }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [selectedBooks, setSelectedBooks] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/allBook`, {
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
      await axios.post(`${import.meta.env.VITE_API_URL}/addToCart`, {
        username: user.username,
        books: selectedBooks
      });
      toast.success("Added to cart!");
      setSelectedBooks([]);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Error adding to cart");
    }
  };

  const toggleSelect = (isbn) => {
    setSelectedBooks(prev => 
      prev.includes(isbn) ? prev.filter(i => i !== isbn) : [...prev, isbn]
    );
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
              onClick={() => toggleSelect(book.ISBN)}
            >
              <div className="book-info">
                <span className="genre-tag">{book.Genre}</span>
                <h3>{book.Title}</h3>
                <p className="author">by {book.Author}</p>
                <div className="book-footer">
                  <span className="status">{book.ItemCount > 0 ? `${book.ItemCount} available` : 'Out of Stock'}</span>
                  <input 
                    type="checkbox" 
                    checked={selectedBooks.includes(book.ISBN)}
                    readOnly
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
