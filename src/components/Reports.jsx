import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Printer, 
  ArrowUpRight, 
  ArrowDownRight,
  Download,
  Activity
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Reports({ lang }) {
  const [loading, setLoading] = useState(false);
  const [summaryData, setSummaryData] = useState([]);
  const [pieData, setPieData] = useState([]);

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchReportsData();
  }, []);

  const getCategoryDetails = (catName) => {
    switch(catName) {
      case 'Utilities':
        return { color: '#4f46e5' };
      case 'Maintenance':
        return { color: '#f59e0b' };
      case 'Security':
        return { color: '#10b981' };
      default:
        return { color: '#6b7280' };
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

  const getCategoryAndIcon = (titleText) => {
    const t = (titleText || '').toLowerCase();
    if (t.includes('gaji') || t.includes('satpam') || t.includes('keamanan') || t.includes('security')) {
      return { name: 'Security' };
    }
    if (t.includes('listrik') || t.includes('air') || t.includes('internet') || t.includes('telepon') || t.includes('token') || t.includes('electricity') || t.includes('water')) {
      return { name: 'Utilities' };
    }
    if (t.includes('perbaikan') || t.includes('renovasi') || t.includes('aspal') || t.includes('selokan') || t.includes('cctv') || t.includes('sapu') || t.includes('tong') || t.includes('maintenance')) {
      return { name: 'Maintenance' };
    }
    return { name: 'Other' };
  };

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      
      // Fetch year summary
      const summaryRes = await axios.get(`http://localhost:8000/api/reports/summary?year=${currentYear}`);
      setSummaryData(summaryRes.data?.summary || []);
      
      // Fetch current month details for pie chart
      const currentMonth = new Date().getMonth() + 1;
      const detailRes = await axios.get(`http://localhost:8000/api/reports/detail?month=${currentMonth}&year=${currentYear}`);
      
      // Process ledger items into categories for pie chart
      const expenseLedger = (detailRes.data?.ledger || []).filter(item => item.type === 'pengeluaran');
      const categorySums = {};
      
      expenseLedger.forEach(item => {
        const catName = getCategoryAndIcon(item.detail).name;
        categorySums[catName] = (categorySums[catName] || 0) + item.amount;
      });

      const processedPieData = Object.keys(categorySums).map((catName) => {
        const details = getCategoryDetails(catName);
        return {
          name: catName,
          value: categorySums[catName],
          color: details.color
        };
      });

      // Fallback fallback pie data to match Figma if database has no data
      setPieData(processedPieData.length > 0 ? processedPieData : [
        { name: 'Utilities', value: 18500000, color: '#4f46e5' },
        { name: 'Maintenance', value: 450000, color: '#f59e0b' },
        { name: 'Security', value: 4000000, color: '#10b981' },
        { name: 'Other', value: 120000, color: '#6b7280' }
      ]);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching reports:", error);
      setLoading(false);
    }
  };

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

  const handlePrint = () => {
    window.print();
  };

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

  // Recharts Chart Data Fallbacks matching Figma exactly
  const revenueVsTargetData = (summaryData.length > 0 ? summaryData.map(item => ({
    month_name: item.month_name,
    Revenue: item.income,
    Target: 120000000 // Standard target line around 120M
  })) : [
    { month_name: 'Jan', Revenue: 100000000, Target: 110000000 },
    { month_name: 'Feb', Revenue: 118000000, Target: 112000000 },
    { month_name: 'Mar', Revenue: 110000000, Target: 115000000 },
    { month_name: 'Apr', Revenue: 128000000, Target: 120000000 },
    { month_name: 'May', Revenue: 135000000, Target: 125000000 },
    { month_name: 'Jun', Revenue: 148200000, Target: 130000000 }
  ]).map(item => ({
    ...item,
    month_name: getMonthNameTranslated(item.month_name)
  }));

  const occupancyRateData = [
    { month_name: 'Jan', rate: 78 },
    { month_name: 'Feb', rate: 80 },
    { month_name: 'Mar', rate: 79 },
    { month_name: 'Apr', rate: 82 },
    { month_name: 'May', rate: 85 },
    { month_name: 'Jun', rate: 87 }
  ].map(item => ({
    ...item,
    month_name: getMonthNameTranslated(item.month_name)
  }));

  const paymentCollectionData = [
    { month_name: 'Jan', Collected: 95, Outstanding: 5 },
    { month_name: 'Feb', Collected: 90, Outstanding: 10 },
    { month_name: 'Mar', Collected: 88, Outstanding: 12 },
    { month_name: 'Apr', Collected: 92, Outstanding: 8 },
    { month_name: 'May', Collected: 94, Outstanding: 6 },
    { month_name: 'Jun', Collected: 93.4, Outstanding: 6.6 }
  ].map(item => ({
    ...item,
    month_name: getMonthNameTranslated(item.month_name)
  }));

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="avatar" style={{ animation: 'spin 1s linear infinite', background: 'var(--primary-glow)', color: 'var(--primary)' }}>
          <Activity size={24} />
        </div>
        <span style={{ marginLeft: '12px', color: 'var(--text-secondary)' }}>
          {lang === 'id' ? 'Memuat analisis laporan...' : 'Loading reports analysis...'}
        </span>
      </div>
    );
  }

  return (
    <div>
      {/* KPI Stats Grid Row */}
      <div className="kpi-row-figma">
        {/* Collection Rate */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Tingkat Penagihan' : 'Collection Rate'}</span>
            <span className="kpi-value-figma">93.4%</span>
            <div className="kpi-trend-figma up">
              <ArrowUpRight size={14} />
              <span>+2.1%</span>
            </div>
          </div>
        </div>

        {/* Avg Occupancy (YTD) */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Rata-rata Okupansi' : 'Avg Occupancy (YTD)'}</span>
            <span className="kpi-value-figma">81.5%</span>
            <div className="kpi-trend-figma up">
              <ArrowUpRight size={14} />
              <span>+4.8%</span>
            </div>
          </div>
        </div>

        {/* Revenue Growth */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Pertumbuhan Pendapatan' : 'Revenue Growth'}</span>
            <span className="kpi-value-figma">+32.1%</span>
            <div className="kpi-trend-figma up">
              <ArrowUpRight size={14} />
              <span>vs Jan</span>
            </div>
          </div>
        </div>

        {/* Expense Ratio */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Rasio Pengeluaran' : 'Expense Ratio'}</span>
            <span className="kpi-value-figma">32.4%</span>
            <div className="kpi-trend-figma down" style={{ color: 'var(--success)' }}>
              <ArrowDownRight size={14} />
              <span>-1.2%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', marginBottom: '28px' }}>
        
        {/* Chart 1: Revenue vs Target */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: '700' }}>
                {lang === 'id' ? 'Pendapatan vs Target' : 'Revenue vs Target'}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {lang === 'id' ? 'Jan – Des 2026 (Juta Rupiah)' : 'Jan – Dec 2026 (M IDR)'}
              </p>
            </div>
            <button className="btn btn-secondary" onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '6px', fontSize: '12px' }}>
              <Printer size={12} /> {lang === 'id' ? 'Cetak' : 'Print'}
            </button>
          </div>

          <div className="chart-container" style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={revenueVsTargetData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenueTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="month_name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} tickFormatter={(v) => `${v / 1000000}`} />
                <Tooltip formatter={(value) => [formatRupiah(value)]} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" name={lang === 'id' ? 'Pendapatan' : 'Revenue'} dataKey="Revenue" stroke="#4f46e5" fillOpacity={1} fill="url(#colorRevenueTarget)" strokeWidth={2.5} />
                <Line type="monotone" name={lang === 'id' ? 'Target' : 'Target'} dataKey="Target" stroke="#f59e0b" strokeDasharray="5 5" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Occupancy Rate */}
        <div className="glass-card">
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700' }}>
              {lang === 'id' ? 'Tingkat Penghunian' : 'Occupancy Rate'}
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {lang === 'id' ? 'Tren bulanan (%)' : 'Monthly trend (%)'}
            </p>
          </div>

          <div className="chart-container" style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={occupancyRateData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="month_name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip formatter={(value) => [`${value}%`]} />
                <Bar dataKey="rate" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Charts Row */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: '1.1fr 0.9fr', gap: '20px' }}>
        
        {/* Chart 3: Payment Collection Stacked Bar */}
        <div className="glass-card">
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700' }}>
              {lang === 'id' ? 'Penagihan Iuran Warga' : 'Payment Collection'}
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {lang === 'id' ? 'Terkumpul vs Tunggakan (%)' : 'Collected vs outstanding (%)'}
            </p>
          </div>

          <div className="chart-container" style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={paymentCollectionData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="month_name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip formatter={(value) => [`${value}%`]} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Collected" name={lang === 'id' ? 'Terkumpul' : 'Collected'} stackId="a" fill="#4f46e5" radius={[0, 0, 0, 0]} barSize={24} />
                <Bar dataKey="Outstanding" name={lang === 'id' ? 'Tunggakan' : 'Outstanding'} stackId="a" fill="#93c5fd" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Expense Breakdown Pie Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700' }}>
              {lang === 'id' ? 'Rincian Kategori Pengeluaran' : 'Expense Breakdown'}
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {lang === 'id' ? 'Juni 2026 (Juta Rupiah)' : 'June 2026 (M IDR)'}
            </p>
          </div>

          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ width: '100%', height: '140px', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [formatRupiah(value)]} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Pie Legend */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '16px', width: '100%' }}>
              {pieData.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: item.color }} />
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                    {getCategoryLabel(item.name)} ({formatShortRupiah(item.value).replace('Rp', '')})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
