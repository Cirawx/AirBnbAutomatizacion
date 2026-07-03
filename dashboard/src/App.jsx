import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Calendar, 
  CheckSquare, 
  MessageSquare, 
  Plus, 
  Moon, 
  Sun, 
  DollarSign, 
  Users, 
  Percent, 
  Settings, 
  Send, 
  Activity, 
  RefreshCw,
  PlusCircle,
  Clock,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  BarChart2,
  Download,
  FileSpreadsheet,
  Trash2,
  Edit3
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

// Datos estáticos/semilla iniciales de respaldo
const INITIAL_PROPERTIES = [
  { id: 'p1', name: 'Depto Costanera Centro', address: 'Av. Providencia 1234, Santiago', rooms: 2, icalUrl: 'https://www.airbnb.com/calendar/ical/123456.ics?s=abcdef' },
  { id: 'p2', name: 'Estudio Forestal Park', address: 'Ismael Valdés Vergara 500, Santiago', rooms: 1, icalUrl: 'https://www.airbnb.com/calendar/ical/789101.ics?s=ghijk' }
];

const INITIAL_RESERVATIONS = [
  { id: 'HM12345678', propertyId: 'p1', propertyName: 'Depto Costanera Centro', guestName: 'John Doe', guestPhone: '+56999999999', checkIn: '2026-07-03', checkOut: '2026-07-06', priceTotal: 250, currency: 'USD', guestsCount: 2, status: 'confirmed' },
  { id: 'HM87654321', propertyId: 'p2', propertyName: 'Estudio Forestal Park', guestName: 'Jane Smith', guestPhone: '+56988888888', checkIn: '2026-07-01', checkOut: '2026-07-03', priceTotal: 180, currency: 'USD', guestsCount: 1, status: 'checked_out' },
  { id: 'HM99112233', propertyId: 'p1', propertyName: 'Depto Costanera Centro', guestName: 'Carlos Ruiz', guestPhone: '+56977777777', checkIn: '2026-07-08', checkOut: '2026-07-12', priceTotal: 340, currency: 'USD', guestsCount: 3, status: 'confirmed' }
];

const INITIAL_CLEANINGS = [
  { id: 'c1', reservationId: 'HM87654321', propertyName: 'Estudio Forestal Park', cleanerName: 'María Gómez', scheduledDate: '2026-07-03 12:00', status: 'pending', notes: 'Limpieza general profunda, cambiar sábanas de cama matrimonial.', createdAt: 1782970000000 }
];

const INITIAL_FAQS = [
  { id: 'f1', propertyId: 'p1', keyword: 'wifi', responseText: '🔑 La red de WiFi es "Costanera_Guest" y la contraseña es "Costanera2026!".' },
  { id: 'f2', propertyId: 'p1', keyword: 'clave', responseText: '🔑 La chapa digital tiene la clave temporal: 1290# (Válida solo durante tu estadía).' },
  { id: 'f3', propertyId: 'p2', keyword: 'wifi', responseText: '🔑 La red de WiFi es "Forestal_Estudio" y la contraseña es "ForestalFree".' }
];

const EARNINGS_DATA = [
  { month: 'Ene', ingresos: 1200 },
  { month: 'Feb', ingresos: 1500 },
  { month: 'Mar', ingresos: 1100 },
  { month: 'Abr', ingresos: 1900 },
  { month: 'May', ingresos: 2300 },
  { month: 'Jun', ingresos: 2100 },
  { month: 'Jul', ingresos: 2500 }
];

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [properties, setProperties] = useState(() => {
    const saved = localStorage.getItem('properties');
    return saved ? JSON.parse(saved) : INITIAL_PROPERTIES;
  });
  const [reservations, setReservations] = useState(() => {
    const saved = localStorage.getItem('reservations');
    return saved ? JSON.parse(saved) : INITIAL_RESERVATIONS;
  });
  const [cleanings, setCleanings] = useState(() => {
    const saved = localStorage.getItem('cleanings');
    return saved ? JSON.parse(saved) : INITIAL_CLEANINGS;
  });
  const [faqs, setFaqs] = useState(() => {
    const saved = localStorage.getItem('faqs');
    return saved ? JSON.parse(saved) : INITIAL_FAQS;
  });

  // Estado para creación / modales
  const [showAddResModal, setShowAddResModal] = useState(false);
  const [showAddPropModal, setShowAddPropModal] = useState(false);
  const [showEditPropModal, setShowEditPropModal] = useState(false);
  const [editingProp, setEditingProp] = useState(null);
  const [newRes, setNewRes] = useState({ id: '', propertyId: 'p1', guestName: '', guestPhone: '', checkIn: '', checkOut: '', priceTotal: '', guestsCount: 1 });
  const [newProp, setNewProp] = useState({ name: '', address: '', rooms: 1, icalUrl: '' });

  // Filtros de Reportes
  const [reportStartDate, setReportStartDate] = useState('2026-07-01');
  const [reportEndDate, setReportEndDate] = useState('2026-07-31');
  const [reportPropertyId, setReportPropertyId] = useState('all');

  // Filtros y paginación para Reservas
  const [resFilter, setResFilter] = useState('all'); // 'all', 'confirmed', 'checked_out', 'cancelled'
  const [resPage, setResPage] = useState(1);

  // Filtros y paginación para Limpiezas
  const [cleanFilter, setCleanFilter] = useState('all'); // 'all', 'pending', 'completed'
  const [cleanPage, setCleanPage] = useState(1);
  const itemsPerPage = 7; // Límite de elementos por página
  
  // Guardar en localStorage
  useEffect(() => {
    localStorage.setItem('properties', JSON.stringify(properties));
  }, [properties]);
  useEffect(() => {
    localStorage.setItem('reservations', JSON.stringify(reservations));
  }, [reservations]);
  useEffect(() => {
    localStorage.setItem('cleanings', JSON.stringify(cleanings));
  }, [cleanings]);
  useEffect(() => {
    localStorage.setItem('faqs', JSON.stringify(faqs));
  }, [faqs]);

  // Aplicar tema
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Función para simular una reserva automática de Airbnb (para testear n8n)
  const triggerSimulation = () => {
    const randomId = 'HM' + Math.floor(10000000 + Math.random() * 90000000);
    const names = ['Sofía González', 'Andrés Silva', 'Laura Valenzuela', 'Felipe Muñoz'];
    const selectedName = names[Math.floor(Math.random() * names.length)];
    const selectedProp = properties[Math.floor(Math.random() * properties.length)];
    const today = new Date();
    const checkInDate = new Date(today);
    checkInDate.setDate(today.getDate() + Math.floor(Math.random() * 5) + 1);
    const checkOutDate = new Date(checkInDate);
    checkOutDate.setDate(checkInDate.getDate() + Math.floor(Math.random() * 4) + 1);

    const checkInStr = checkInDate.toISOString().split('T')[0];
    const checkOutStr = checkOutDate.toISOString().split('T')[0];
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const price = nights * (selectedProp.id === 'p1' ? 85 : 60);

    const simulatedRes = {
      id: randomId,
      propertyId: selectedProp.id,
      propertyName: selectedProp.name,
      guestName: selectedName,
      guestPhone: '+569' + Math.floor(10000000 + Math.random() * 90000000),
      checkIn: checkInStr,
      checkOut: checkOutStr,
      priceTotal: price,
      currency: 'USD',
      guestsCount: Math.floor(Math.random() * 2) + 1,
      status: 'confirmed'
    };

    setReservations(prev => [simulatedRes, ...prev]);
    alert(`🤖 Simulación: ¡Nueva reserva de Airbnb recibida!\nHuésped: ${selectedName}\nDepto: ${selectedProp.name}\nTotal: $${price} USD`);
  };

  const handleCreateReservation = (e) => {
    e.preventDefault();
    const prop = properties.find(p => p.id === newRes.propertyId);
    const created = {
      ...newRes,
      propertyName: prop ? prop.name : '',
      priceTotal: parseFloat(newRes.priceTotal),
      status: 'confirmed'
    };
    setReservations(prev => [created, ...prev]);
    setShowAddResModal(false);
    setNewRes({ id: '', propertyId: 'p1', guestName: '', guestPhone: '', checkIn: '', checkOut: '', priceTotal: '', guestsCount: 1 });
  };

  const handleCreateProperty = (e) => {
    e.preventDefault();
    const created = {
      id: 'p' + (properties.length + 1) + '_' + Math.random().toString(36).substr(2, 4),
      ...newProp
    };
    setProperties(prev => [...prev, created]);
    setShowAddPropModal(false);
    setNewProp({ name: '', address: '', rooms: 1, icalUrl: '' });
  };

  const handleUpdateProperty = (e) => {
    e.preventDefault();
    setProperties(prev => prev.map(p => p.id === editingProp.id ? editingProp : p));
    setReservations(prev => prev.map(res => res.propertyId === editingProp.id ? { ...res, propertyName: editingProp.name } : res));
    setShowEditPropModal(false);
    setEditingProp(null);
  };

  const handleDeleteProperty = (id) => {
    const prop = properties.find(p => p.id === id);
    if (!prop) return;
    if (window.confirm(`¿Estás seguro que deseas eliminar la propiedad "${prop.name}"?\nSe mantendrán las reservas y limpiezas anteriores, pero ya no podrás seleccionarla para nuevas.`)) {
      setProperties(prev => prev.filter(p => p.id !== id));
    }
  };

  const updateReservationStatus = (resId, newStatus) => {
    // 1. Encontrar la reserva para extraer la información necesaria
    const res = reservations.find(r => r.id === resId);
    if (!res) return;

    // 2. Si el estado cambia a checked_out, agregar la tarea de limpieza (fuera del callback de setReservations)
    if (newStatus === 'checked_out') {
      const taskExists = cleanings.some(c => c.reservationId === resId);
      if (!taskExists) {
        const today = new Date();
        const timeString = today.toISOString().split('T')[0] + ' 12:00';
        const newCleaning = {
          id: 'c_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          reservationId: resId,
          propertyName: res.propertyName,
          cleanerName: 'María Gómez',
          scheduledDate: timeString,
          status: 'pending',
          notes: `Limpieza posterior al checkout de ${res.guestName}.`,
          createdAt: Date.now() // Timestamp de creación exacta para ordenamiento
        };
        setCleanings(cPrev => [...cPrev, newCleaning]);
      }
    }

    // 3. Actualizar el estado de la reserva
    setReservations(prev => prev.map(r => r.id === resId ? { ...r, status: newStatus } : r));
  };

  const completeCleaningTask = (taskId) => {
    setCleanings(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, status: 'completed' };
      }
      return t;
    }));
  };

  // Función genérica para exportar a CSV formateado para Excel (UTF-8 con BOM y delimitador punto y coma)
  const exportToExcelFormat = (data, filename, columns) => {
    let csvContent = "\ufeff"; // BOM UTF-8
    
    // Cabecera en español descriptiva
    const headers = columns.map(col => col.label);
    csvContent += headers.join(";") + "\n";
    
    // Filas de datos
    data.forEach(item => {
      const row = columns.map(col => {
        const value = col.field(item);
        const cleanVal = value !== undefined && value !== null ? String(value) : "";
        // Escapar comillas y punto y coma
        return `"${cleanVal.replace(/"/g, '""').replace(/;/g, ',')}"`;
      });
      csvContent += row.join(";") + "\n";
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtrado de Reservas para Reportes
  const filteredReservationsForReports = reservations.filter(res => {
    const inDateRange = res.checkIn >= reportStartDate && res.checkIn <= reportEndDate;
    const matchesProperty = reportPropertyId === 'all' || res.propertyId === reportPropertyId;
    return inDateRange && matchesProperty;
  });

  const handleExportReservations = () => {
    const cols = [
      { label: 'ID Reserva', field: (item) => item.id },
      { label: 'Propiedad', field: (item) => item.propertyName },
      { label: 'Huésped', field: (item) => item.guestName },
      { label: 'Teléfono', field: (item) => item.guestPhone },
      { label: 'Check In', field: (item) => item.checkIn },
      { label: 'Check Out', field: (item) => item.checkOut },
      { label: 'Monto Total ($)', field: (item) => item.priceTotal },
      { label: 'Divisa', field: (item) => item.currency },
      { label: 'Huéspedes', field: (item) => item.guestsCount },
      { label: 'Estado', field: (item) => item.status === 'confirmed' ? 'Confirmada' : item.status === 'checked_out' ? 'Checked Out' : 'Cancelada' }
    ];
    exportToExcelFormat(filteredReservationsForReports, `Reporte_Reservas_${reportStartDate}_a_${reportEndDate}`, cols);
  };

  const handleExportCleanings = () => {
    const cols = [
      { label: 'ID Limpieza', field: (item) => item.id },
      { label: 'Propiedad', field: (item) => item.propertyName },
      { label: 'Código Reserva', field: (item) => item.reservationId },
      { label: 'Encargado Limpieza', field: (item) => item.cleanerName },
      { label: 'Fecha Programada', field: (item) => item.scheduledDate },
      { label: 'Estado', field: (item) => item.status === 'completed' ? 'Limpio' : 'Pendiente' },
      { label: 'Notas', field: (item) => item.notes }
    ];
    // Se exportan las limpiezas de las reservas filtradas en el reporte
    const filteredCleanings = cleanings.filter(c => 
      filteredReservationsForReports.some(r => r.id === c.reservationId)
    );
    exportToExcelFormat(filteredCleanings, `Reporte_Limpieza_${reportStartDate}_a_${reportEndDate}`, cols);
  };

  // Cálculo de estadísticas básicas en tiempo real
  const activeReservationsCount = reservations.filter(r => r.status === 'confirmed').length;
  const currentMonthEarnings = reservations
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + r.priceTotal, 0);
  const pendingCleaningsCount = cleanings.filter(c => c.status === 'pending').length;
  const occupancyRate = 78; // Simulación del mes corriente

  // Estadísticas del Reporte Filtrado
  const reportTotalEarnings = filteredReservationsForReports
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + r.priceTotal, 0);
  
  const reportTotalNights = filteredReservationsForReports.reduce((sum, r) => {
    const nights = Math.ceil((new Date(r.checkOut) - new Date(r.checkIn)) / (1000 * 60 * 60 * 24));
    return sum + (isNaN(nights) ? 0 : nights);
  }, 0);

  // Cálculos para Reservas paginadas y filtradas (Nuevas primero)
  const sortedRes = [...reservations].sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn));
  const filteredRes = sortedRes.filter(r => resFilter === 'all' || r.status === resFilter);
  const totalResPages = Math.ceil(filteredRes.length / itemsPerPage);
  const paginatedRes = filteredRes.slice((resPage - 1) * itemsPerPage, resPage * itemsPerPage);

  // Cálculos para Limpiezas paginadas y filtradas (Nuevas primero)
  const sortedCleaningsList = [...cleanings].sort((a, b) => {
    const dateDiff = new Date(b.scheduledDate) - new Date(a.scheduledDate);
    if (dateDiff !== 0) return dateDiff;
    // Si tienen la misma fecha programada, ordenar por creación exacta (createdAt)
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
  const filteredCleaningsList = sortedCleaningsList.filter(c => cleanFilter === 'all' || c.status === cleanFilter);
  const totalCleanPages = Math.ceil(filteredCleaningsList.length / itemsPerPage);
  const paginatedCleanings = filteredCleaningsList.slice((cleanPage - 1) * itemsPerPage, cleanPage * itemsPerPage);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div>
          <div className="logo-container">
            <Activity size={28} className="text-primary" style={{ color: 'var(--accent-color)' }} />
            <h1 className="logo-text">Airbnb Admin</h1>
          </div>
          <nav>
            <ul className="menu-list">
              <li>
                <div 
                  className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setActiveTab('dashboard')}
                >
                  <Home size={20} />
                  <span>Dashboard</span>
                </div>
              </li>
              <li>
                <div 
                  className={`menu-item ${activeTab === 'reservations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('reservations')}
                >
                  <Calendar size={20} />
                  <span>Reservas</span>
                </div>
              </li>
              <li>
                <div 
                  className={`menu-item ${activeTab === 'cleanings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('cleanings')}
                >
                  <CheckSquare size={20} />
                  <span>Limpieza</span>
                </div>
              </li>
              <li>
                <div 
                  className={`menu-item ${activeTab === 'reports' ? 'active' : ''}`}
                  onClick={() => setActiveTab('reports')}
                >
                  <BarChart2 size={20} />
                  <span>Reportes / Exportar</span>
                </div>
              </li>
              <li>
                <div 
                  className={`menu-item ${activeTab === 'settings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('settings')}
                >
                  <Settings size={20} />
                  <span>Configuración FAQ</span>
                </div>
              </li>
            </ul>
          </nav>
        </div>

        <div>
          <div className="menu-item" style={{ border: 'none' }} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>
          </div>
          <div className="sidebar-footer" style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>v1.0.0 · Automatizado</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="dashboard-header">
          <div className="header-title">
            <h1>Panel de Control</h1>
            <p>Información en tiempo real y flujos automatizados de tus departamentos</p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary" onClick={triggerSimulation}>
              <RefreshCw size={18} />
              Simular Reserva Airbnb
            </button>
            <button className="btn-primary" onClick={() => setShowAddResModal(true)}>
              <Plus size={18} />
              Nueva Reserva Manual
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="stat-grid">
          <div className="glass-card stat-card">
            <div className="stat-info">
              <h3>Reservas Activas</h3>
              <p>{activeReservationsCount}</p>
            </div>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--accent-color)' }}>
              <Calendar size={24} />
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-info">
              <h3>Ingresos Estimados</h3>
              <p>${currentMonthEarnings} USD</p>
            </div>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)' }}>
              <DollarSign size={24} />
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-info">
              <h3>Limpiezas Pendientes</h3>
              <p>{pendingCleaningsCount}</p>
            </div>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-amber)' }}>
              <CheckSquare size={24} />
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-info">
              <h3>Ocupación Promedio</h3>
              <p>{occupancyRate}%</p>
            </div>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--accent-indigo)' }}>
              <Percent size={24} />
            </div>
          </div>
        </section>

        {/* Render Tabs */}
        {activeTab === 'dashboard' && (
          <div className="animate-fade-in">
            {/* Charts Section */}
            <div className="dashboard-grid">
              <div className="glass-card">
                <div className="card-header">
                  <h3 className="card-title">Desempeño de Ingresos (Mensual)</h3>
                </div>
                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer>
                    <AreaChart data={EARNINGS_DATA}>
                      <defs>
                        <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-color)" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="var(--accent-color)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                      <XAxis dataKey="month" stroke="var(--text-secondary)" />
                      <YAxis stroke="var(--text-secondary)" />
                      <Tooltip 
                        contentStyle={{ 
                          background: 'var(--bg-secondary)', 
                          border: '1px solid var(--border-color)', 
                          borderRadius: '8px',
                          color: 'var(--text-primary)'
                        }} 
                      />
                      <Area type="monotone" dataKey="ingresos" stroke="var(--accent-color)" fillOpacity={1} fill="url(#colorIngresos)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Conexión WhatsApp Status Mock Card */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div className="card-header">
                    <h3 className="card-title">Servicio de Automatización</h3>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <ShieldCheck size={24} style={{ color: 'var(--accent-emerald)' }} />
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>WhatsApp Web Bot</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Evolution API: Conectado</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <Activity size={24} style={{ color: 'var(--accent-color)' }} />
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Motor n8n</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Escuchando Webhooks</p>
                    </div>
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '12px' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textAlign: 'center' }}>
                    Dispositivo Activo: +56 9 1234 5678
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <CheckCircle size={32} style={{ color: 'var(--accent-emerald)' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Reservations list */}
            <div className="glass-card">
              <div className="card-header">
                <h3 className="card-title">Actividad de Reservas Recientes</h3>
              </div>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Propiedad</th>
                      <th>Huésped</th>
                      <th>Check In / Out</th>
                      <th>Monto</th>
                      <th>Estado</th>
                      <th>Acción WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.slice(0, 5).map(res => (
                      <tr key={res.id}>
                        <td style={{ fontWeight: 600 }}>{res.id}</td>
                        <td>{res.propertyName}</td>
                        <td>
                          <div>{res.guestName}</div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{res.guestPhone}</span>
                        </td>
                        <td>{res.checkIn} al {res.checkOut}</td>
                        <td style={{ fontWeight: 600 }}>${res.priceTotal} USD</td>
                        <td>
                          <span className={`badge ${
                            res.status === 'confirmed' ? 'badge-success' :
                            res.status === 'checked_out' ? 'badge-info' : 'badge-danger'
                          }`}>
                            {res.status === 'confirmed' ? 'Confirmada' :
                             res.status === 'checked_out' ? 'Completada' : 'Cancelada'}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn-secondary" 
                            style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', borderRadius: '6px' }}
                            onClick={() => alert(`Enviando plantilla de WhatsApp a ${res.guestName} (${res.guestPhone})...`)}
                          >
                            <Send size={12} />
                            Enviar Plantilla
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reservations' && (
          <div className="glass-card animate-fade-in">
            <div className="card-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}>
              <h3 className="card-title">Todas las Reservas</h3>
              
              {/* Sub-pestañas de filtrado */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px', borderColor: resFilter === 'all' ? 'var(--accent-color)' : 'var(--border-color)', background: resFilter === 'all' ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}
                  onClick={() => { setResFilter('all'); setResPage(1); }}
                >
                  Todas ({reservations.length})
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px', borderColor: resFilter === 'confirmed' ? 'var(--accent-color)' : 'var(--border-color)', background: resFilter === 'confirmed' ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}
                  onClick={() => { setResFilter('confirmed'); setResPage(1); }}
                >
                  Confirmadas ({reservations.filter(r => r.status === 'confirmed').length})
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px', borderColor: resFilter === 'checked_out' ? 'var(--accent-color)' : 'var(--border-color)', background: resFilter === 'checked_out' ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}
                  onClick={() => { setResFilter('checked_out'); setResPage(1); }}
                >
                  Completadas ({reservations.filter(r => r.status === 'checked_out').length})
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px', borderColor: resFilter === 'cancelled' ? 'var(--accent-color)' : 'var(--border-color)', background: resFilter === 'cancelled' ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}
                  onClick={() => { setResFilter('cancelled'); setResPage(1); }}
                >
                  Canceladas ({reservations.filter(r => r.status === 'cancelled').length})
                </button>
              </div>
            </div>
            
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Propiedad</th>
                    <th>Huésped</th>
                    <th>Teléfono</th>
                    <th>Ingreso / Salida</th>
                    <th>Precio</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRes.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No hay reservas registradas en este estado.
                      </td>
                    </tr>
                  ) : (
                    paginatedRes.map(res => (
                      <tr key={res.id}>
                        <td style={{ fontWeight: 600 }}>{res.id}</td>
                        <td>{res.propertyName}</td>
                        <td>{res.guestName}</td>
                        <td>{res.guestPhone}</td>
                        <td>{res.checkIn} al {res.checkOut}</td>
                        <td style={{ fontWeight: 600 }}>${res.priceTotal} {res.currency}</td>
                        <td>
                          <span className={`badge ${
                            res.status === 'confirmed' ? 'badge-success' :
                            res.status === 'checked_out' ? 'badge-info' : 'badge-danger'
                          }`}>
                            {res.status === 'confirmed' ? 'Confirmada' :
                             res.status === 'checked_out' ? 'Checkout Completado' : 'Cancelada'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {res.status === 'confirmed' && (
                              <button 
                                className="btn-primary" 
                                style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', borderRadius: '6px', boxShadow: 'none' }}
                                onClick={() => updateReservationStatus(res.id, 'checked_out')}
                              >
                                Hacer Checkout
                              </button>
                            )}
                            <button 
                              className="btn-secondary" 
                              style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', borderRadius: '6px' }}
                              onClick={() => alert(`Enviando guía del departamento por WhatsApp a ${res.guestName}...`)}
                            >
                              Enviar Guía
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {totalResPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Mostrando página {resPage} de {totalResPages} ({filteredRes.length} reservas en total)
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', borderRadius: '6px' }}
                    disabled={resPage === 1}
                    onClick={() => setResPage(prev => Math.max(prev - 1, 1))}
                  >
                    Anterior
                  </button>
                  <button 
                    className="btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', borderRadius: '6px' }}
                    disabled={resPage >= totalResPages}
                    onClick={() => setResPage(prev => Math.min(prev + 1, totalResPages))}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'cleanings' && (
          <div className="glass-card animate-fade-in">
            <div className="card-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}>
              <h3 className="card-title">Gestión de Limpieza de Departamentos</h3>
              
              {/* Sub-pestañas de filtrado para Limpieza */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px', borderColor: cleanFilter === 'all' ? 'var(--accent-color)' : 'var(--border-color)', background: cleanFilter === 'all' ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}
                  onClick={() => { setCleanFilter('all'); setCleanPage(1); }}
                >
                  Todas ({cleanings.length})
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px', borderColor: cleanFilter === 'pending' ? 'var(--accent-color)' : 'var(--border-color)', background: cleanFilter === 'pending' ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}
                  onClick={() => { setCleanFilter('pending'); setCleanPage(1); }}
                >
                  Pendientes ({cleanings.filter(c => c.status === 'pending').length})
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '20px', borderColor: cleanFilter === 'completed' ? 'var(--accent-color)' : 'var(--border-color)', background: cleanFilter === 'completed' ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}
                  onClick={() => { setCleanFilter('completed'); setCleanPage(1); }}
                >
                  Completadas ({cleanings.filter(c => c.status === 'completed').length})
                </button>
              </div>
            </div>

            <div className="task-list">
              {paginatedCleanings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                  No hay tareas de limpieza registradas en este estado.
                </div>
              ) : (
                paginatedCleanings.map(task => (
                  <div key={task.id} className="task-item">
                    <div className="task-details">
                      <h4>{task.propertyName}</h4>
                      <p style={{ margin: '0.25rem 0' }}><strong>Encargado:</strong> {task.cleanerName}</p>
                      <p style={{ margin: '0.25rem 0' }}><strong>Fecha Programada:</strong> {task.scheduledDate}</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{task.notes}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className={`badge ${task.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                        {task.status === 'completed' ? 'Limpio' : 'Pendiente Limpieza'}
                      </span>
                      {task.status === 'pending' && (
                        <button 
                          className="btn-primary" 
                          style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem', borderRadius: '8px', boxShadow: 'none' }}
                          onClick={() => completeCleaningTask(task.id)}
                        >
                          Completar
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Paginación de Limpiezas */}
            {totalCleanPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Mostrando página {cleanPage} de {totalCleanPages} ({filteredCleaningsList.length} tareas en total)
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', borderRadius: '6px' }}
                    disabled={cleanPage === 1}
                    onClick={() => setCleanPage(prev => Math.max(prev - 1, 1))}
                  >
                    Anterior
                  </button>
                  <button 
                    className="btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', borderRadius: '6px' }}
                    disabled={cleanPage >= totalCleanPages}
                    onClick={() => setCleanPage(prev => Math.min(prev + 1, totalCleanPages))}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="animate-fade-in">
            {/* Filters Area */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
              <div className="card-header">
                <h3 className="card-title">Filtros de Reporte</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Propiedad</label>
                  <select 
                    className="form-control" 
                    value={reportPropertyId} 
                    onChange={e => setReportPropertyId(e.target.value)}
                  >
                    <option value="all">Todas las Propiedades</option>
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Fecha Desde</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={reportStartDate} 
                    onChange={e => setReportStartDate(e.target.value)} 
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Fecha Hasta</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={reportEndDate} 
                    onChange={e => setReportEndDate(e.target.value)} 
                  />
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Reservas en Periodo</h4>
                <p style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.25rem' }}>{filteredReservationsForReports.length}</p>
              </div>
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Ingreso en Periodo</h4>
                <p style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.25rem', color: 'var(--accent-emerald)' }}>${reportTotalEarnings} USD</p>
              </div>
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Noches Totales</h4>
                <p style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.25rem', color: 'var(--accent-indigo)' }}>{reportTotalNights} Noches</p>
              </div>
            </div>

            {/* Data Preview Table */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
              <div className="card-header" style={{ marginBottom: '1.5rem' }}>
                <h3 className="card-title">Vista Previa de Información</h3>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button className="btn-primary" onClick={handleExportReservations}>
                    <FileSpreadsheet size={16} />
                    Exportar Reservas (Excel/CSV)
                  </button>
                  <button className="btn-secondary" onClick={handleExportCleanings}>
                    <Download size={16} />
                    Exportar Limpieza (Excel/CSV)
                  </button>
                </div>
              </div>

              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>ID Reserva</th>
                      <th>Propiedad</th>
                      <th>Huésped</th>
                      <th>Check In / Out</th>
                      <th>Monto</th>
                      <th>Huéspedes</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReservationsForReports.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                          No hay registros que coincidan con los filtros seleccionados.
                        </td>
                      </tr>
                    ) : (
                      filteredReservationsForReports.map(res => (
                        <tr key={res.id}>
                          <td style={{ fontWeight: 600 }}>{res.id}</td>
                          <td>{res.propertyName}</td>
                          <td>{res.guestName}</td>
                          <td>{res.checkIn} al {res.checkOut}</td>
                          <td style={{ fontWeight: 600 }}>${res.priceTotal} USD</td>
                          <td>{res.guestsCount} pers.</td>
                          <td>
                            <span className={`badge ${
                              res.status === 'confirmed' ? 'badge-success' :
                              res.status === 'checked_out' ? 'badge-info' : 'badge-danger'
                            }`}>
                              {res.status === 'confirmed' ? 'Confirmada' :
                               res.status === 'checked_out' ? 'Checkout' : 'Cancelada'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
            {/* Gestión de Propiedades */}
            <div className="glass-card">
              <div className="card-header">
                <h3 className="card-title">Mis Departamentos / Propiedades</h3>
                <button className="btn-primary" onClick={() => setShowAddPropModal(true)}>
                  <Plus size={16} />
                  Agregar Propiedad
                </button>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Registra tus departamentos para habilitar la gestión de reservas y automatización de limpieza.
              </p>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Dirección</th>
                      <th>Habitaciones</th>
                      <th>iCal Sincronización</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map(p => (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 600 }}>{p.name}</td>
                        <td>{p.address}</td>
                        <td>{p.rooms} hab.</td>
                        <td style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.icalUrl}>
                          {p.icalUrl || 'Sin configurar'}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <button 
                              className="btn-icon" 
                              style={{ width: '28px', height: '28px', borderRadius: '6px' }}
                              onClick={() => {
                                setEditingProp(p);
                                setShowEditPropModal(true);
                              }}
                            >
                              <Edit3 size={12} />
                            </button>
                            <button 
                              className="btn-icon" 
                              style={{ width: '28px', height: '28px', borderRadius: '6px', color: 'var(--accent-rose)' }}
                              onClick={() => handleDeleteProperty(p.id)}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Respuestas Automáticas FAQ */}
            <div className="glass-card">
              <div className="card-header">
                <h3 className="card-title">Respuestas Automáticas WhatsApp (FAQ)</h3>
                <button className="btn-primary" onClick={() => alert('Próximamente: Añadir nuevas palabras clave')}>
                  <Plus size={16} />
                  Añadir FAQ
                </button>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Estas respuestas se envían automáticamente cuando el bot de WhatsApp detecta la palabra clave del huésped durante su estadía.
              </p>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Propiedad</th>
                      <th>Palabra Clave</th>
                      <th>Mensaje Automatizado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {faqs.map(faq => {
                      const prop = properties.find(p => p.id === faq.propertyId);
                      return (
                        <tr key={faq.id}>
                          <td style={{ fontWeight: 600 }}>{prop ? prop.name : 'Todas'}</td>
                          <td><span className="badge badge-info">{faq.keyword}</span></td>
                          <td style={{ fontSize: '0.85rem' }}>{faq.responseText}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal Agregar Reserva Manual */}
      {showAddResModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content animate-fade-in">
            <div className="card-header">
              <h3 className="card-title">Crear Reserva Manual</h3>
              <button className="btn-icon" onClick={() => setShowAddResModal(false)} style={{ border: 'none', background: 'transparent' }}>X</button>
            </div>
            <form onSubmit={handleCreateReservation}>
              <div className="form-group">
                <label>ID de Reserva (ej: HM998877)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={newRes.id} 
                  onChange={e => setNewRes({...newRes, id: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Propiedad</label>
                <select 
                  className="form-control" 
                  value={newRes.propertyId} 
                  onChange={e => setNewRes({...newRes, propertyId: e.target.value})}
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Nombre Huésped</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={newRes.guestName} 
                  onChange={e => setNewRes({...newRes, guestName: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Teléfono Huésped (WhatsApp)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="+56912345678" 
                  required 
                  value={newRes.guestPhone} 
                  onChange={e => setNewRes({...newRes, guestPhone: e.target.value})} 
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Fecha Check In</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    required 
                    value={newRes.checkIn} 
                    onChange={e => setNewRes({...newRes, checkIn: e.target.value})} 
                  />
                </div>
                <div className="form-group">
                  <label>Fecha Check Out</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    required 
                    value={newRes.checkOut} 
                    onChange={e => setNewRes({...newRes, checkOut: e.target.value})} 
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Precio Total (USD)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  required 
                  value={newRes.priceTotal} 
                  onChange={e => setNewRes({...newRes, priceTotal: e.target.value})} 
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowAddResModal(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Reserva</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Agregar Propiedad */}
      {showAddPropModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content animate-fade-in">
            <div className="card-header">
              <h3 className="card-title">Agregar Nuevo Departamento</h3>
              <button className="btn-icon" onClick={() => setShowAddPropModal(false)} style={{ border: 'none', background: 'transparent' }}>X</button>
            </div>
            <form onSubmit={handleCreateProperty}>
              <div className="form-group">
                <label>Nombre del Departamento</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={newProp.name} 
                  onChange={e => setNewProp({...newProp, name: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={newProp.address} 
                  onChange={e => setNewProp({...newProp, address: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Número de Habitaciones</label>
                <input 
                  type="number" 
                  className="form-control" 
                  required 
                  value={newProp.rooms} 
                  onChange={e => setNewProp({...newProp, rooms: parseInt(e.target.value) || 1})} 
                />
              </div>
              <div className="form-group">
                <label>URL de iCal (Sincronización de Calendario)</label>
                <input 
                  type="url" 
                  className="form-control" 
                  placeholder="https://www.airbnb.com/calendar/ical/..." 
                  value={newProp.icalUrl} 
                  onChange={e => setNewProp({...newProp, icalUrl: e.target.value})} 
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowAddPropModal(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Departamento</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Propiedad */}
      {showEditPropModal && editingProp && (
        <div className="modal-overlay">
          <div className="glass-card modal-content animate-fade-in">
            <div className="card-header">
              <h3 className="card-title">Editar Departamento</h3>
              <button className="btn-icon" onClick={() => { setShowEditPropModal(false); setEditingProp(null); }} style={{ border: 'none', background: 'transparent' }}>X</button>
            </div>
            <form onSubmit={handleUpdateProperty}>
              <div className="form-group">
                <label>Nombre del Departamento</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={editingProp.name} 
                  onChange={e => setEditingProp({...editingProp, name: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={editingProp.address} 
                  onChange={e => setEditingProp({...editingProp, address: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Número de Habitaciones</label>
                <input 
                  type="number" 
                  className="form-control" 
                  required 
                  value={editingProp.rooms} 
                  onChange={e => setEditingProp({...editingProp, rooms: parseInt(e.target.value) || 1})} 
                />
              </div>
              <div className="form-group">
                <label>URL de iCal (Sincronización de Calendario)</label>
                <input 
                  type="url" 
                  className="form-control" 
                  value={editingProp.icalUrl || ''} 
                  onChange={e => setEditingProp({...editingProp, icalUrl: e.target.value})} 
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => { setShowEditPropModal(false); setEditingProp(null); }}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
