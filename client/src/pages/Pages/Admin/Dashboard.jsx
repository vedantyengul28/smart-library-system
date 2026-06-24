import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Book, BookOpen, TrendingUp, Plus,Bell, Trash2, Edit, PieChart, BarChart, QrCode, Download, Sun, Moon, Star } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { toast } from 'react-toastify';
import { QRCodeSVG } from 'qrcode.react';
import '../Student/Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalBooks: 0, totalUsers: 0, issuedBooks: 0, availableBooks: 0, overdueBooks: 0 });
    const [books, setBooks] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [showQR, setShowQR] = useState(null);
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        fetchStats();
        fetchBooks();
        fetchUsers();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await axios.get('https://smart-library-system-bhoy.onrender.com/admin-stats');
            setStats(res.data);
        } catch (err) {
            toast.error("Error fetching stats");
        }
    };

    const fetchBooks = async () => {
        try {
            const res = await axios.get('https://smart-library-system-bhoy.onrender.com/allBook?limit=100');
            setBooks(res.data.books);
        } catch (err) {
            toast.error("Error fetching books");
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get('https://smart-library-system-bhoy.onrender.com/allUser');
            setUsers(res.data);
        } catch (err) {
            toast.error("Error fetching users");
        }
    };

    const exportToCSV = (data, filename) => {
        if (!data || data.length === 0) return;
        const csvContent = "data:text/csv;charset=utf-8," 
            + Object.keys(data[0]).join(",") + "\n"
            + data.map(row => Object.values(row).join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
    };

    const barData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'Books Issued',
            data: [12, 19, 3, 5, 2, 3],
            backgroundColor: '#4f46e5',
        }]
    };

    const pieData = {
        labels: ['Available', 'Issued', 'Overdue'],
        datasets: [{
            data: [stats.availableBooks, stats.issuedBooks, stats.overdueBooks],
            backgroundColor: ['#10b981', '#4f46e5', '#ef4444'],
        }]
    };

    const mostBorrowed = books.sort((a, b) => (b.BorrowCount || 0) - (a.BorrowCount || 0)).slice(0, 5);

    return (
        <div className={`admin-dashboard-v2 ${isDark ? 'dark-mode' : ''}`}>
            <div className="dashboard-header-v2">
                <div className="header-info">
                    <h1>Admin Command Center 🚀</h1>
                    <p>System-wide control of ENTC Smart Library System.</p>
                </div>
                <div className="header-actions">
                    <button className="icon-btn" onClick={() => setIsDark(!isDark)}>
                        {isDark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <button className="add-btn-v2" onClick={() => exportToCSV(books, "library_books.csv")}>
                        <Download size={18} /> Export CSV
                    </button>
                    <button className="add-btn-v2 secondary"><Plus size={18} /> New Book</button>
                </div>
            </div>

            {showQR && (
                <div className="qr-overlay" onClick={() => setShowQR(null)}>
                    <div className="qr-modal" onClick={e => e.stopPropagation()}>
                        <h3>Book QR Code</h3>
                        <QRCodeSVG value={showQR.BibNum} size={200} />
                        <p>{showQR.Title}</p>
                        <button onClick={() => setShowQR(null)}>Close</button>
                    </div>
                </div>
            )}

            <div className="stats-grid-v2">
                <div className="stat-card-v2 primary">
                    <div className="stat-icon"><Book size={24} /></div>
                    <div className="stat-info">
                        <h3>Total Books</h3>
                        <p className="stat-value">{stats.totalBooks}</p>
                    </div>
                </div>
                <div className="stat-card-v2 green">
                    <div className="stat-icon"><Users size={24} /></div>
                    <div className="stat-info">
                        <h3>Users</h3>
                        <p className="stat-value">{stats.totalUsers}</p>
                    </div>
                </div>
                <div className="stat-card-v2 yellow">
                    <div className="stat-icon"><BookOpen size={24} /></div>
                    <div className="stat-info">
                        <h3>Active Fines</h3>
                        <p className="stat-value">{stats.issuedBooks}</p>
                    </div>
                </div>
                <div className="stat-card-v2 purple">
                    <div className="stat-icon"><TrendingUp size={24} /></div>
                    <div className="stat-info">
                        <h3>Availability</h3>
                        <p className="stat-value">{Math.round(((stats.totalBooks - stats.issuedBooks) / stats.totalBooks) * 100) || 0}%</p>
                    </div>
                </div>
            </div>

            <div className="admin-tabs">
                <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>Analytics Overview</button>
                <button className={activeTab === 'books' ? 'active' : ''} onClick={() => setActiveTab('books')}>Book Inventory</button>
                <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>User Management</button>
            </div>

            <div className="tab-container-v2">
                {activeTab === 'overview' && (
                    <div className="analytics-grid">
                        <div className="analytics-card">
                            <h3><PieChart size={18} /> Inventory Status</h3>
                            <div style={{ height: '250px', display: 'flex', justifyContent: 'center' }}>
                                <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                            </div>
                        </div>
                        <div className="analytics-card">
                            <h3><BarChart size={18} /> Borrowing Trends</h3>
                            <div style={{ height: '250px' }}>
                                <Bar data={barData} options={{ maintainAspectRatio: false }} />
                            </div>
                        </div>
                        <div className="analytics-card full-width">
                            <h3><Star size={18} /> Most Borrowed Books</h3>
                            <div className="list-v2">
                                {mostBorrowed.map((b, i) => (
                                    <div key={b._id} className="list-item-v2">
                                        <span>{i+1}. {b.bookName || b.Title}</span>
                                        <strong>{b.BorrowCount || 0} Fines</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'books' && (
                    <div className="table-wrapper-v2">
                        <table>
                            <thead>
                                <tr>
                                    <th>#SR</th>
                                    <th>Book Name</th>
                                    <th>Author</th>
                                    <th>Publisher</th>
                                    <th>Stock</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {books.map(book => (
                                    <tr key={book._id}>
                                        <td>{book.srNo || book.BibNum || 'N/A'}</td>
                                        <td>{book.bookName || book.Title}</td>
                                        <td>{book.author || book.Author}</td>
                                        <td>{book.publisher || book.Publisher || 'N/A'}</td>
                                        <td>{book.ItemCount}</td>
                                        <td><span className={`status-pill ${book.Status.toLowerCase().replace(' ', '-')}`}>{book.Status}</span></td>
                                        <td className="actions-cell">
                                            <button className="icon-btn" onClick={() => setShowQR(book)}><QrCode size={16} /></button>
                                            <button className="icon-btn"><Edit size={16} /></button>
                                            <button className="icon-btn danger"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="table-wrapper-v2">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Unique ID</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id}>
                                        <td>{u.name}</td>
                                        <td>{u.username}</td>
                                        <td><span className={`role-tag ${u.userType}`}>{u.userType.toUpperCase()}</span></td>
                                        <td>{u.uniqueId}</td>
                                        <td className="actions-cell">
                                            <button className="icon-btn"><Edit size={16} /></button>
                                            <button className="icon-btn danger"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;


