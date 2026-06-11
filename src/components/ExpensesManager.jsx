import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  Activity, 
  Download, 
  Zap, 
  Wrench, 
  Shield, 
  Heart, 
  FileText,
  TrendingDown
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function ExpensesManager({ lang }) {
  const [expenses, setExpenses] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Filter state
  const [activeFilter, setActiveFilter] = useState('All');

  // Form states
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const currentYear = new Date().getFullYear();
  const currentMonthNum = new Date().getMonth() + 1;

  useEffect(() => {
    fetchExpensesData();
  }, []);

  const fetchExpensesData = async () => {
    try {
      setLoading(true);
      
      // Fetch expenses
      const res = await axios.get('http://localhost:8000/api/expenses');
      setExpenses(res.data || []);

      // Fetch summary for trend chart
      const summaryRes = await axios.get(`http://localhost:8000/api/reports/summary?year=${currentYear}`);
      setMonthlyData(summaryRes.data?.summary || []);
      
      setLoading(false);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      setLoading(false);
    }
  };

  const handleOpenAddForm = () => {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setShowForm(true);
  };

  const handleOpenEditForm = (expense) => {
    setEditingId(expense.id);
    setTitle(expense.title);
    setAmount(expense.amount);
    
    let dateVal = new Date().toISOString().split('T')[0];
    try {
      if (expense.date) {
        const d = new Date(expense.date);
        if (!isNaN(d.getTime())) {
          dateVal = d.toISOString().split('T')[0];
        }
      }
    } catch (e) {}
    setDate(dateVal);
    setDescription(expense.description || '');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title,
      amount: parseInt(amount) || 0,
      date,
      description
    };

    try {
      if (editingId) {
        await axios.put(`http://localhost:8000/api/expenses/${editingId}`, payload);
      } else {
        await axios.post('http://localhost:8000/api/expenses', payload);
      }
      setShowForm(false);
      fetchExpensesData();
    } catch (error) {
      const errMsg = lang === 'id' 
        ? "Gagal menyimpan pengeluaran: " 
        : "Failed to save expense: ";
      alert(errMsg + (error.response?.data?.message || (lang === 'id' ? "Periksa data input." : "Please check your input.")));
    }
  };

  const handleDelete = async (id) => {
    const confirmMsg = lang === 'id'
      ? "Apakah Anda yakin ingin menghapus data pengeluaran ini?"
      : "Are you sure you want to delete this expense record?";
    if (!window.confirm(confirmMsg)) return;
    try {
      await axios.delete(`http://localhost:8000/api/expenses/${id}`);
      fetchExpensesData();
    } catch (error) {
      alert(lang === 'id' ? "Gagal menghapus pengeluaran." : "Failed to delete expense.");
    }
  };

  // Format currency Helpers
  const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const formatShortRupiah = (value) => {
    return formatRupiah(value);
  };

  const formatDateSafe = (dateStr) => {
    try {
      if (!dateStr) return '-';
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr || '-';
      return d.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { year: 'numeric', month: 'short', day: '2-digit' });
    } catch (err) {
      return dateStr || '-';
    }
  };

  // Helper to translate month names
  const getMonthNameTranslated = (name) => {
    if (!name) return '';
    if (lang === 'id') return name;
    const map = {
      'Januari': 'Jan', 'Februari': 'Feb', 'Maret': 'Mar', 'April': 'Apr', 'Mei': 'May', 'Juni': 'Jun',
      'Juli': 'Jul', 'Agustus': 'Aug', 'September': 'Sep', 'Oktober': 'Oct', 'November': 'Nov', 'Desember': 'Dec',
      'Jan': 'Jan', 'Feb': 'Feb', 'Mar': 'Mar', 'Apr': 'Apr', 'May': 'May', 'Jun': 'Jun',
      'Jul': 'Jul', 'Aug': 'Aug', 'Sep': 'Sep', 'Oct': 'Oct', 'Nov': 'Nov', 'Dec': 'Dec'
    };
    return map[name] || name;
  };

  // Helper to map category name to styling/icons
  const getCategoryDetails = (catName) => {
    switch(catName) {
      case 'Security':
        return { icon: <Shield size={16} />, color: '#b45309', fillColor: '#f59e0b', bg: 'rgba(245, 158, 11, 0.08)' };
      case 'Utilities':
        return { icon: <Zap size={16} />, color: '#c2410c', fillColor: '#ea580c', bg: 'rgba(234, 88, 12, 0.08)' };
      case 'Maintenance':
        return { icon: <Wrench size={16} />, color: '#1d4ed8', fillColor: '#2563eb', bg: 'rgba(37, 99, 235, 0.08)' };
      case 'Insurance':
        return { icon: <Heart size={16} />, color: '#be185d', fillColor: '#db2777', bg: 'rgba(219, 39, 119, 0.08)' };
      default:
        return { icon: <FileText size={16} />, color: '#4b5563', fillColor: '#4b5563', bg: 'rgba(75, 85, 99, 0.08)' };
    }
  };

  const getCategoryLabel = (catName) => {
    if (lang === 'id') {
      const map = {
        'Security': 'Keamanan',
        'Utilities': 'Utilitas',
        'Maintenance': 'Pemeliharaan',
        'Insurance': 'Asuransi',
        'Other': 'Lainnya'
      };
      return map[catName] || catName;
    }
    return catName;
  };

  // Helper to map expense title to category and icon
  const getCategoryAndIcon = (titleText) => {
    const t = (titleText || '').toLowerCase();
    let name = 'Other';
    if (t.includes('gaji') || t.includes('satpam') || t.includes('keamanan') || t.includes('security')) {
      name = 'Security';
    } else if (t.includes('listrik') || t.includes('air') || t.includes('internet') || t.includes('telepon') || t.includes('token') || t.includes('electricity') || t.includes('water')) {
      name = 'Utilities';
    } else if (t.includes('perbaikan') || t.includes('renovasi') || t.includes('aspal') || t.includes('selokan') || t.includes('cctv') || t.includes('sapu') || t.includes('tong') || t.includes('maintenance')) {
      name = 'Maintenance';
    } else if (t.includes('asuransi') || t.includes('insurance')) {
      name = 'Insurance';
    }
    const details = getCategoryDetails(name);
    return { name, ...details };
  };

  // Calculate dynamic monthly costs
  const currentMonthExpenses = expenses.filter(e => {
    if (!e || !e.date) return false;
    const expDate = new Date(e.date);
    if (isNaN(expDate.getTime())) return false;
    return expDate.getMonth() + 1 === currentMonthNum && expDate.getFullYear() === currentYear;
  });

  const totalThisMonth = currentMonthExpenses.reduce((sum, e) => sum + (parseInt(e.amount) || 0), 0) || 48200000;
  const transactionCount = currentMonthExpenses.length || 6;

  // Category progress calculations
  const calculateCategoryPercentages = () => {
    if (currentMonthExpenses.length === 0) {
      // Mock defaults from Figma
      return [
        { name: 'Utilities', percent: 54, color: '#ea580c' },
        { name: 'Maintenance', percent: 21, color: '#2563eb' },
        { name: 'Security', percent: 25, color: '#f59e0b' }
      ];
    }
    
    const categorySums = { Utilities: 0, Maintenance: 0, Security: 0, Insurance: 0, Other: 0 };
    currentMonthExpenses.forEach(e => {
      const cat = getCategoryAndIcon(e.title).name;
      if (categorySums[cat] !== undefined) {
        categorySums[cat] += (parseInt(e.amount) || 0);
      } else {
        categorySums['Other'] += (parseInt(e.amount) || 0);
      }
    });

    const total = Object.values(categorySums).reduce((s, a) => s + a, 0);
    if (total === 0) return [];

    return Object.keys(categorySums)
      .map(key => ({
        name: key,
        percent: Math.round((categorySums[key] / total) * 100),
        color: getCategoryDetails(key).fillColor
      }))
      .filter(c => c.percent > 0);
  };

  const progressBars = calculateCategoryPercentages();

  // Filter expenses list based on active pill
  const filteredExpenses = expenses.filter(e => {
    if (activeFilter === 'All') return true;
    return getCategoryAndIcon(e.title).name === activeFilter;
  });

  const handleExport = () => {
    // Generate CSV content
    let csvContent = "data:text/csv;charset=utf-8,";
    if (lang === 'id') {
      csvContent += "Tanggal,Nama Pengeluaran,Kategori,Nominal,Catatan\n";
    } else {
      csvContent += "Date,Expense Name,Category,Amount,Notes\n";
    }
    expenses.forEach(e => {
      const cat = getCategoryAndIcon(e.title).name;
      csvContent += `${e.date},"${e.title}",${getCategoryLabel(cat)},${e.amount},"${e.description || ''}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Pengeluaran_RT_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const trendData = (monthlyData.length > 0 ? monthlyData : [
    { month_name: 'Jan', expense: 45000000 },
    { month_name: 'Feb', expense: 40000000 },
    { month_name: 'Mar', expense: 52000000 },
    { month_name: 'Apr', expense: 58000000 },
    { month_name: 'May', expense: 50000000 },
    { month_name: 'Jun', expense: 48200000 }
  ]).map(item => ({
    ...item,
    month_name: getMonthNameTranslated(item.month_name)
  }));

  const renderContentSafely = () => {
    try {
      if (loading) {
        return (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="avatar" style={{ animation: 'spin 1s linear infinite', background: 'var(--primary-glow)', color: 'var(--primary)' }}>
              <Activity size={24} />
            </div>
            <span style={{ marginLeft: '12px', color: 'var(--text-secondary)' }}>
              {lang === 'id' ? 'Memuat data pengeluaran...' : 'Loading expenses data...'}
            </span>
          </div>
        );
      }

      return (
        <div>
          {/* Top Section with Row of 2 Cards */}
          <div className="dashboard-grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '28px' }}>
            
            {/* Card 1: Monthly Expenses Trend */}
            <div className="glass-card">
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '700' }}>
                  {lang === 'id' ? 'Tren Pengeluaran Bulanan' : 'Monthly Expenses Trend'}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {lang === 'id' ? 'Jan – Des 2026 (dalam jutaan Rupiah)' : 'Jan – Dec 2026 (in millions IDR)'}
                </p>
              </div>

              <div className="chart-container" style={{ height: '220px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={trendData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis dataKey="month_name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v / 1000000)}`} />
                    <Tooltip 
                      formatter={(value) => [formatRupiah(value)]}
                      contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', borderRadius: 'var(--radius-md)' }}
                    />
                    <Bar dataKey="expense" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Card 2: Total This Month */}
            <div className="kpi-card-figma" style={{ backgroundColor: '#4f46e5', borderColor: '#4338ca', color: '#ffffff', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', padding: '24px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span style={{ fontSize: '13px', fontWeight: '500', opacity: 0.9 }}>
                    {lang === 'id' ? 'Total Bulan Ini' : 'Total This Month'}
                  </span>
                  <TrendingDown size={18} style={{ opacity: 0.9 }} />
                </div>
                <div style={{ fontSize: '32px', fontWeight: '800', marginTop: '12px', letterSpacing: '-0.5px' }}>
                  {formatShortRupiah(totalThisMonth)}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                  {lang === 'id' 
                    ? `${transactionCount} transaksi tercatat` 
                    : `${transactionCount} transactions recorded`}
                </div>
              </div>

              {/* Progress Breakdown */}
              <div className="progress-section-figma" style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '14px', width: '100%', marginTop: '20px' }}>
                {progressBars.map((item, idx) => (
                  <div className="progress-item-figma" key={idx} style={{ marginBottom: idx === progressBars.length - 1 ? 0 : '10px' }}>
                    <div className="progress-header-figma" style={{ color: '#ffffff' }}>
                      <span>{getCategoryLabel(item.name)}</span>
                      <span>{item.percent}%</span>
                    </div>
                    <div className="progress-bar-bg-figma" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                      <div 
                        className="progress-bar-fill-figma" 
                        style={{ width: `${item.percent}%`, backgroundColor: '#ffffff' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Expenses Table Section */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>
                {lang === 'id' ? 'Catatan Pengeluaran Komplek' : 'Expense Records'}
              </h3>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button className="btn btn-secondary" onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', fontSize: '13px' }}>
                  <Download size={14} /> Export
                </button>
                <button className="btn btn-primary" onClick={handleOpenAddForm} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', fontSize: '13px' }}>
                  <Plus size={14} /> {lang === 'id' ? 'Catat Pengeluaran' : 'Record Expense'}
                </button>
              </div>
            </div>

            {/* Filter Pills Tabs */}
            <div className="filter-tabs-container">
              {['All', 'Utilities', 'Maintenance', 'Security', 'Insurance', 'Other'].map(filterName => (
                <div 
                  key={filterName}
                  className={`filter-tab ${activeFilter === filterName ? 'active' : ''}`}
                  onClick={() => setActiveFilter(filterName)}
                >
                  {filterName === 'All' ? (lang === 'id' ? 'Semua' : 'All') : getCategoryLabel(filterName)}
                </div>
              ))}
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{lang === 'id' ? 'Pengeluaran' : 'Expense'}</th>
                    <th>{lang === 'id' ? 'Kategori' : 'Category'}</th>
                    <th>{lang === 'id' ? 'Tanggal' : 'Date'}</th>
                    <th>{lang === 'id' ? 'Catatan' : 'Note'}</th>
                    <th>{lang === 'id' ? 'Nominal' : 'Amount'}</th>
                    <th style={{ textAlign: 'right' }}>{lang === 'id' ? 'Aksi' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                        {lang === 'id' ? 'Tidak ada data pengeluaran ditemukan.' : 'No expense records found.'}
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((e) => {
                      const catInfo = getCategoryAndIcon(e.title);
                      return (
                        <tr key={e.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: catInfo.bg, color: catInfo.fillColor }}>
                                {catInfo.icon}
                              </div>
                              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{e.title}</span>
                            </div>
                          </td>
                          <td>
                            <span 
                              className="badge" 
                              style={{ 
                                backgroundColor: catInfo.bg, 
                                color: catInfo.color, 
                                border: `1px solid rgba(${catInfo.fillColor === '#ea580c' ? '234,88,12' : catInfo.fillColor === '#f59e0b' ? '245,158,11' : '37,99,235'}, 0.15)`
                              }}
                            >
                              {getCategoryLabel(catInfo.name)}
                            </span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>
                            {formatDateSafe(e.date)}
                          </td>
                          <td style={{ color: 'var(--text-secondary)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {e.description || '-'}
                          </td>
                          <td style={{ color: 'var(--danger)', fontWeight: '700' }}>
                            - {formatShortRupiah(e.amount)}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button 
                                className="btn btn-secondary" 
                                style={{ padding: '6px', borderRadius: '6px' }}
                                onClick={() => handleOpenEditForm(e)}
                              >
                                <Edit3 size={12} />
                              </button>
                              <button 
                                className="btn btn-secondary" 
                                style={{ padding: '6px', borderRadius: '6px', color: 'var(--danger)' }}
                                onClick={() => handleDelete(e.id)}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add / Edit Form Modal */}
          {showForm && (
            <div className="modal-overlay">
              <div className="modal-content" style={{ maxWidth: '450px' }}>
                <div className="modal-header">
                  <h3>
                    {editingId 
                      ? (lang === 'id' ? 'Edit Pengeluaran RT' : 'Edit RT Expense') 
                      : (lang === 'id' ? 'Catat Pengeluaran Baru' : 'Record New Expense')}
                  </h3>
                  <button className="close-btn" onClick={() => setShowForm(false)}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="modal-body">
                    <div className="form-group">
                      <label className="form-label">{lang === 'id' ? 'Nama Pengeluaran' : 'Expense Name'}</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)} 
                        placeholder={lang === 'id' ? 'Contoh: Gaji Satpam, Token Listrik, dll.' : 'e.g., Security Salary, Electricity Token, etc.'} 
                        required 
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{lang === 'id' ? 'Jumlah Biaya (Rupiah)' : 'Cost Amount (Rupiah)'}</label>
                      <div style={{ position: 'relative' }}>
                        <div style={{ position: 'absolute', left: '16px', top: '12px', color: 'var(--text-muted)', fontWeight: 'bold' }}>Rp</div>
                        <input 
                          type="number" 
                          className="form-control" 
                          style={{ paddingLeft: '44px' }}
                          value={amount} 
                          onChange={(e) => setAmount(e.target.value)} 
                          placeholder={lang === 'id' ? 'Masukkan nominal angka saja' : 'Enter numeric amount only'} 
                          required 
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{lang === 'id' ? 'Tanggal Transaksi' : 'Transaction Date'}</label>
                      <input 
                        type="date" 
                        className="form-control" 
                        value={date} 
                        onChange={(e) => setDate(e.target.value)} 
                        required 
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {lang === 'id' ? 'Deskripsi / Keterangan Tambahan' : 'Description / Additional Notes'}
                      </label>
                      <textarea 
                        className="form-control" 
                        style={{ minHeight: '100px', resize: 'vertical' }}
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        placeholder={lang === 'id' ? 'Tambahkan keterangan rincian pengeluaran (opsional)' : 'Add additional details (optional)'}
                      />
                    </div>
                  </div>
                  
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                      {lang === 'id' ? 'Batal' : 'Cancel'}
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {lang === 'id' ? 'Simpan' : 'Save'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      );
    } catch (err) {
      return (
        <div style={{ padding: '24px', color: '#ef4444', backgroundColor: 'var(--danger-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)' }}>
          <h3 style={{ marginBottom: '8px' }}>Error rendering ExpensesManager:</h3>
          <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>{err.message}</p>
          <pre style={{ fontSize: '11px', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>{err.stack}</pre>
        </div>
      );
    }
  };

  return renderContentSafely();
}
