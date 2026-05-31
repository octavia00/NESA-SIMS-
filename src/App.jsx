import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
axios.defaults.baseURL = API_BASE_URL;
axios.defaults.headers.post['Content-Type'] = 'application/json';

// --- Components ---

// 1. Login Component
const Login = ({ setToken }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/login', { username, password });
            localStorage.setItem('token', res.data.token);
            setToken(res.data.token);
            navigate('/spare-parts');
        } catch (err) {
            if (err.request && !err.response) {
                alert('Login failed: Unable to connect to the backend. Make sure the backend server is running at ' + API_BASE_URL);
            } else {
                alert('Login failed: ' + (err.response?.data?.message || 'Invalid credentials'));
            }
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-100">
            <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md w-96">
                <h2 className="text-2xl mb-4 font-bold text-center">SIMS Login</h2>
                <input 
                    className="w-full mb-4 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="Username" 
                    value={username}
                    onChange={e => setUsername(e.target.value)} 
                />
                <input 
                    className="w-full mb-4 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    type="password" 
                    placeholder="Password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)} 
                />
                <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition">
                    Login
                </button>
                <p className="mt-4 text-center">
                    Don't have an account? <Link to="/signup" className="text-blue-600 underline">Sign up</Link>
                </p>
            </form>
        </div>
    );
};

// Signup Component
const Signup = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/signup', { username, password });
            alert('Account created. Please login.');
            navigate('/login');
        } catch (err) {
            if (err.request && !err.response) {
                alert('Signup failed: Unable to connect to the backend. Make sure the backend server is running at ' + API_BASE_URL);
            } else {
                alert('Signup failed: ' + (err.response?.data?.message || err.message));
            }
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-100">
            <form onSubmit={handleSignup} className="bg-white p-8 rounded shadow-md w-96">
                <h2 className="text-2xl mb-4 font-bold text-center">Create Account</h2>
                <input 
                    className="w-full mb-4 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="Username" 
                    value={username}
                    onChange={e => setUsername(e.target.value)} 
                    required
                />
                <input 
                    className="w-full mb-4 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    type="password" 
                    placeholder="Password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)} 
                    required
                />
                <button className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 transition">
                    Sign Up
                </button>
            </form>
        </div>
    );
};

// 2. Protected Route Wrapper
const ProtectedRoute = ({ children, token }) => {
    if (!token) return <Navigate to="/login" />;
    return <>{children}</>;
};

// 3. Spare Parts Component
const SpareParts = () => {
    const [parts, setParts] = useState([]);
    const [formData, setFormData] = useState({ name: '', category: '', quantity: 0, unit_price: 0 });

    useEffect(() => {
        fetchParts();
    }, []);

    const fetchParts = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/spare-parts', { headers: { Authorization: `Bearer ${token}` } });
            setParts(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/spare-parts', formData, { headers: { Authorization: `Bearer ${token}` } });
            alert('Spare Part Added');
            fetchParts();
        } catch (err) { console.error(err); }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Manage Spare Parts</h2>
            <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input placeholder="Name" className="border p-2 rounded" onChange={e => setFormData({...formData, name: e.target.value})} required />
                    <input placeholder="Category" className="border p-2 rounded" onChange={e => setFormData({...formData, category: e.target.value})} />
                    <input type="number" placeholder="Quantity" className="border p-2 rounded" onChange={e => setFormData({...formData, quantity: e.target.value})} required />
                    <input type="number" placeholder="Unit Price" className="border p-2 rounded" onChange={e => setFormData({...formData, unit_price: e.target.value})} required />
                </div>
                <button type="submit" className="mt-4 bg-green-600 text-white px-4 py-2 rounded">Add Part</button>
            </form>
            <table className="w-full bg-white shadow rounded">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="p-2 text-left">Name</th>
                        <th className="p-2 text-left">Category</th>
                        <th className="p-2 text-left">Qty</th>
                        <th className="p-2 text-left">Price</th>
                    </tr>
                </thead>
                <tbody>
                    {parts.map(p => (
                        <tr key={p.id} className="border-t">
                            <td className="p-2">{p.name}</td>
                            <td className="p-2">{p.category}</td>
                            <td className="p-2">{p.quantity}</td>
                            <td className="p-2">${p.unit_price}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// 4. Stock In Component
const StockIn = () => {
    const [parts, setParts] = useState([]);
    // FIX: Use  to get the string, not the array
    const [formData, setFormData] = useState({ spare_part_id: '', stock_in_quantity: '', stock_in_date: new Date().toISOString().split('T')[0] });

    useEffect(() => {
        const token = localStorage.getItem('token');
        axios.get('/spare-parts', { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setParts(res.data));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/stock-in', formData, { headers: { Authorization: `Bearer ${token}` } });
            alert('Stock In Recorded');
            setFormData({ ...formData, stock_in_quantity: '' });
        } catch (err) { console.error(err); alert('Error recording stock'); }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Record Stock In</h2>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow max-w-lg">
                <select className="w-full border p-2 rounded mb-4" 
                    onChange={e => setFormData({...formData, spare_part_id: e.target.value})} required>
                    <option value="">Select Spare Part</option>
                    {parts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input type="number" placeholder="Quantity In" className="w-full border p-2 rounded mb-4" 
                    onChange={e => setFormData({...formData, stock_in_quantity: e.target.value})} required />
                <input type="date" className="w-full border p-2 rounded mb-4" 
                    value={formData.stock_in_date} onChange={e => setFormData({...formData, stock_in_date: e.target.value})} required />
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded">Save Stock In</button>
            </form>
        </div>
    );
};

// 5. Stock Out Component
const StockOut = () => {
    const [parts, setParts] = useState([]);
    // FIX: Use  to get the string, not the array
    const [formData, setFormData] = useState({ spare_part_id: '', stock_out_quantity: '', stock_out_unit_price: '', stock_out_date: new Date().toISOString().split('T')[0] });

    useEffect(() => {
        const token = localStorage.getItem('token');
        axios.get('/spare-parts', { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setParts(res.data));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/stock-out', formData, { headers: { Authorization: `Bearer ${token}` } });
            alert('Stock Out Recorded');
            setFormData({ ...formData, stock_out_quantity: '' });
        } catch (err) { console.error(err); alert('Error recording stock out'); }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Record Stock Out</h2>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow max-w-lg">
                <select className="w-full border p-2 rounded mb-4" 
                    onChange={e => setFormData({...formData, spare_part_id: e.target.value})} required>
                    <option value="">Select Spare Part</option>
                    {parts.map(p => <option key={p.id} value={p.id}>{p.name} (Avail: {p.quantity})</option>)}
                </select>
                <input type="number" placeholder="Quantity Out" className="w-full border p-2 rounded mb-4" 
                    onChange={e => setFormData({...formData, stock_out_quantity: e.target.value})} required />
                <input type="number" placeholder="Unit Price" className="w-full border p-2 rounded mb-4" 
                    onChange={e => setFormData({...formData, stock_out_unit_price: e.target.value})} required />
                <input type="date" className="w-full border p-2 rounded mb-4" 
                    value={formData.stock_out_date} onChange={e => setFormData({...formData, stock_out_date: e.target.value})} required />
                <button type="submit" className="w-full bg-red-600 text-white p-2 rounded">Save Stock Out</button>
            </form>
        </div>
    );
};

// 6. Reports Component
const Reports = () => {
    const [reportType, setReportType] = useState('stock-status');
    const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
    const [reportData, setReportData] = useState([]);

    const fetchReport = async (type, date) => {
        try {
            const token = localStorage.getItem('token');
            const endpoint = type === 'stock-status'
                ? '/reports/stock-status'
                : `/reports/daily-stockout?date=${encodeURIComponent(date)}`;
            const res = await axios.get(endpoint, { headers: { Authorization: `Bearer ${token}` } });
            setReportData(res.data);
        } catch (err) {
            console.error(err);
            alert('Failed to load report data');
        }
    };

    useEffect(() => {
        fetchReport(reportType, reportDate);
    }, [reportType, reportDate]);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this spare part?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/spare-parts/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchReport(reportType, reportDate);
        } catch (err) {
            console.error(err);
            alert('Failed to delete item');
        }
    };

    const handleEdit = async (item) => {
        const newName = window.prompt('Part name', item.name);
        const newCategory = window.prompt('Category', item.category || '');
        const newQuantity = window.prompt('Quantity', item.stored_quantity);
        const newPrice = window.prompt('Unit price', item.unit_price);
        if (newName == null || newCategory == null || newQuantity == null || newPrice == null) return;

        try {
            const token = localStorage.getItem('token');
            await axios.put(`/spare-parts/${item.id}`, {
                name: newName,
                category: newCategory,
                quantity: Number(newQuantity),
                unit_price: Number(newPrice),
            }, { headers: { Authorization: `Bearer ${token}` } });
            fetchReport(reportType, reportDate);
        } catch (err) {
            console.error(err);
            alert('Failed to edit item');
        }
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
                <div>
                    <h2 className="text-2xl font-bold">Reports</h2>
                    <p className="text-sm text-gray-600">Select a report type and date to view stock data.</p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <select
                        className="border p-2 rounded"
                        value={reportType}
                        onChange={e => setReportType(e.target.value)}
                    >
                        <option value="stock-status">Stock Status</option>
                        <option value="daily-stockout">Daily Stock Out</option>
                    </select>
                    {reportType === 'daily-stockout' && (
                        <input
                            type="date"
                            className="border p-2 rounded"
                            value={reportDate}
                            onChange={e => setReportDate(e.target.value)}
                        />
                    )}
                </div>
            </div>

            {reportType === 'stock-status' ? (
                <table className="w-full bg-white shadow rounded">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-2 text-left">Part Name</th>
                            <th className="p-2 text-left">Stored Qty</th>
                            <th className="p-2 text-left">Total Stock In</th>
                            <th className="p-2 text-left">Total Stock Out</th>
                            <th className="p-2 text-left">Remaining</th>
                            <th className="p-2 text-left">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reportData.map(r => (
                            <tr key={r.id} className="border-t">
                                <td className="p-2">{r.name}</td>
                                <td className="p-2">{r.stored_quantity}</td>
                                <td className="p-2">{r.total_stock_in}</td>
                                <td className="p-2">{r.total_stock_out}</td>
                                <td className={`p-2 font-bold ${r.remaining_quantity < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                    {r.remaining_quantity}
                                </td>
                                <td className="p-2 space-x-2">
                                    <button onClick={() => handleEdit(r)} className="px-3 py-1 rounded bg-yellow-500 text-white hover:bg-yellow-600">Edit</button>
                                    <button onClick={() => handleDelete(r.id)} className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <div>
                    <h3 className="text-xl font-semibold mb-3">Daily Stock Out Report</h3>
                    <table className="w-full bg-white shadow rounded">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-2 text-left">Name</th>
                                <th className="p-2 text-left">Stock In Qty</th>
                                <th className="p-2 text-left">Stock Out Qty</th>
                                <th className="p-2 text-left">Total Price</th>
                                <th className="p-2 text-left">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.map(r => (
                                <tr key={r.spare_part_id} className="border-t">
                                    <td className="p-2">{r.name}</td>
                                    <td className="p-2">{r.total_stock_in}</td>
                                    <td className="p-2">{r.total_stock_out}</td>
                                    <td className="p-2">{r.total_stock_out_price}</td>
                                    <td className="p-2">{new Date(r.report_date).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

// 7. Main App Component
function App() {
    const [token, setToken] = useState(localStorage.getItem('token'));

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
    };

    return (
        <Router>
            <div className="min-h-screen bg-gray-50">
                {token && (
                    <nav className="bg-blue-800 text-white p-4 shadow-md">
                        <div className="container mx-auto flex justify-between items-center">
                            <h1 className="text-xl font-bold">SIMS System</h1>
                            <div className="space-x-4 flex">
                                <Link to="/spare-parts" className="hover:text-gray-300">Spare Parts</Link>
                                <Link to="/stock-in" className="hover:text-gray-300">Stock In</Link>
                                <Link to="/stock-out" className="hover:text-gray-300">Stock Out</Link>
                                <Link to="/reports" className="hover:text-gray-300">Reports</Link>
                                <button onClick={logout} className="ml-4 text-red-300 hover:text-red-100">Logout</button>
                            </div>
                        </div>
                    </nav>
                )}
                <div className="container mx-auto p-6">
                    <Routes>
                        <Route path="/login" element={<Login setToken={setToken} />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/spare-parts" element={token ? <SpareParts /> : <Navigate to="/login" />} />
                        <Route path="/stock-in" element={token ? <StockIn /> : <Navigate to="/login" />} />
                        <Route path="/stock-out" element={token ? <StockOut /> : <Navigate to="/login" />} />
                        <Route path="/reports" element={token ? <Reports /> : <Navigate to="/login" />} />
                        <Route path="/*" element={<Navigate to={token ? '/spare-parts' : '/login'} />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;