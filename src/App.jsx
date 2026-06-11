import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import HousesList from './components/HousesList';
import ResidentsList from './components/ResidentsList';
import PaymentsManager from './components/PaymentsManager';
import ExpensesManager from './components/ExpensesManager';
import Reports from './components/Reports';
import { 
  Home, 
  Building, 
  Users, 
  CreditCard, 
  TrendingDown, 
  FileText, 
  Sun, 
  Moon,
  Activity,
  Search,
  Bell,
  Plus,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Lock
} from 'lucide-react';


const IndonesiaFlagIcon = () => (
  <svg width="18" height="12" viewBox="0 0 3 2" style={{ border: '1px solid rgba(0,0,0,0.15)', borderRadius: '2px', display: 'inline-block', flexShrink: 0, marginRight: '4px' }}>
    <rect width="3" height="1" fill="#e70012"/>
    <rect y="1" width="3" height="1" fill="#fff"/>
  </svg>
);

const UKFlagIcon = () => (
  <svg width="18" height="12" viewBox="0 0 50 30" style={{ border: '1px solid rgba(0,0,0,0.15)', borderRadius: '2px', display: 'inline-block', flexShrink: 0, marginRight: '4px' }}>
    <rect width="50" height="30" fill="#012169" />
    <path d="M0 0 L50 30 M50 0 L0 30" stroke="#fff" strokeWidth="6" />
    <path d="M0 0 L50 30 M50 0 L0 30" stroke="#C8102E" strokeWidth="2" />
    <path d="M25 0 V30 M0 15 H50" stroke="#fff" strokeWidth="10" />
    <path d="M25 0 V30 M0 15 H50" stroke="#C8102E" strokeWidth="6" />
  </svg>
);

function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [theme, setTheme] = useState('light');
  const [isMinimized, setIsMinimized] = useState(false);
  const [lang, setLang] = useState('id');
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('simart_is_logged_in') === 'true');
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    // Set theme attribute on html/body element
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    const normalizedEmail = emailInput.trim().toLowerCase();
    if ((normalizedEmail === 'admin@simart.com' || normalizedEmail === 'admin') && passwordInput === 'password123') {
      setIsLoggedIn(true);
      setShowLoginForm(false);
      localStorage.setItem('simart_is_logged_in', 'true');
      setLoginError('');
      setEmailInput('');
      setPasswordInput('');
    } else {
      setLoginError(lang === 'id' ? 'Email atau Password salah!' : 'Invalid Email or Password!');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('simart_is_logged_in');
  };

  const menuItems = [
    { id: 'dashboard', label: lang === 'id' ? 'Dashboard' : 'Dashboard', icon: <Home size={18} /> },
    { id: 'expenses', label: lang === 'id' ? 'Pengeluaran' : 'Expenses', icon: <TrendingDown size={18} /> },
    { id: 'houses', label: lang === 'id' ? 'Daftar Rumah' : 'House List', icon: <Building size={18} /> },
    { id: 'payments', label: lang === 'id' ? 'Manajemen Pembayaran' : 'Payment Management', icon: <CreditCard size={18} /> },
    { id: 'reports', label: lang === 'id' ? 'Laporan Keuangan' : 'Report', icon: <FileText size={18} /> },
    { id: 'residents', label: lang === 'id' ? 'Daftar Warga' : 'Residential List', icon: <Users size={18} /> },
  ];

  const renderContent = () => {
    switch(activeMenu) {
      case 'dashboard':
        return <Dashboard lang={lang} />;
      case 'expenses':
        return <ExpensesManager lang={lang} />;
      case 'houses':
        return <HousesList lang={lang} />;
      case 'payments':
        return <PaymentsManager lang={lang} />;
      case 'reports':
        return <Reports lang={lang} />;
      case 'residents':
        return <ResidentsList lang={lang} />;
      default:
        return <Dashboard lang={lang} />;
    }
  };

  const getHeaderTitle = () => {
    if (lang === 'id') {
      switch(activeMenu) {
        case 'dashboard':
          return { title: 'Dashboard', desc: 'Selamat datang kembali, Admin Dwiputra' };
        case 'expenses':
          return { title: 'Pengeluaran', desc: 'Lacak biaya operasional gedung komplek' };
        case 'houses':
          return { title: 'Daftar Rumah', desc: 'Kelola semua daftar unit rumah' };
        case 'payments':
          return { title: 'Manajemen Pembayaran', desc: 'Pantau pembayaran iuran warga' };
        case 'reports':
          return { title: 'Laporan Keuangan', desc: 'Analisis dan ringkasan keuangan komplek' };
        case 'residents':
          return { title: 'Daftar Warga', desc: 'Semua warga komplek yang terdaftar' };
        default:
          return { title: 'Dashboard', desc: '' };
      }
    } else {
      switch(activeMenu) {
        case 'dashboard':
          return { title: 'Dashboard', desc: 'Welcome back, Admin Dwiputra' };
        case 'expenses':
          return { title: 'Expenses', desc: 'Track building operational costs' };
        case 'houses':
          return { title: 'House List', desc: 'Manage all unit listings' };
        case 'payments':
          return { title: 'Payment Management', desc: 'Monitor resident payments' };
        case 'reports':
          return { title: 'Report', desc: 'Analytics and financial summaries' };
        case 'residents':
          return { title: 'Residential List', desc: 'All registered residents' };
        default:
          return { title: 'Dashboard', desc: '' };
      }
    }
  };

  const { title, desc } = getHeaderTitle();

  if (!isLoggedIn) {
    return (
      <div className="app-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', '--sidebar-width': '0px' }}>
        <header className="header" style={{ left: 0, width: '100%', padding: '0 40px' }}>
          <div className="header-title" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="avatar" style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <Building size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '800', lineHeight: 1.1 }}>SIMART</h2>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{lang === 'id' ? 'Sistem Informasi dan Manajemen RT' : 'RT Information & Management'}</span>
            </div>
          </div>
          
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button className="theme-toggle-btn" onClick={toggleTheme} title={lang === 'id' ? "Ubah Tema" : "Toggle Theme"}>
              {theme === 'dark' ? <Sun size={18} style={{ color: '#fbbf24' }} /> : <Moon size={18} style={{ color: 'var(--text-primary)' }} />}
            </button>
            <button 
              className="lang-toggle-btn" 
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              title={lang === 'id' ? 'Switch to English' : 'Ubah ke Bahasa Indonesia'}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40px', padding: '0 16px', borderRadius: '20px' }}
            >
              {lang === 'id' ? (
                <>
                  <IndonesiaFlagIcon />
                  <span>ID</span>
                </>
              ) : (
                <>
                  <UKFlagIcon />
                  <span>EN</span>
                </>
              )}
            </button>
            
            {showLoginForm ? (
              <button className="btn btn-secondary" onClick={() => setShowLoginForm(false)} style={{ padding: '8px 16px', borderRadius: '8px' }}>
                {lang === 'id' ? 'Kembali' : 'Back'}
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => { setShowLoginForm(true); setLoginError(''); }} style={{ padding: '8px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={16} />
                <span>{lang === 'id' ? 'Login Admin' : 'Admin Login'}</span>
              </button>
            )}
          </div>
        </header>

        <main className="main-wrapper" style={{ marginLeft: 0, paddingTop: 'calc(var(--header-height) + 20px)', paddingLeft: '40px', paddingRight: '40px' }}>
          <div className="content-container">
            {showLoginForm ? (
              <div className="login-overlay">
                <form className="login-card" onSubmit={handleLogin}>
                  <div className="login-header">
                    <h2>{lang === 'id' ? 'Login Admin SIMART' : 'SIMART Admin Login'}</h2>
                    <p>{lang === 'id' ? 'Masuk untuk mengelola data warga dan keuangan' : 'Sign in to manage residents and finances'}</p>
                  </div>

                  {loginError && <div className="login-error">{loginError}</div>}

                  <div className="form-group">
                    <label>{lang === 'id' ? 'Username / Email' : 'Username / Email'}</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="admin@simart.com" 
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label>{lang === 'id' ? 'Password' : 'Password'}</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      required 
                    />
                  </div>

                  <button type="submit" className="login-btn">
                    <Lock size={16} />
                    <span>{lang === 'id' ? 'Masuk' : 'Login'}</span>
                  </button>

                  <div className="login-demo-info">
                    <strong>Demo Credentials:</strong><br />
                    Email: <code>admin@simart.com</code><br />
                    Password: <code>password123</code>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                <div className="public-hero">
                  <h2>{lang === 'id' ? 'Selamat Datang di Portal Warga SIMART' : 'Welcome to SIMART Resident Portal'}</h2>
                  <p>
                    {lang === 'id' 
                      ? 'SIMART (Sistem Informasi dan Manajemen RT) adalah platform digital untuk memfasilitasi transparansi administrasi, pendataan warga, serta pelaporan informasi secara real-time di lingkungan RT.03 / RW.08.' 
                      : 'SIMART (RT Information & Management System) is a digital platform designed to facilitate administrative transparency, resident data management, and real-time community reporting for RT.03 / RW.08.'}
                  </p>
                  <div className="public-hero-meta">
                    <div className="public-meta-item">
                      <Building size={16} />
                      <span>RT.03 / RW.08 Komplek</span>
                    </div>
                    <div className="public-meta-item">
                      <Users size={16} />
                      <span>{lang === 'id' ? 'Ketua RT: Admin Dwiputra' : 'RT Chairman: Admin Dwiputra'}</span>
                    </div>
                  </div>
                </div>

                <Dashboard lang={lang} isPublic={true} />
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ '--sidebar-width': isMinimized ? '80px' : '280px' }}>
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-logo" style={{ justifyContent: isMinimized ? 'center' : 'flex-start', padding: isMinimized ? '16px 0' : '24px' }}>
          <div className="avatar" style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', flexShrink: 0 }}>
            <Building size={18} />
          </div>
          {!isMinimized && (
            <div className="sidebar-logo-text" style={{ marginLeft: '12px' }}>
              <h1 style={{ fontSize: '18px', fontWeight: '800' }}>SIMART</h1>
              <span className="sidebar-logo-subtitle">{lang === 'id' ? 'Sistem Informasi dan Manajemen RT' : 'RT Information & Management System'}</span>
            </div>
          )}
          <button 
            onClick={() => setIsMinimized(!isMinimized)} 
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '6px',
              marginLeft: isMinimized ? '0' : 'auto',
              transition: 'all var(--transition-fast)'
            }}
            className="theme-toggle-btn"
            title={isMinimized ? (lang === 'id' ? "Perluas Menu" : "Expand Menu") : (lang === 'id' ? "Perkecil Menu" : "Minimize Menu")}
          >
            {isMinimized ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {!isMinimized && <span className="menu-section-title">{lang === 'id' ? 'Menu Utama' : 'Main Menu'}</span>}
          <ul className="sidebar-menu" style={{ padding: '0 16px', flexGrow: 0, marginTop: '4px' }}>
            {menuItems.map((item) => (
              <li key={item.id} style={{ listStyle: 'none' }}>
                <a 
                  className={`menu-item ${activeMenu === item.id ? 'active' : ''}`}
                  onClick={() => setActiveMenu(item.id)}
                  title={isMinimized ? item.label : undefined}
                  style={{ justifyContent: isMinimized ? 'center' : 'flex-start', padding: isMinimized ? '12px 0' : '12px 16px' }}
                >
                  {item.icon}
                  {!isMinimized && <span>{item.label}</span>}
                </a>
              </li>
            ))}
          </ul>

          {!isMinimized && <span className="menu-section-title" style={{ marginTop: '20px' }}>{lang === 'id' ? 'Pengaturan' : 'Settings'}</span>}
          <ul className="sidebar-menu" style={{ padding: '0 16px', flexGrow: 0, marginTop: '4px', marginBottom: '16px' }}>
            <li style={{ listStyle: 'none' }}>
              <a 
                className="menu-item" 
                onClick={() => alert(lang === 'id' ? "Fitur Notifikasi segera hadir!" : "Notification feature coming soon!")}
                title={isMinimized ? (lang === 'id' ? "Notifikasi" : "Notifications") : undefined}
                style={{ justifyContent: isMinimized ? 'center' : 'flex-start', padding: isMinimized ? '12px 0' : '12px 16px' }}
              >
                <Bell size={18} />
                {!isMinimized && <span>{lang === 'id' ? 'Notifikasi' : 'Notifications'}</span>}
              </a>
            </li>
            <li style={{ listStyle: 'none' }}>
              <a 
                className="menu-item" 
                onClick={() => alert(lang === 'id' ? "Fitur Pengaturan segera hadir!" : "Settings feature coming soon!")}
                title={isMinimized ? (lang === 'id' ? "Pengaturan" : "Settings") : undefined}
                style={{ justifyContent: isMinimized ? 'center' : 'flex-start', padding: isMinimized ? '12px 0' : '12px 16px' }}
              >
                <Users size={18} />
                {!isMinimized && <span>{lang === 'id' ? 'Pengaturan' : 'Settings'}</span>}
              </a>
            </li>
          </ul>
        </div>

        <div className="sidebar-footer" style={{ justifyContent: isMinimized ? 'center' : 'space-between', padding: isMinimized ? '24px 0' : '24px' }}>
          {!isMinimized && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{lang === 'id' ? 'Ketua RT Komplek' : 'RT Chairman'}</span>
              <span style={{ fontSize: '11px', color: 'var(--sidebar-text)' }}>RT.03 / RW.08</span>
            </div>
          )}
          <button 
            className="logout-btn" 
            onClick={handleLogout} 
            title={lang === 'id' ? "Keluar" : "Logout"}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '6px',
              marginLeft: isMinimized ? '0' : 'auto',
              transition: 'all var(--transition-fast)'
            }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Main Content Page Area */}
      <main className="main-wrapper">
        <header className="header">
          <div className="header-title">
            <h2>{title}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '2px' }}>{desc}</p>
          </div>
          
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button className="theme-toggle-btn" onClick={toggleTheme} title={lang === 'id' ? "Ubah Tema" : "Toggle Theme"}>
              {theme === 'dark' ? <Sun size={18} style={{ color: '#fbbf24' }} /> : <Moon size={18} style={{ color: 'var(--text-primary)' }} />}
            </button>
            <button 
              className="lang-toggle-btn" 
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              title={lang === 'id' ? 'Switch to English' : 'Ubah ke Bahasa Indonesia'}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40px', padding: '0 16px', borderRadius: '20px' }}
            >
              {lang === 'id' ? (
                <>
                  <IndonesiaFlagIcon />
                  <span>ID</span>
                </>
              ) : (
                <>
                  <UKFlagIcon />
                  <span>EN</span>
                </>
              )}
            </button>
          </div>
        </header>

        <div className="content-container">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;

