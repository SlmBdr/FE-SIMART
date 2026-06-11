import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Home, 
  User, 
  Calendar, 
  DollarSign, 
  Clock, 
  X, 
  Activity,
  Plus,
  Grid,
  List,
  Wifi,
  Wind,
  Car,
  Key
} from 'lucide-react';

export default function HousesList({ lang }) {
  const [houses, setHouses] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [houseDetail, setHouseDetail] = useState(null);
  const [paymentGrid, setPaymentGrid] = useState([]);
  const [paymentYear, setPaymentYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState('detail'); // detail, payments, history
  
  // View states
  const [viewMode, setViewMode] = useState('grid'); // grid, list
  const [activeFilter, setActiveFilter] = useState('All Units');
 
  // Assign form state
  const [selectedResidentId, setSelectedResidentId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [evictDate, setEvictDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Add new house form state
  const [newHouseNumber, setNewHouseNumber] = useState('');
  const [showAddHouse, setShowAddHouse] = useState(false);

  useEffect(() => {
    fetchHouses();
    fetchResidents();
  }, []);

  const fetchHouses = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/houses');
      setHouses(res.data || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching houses:", error);
      setLoading(false);
    }
  };

  const fetchResidents = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/residents');
      setResidents(res.data || []);
    } catch (error) {
      console.error("Error fetching residents:", error);
    }
  };

  const handleHouseClick = async (house) => {
    setSelectedHouse(house);
    setActiveTab('detail');
    await fetchHouseDetails(house.id);
    await fetchPaymentGrid(house.id, paymentYear);
  };

  const fetchHouseDetails = async (id) => {
    try {
      const res = await axios.get(`http://localhost:8000/api/houses/${id}`);
      setHouseDetail(res.data);
    } catch (error) {
      console.error("Error fetching house details:", error);
    }
  };

  const fetchPaymentGrid = async (id, year) => {
    try {
      const res = await axios.get(`http://localhost:8000/api/houses/${id}/payments?year=${year}`);
      setPaymentGrid(res.data?.grid || []);
    } catch (error) {
      console.error("Error fetching payment grid:", error);
    }
  };

  const handleYearChange = async (e) => {
    const year = e.target.value;
    setPaymentYear(year);
    if (selectedHouse) {
      await fetchPaymentGrid(selectedHouse.id, year);
    }
  };

  const handleAddHouseSubmit = async (e) => {
    e.preventDefault();
    if (!newHouseNumber) return;
    try {
      await axios.post('http://localhost:8000/api/houses', {
        house_number: newHouseNumber
      });
      setNewHouseNumber('');
      setShowAddHouse(false);
      fetchHouses();
    } catch (error) {
      alert(error.response?.data?.errors?.house_number?.[0] || (lang === 'id' ? "Gagal menambah rumah" : "Failed to add house"));
    }
  };

  const handleAssignResident = async (e) => {
    e.preventDefault();
    if (!selectedResidentId || !startDate) return;
    try {
      await axios.post(`http://localhost:8000/api/houses/${selectedHouse.id}/assign`, {
        resident_id: selectedResidentId,
        start_date: startDate
      });
      setSelectedResidentId('');
      fetchHouses();
      fetchHouseDetails(selectedHouse.id);
      fetchPaymentGrid(selectedHouse.id, paymentYear);
    } catch (error) {
      alert(lang === 'id' ? "Gagal menaruh penghuni" : "Failed to assign resident");
    }
  };

  const handleEvictResident = async (e) => {
    e.preventDefault();
    const confirmMsg = lang === 'id' 
      ? "Apakah Anda yakin ingin mengosongkan rumah ini?" 
      : "Are you sure you want to vacate this house?";
    if (!window.confirm(confirmMsg)) return;
    try {
      await axios.post(`http://localhost:8000/api/houses/${selectedHouse.id}/evict`, {
        end_date: evictDate
      });
      fetchHouses();
      fetchHouseDetails(selectedHouse.id);
      fetchPaymentGrid(selectedHouse.id, paymentYear);
    } catch (error) {
      alert(lang === 'id' ? "Gagal mengosongkan rumah" : "Failed to vacate house");
    }
  };

  // Helper to dynamically assign unit specifications based on house numbers
  const getUnitSpecs = (houseNum) => {
    const num = parseInt(houseNum.replace(/[^0-9]/g, '')) || 1;
    const isId = lang === 'id';
    
    if (houseNum.startsWith('B') || num % 3 === 0) {
      return {
        type: isId ? '2KT · 65 m² · Lantai 2' : '2BR · 65 m² · Floor 2',
        price: isId ? 'Rp 6.200.000/bulan' : 'Rp 6,200,000/mo',
        facilities: [<Wifi size={14} />, <Wind size={14} />, <Car size={14} />, <Key size={14} />]
      };
    } else if (num % 2 === 0) {
      return {
        type: isId ? '1KT · 42 m² · Lantai 1' : '1BR · 42 m² · Floor 1',
        price: isId ? 'Rp 4.500.000/bulan' : 'Rp 4,500,000/mo',
        facilities: [<Wifi size={14} />, <Wind size={14} />, <Car size={14} />]
      };
    } else {
      return {
        type: isId ? 'Studio · 28 m² · Lantai 1' : 'Studio · 28 m² · Floor 1',
        price: isId ? 'Rp 3.200.000/bulan' : 'Rp 3,200,000/mo',
        facilities: [<Wifi size={14} />, <Wind size={14} />]
      };
    }
  };

  // Helper to map status to styling
  const getStatusBadge = (status) => {
    switch (status) {
      case 'dihuni':
        return { label: lang === 'id' ? 'Dihuni' : 'Occupied', bg: '#d1fae5', color: '#065f46' };
      case 'tidak_dihuni':
        return { label: lang === 'id' ? 'Kosong' : 'Vacant', bg: '#f3e8ff', color: '#6b21a8' };
      case 'perbaikan':
      case 'maintenance':
        return { label: lang === 'id' ? 'Perbaikan' : 'Maintenance', bg: '#ffedd5', color: '#9a3412' };
      default:
        return { label: lang === 'id' ? 'Kosong' : 'Vacant', bg: '#f3e8ff', color: '#6b21a8' };
    }
  };

  // Format currency Helper
  const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  // Calculate dynamic KPI statistics
  const totalUnits = houses.length > 0 ? houses.length : 228;
  const occupiedUnits = houses.length > 0 ? houses.filter(h => h.status === 'dihuni').length : 186;
  const vacantUnits = houses.length > 0 ? houses.filter(h => h.status === 'tidak_dihuni').length : 34;
  const maintenanceUnits = houses.length > 0 ? houses.filter(h => h.status === 'perbaikan' || h.status === 'maintenance').length : 8;

  // Filter houses list based on active pill
  const filteredHouses = houses.filter(h => {
    if (activeFilter === 'All Units') return true;
    if (activeFilter === 'Occupied') return h.status === 'dihuni';
    if (activeFilter === 'Vacant') return h.status === 'tidak_dihuni';
    if (activeFilter === 'Maintenance') return h.status === 'perbaikan' || h.status === 'maintenance';
    return true;
  });

  const getFilterLabel = (fName) => {
    const map = {
      'All Units': lang === 'id' ? 'Semua Unit' : 'All Units',
      'Occupied': lang === 'id' ? 'Dihuni' : 'Occupied',
      'Vacant': lang === 'id' ? 'Kosong' : 'Vacant',
      'Maintenance': lang === 'id' ? 'Perbaikan' : 'Maintenance'
    };
    return map[fName] || fName;
  };

  const getMonthNameTranslatedGrid = (name) => {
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

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="avatar" style={{ animation: 'spin 1s linear infinite', background: 'var(--primary-glow)', color: 'var(--primary)' }}>
          <Activity size={24} />
        </div>
        <span style={{ marginLeft: '12px', color: 'var(--text-secondary)' }}>
          {lang === 'id' ? 'Memuat blok rumah...' : 'Loading house units...'}
        </span>
      </div>
    );
  }

  return (
    <div>
      {/* KPI Stats Row */}
      <div className="kpi-row-figma">
        {/* Card 1: Total Units */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Total Unit' : 'Total Units'}</span>
            <span className="kpi-value-figma">{totalUnits}</span>
          </div>
          <div className="kpi-icon-container-figma" style={{ backgroundColor: 'rgba(79, 70, 229, 0.08)', color: '#4f46e5' }}>
            <Home size={20} />
          </div>
        </div>

        {/* Card 2: Occupied */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Dihuni' : 'Occupied'}</span>
            <span className="kpi-value-figma" style={{ color: '#10b981' }}>{occupiedUnits}</span>
          </div>
          <div className="kpi-icon-container-figma" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: '#10b981' }}>
            <Home size={20} />
          </div>
        </div>

        {/* Card 3: Vacant */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Kosong' : 'Vacant'}</span>
            <span className="kpi-value-figma" style={{ color: '#4f46e5' }}>{vacantUnits}</span>
          </div>
          <div className="kpi-icon-container-figma" style={{ backgroundColor: 'rgba(139, 92, 246, 0.08)', color: '#8b5cf6' }}>
            <Home size={20} />
          </div>
        </div>

        {/* Card 4: Maintenance */}
        <div className="kpi-card-figma">
          <div className="kpi-content-figma">
            <span className="kpi-label-figma">{lang === 'id' ? 'Perbaikan' : 'Maintenance'}</span>
            <span className="kpi-value-figma" style={{ color: '#f59e0b' }}>{maintenanceUnits}</span>
          </div>
          <div className="kpi-icon-container-figma" style={{ backgroundColor: 'rgba(245, 158, 11, 0.08)', color: '#f59e0b' }}>
            <Home size={20} />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Grid View Control */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div className="filter-tabs-container" style={{ marginBottom: 0 }}>
          {['All Units', 'Occupied', 'Vacant', 'Maintenance'].map(filterName => (
            <div 
              key={filterName}
              className={`filter-tab ${activeFilter === filterName ? 'active' : ''}`}
              onClick={() => setActiveFilter(filterName)}
            >
              {getFilterLabel(filterName)}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="view-toggle-container">
            <button 
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={16} />
            </button>
            <button 
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={16} />
            </button>
          </div>

          <button className="btn btn-primary" onClick={() => setShowAddHouse(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', fontSize: '13px' }}>
            <Plus size={14} /> {lang === 'id' ? 'Tambah Rumah Baru' : 'Add New House'}
          </button>
        </div>
      </div>

      {/* Houses View Mode (Grid vs List) */}
      {viewMode === 'grid' ? (
        <div className="house-grid-figma">
          {filteredHouses.length === 0 ? (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              {lang === 'id' ? 'Tidak ada data unit perumahan.' : 'No housing units found.'}
            </div>
          ) : (
            filteredHouses.map((house) => {
              const spec = getUnitSpecs(house.house_number);
              const badge = getStatusBadge(house.status);
              return (
                <div 
                  key={house.id} 
                  className="house-card-figma"
                  onClick={() => handleHouseClick(house)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="house-header-figma">
                    <span className="house-unit-number-figma">{house.house_number}</span>
                    <span 
                      className="badge" 
                      style={{ backgroundColor: badge.bg, color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <span className="house-spec-text-figma">{spec.type}</span>
                  
                  <div className="house-resident-figma">
                    {house.status === 'dihuni' && house.current_resident ? (
                      <>
                        <User size={14} style={{ color: 'var(--text-secondary)' }} />
                        <span>{house.current_resident.name}</span>
                      </>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontWeight: '400', fontSize: '13px' }}>
                        {lang === 'id' ? 'Tidak Ada Penghuni' : 'No Resident'}
                      </span>
                    )}
                  </div>

                  <div className="house-facilities-figma">
                    {spec.facilities.map((facIcon, i) => (
                      <div key={i} className="house-facility-icon-figma">
                        {facIcon}
                      </div>
                    ))}
                  </div>

                  <div className="house-price-figma">
                    {spec.price}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* List Mode View */
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>{lang === 'id' ? 'Nomor Unit' : 'Unit Number'}</th>
                  <th>{lang === 'id' ? 'Status' : 'Status'}</th>
                  <th>{lang === 'id' ? 'Spesifikasi' : 'Specifications'}</th>
                  <th>{lang === 'id' ? 'Penghuni' : 'Resident'}</th>
                  <th>{lang === 'id' ? 'Harga Sewa' : 'Rental Price'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredHouses.map((house) => {
                  const spec = getUnitSpecs(house.house_number);
                  const badge = getStatusBadge(house.status);
                  return (
                    <tr 
                      key={house.id} 
                      onClick={() => handleHouseClick(house)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ fontWeight: '700', fontSize: '15px' }}>{house.house_number}</td>
                      <td>
                        <span 
                          className="badge" 
                          style={{ backgroundColor: badge.bg, color: badge.color }}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{spec.type}</td>
                      <td>
                        {house.status === 'dihuni' && house.current_resident ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500' }}>
                            <User size={14} /> {house.current_resident.name}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>-</span>
                        )}
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{spec.price}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Add House */}
      {showAddHouse && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>{lang === 'id' ? 'Tambah Rumah' : 'Add House'}</h3>
              <button className="close-btn" onClick={() => setShowAddHouse(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAddHouseSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">{lang === 'id' ? 'Nomor Rumah (contoh: A-21)' : 'House Number (e.g. A-21)'}</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={newHouseNumber} 
                    onChange={(e) => setNewHouseNumber(e.target.value)} 
                    placeholder={lang === 'id' ? 'Masukkan nomor rumah' : 'Enter house number'} 
                    required 
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddHouse(false)}>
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

      {/* House Details Modal */}
      {selectedHouse && houseDetail && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Home size={22} style={{ color: 'var(--primary)' }} /> {lang === 'id' ? 'Rumah' : 'House'} {houseDetail.house_number}
                </h3>
                <span className={`badge`} style={{ marginTop: '4px', backgroundColor: getStatusBadge(houseDetail.status).bg, color: getStatusBadge(houseDetail.status).color }}>
                  {getStatusBadge(houseDetail.status).label}
                </span>
              </div>
              <button className="close-btn" onClick={() => setSelectedHouse(null)}><X size={20} /></button>
            </div>

            {/* Modal Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', padding: '0 24px' }}>
              <button 
                style={{ 
                  padding: '16px 20px', 
                  background: 'none', 
                  border: 'none', 
                  borderBottom: activeTab === 'detail' ? '2px solid var(--primary)' : 'none', 
                  color: activeTab === 'detail' ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
                onClick={() => setActiveTab('detail')}
              >
                {lang === 'id' ? 'Detail & Penghuni' : 'Details & Resident'}
              </button>
              <button 
                style={{ 
                  padding: '16px 20px', 
                  background: 'none', 
                  border: 'none', 
                  borderBottom: activeTab === 'payments' ? '2px solid var(--primary)' : 'none', 
                  color: activeTab === 'payments' ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
                onClick={() => setActiveTab('payments')}
              >
                {lang === 'id' ? `Status Iuran (${paymentYear})` : `Payment Status (${paymentYear})`}
              </button>
              <button 
                style={{ 
                  padding: '16px 20px', 
                  background: 'none', 
                  border: 'none', 
                  borderBottom: activeTab === 'history' ? '2px solid var(--primary)' : 'none', 
                  color: activeTab === 'history' ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
                onClick={() => setActiveTab('history')}
              >
                {lang === 'id' ? 'Riwayat Penghuni' : 'Resident History'}
              </button>
            </div>

            <div className="modal-body" style={{ minHeight: '300px' }}>
              {/* Tab 1: Detail & Penghuni */}
              {activeTab === 'detail' && (
                <div>
                  {houseDetail.status === 'dihuni' && houseDetail.current_resident ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', backgroundColor: 'rgba(0,0,0,0.02)' }}>
                        <div className="avatar" style={{ width: '48px', height: '48px', fontSize: '18px' }}>
                          {houseDetail.current_resident.name.charAt(0)}
                        </div>
                        <div>
                          <h4 style={{ fontSize: '16px', fontWeight: '700' }}>{houseDetail.current_resident.name}</h4>
                          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            Status:{' '}
                            <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>
                              {houseDetail.current_resident.resident_status === 'tetap' 
                                ? (lang === 'id' ? 'Tetap' : 'Permanent') 
                                : (lang === 'id' ? 'Kontrak' : 'Contract')}
                            </span>{' '}
                            | {lang === 'id' ? 'Telp' : 'Phone'}: {houseDetail.current_resident.phone}
                          </p>
                        </div>
                      </div>

                      {/* Evict Form */}
                      <form onSubmit={handleEvictResident} className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--danger)', marginBottom: '12px' }}>
                          {lang === 'id' ? 'Kosongkan Rumah (Penghuni Pindah)' : 'Vacate House (Resident Moved Out)'}
                        </h4>
                        <div className="form-group" style={{ marginBottom: '16px' }}>
                          <label className="form-label">{lang === 'id' ? 'Tanggal Selesai Huni' : 'Move Out Date'}</label>
                           <input 
                            type="date" 
                            className="form-control" 
                            value={evictDate} 
                            onChange={(e) => setEvictDate(e.target.value)} 
                            required 
                          />
                        </div>
                        <button type="submit" className="btn btn-danger" style={{ width: '100%' }}>
                          {lang === 'id' ? 'Kosongkan Rumah' : 'Vacate House'}
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div>
                      <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>
                        <Home size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                        <p>{lang === 'id' ? 'Rumah ini saat ini kosong (tidak dihuni).' : 'This house is currently vacant.'}</p>
                      </div>

                      {/* Assign Form */}
                      <form onSubmit={handleAssignResident} className="glass-card">
                        <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>
                          {lang === 'id' ? 'Tempatkan Penghuni Baru' : 'Assign New Resident'}
                        </h4>
                        
                        <div className="form-group">
                          <label className="form-label">{lang === 'id' ? 'Pilih Penghuni' : 'Select Resident'}</label>
                          <select 
                            className="form-control" 
                            value={selectedResidentId} 
                            onChange={(e) => setSelectedResidentId(e.target.value)}
                            required
                          >
                            <option value="">{lang === 'id' ? '-- Pilih Penghuni --' : '-- Select Resident --'}</option>
                            {residents.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name} ({r.resident_status === 'tetap' ? (lang === 'id' ? 'Tetap' : 'Permanent') : (lang === 'id' ? 'Kontrak' : 'Contract')})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="form-group">
                          <label className="form-label">{lang === 'id' ? 'Tanggal Mulai Huni' : 'Move In Date'}</label>
                          <input 
                            type="date" 
                            className="form-control" 
                            value={startDate} 
                            onChange={(e) => setStartDate(e.target.value)} 
                            required 
                          />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                          {lang === 'id' ? 'Daftarkan ke Rumah' : 'Assign to House'}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Status Iuran */}
              {activeTab === 'payments' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                      {lang === 'id' ? 'Tahun Pembayaran:' : 'Payment Year:'}
                    </span>
                    <select 
                      className="form-control" 
                      style={{ width: '120px', padding: '8px' }} 
                      value={paymentYear}
                      onChange={handleYearChange}
                    >
                      <option value="2025">2025</option>
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                    </select>
                  </div>

                  <div className="payment-grid-matrix">
                    {paymentGrid.map((row) => (
                      <div key={row.month} className="payment-grid-row">
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '14px' }}>
                            {getMonthNameTranslatedGrid(row.month_name)}
                          </div>
                          {row.occupied && row.resident ? (
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {lang === 'id' ? 'Oleh:' : 'By:'} {row.resident.name} ({row.resident.resident_status === 'tetap' ? (lang === 'id' ? 'Tetap' : 'Permanent') : (lang === 'id' ? 'Kontrak' : 'Contract')})
                            </span>
                          ) : (
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {lang === 'id' ? 'Kosong' : 'Vacant'}
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          {/* Satpam Status */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                            <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
                              {lang === 'id' ? 'Satpam' : 'Security'}
                            </span>
                            <span className={`badge ${
                              row.satpam.status === 'lunas' ? 'badge-success' : 
                              row.satpam.status === 'kosong' ? 'badge-muted' : 'badge-danger'
                            }`}>
                              {row.satpam.status === 'lunas' 
                                ? (lang === 'id' ? 'Lunas' : 'Paid') 
                                : row.satpam.status === 'kosong' 
                                  ? (lang === 'id' ? 'Bebas' : 'Waived') 
                                  : (lang === 'id' ? 'Belum Lunas' : 'Unpaid')}
                            </span>
                          </div>
                          {/* Kebersihan Status */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                            <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
                              {lang === 'id' ? 'Kebersihan' : 'Cleaning'}
                            </span>
                            <span className={`badge ${
                              row.kebersihan.status === 'lunas' ? 'badge-success' : 
                              row.kebersihan.status === 'kosong' ? 'badge-muted' : 'badge-danger'
                            }`}>
                              {row.kebersihan.status === 'lunas' 
                                ? (lang === 'id' ? 'Lunas' : 'Paid') 
                                : row.kebersihan.status === 'kosong' 
                                  ? (lang === 'id' ? 'Bebas' : 'Waived') 
                                  : (lang === 'id' ? 'Belum Lunas' : 'Unpaid')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Riwayat Penghuni */}
              {activeTab === 'history' && (
                <div>
                  {(!houseDetail.histories || houseDetail.histories.length === 0) ? (
                    <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>
                      <Clock size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                      <p>{lang === 'id' ? 'Belum ada riwayat penghuni tercatat.' : 'No resident history recorded yet.'}</p>
                    </div>
                  ) : (
                    <ul className="timeline">
                      {houseDetail.histories.map((hist) => (
                        <li key={hist.id} className="timeline-item">
                          <div className="timeline-date">
                            {new Date(hist.start_date).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            {lang === 'id' ? ' s/d ' : ' to '}
                            {hist.is_active ? (
                              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>
                                {lang === 'id' ? 'Sekarang (Aktif)' : 'Present (Active)'}
                              </span>
                            ) : (
                              new Date(hist.end_date).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                            )}
                          </div>
                          <div className="timeline-title">
                            {hist.resident.name}
                            <span className={`badge ${hist.resident.resident_status === 'tetap' ? 'badge-info' : 'badge-warning'}`} style={{ marginLeft: '8px', fontSize: '10px', padding: '2px 6px' }}>
                              {hist.resident.resident_status === 'tetap' ? (lang === 'id' ? 'Tetap' : 'Permanent') : (lang === 'id' ? 'Kontrak' : 'Contract')}
                            </span>
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {lang === 'id' ? 'Telp' : 'Phone'}: {hist.resident.phone}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
