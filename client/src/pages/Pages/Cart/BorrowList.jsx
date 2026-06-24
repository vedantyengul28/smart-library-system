import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const BorrowList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await axios.get("https://smart-library-system-bhoy.onrender.com/borrowedBooks");
      setData(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReturn = async (uniqueId, isbn) => {
    try {
      const res = await axios.post('https://smart-library-system-bhoy.onrender.com/returnBooks', { uniqueId, isbn });
      toast.success(res.data.msg);
      if (res.data.fine > 0) {
        toast.info(`Late fine calculated: ₹${res.data.fine}`);
      }
      fetchData();
    } catch (err) {
      toast.error("Error returning book");
    }
  };

  if (loading) return <div className="loader">Loading...</div>;

  return (
    <div className="borrow-list-container">
      {data.length > 0 ? (
        <table className="modern-table">
          <thead>
            <tr>
              <th>Borrower</th>
              <th>UID</th>
              <th>Book Title</th>
              <th>ISBN</th>
              <th>Issued Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i}>
                <td>{d.borrower}</td>
                <td>{d.uid}</td>
                <td>{d.title}</td>
                <td>{d.isbn}</td>
                <td>{new Date(d.takenDate).toLocaleDateString()}</td>
                <td>
                  <button 
                    className="return-btn" 
                    onClick={() => handleReturn(d.uid, d.isbn)}
                  >
                    Return Book
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">No books are currently borrowed.</div>
      )}
    </div>
  );
};

export default BorrowList;
