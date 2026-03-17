import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
// IMPORTAMOS LOS GRÁFICOS
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function AdminDashboard() {
  const navigate = useNavigate();
  const [vistaActual, setVistaActual] = useState('dashboard'); 
  
  const [kpis, setKpis] = useState({ ingresos_mes: 0, pedidos_pendientes: 0 });
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [productos, setProductos] = useState([]);

  // Estados CRUD
  const [editando, setEditando] = useState(null); 
  const [nuevoProd, setNuevoProd] = useState({ nombre: '', categoria: 'Sistemas Operativos', descripcion: '', precio: '', imagen: '', licencia: 'Perpetua', so: '', ram: '', stock: '' });
  const [editandoUsuario, setEditandoUsuario] = useState(null);
  const [nuevoUser, setNuevoUser] = useState({ nombre: '', correo: '', password: '', rol: 'alumno', estado: 'activo' });

  // Paginación
  const [paginaUsuarios, setPaginaUsuarios] = useState(1);
  const [paginaProductos, setPaginaProductos] = useState(1);
  const itemsPorPagina = 10;

  // Notificaciones
  const [notificacion, setNotificacion] = useState({ visible: false, mensaje: '', tipo: 'exito' });

  const mostrarAlerta = (mensaje, tipo = 'exito') => {
    setNotificacion({ visible: true, mensaje, tipo });
    setTimeout(() => setNotificacion({ visible: false, mensaje: '', tipo: 'exito' }), 3000);
  };

  useEffect(() => {
    setPaginaUsuarios(1); setPaginaProductos(1);
  }, [vistaActual]);

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuarioOTI');
    if (!usuarioGuardado) { navigate('/login'); return; }
    if (JSON.parse(usuarioGuardado).rol !== 'admin') { navigate('/'); }
  }, [navigate]);

  const cargarDatosDashboard = () => {
    fetch('https://montero-store-backend.onrender.com/admin/dashboard').then(res => res.json()).then(data => setKpis(data));
    fetch('https://montero-store-backend.onrender.com/admin/pedidos').then(res => res.json()).then(data => setPedidos(data.pedidos));
  };
  const cargarUsuarios = () => fetch('https://montero-store-backend.onrender.com/admin/usuarios').then(res => res.json()).then(data => setUsuarios(data.usuarios));
  const cargarProductos = () => fetch('https://montero-store-backend.onrender.com/productos').then(res => res.json()).then(data => setProductos(data.productos));

  useEffect(() => {
    if (vistaActual === 'dashboard') cargarDatosDashboard();
    if (vistaActual === 'usuarios') cargarUsuarios();
    if (vistaActual === 'catalogo') cargarProductos();
    
    // Cargamos todo en segundo plano para las estadísticas
    cargarUsuarios(); cargarProductos(); cargarDatosDashboard();

    const intervalo = setInterval(() => {
      if (vistaActual === 'dashboard') cargarDatosDashboard();
      if (vistaActual === 'usuarios') cargarUsuarios();
    }, 10000);
    return () => clearInterval(intervalo);
  }, [vistaActual]);

  // --- MATEMÁTICA PARA LOS GRÁFICOS ---
  const datosEstadoPedidos = [
    { name: 'Aprobados', value: pedidos.filter(p => p.estado === 'aprobado').length },
    { name: 'Pendientes', value: pedidos.filter(p => p.estado === 'pendiente').length },
    { name: 'Rechazados', value: pedidos.filter(p => p.estado === 'rechazado').length },
  ];
  const coloresTortas = ['#10b981', '#f59e0b', '#ef4444'];

  const datosRoles = [
    { name: 'Admin', cantidad: usuarios.filter(u => u.rol === 'admin').length },
    { name: 'Alumno', cantidad: usuarios.filter(u => u.rol === 'alumno').length },
    { name: 'Docente', cantidad: usuarios.filter(u => u.rol === 'docente').length },
    { name: 'Externo', cantidad: usuarios.filter(u => u.rol === 'externo').length },
  ];

  const datosVentasHistoricas = [
    { mes: 'Octubre', ventas: 1200 },
    { mes: 'Noviembre', ventas: 1850 },
    { mes: 'Diciembre', ventas: 1400 },
    { mes: 'Enero', ventas: 2100 },
    { mes: 'Febrero', ventas: 2750 },
    { mes: 'Marzo (Actual)', ventas: kpis.ingresos_mes > 0 ? kpis.ingresos_mes : 150 }, 
  ];

  // --- CRUD: PEDIDOS ---
  const cambiarEstadoPedido = async (id, estado) => {
    if (!window.confirm(`¿Marcar pedido #${id} como ${estado.toUpperCase()}?`)) return;
    const res = await fetch(`https://montero-store-backend.onrender.com/admin/pedidos/${id}/estado?nuevo_estado=${estado}`, { method: 'PUT' });
    if (res.ok) { cargarDatosDashboard(); mostrarAlerta(`Pedido #${id} actualizado a ${estado}`); }
  };

  // --- CRUD: USUARIOS ---
  const manejarSubmitUsuario = async (e) => {
    e.preventDefault();
    try {
      if (editandoUsuario) {
        const res = await fetch(`https://montero-store-backend.onrender.com/admin/usuarios/${editandoUsuario}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nuevoUser) });
        if (res.ok) { mostrarAlerta("Usuario actualizado"); setNuevoUser({ nombre: '', correo: '', password: '', rol: 'alumno', estado: 'activo' }); setEditandoUsuario(null); cargarUsuarios(); } 
        else { const err = await res.json(); mostrarAlerta(`Error: ${err.detail}`, 'error'); }
      } else {
        const res = await fetch('https://montero-store-backend.onrender.com/admin/usuarios', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nuevoUser) });
        if (res.ok) { mostrarAlerta("Usuario creado"); setNuevoUser({ nombre: '', correo: '', password: '', rol: 'alumno', estado: 'activo' }); cargarUsuarios(); } 
        else { const err = await res.json(); mostrarAlerta(`Error: ${err.detail}`, 'error'); }
      }
    } catch (error) { mostrarAlerta("Error de conexión.", 'error'); }
  };
  const iniciarEdicionUsuario = (u) => { setNuevoUser({ nombre: u.nombre, correo: u.correo, password: '', rol: u.rol, estado: u.estado }); setEditandoUsuario(u.id_usuario); window.scrollTo(0, 0); };
  const cancelarEdicionUsuario = () => { setNuevoUser({ nombre: '', correo: '', password: '', rol: 'alumno', estado: 'activo' }); setEditandoUsuario(null); };
  const eliminarUsuario = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar a este usuario?")) return;
    try {
      const res = await fetch(`https://montero-store-backend.onrender.com/admin/usuarios/${id}`, { method: 'DELETE' });
      if (res.ok) { cargarUsuarios(); mostrarAlerta("Usuario eliminado"); } else { const err = await res.json(); mostrarAlerta(err.detail, 'error'); }
    } catch (error) { mostrarAlerta("Error al eliminar.", 'error'); }
  };
  const cambiarRolUsuario = async (id, rol) => { const res = await fetch(`https://montero-store-backend.onrender.com/admin/usuarios/${id}/rol?nuevo_rol=${rol}`, { method: 'PUT' }); if (res.ok) { cargarUsuarios(); mostrarAlerta(`Rol cambiado a ${rol}`); } };
  const cambiarEstadoUsuario = async (id, estadoActual) => { const nuevoEstado = estadoActual === 'activo' ? 'suspendido' : 'activo'; const res = await fetch(`https://montero-store-backend.onrender.com/admin/usuarios/${id}/estado?nuevo_estado=${nuevoEstado}`, { method: 'PUT' }); if (res.ok) { cargarUsuarios(); mostrarAlerta(nuevoEstado === 'activo' ? 'Usuario Activado' : 'Usuario Suspendido', nuevoEstado === 'activo' ? 'exito' : 'error'); } };

  // --- CRUD: PRODUCTOS ---
  const manejarSubmitProducto = async (e) => {
    e.preventDefault();
    const paqueteProducto = { nombre: nuevoProd.nombre, categoria: nuevoProd.categoria, descripcion: nuevoProd.descripcion, precio: parseFloat(nuevoProd.precio), imagen: nuevoProd.imagen, requisitos: { licencia: nuevoProd.licencia, so: nuevoProd.so, ram: nuevoProd.ram }, stock: parseInt(nuevoProd.stock, 10) };
    try {
      if (editando) {
        const res = await fetch(`https://montero-store-backend.onrender.com/admin/productos/${encodeURIComponent(editando)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(paqueteProducto) });
        if (res.ok) { mostrarAlerta("Software actualizado"); setNuevoProd({ nombre: '', categoria: 'Sistemas Operativos', descripcion: '', precio: '', imagen: '', licencia: 'Perpetua', so: '', ram: '', stock: '' }); setEditando(null); cargarProductos(); }
      } else {
        const res = await fetch('https://montero-store-backend.onrender.com/admin/productos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(paqueteProducto) });
        if (res.ok) { mostrarAlerta("Software añadido"); setNuevoProd({ nombre: '', categoria: 'Sistemas Operativos', descripcion: '', precio: '', imagen: '', licencia: 'Perpetua', so: '', ram: '', stock: '' }); cargarProductos(); }
      }
    } catch (error) { mostrarAlerta("Error de conexión.", 'error'); }
  };
  const iniciarEdicion = (prod) => { setNuevoProd({ nombre: prod.nombre, categoria: prod.categoria, descripcion: prod.descripcion || '', precio: prod.precio, imagen: prod.imagen, licencia: prod.requisitos?.licencia || 'Perpetua', so: prod.requisitos?.so || '', ram: prod.requisitos?.ram || '', stock: prod.stock || 0 }); setEditando(prod.nombre); window.scrollTo(0, 0); };
  const cancelarEdicion = () => { setNuevoProd({ nombre: '', categoria: 'Sistemas Operativos', descripcion: '', precio: '', imagen: '', licencia: 'Perpetua', so: '', ram: '', stock: '' }); setEditando(null); };
  const eliminarProducto = async (nombre) => {
    if (!window.confirm(`¿Eliminar "${nombre}"?`)) return;
    try { const res = await fetch(`https://montero-store-backend.onrender.com/admin/productos/${encodeURIComponent(nombre)}`, { method: 'DELETE' }); if (res.ok) { cargarProductos(); mostrarAlerta("Software eliminado", "error"); } } catch (error) { mostrarAlerta("Error al eliminar.", 'error'); }
  };

  const btnStyle = (vista) => ({ background: vistaActual === vista ? '#1e293b' : 'transparent', color: vistaActual === vista ? 'white' : '#94a3b8', border: 'none', padding: '12px 20px', borderRadius: '8px', textAlign: 'left', cursor: 'pointer', fontWeight: 'bold', borderLeft: vistaActual === vista ? '4px solid #00aeff' : '4px solid transparent' });
  const inputStyle = { padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', width: '100%', boxSizing: 'border-box', marginBottom: '15px' };
  const widgetStyle = { background: 'white', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'center' };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f1f5f9', fontFamily: 'Segoe UI, Tahoma, sans-serif', position: 'relative' }}>
      
      {/* 🚀 COMPONENTE DE NOTIFICACIÓN FLOTANTE */}
      {notificacion.visible && (
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999, background: notificacion.tipo === 'exito' ? '#10b981' : '#ef4444', color: 'white', padding: '15px 25px', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.3s ease' }}>
          <span style={{ fontSize: '1.2rem' }}>{notificacion.tipo === 'exito' ? '✅' : '⚠️'}</span> {notificacion.mensaje}
        </div>
      )}

      <aside style={{ width: '260px', background: '#0a0e17', color: 'white', display: 'flex', flexDirection: 'column', padding: '20px 0', flexShrink: 0 }}>
        <div style={{ padding: '0 20px', marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ color: '#00aeff', margin: 0, fontSize: '1.5rem', letterSpacing: '2px' }}>MONTERO ADMIN</h2>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '0 15px' }}>
          <button onClick={() => setVistaActual('dashboard')} style={btnStyle('dashboard')}>📊 Analítica Comercial</button>
          <button onClick={() => setVistaActual('usuarios')} style={btnStyle('usuarios')}>👥 Gestión Usuarios</button>
          <button onClick={() => setVistaActual('catalogo')} style={btnStyle('catalogo')}>🛒 Gestión Catálogo</button>
        </nav>
        <div style={{ flexGrow: 1 }}></div>
        <div style={{ padding: '0 15px' }}>
          <button onClick={() => navigate('/')} style={{ width: '100%', background: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>← Salir a la Tienda</button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
        
        {/* === VISTA 1: DASHBOARD ANALÍTICO PROFESIONAL === */}
        {vistaActual === 'dashboard' && (
          <div>
            <h1 style={{ color: '#0f172a', margin: '0 0 30px 0', fontSize: '2rem' }}>Panel de Inteligencia de Negocios</h1>
            
            {/* FILA 1: KPIs Principales */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' }}>
              <div style={{ ...widgetStyle, borderBottom: '4px solid #10b981' }}>
                <h3 style={{ color: '#64748b', margin: '0 0 5px 0', fontSize: '1rem', textTransform: 'uppercase' }}>Ingresos Brutos</h3>
                <p style={{ color: '#0f172a', margin: 0, fontSize: '2.2rem', fontWeight: 'bold' }}>S/ {kpis.ingresos_mes ? kpis.ingresos_mes.toFixed(2) : '0.00'}</p>
              </div>
              <div style={{ ...widgetStyle, borderBottom: '4px solid #f59e0b' }}>
                <h3 style={{ color: '#64748b', margin: '0 0 5px 0', fontSize: '1rem', textTransform: 'uppercase' }}>Pedidos por Validar</h3>
                <p style={{ color: '#0f172a', margin: 0, fontSize: '2.2rem', fontWeight: 'bold' }}>{kpis.pedidos_pendientes}</p>
              </div>
              <div style={{ ...widgetStyle, borderBottom: '4px solid #0ea5e9' }}>
                <h3 style={{ color: '#64748b', margin: '0 0 5px 0', fontSize: '1rem', textTransform: 'uppercase' }}>Usuarios Activos</h3>
                <p style={{ color: '#0f172a', margin: 0, fontSize: '2.2rem', fontWeight: 'bold' }}>{usuarios.length}</p>
              </div>
              <div style={{ ...widgetStyle, borderBottom: '4px solid #0ea5e9' }}>
                <h3 style={{ color: '#64748b', margin: '0 0 5px 0', fontSize: '1rem', textTransform: 'uppercase' }}>Catálogo Licencias</h3>
                <p style={{ color: '#0f172a', margin: 0, fontSize: '2.2rem', fontWeight: 'bold' }}>{productos.length}</p>
              </div>
            </div>

            {/* FILA 2: GRÁFICOS */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '30px' }}>
              
              {/* Gráfico de Líneas (Tendencia) */}
              <div style={widgetStyle}>
                <h3 style={{ color: '#0f172a', marginBottom: '20px' }}>📈 Tendencia de Ingresos Mensuales</h3>
                <div style={{ width: '100%', height: '300px' }}>
                  <ResponsiveContainer>
                    <LineChart data={datosVentasHistoricas}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="mes" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} tickFormatter={(value) => `S/${value}`} />
                      <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                      <Line type="monotone" dataKey="ventas" stroke="#0ea5e9" strokeWidth={4} dot={{ r: 6, fill: '#0ea5e9', stroke: 'white', strokeWidth: 2 }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gráfico Circular (Estado) */}
              <div style={widgetStyle}>
                <h3 style={{ color: '#0f172a', marginBottom: '20px', textAlign: 'center' }}>🔄 Estado de Pedidos</h3>
                <div style={{ width: '100%', height: '250px' }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={datosEstadoPedidos} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                        {datosEstadoPedidos.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={coloresTortas[index % coloresTortas.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* FILA 3: GRÁFICO DE BARRAS Y TABLA */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
              
              {/* Gráfico de Barras (Usuarios) */}
              <div style={widgetStyle}>
                <h3 style={{ color: '#0f172a', marginBottom: '20px' }}>👥 Usuarios por Rol</h3>
                <div style={{ width: '100%', height: '250px' }}>
                  <ResponsiveContainer>
                    <BarChart data={datosRoles} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                      <Tooltip cursor={{fill: '#f8fafc'}} />
                      <Bar dataKey="cantidad" fill="#0ea5e9" radius={[5, 5, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Tabla de Pedidos Recientes */}
              <div style={{ background: 'white', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <div style={{ background: '#f8fafc', padding: '20px', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ margin: 0, color: '#0f172a' }}>📋 Órdenes Recientes</h3></div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead><tr style={{ background: 'white', color: '#64748b', fontSize: '0.85rem', textTransform: 'uppercase' }}><th style={{ padding: '15px' }}>ID Pedido</th><th style={{ padding: '15px' }}>Total</th><th style={{ padding: '15px' }}>Estado</th><th style={{ padding: '15px' }}>Acciones</th></tr></thead>
                  <tbody>
                    {pedidos.slice(0, 6).map(p => (
                      <tr key={p.id_pedido} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#0ea5e9' }}>#{p.id_pedido}</td>
                        <td style={{ padding: '15px', fontWeight: 'bold' }}>S/ {p.total}</td>
                        <td style={{ padding: '15px' }}>
                          <span style={{ padding: '5px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', background: p.estado === 'aprobado' ? '#d1fae5' : p.estado === 'pendiente' ? '#fef3c7' : '#fee2e2', color: p.estado === 'aprobado' ? '#047857' : p.estado === 'pendiente' ? '#b45309' : '#b91c1c' }}>
                            {p.estado.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ padding: '15px', display: 'flex', gap: '10px' }}>
                          {p.estado === 'pendiente' && (
                            <><button onClick={() => cambiarEstadoPedido(p.id_pedido, 'aprobado')} style={{ background: '#10b981', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Aprobar</button>
                            <button onClick={() => cambiarEstadoPedido(p.id_pedido, 'rechazado')} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Rechazar</button></>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}

        {/* === VISTA 2: USUARIOS === */}
        {vistaActual === 'usuarios' && (
           <div>
            <h1 style={{ color: '#0f172a', margin: '0 0 30px 0', fontSize: '2rem' }}>Comunidad OTI UNHEVAL</h1>
            <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
              <div style={{ flex: '0 0 320px', background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', position: 'sticky', top: '40px' }}>
                <h2 style={{ fontSize: '1.2rem', margin: '0 0 20px 0', color: editandoUsuario ? '#0ea5e9' : '#0f172a' }}>{editandoUsuario ? '✏️ Editar Usuario' : '➕ Alta de Usuario'}</h2>
                <form onSubmit={manejarSubmitUsuario}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Nombre</label>
                  <input type="text" required style={inputStyle} value={nuevoUser.nombre} onChange={e => setNuevoUser({...nuevoUser, nombre: e.target.value})} placeholder="Juan Pérez" />
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Correo</label>
                  <input type="email" required style={inputStyle} value={nuevoUser.correo} onChange={e => setNuevoUser({...nuevoUser, correo: e.target.value})} placeholder="correo@ejemplo.com" />
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Contraseña {editandoUsuario && '(Nueva)'}</label>
                  <input type="text" required={!editandoUsuario} style={inputStyle} value={nuevoUser.password} onChange={e => setNuevoUser({...nuevoUser, password: e.target.value})} placeholder={editandoUsuario ? "Escribe para cambiarla" : "••••••••"} />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Rol</label><select style={inputStyle} value={nuevoUser.rol} onChange={e => setNuevoUser({...nuevoUser, rol: e.target.value})}><option value="admin">Admin</option><option value="docente">Docente</option><option value="alumno">Alumno</option><option value="externo">Externo</option></select></div>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Estado</label><select style={inputStyle} value={nuevoUser.estado} onChange={e => setNuevoUser({...nuevoUser, estado: e.target.value})}><option value="activo">Activo</option><option value="suspendido">Suspendido</option></select></div>
                  </div>
                  <button type="submit" style={{ width: '100%', background: '#0ea5e9', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }}>{editandoUsuario ? 'Guardar Cambios' : '+ Registrar Usuario'}</button>
                  {editandoUsuario && (<button type="button" onClick={cancelarEdicionUsuario} style={{ width: '100%', background: 'transparent', color: '#ef4444', border: '1px solid #ef4444', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }}>Cancelar Edición</button>)}
                </form>
              </div>

              <div style={{ flex: 1, background: 'white', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead><tr style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.9rem' }}><th style={{ padding: '15px' }}>Nombre</th><th style={{ padding: '15px' }}>Correo</th><th style={{ padding: '15px' }}>Rol/Estado</th><th style={{ padding: '15px' }}>Acciones</th></tr></thead>
                  <tbody>
                    {usuarios.slice((paginaUsuarios - 1) * itemsPorPagina, paginaUsuarios * itemsPorPagina).map(u => (
                      <tr key={u.id_usuario} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '15px', color: '#0f172a', fontWeight: 'bold' }}>{u.nombre}</td>
                        <td style={{ padding: '15px', color: '#475569' }}>{u.correo}</td>
                        <td style={{ padding: '15px', display: 'flex', gap: '5px', flexDirection: 'column' }}>
                          <select value={u.rol} onChange={(e) => cambiarRolUsuario(u.id_usuario, e.target.value)} style={{ padding: '4px', borderRadius: '5px', fontSize: '0.8rem', border: '1px solid #e2e8f0' }}><option value="admin">Admin</option><option value="docente">Docente</option><option value="alumno">Alumno</option><option value="externo">Externo</option></select>
                          <button onClick={() => cambiarEstadoUsuario(u.id_usuario, u.estado)} style={{ background: u.estado === 'activo' ? '#10b981' : '#ef4444', color: 'white', border: 'none', padding: '4px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem' }}>{u.estado === 'activo' ? 'Activo' : 'Suspendido'}</button>
                        </td>
                        <td style={{ padding: '15px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => iniciarEdicionUsuario(u)} style={{ background: '#0ea5e9', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Editar</button>
                            <button onClick={() => eliminarUsuario(u.id_usuario)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Borrar</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {Math.ceil(usuarios.length / itemsPorPagina) > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', padding: '15px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                    <button onClick={() => setPaginaUsuarios(p => Math.max(p - 1, 1))} disabled={paginaUsuarios === 1}>Anterior</button><span>Página {paginaUsuarios} de {Math.ceil(usuarios.length / itemsPorPagina)}</span><button onClick={() => setPaginaUsuarios(p => Math.min(p + 1, Math.ceil(usuarios.length / itemsPorPagina)))} disabled={paginaUsuarios === Math.ceil(usuarios.length / itemsPorPagina)}>Siguiente</button>
                  </div>
                )}
              </div>
            </div>
           </div>
        )}

        {/* === VISTA 3: CATÁLOGO === */}
        {vistaActual === 'catalogo' && (
          <div>
            <h1 style={{ color: '#0f172a', margin: '0 0 30px 0', fontSize: '2rem' }}>Inventario de Licencias</h1>
            <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
              <div style={{ flex: '0 0 350px', background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', position: 'sticky', top: '40px' }}>
                <h2 style={{ fontSize: '1.2rem', margin: '0 0 20px 0', color: editando ? '#0ea5e9' : '#0f172a' }}>{editando ? '✏️ Editar Software' : '➕ Añadir Software'}</h2>
                <form onSubmit={manejarSubmitProducto}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Nombre</label><input type="text" required style={inputStyle} value={nuevoProd.nombre} onChange={e => setNuevoProd({...nuevoProd, nombre: e.target.value})} />
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Descripción</label><textarea required style={{ ...inputStyle, resize: 'vertical', minHeight: '60px' }} value={nuevoProd.descripcion} onChange={e => setNuevoProd({...nuevoProd, descripcion: e.target.value})} />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Categoría</label><select style={inputStyle} value={nuevoProd.categoria} onChange={e => setNuevoProd({...nuevoProd, categoria: e.target.value})}><option value="Sistemas Operativos">Sistemas Operativos</option><option value="Seguridad y Mantenimiento">Seguridad y Mantenimiento</option><option value="Ofimática">Ofimática</option><option value="Diseño y Arquitectura">Diseño y Arquitectura</option></select></div>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Precio</label><input type="number" required step="0.01" style={inputStyle} value={nuevoProd.precio} onChange={e => setNuevoProd({...nuevoProd, precio: e.target.value})} /></div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Stock</label><input type="number" required style={inputStyle} value={nuevoProd.stock} onChange={e => setNuevoProd({...nuevoProd, stock: e.target.value})} /></div>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Licencia</label><input type="text" required style={inputStyle} value={nuevoProd.licencia} onChange={e => setNuevoProd({...nuevoProd, licencia: e.target.value})} /></div>
                  </div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Ruta de Imagen</label><input type="text" required style={inputStyle} value={nuevoProd.imagen} onChange={e => setNuevoProd({...nuevoProd, imagen: e.target.value})} />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>S.O.</label><input type="text" required style={inputStyle} value={nuevoProd.so} onChange={e => setNuevoProd({...nuevoProd, so: e.target.value})} /></div>
                    <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>RAM</label><input type="text" required style={inputStyle} value={nuevoProd.ram} onChange={e => setNuevoProd({...nuevoProd, ram: e.target.value})} /></div>
                  </div>
                  <button type="submit" style={{ width: '100%', background: '#0ea5e9', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }}>{editando ? 'Guardar Cambios' : '+ Agregar al Catálogo'}</button>
                  {editando && (<button type="button" onClick={cancelarEdicion} style={{ width: '100%', background: 'transparent', color: '#ef4444', border: '1px solid #ef4444', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }}>Cancelar Edición</button>)}
                </form>
              </div>

              <div style={{ flex: 1, background: 'white', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead><tr style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.9rem' }}><th style={{ padding: '15px' }}>Imagen</th><th style={{ padding: '15px' }}>Software</th><th style={{ padding: '15px' }}>Categoría</th><th style={{ padding: '15px' }}>Precio</th><th style={{ padding: '15px' }}>Acciones</th></tr></thead>
                  <tbody>
                    {productos.slice((paginaProductos - 1) * itemsPorPagina, paginaProductos * itemsPorPagina).map(prod => (
                      <tr key={prod.nombre} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '15px' }}><img src={prod.imagen} alt={prod.nombre} style={{ width: '40px', height: '40px', objectFit: 'contain' }} /></td>
                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#0f172a' }}>{prod.nombre}</td>
                        <td style={{ padding: '15px' }}><span style={{ background: '#e2e8f0', color: '#475569', padding: '4px 8px', borderRadius: '10px', fontSize: '0.8rem' }}>{prod.categoria}</span></td>
                        <td style={{ padding: '15px', color: '#059669', fontWeight: 'bold' }}>S/ {prod.precio.toFixed(2)}</td>
                        <td style={{ padding: '15px', display: 'flex', gap: '8px' }}>
                          <button onClick={() => iniciarEdicion(prod)} style={{ background: '#0ea5e9', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Editar</button>
                          <button onClick={() => eliminarProducto(prod.nombre)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Borrar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {Math.ceil(productos.length / itemsPorPagina) > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', padding: '15px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                    <button onClick={() => setPaginaProductos(p => Math.max(p - 1, 1))} disabled={paginaProductos === 1}>Anterior</button><span>Página {paginaProductos} de {Math.ceil(productos.length / itemsPorPagina)}</span><button onClick={() => setPaginaProductos(p => Math.min(p + 1, Math.ceil(productos.length / itemsPorPagina)))} disabled={paginaProductos === Math.ceil(productos.length / itemsPorPagina)}>Siguiente</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;