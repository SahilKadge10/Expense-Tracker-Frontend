import { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import './App.css';

// The URL of your local Node.js backend
const API_URL = 'http://localhost:5000/expenses';

// Colors for the analytics chart (Refined to 3 distinctive colors for modern look)
//const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#e44141'];

// Map specific categories to specific colors
const CATEGORY_COLORS = {
  'Food': '#0088FE',         // Blue
  'Transport': '#00C49F',    // Green
  'Utilities': '#FFBB28',    // Yellow
  'Entertainment': '#AF19FF',// Purple
  'Other': '#FF0000'         // RED for Other!
};

function App() {
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: ''
  });

  // 1. FIRST: Define the async function
  const fetchExpenses = async () => {
    try {
      const response = await axios.get(API_URL);
      setExpenses(response.data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  };

  // 2. SECOND: Call it safely inside useEffect
  useEffect(() => {
    // We wrap it in a tiny async function to satisfy React's strict linter
    const loadData = async () => {
      await fetchExpenses();
    };
    
    loadData();
  }, []);

  // Handle typing in the form
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit the form to add a new expense
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevents the page from reloading
    try {
      await axios.post(API_URL, formData);
      fetchExpenses(); // Refresh the list
      setFormData({ amount: '', category: 'Food', description: '', date: '' }); // Clear form
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  // Delete an expense
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchExpenses(); // Refresh the list
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  // Calculate Total Spending
  const totalSpending = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  // Calculate data for the Pie Chart
  const getChartData = () => {
    const categoryTotals = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount);
      return acc;
    }, {});

    return Object.keys(categoryTotals).map(category => ({
      name: category,
      value: categoryTotals[category]
    }));
  };

  return (
    <div className="container">
      <h1>Smart Expense Tracker Dashboard</h1>

      <div className="dashboard">
        {/* Left Card: The Form and Total Banner */}
        <div className="form-section">
          <h2>Add New Expense</h2>
          <form onSubmit={handleSubmit}>
            <input type="number" name="amount" placeholder="Amount (₹)" value={formData.amount} onChange={handleInputChange} required />
            
            <select name="category" value={formData.category} onChange={handleInputChange}>
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Utilities">Utilities</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>
            
            <input type="text" name="description" placeholder="Description" value={formData.description} onChange={handleInputChange} required />
            <input type="date" name="date" value={formData.date} onChange={handleInputChange} required />
            
            <button type="submit">Add Expense</button>
          </form>

          {/* NEW: Total Spending Banner */}
          <div className="total-spending">
            <span>Your Total Spending:</span>
            <strong>₹{totalSpending.toLocaleString('en-IN')}</strong>
          </div>
        </div>
        
        {/* Right Card: Analytics Chart */}
        <div className="chart-section">
          <h2>Category Analytics</h2>
          {expenses.length === 0 ? (
            <p>No data to display yet.</p>
          ) : (
            <PieChart width={480} height={360}>
              <Pie data={getChartData()} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} fill="#8884d8" label={{ fill: '#fff' }}>
                {getChartData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#999999'} />
                ))}
              </Pie>
              <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333' }} labelStyle={{ color: '#fff' }} />
              <Legend iconType="circle" wrapperStyle={{ paddingBottom: 10, color: '#fff' }} />
            </PieChart>
          )}
        </div>
      </div>

      {/* Bottom Card: The List */}
      <div className="list-section">
        <h2>Expense History</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr key={exp.id}>
                <td>{new Date(exp.date).toLocaleDateString()}</td>
                <td>{exp.description}</td>
                <td>{exp.category}</td>
                <td>₹{exp.amount}</td>
                <td><button onClick={() => handleDelete(exp.id)} className="delete-btn">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;