import axios from "axios";
import React, { useEffect, useState } from "react";
import { Trash2, ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";
import "../../Assets/css/cart.css";

const Cart = ({ user }) => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/booksInCart/${user.username}`
      );
      setData(response.data.books || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const proceedCheckout = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/checkout`, { username: user.username });
      toast.success("Checkout successful!");
      window.location.href = "/home";
    } catch (error) {
      toast.error("Checkout failed");
    }
  };

  const removeFromCart = async (isbn) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/removeFromCart`, { 
        username: user.username, 
        isbn 
      });
      toast.info("Removed from cart");
      fetchData();
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (isLoading) return <div className="loader">Loading your cart...</div>;

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1><ShoppingBag /> Your Cart</h1>
        {data.length > 0 && (
          <button className="add-btn-v2" onClick={proceedCheckout}>
            Proceed to Checkout
          </button>
        )}
      </div>

      {data.length === 0 ? (
        <div className="empty-cart">
          <img
            style={{ width: "200px" }}
            src="https://raw.githubusercontent.com/AnuragRoshan/images/2da16323d0b50258ee4a9f8ffe0ec96bf73ed0b9/undraw_happy_music_g6wc.svg"
            alt="empty cart"
          />
          <h2>Your cart is empty. Add some books to get started!</h2>
        </div>
      ) : (
        <div className="cart-items">
          {data.map((book, i) => (
            <div key={i} className="cart-item">
              <img
                className="cart-item-img"
                src="https://covers.openlibrary.org/b/isbn/1933988746-L.jpg"
                alt={book.Title}
              />
              <div className="cart-item-info">
                <h3>{book.Title}</h3>
                <p>by {book.Author}</p>
                <p>ISBN: {book.ISBN}</p>
              </div>
              <button 
                className="remove-cart-btn" 
                onClick={() => removeFromCart(book.ISBN)}
                title="Remove from cart"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Cart;
