import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, CheckCircle, XCircle, Clock, Search, Book, Camera } from 'lucide-react';
import { toast } from 'react-toastify';
import '../Student/Dashboard.css';
import QRScanner from '../../Components/QRScanner';

const LibrarianDashboard = () => {
    const [requests, setRequests] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [overdue, setOverdue] = useState([]);
    const [activeTab, setActiveTab] = useState('requests');
    const [loading, setLoading] = useState(true);
    const [showScanner, setShowScanner] = useState(false);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'requests') {
                const res = await axios.get('https://smart-library-system-bhoy.onrender.com/requests/all');
                setRequests(res.data);
            } else if (activeTab === 'issued') {
                const res = await axios.get('https://smart-library-system-bhoy.onrender.com/transactions/all');
                setTransactions(res.data);
            } else if (activeTab === 'overdue') {
                const res = await axios.get('https://smart-library-system-bhoy.onrender.com/transactions/overdue');
                setOverdue(res.data);
            }
        } catch (err) {
            toast.error("Error fetching data");
        } finally {
            setLoading(false);
        }
    };

    const handleScan = async (scannedData) => {
        // Logic to handle scanned QR code (book BibNum or ID)
        setShowScanner(false);
        toast.info(`Scanned Book: ${scannedData}. Use search to find specific transaction.`);
    };

    const handleStatusUpdate = async (requestId, status, remarks) => {
        try {
            console.log("Updating request:", requestId, status, remarks);
            await axios.post('https://smart-library-system-bhoy.onrender.com/requests/update', { requestId, status, remarks });
            toast.success(`Request ${status.toLowerCase()} successfully`);
            
            // Refresh the list immediately
            setRequests(prev => prev.map(req => 
                req._id === requestId ? { ...req, status: status, remarks: remarks } : req
            ));
            
            fetchData();
        } catch (err) {
            console.error("Update status error:", err);
            toast.error(err.response?.data?.msg || "Error updating status");
        }
    };

    const handleIssueBook = async (userId, bookId, requestId) => {
        try {
            await axios.post('https://smart-library-system-bhoy.onrender.com/issueBook', { userId, bookId });
            await axios.post('https://smart-library-system-bhoy.onrender.com/requests/update', { requestId, status: 'Completed', remarks: 'Book issued' });
            toast.success("Book issued successfully");
            fetchData();
        } catch (err) {
            toast.error("Error issuing book");
        }
    };

    const handleReturnBook = async (transactionId) => {
        try {
            const res = await axios.post('https://smart-library-system-bhoy.onrender.com/returnBook', { transactionId });
            toast.success("Book returned successfully");
            if (res.data.fine > 0) toast.info(`Late fine: ₹${res.data.fine}`);
            fetchData();
        } catch (err) {
            toast.error("Error returning book");
        }
    };

    return (
        <div className="librarian-dashboard">
            <div className="dashboard-header-v2">
                <div className="header-info">
                    <h1>Librarian Dashboard</h1>
                    <p>Manage book requests, issuance, and returns for the ENTC Department.</p>
                </div>
                <div className="header-actions">
                    <button className="add-btn-v2" onClick={() => setShowScanner(true)}>
                        <Camera size={18} /> Scan QR
                    </button>
                </div>
            </div>

            {showScanner && <QRScanner onScan={handleScan} onClose={() => setShowScanner(false)} />}

            <div className="tab-navigation">
                <button className={activeTab === 'requests' ? 'active' : ''} onClick={() => setActiveTab('requests')}>
                    <BookOpen size={18} /> Book Requests ({requests.length})
                </button>
                <button className={activeTab === 'issued' ? 'active' : ''} onClick={() => setActiveTab('issued')}>
                    <Book size={18} /> Issued Books ({transactions.filter(t => t.status === 'Issued').length})
                </button>
                <button className={activeTab === 'overdue' ? 'active' : ''} onClick={() => setActiveTab('overdue')}>
                    <Clock size={18} /> Overdue ({overdue.length})
                </button>
            </div>

            <div className="tab-content-v2">
                {loading ? <div className="loader">Loading...</div> : (
                    activeTab === 'requests' ? (
                        <div className="request-table-v2">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Book Name</th>
                                        <th>Status</th>
                                        <th>Issue Date</th>
                                        <th>Return Date</th>
                                        <th>Fine</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map(req => (
                                        <tr key={req._id} className={req.fine > 0 ? 'overdue-row' : ''}>
                                            <td>
                                                <div className="student-cell">
                                                    <strong>{req.student.name}</strong>
                                                    <span>{req.student.uniqueId}</span>
                                                </div>
                                            </td>
                                            <td>{req.book?.bookName || req.book?.Title || 'N/A'}</td>
                                            <td><span className={`status-tag ${req.status.toLowerCase()}`}>{req.status}</span></td>
                                            <td>{req.issueDate ? new Date(req.issueDate).toLocaleDateString() : 'N/A'}</td>
                                            <td>{req.returnDate ? new Date(req.returnDate).toLocaleDateString() : 'N/A'}</td>
                                            <td>
                                                <span className={`fine-badge ${req.fine > 0 ? 'danger' : 'success'}`}>
                                                    ₹{req.fine || 0}
                                                </span>
                                            </td>
                                            <td className="actions-cell">
                                                {req.status === 'Pending' && (
                                                    <div className="btn-group">
                                                        <button className="approve-btn" title="Approve" onClick={() => handleStatusUpdate(req._id, 'Approved', 'Ready for collection')}>
                                                            <CheckCircle size={16} />
                                                        </button>
                                                        <button className="reject-btn" title="Reject" onClick={() => handleStatusUpdate(req._id, 'Rejected', 'Out of stock')}>
                                                            <XCircle size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                                {req.status === 'Approved' && (
                                                    <button className="issue-btn" onClick={() => handleIssueBook(req.student._id, req.book._id, req._id)}>
                                                        <BookOpen size={16} /> Issue
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="transaction-table-v2">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Book Title</th>
                                        <th>Issue Date</th>
                                        <th>Due Date</th>
                                        <th>Fine</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(activeTab === 'issued' ? transactions : overdue).map(t => (
                                        <tr key={t._id} className={t.fine > 0 ? 'overdue-row' : ''}>
                                            <td>
                                                <div className="student-cell">
                                                    <strong>{t.user?.name || 'N/A'}</strong>
                                                    <span>{t.user?.uniqueId || 'N/A'}</span>
                                                </div>
                                            </td>
                                            <td>{t.book?.bookName || t.book?.Title || 'N/A'}</td>
                                            <td>{new Date(t.issueDate).toLocaleDateString()}</td>
                                            <td>{new Date(t.dueDate).toLocaleDateString()}</td>
                                            <td>
                                                <span className={`fine-badge ${t.fine > 0 ? 'danger' : 'success'}`}>
                                                    ₹{t.fine || 0}
                                                </span>
                                            </td>
                                            <td><span className={`status-tag ${t.status.toLowerCase()}`}>{t.status}</span></td>
                                            <td>
                                                {t.status === 'Issued' && (
                                                    <button className="return-btn-v2" onClick={() => handleReturnBook(t._id)}>
                                                        Return
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default LibrarianDashboard;
