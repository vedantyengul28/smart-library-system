import axios from "axios";
import React, { useEffect, useState } from "react";
import { Clock, CheckCircle, XCircle, BookOpen } from "lucide-react";
import { toast } from "react-toastify";
import "../../Assets/css/cart.css";

const Cart = ({ user }) => {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRequests = async () => {
    try {
      console.log('=== Fetching Student Requests ===');
      setError(null);

      // Fetch ONLY Requests Data
      const requestsRes = await axios.get('https://smart-library-system-bhoy.onrender.com/requests/student');
      console.log('Student Requests from server:', requestsRes.data);
      setRequests(requestsRes.data || []);

    } catch (error) {
      console.error('Error fetching requests:', error);
      setError(error.response?.data?.msg || error.message);
      toast.error('Failed to load your requests');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'approved': return 'status-approved';
      case 'rejected': return 'status-rejected';
      case 'pending': return 'status-pending';
      default: return '';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'approved': return <CheckCircle size={16} />;
      case 'rejected': return <XCircle size={16} />;
      case 'pending': return <Clock size={16} />;
      default: return null;
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  if (isLoading) return <div className="loader">Loading your requests...</div>;

  if (error) return <div className="error-container">Error loading requests: {error}</div>;

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1><BookOpen /> My Requests</h1>
      </div>

      {/* Book Requests Section ONLY */}
      <div className="requests-section">
        {requests.length === 0 ? (
          <div className="empty-requests">
            <p>You haven't made any book requests yet.</p>
          </div>
        ) : (
            <div className="requests-list">
              {requests.map((req) => (
                <div key={req._id} className="request-card-v2">
                  <div className="request-info-v2">
                    <img 
                    src={req.book?.image || "/book-covers/defaultCover.png"}
                    alt="Book Cover"
                    className="request-book-cover"
                    onError={(e) => { e.target.src = "/book-covers/defaultCover.png" }}
                  />
                  <div className="book-main-info">
                    <h3>{req.book?.bookName || req.book?.Title || "Unknown Book"}</h3>
                    <p className="author">by {req.book?.author || req.book?.Author || "Unknown Author"}</p>
                    <div className="request-meta">
                      <span className="req-date">Requested on: {formatDate(req.requestDate || req.createdAt)}</span>
                      {req.approvalDate && (
                        <span className="req-date">Updated on: {formatDate(req.approvalDate)}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="request-status-v2">
                  <div className={`status-badge-v2 ${getStatusBadgeClass(req.status)}`}>
                    {getStatusIcon(req.status)}
                    <span>{req.status}</span>
                  </div>
                  {req.status === 'Approved' && (
                    <p className="status-msg success">Ready for Collection</p>
                  )}
                  {req.status === 'Rejected' && (
                    <p className="status-msg danger">Request Declined by Librarian</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
