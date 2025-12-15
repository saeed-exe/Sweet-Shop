import { useState, useEffect } from 'react';
import api from './lib/api';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

// Simple types
interface Sweet { id: number; name: string; category: string; price: number; quantity: number; }

function Login() {
  const [isReg, setIsReg] = useState(false);
  const [formData, setForm] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const endpoint = isReg ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, formData);
      if (!isReg) {
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('role', data.role);
        navigate('/dashboard');
      } else {
        setIsReg(false);
        alert('Registered! Please login.');
      }
    } catch (err) { alert('Error: ' + err); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50">
      <form onSubmit={handleSubmit} className="p-8 bg-white shadow-xl rounded-lg w-96">
        <h2 className="text-2xl font-bold mb-6 text-pink-600">{isReg ? 'Register' : 'Login'}</h2>
        <input className="w-full p-2 mb-4 border rounded" placeholder="Username" onChange={e => setForm({ ...formData, username: e.target.value })} />
        <input className="w-full p-2 mb-4 border rounded" type="password" placeholder="Password" onChange={e => setForm({ ...formData, password: e.target.value })} />
        <button className="w-full bg-pink-500 text-white p-2 rounded hover:bg-pink-600">{isReg ? 'Sign Up' : 'Sign In'}</button>
        <p className="mt-4 text-center text-sm cursor-pointer text-gray-500" onClick={() => setIsReg(!isReg)}>
          {isReg ? 'Already have an account? Login' : 'Need an account? Register'}
        </p>
      </form>
    </div>
  );
}

function Dashboard() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [search, setSearch] = useState('');
  const role = localStorage.getItem('role');
  const navigate = useNavigate();

  useEffect(() => { fetchSweets(); }, [search]);

  const fetchSweets = async () => {
    const url = search ? `/sweets/search?q=${search}` : '/sweets';
    try {
      const { data } = await api.get(url);
      if (data) setSweets(data);
    } catch {
      navigate('/');
    }
  };

  const purchase = async (id: number) => {
    try {
      await api.post(`/sweets/${id}/purchase`);
      fetchSweets(); // Refresh
      alert('Yum! Purchased.');
    } catch { alert('Failed. Maybe out of stock?'); }
  };

  const deleteSweet = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    await api.delete(`/sweets/${id}`);
    fetchSweets();
  }

  // Admin Add Form (simplified)
  const addSweet = async () => {
    const name = prompt("Name");
    const price = prompt("Price");
    const qty = prompt("Quantity");
    const cat = prompt("Category");
    if (name && price) {
      await api.post('/sweets', { name, category: cat, price: parseFloat(price), quantity: parseInt(qty || '0') });
      fetchSweets();
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-pink-600">🍬 Sweet Shop</h1>
          <div className="flex gap-4">
            {role === 'admin' && <button onClick={addSweet} className="bg-green-500 text-white px-4 py-2 rounded">Admin: Add Sweet</button>}
            <button onClick={() => { localStorage.clear(); navigate('/'); }} className="bg-gray-500 text-white px-4 py-2 rounded">Logout</button>
          </div>
        </div>

        <input
          className="w-full p-4 mb-8 rounded-lg shadow-sm border-2 border-pink-100 focus:border-pink-300 outline-none"
          placeholder="Search for sweets..."
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sweets.map(sweet => (
            <div key={sweet.id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold">{sweet.name}</h3>
                  <span className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full">{sweet.category}</span>
                </div>
                <span className="text-lg font-bold text-green-600">${sweet.price}</span>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <span className={`text-sm ${sweet.quantity === 0 ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                  Stock: {sweet.quantity}
                </span>
                <div className="flex gap-2">
                  {role === 'admin' && (
                    <button onClick={() => deleteSweet(sweet.id)} className="text-red-500 text-sm hover:underline">Delete</button>
                  )}
                  <button
                    onClick={() => purchase(sweet.id)}
                    disabled={sweet.quantity === 0}
                    className="bg-pink-500 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition"
                  >
                    {sweet.quantity === 0 ? 'Sold Out' : 'Purchase'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}