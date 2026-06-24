import React, { useState, useEffect } from "react";
import "../../Assets/css/profile.css";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Profile = ({ user }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await axios.get(`https://smart-library-system-bhoy.onrender.com/userDetail/${user.uniqueId}`);
      setUserData(res.data);
    } catch (err) {
      toast.error("Error fetching user data");
    }
  };

  if (!userData) return <div>Loading...</div>;

  return (
    <div className="profile-container">
      <div className="profile-sidebar">
        <img src={`https://api.multiavatar.com/${userData.name}.png`} alt="avatar" />
        <h2>{userData.name}</h2>
        <p>{userData.userType.toUpperCase()}</p>
        <div className="profile-nav">
          <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>Profile Details</button>
          <button className={activeTab === 'borrowed' ? 'active' : ''} onClick={() => setActiveTab('borrowed')}>Borrowed Books</button>
          <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}>History</button>
        </div>
      </div>

      <div className="profile-content">
        {activeTab === 'profile' && (
          <div className="details-card">
            <h3>Profile Information</h3>
            <div className="info-group">
              <label>Full Name</label>
              <p>{userData.name}</p>
            </div>
            <div className="info-group">
              <label>Email</label>
              <p>{userData.username}</p>
            </div>
            <div className="info-group">
              <label>Phone</label>
              <p>{userData.phone}</p>
            </div>
            <div className="info-group">
              <label>UID</label>
              <p>{userData.uniqueId}</p>
            </div>
          </div>
        )}

        {activeTab === 'borrowed' && (
          <div className="borrowed-card">
            <h3>Currently Borrowed</h3>
            {userData.borrowed.length === 0 ? <p>No books borrowed.</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Issued Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {userData.borrowed.map((book, i) => (
                    <tr key={i}>
                      <td>{book.title || book.isbn}</td>
                      <td>{new Date(book.takenDate).toLocaleDateString()}</td>
                      <td>{new Date(book.dueDate).toLocaleDateString()}</td>
                      <td className={new Date() > new Date(book.dueDate) ? 'overdue' : 'on-time'}>
                        {new Date() > new Date(book.dueDate) ? 'Overdue' : 'Issued'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-card">
            <h3>Borrowing History</h3>
            {userData.history.length === 0 ? <p>No history found.</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Issued</th>
                    <th>Returned</th>
                    <th>Fine Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {userData.history.map((h, i) => (
                    <tr key={i}>
                      <td>{h.title || h.isbn}</td>
                      <td>{new Date(h.takenDate).toLocaleDateString()}</td>
                      <td>{new Date(h.returnDate).toLocaleDateString()}</td>
                      <td>₹{h.finePaid}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
