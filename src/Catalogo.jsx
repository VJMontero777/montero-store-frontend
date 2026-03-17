import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

function Catalogo() {
  const [productos, setProductos] = useState([])
  
  const [carrito, setCarrito] = useState(() => {
    const carritoGuardado = localStorage.getItem('carritoOTI');
    return carritoGuardado ? JSON.parse(carritoGuardado) : [];
  });

  // --- ESTADOS PARA LOS FILTROS ---
  const [busqueda, setBusqueda] = useState('');
  const [precioMaximo, setPrecioMaximo] = useState(5000);
  const [categoriasSel, setCategoriasSel] = useState([]);
  const [marcasSel, setMarcasSel] = useState([]);
  const [soSel, setSoSel] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const usuarioLogueado = JSON.parse(localStorage.getItem('usuarioOTI'));
  
  const cerrarSesion = () => {
    localStorage.removeItem('usuarioOTI');
    window.location.reload(); // Recarga la página para borrar los datos
  };

  // --- ESTADO PARA PAGINACIÓN ---
  const [paginaActual, setPaginaActual] = useState(1);
  const productosPorPagina = 8; // Máximo 8 productos por pantalla

  const navigate = useNavigate()

  const multimediaCarrusel = [
    { id: 1, url: '/imagenes/video1.mp4', titulo: 'Licencias Originales al Mejor Precio' },
    { id: 2, url: '/imagenes/video2.mp4', titulo: 'Seguridad Total para tu Equipo' },
    { id: 3, url: '/imagenes/video3.mp4', titulo: 'Sistemas Operativos y Ofimática' },
  ];
  
  const [indiceCarrusel, setIndiceCarrusel] = useState(0);
  const totalMultimedia = multimediaCarrusel.length;

  // Si el usuario usa algún filtro, lo regresamos a la página 1 automáticamente
  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, precioMaximo, categoriasSel, marcasSel, soSel]);

  useEffect(() => {
    fetch('https://montero-store-backend.onrender.com/productos')
      .then(res => res.json())
      .then(data => setProductos(data.productos))
      .catch(err => console.error("Error conectando al backend:", err))
  }, [])

  useEffect(() => {
    localStorage.setItem('carritoOTI', JSON.stringify(carrito));
  }, [carrito]);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndiceCarrusel((prevIndice) => (prevIndice + 1) % totalMultimedia);
    }, 5000); 
    return () => clearInterval(intervalo);
  }, [totalMultimedia]);

  const agregarAlCarrito = (prod, e) => {
    e.stopPropagation(); 
    const productoExistente = carrito.find(item => item.nombre === prod.nombre);
    if (productoExistente) {
      setCarrito(carrito.map(item => 
        item.nombre === prod.nombre ? { ...item, cantidad: item.cantidad + 1 } : item
      ));
    } else {
      setCarrito([...carrito, { ...prod, cantidad: 1 }]);
    }
  }

  const totalCarrito = carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);

  const manejarFiltro = (estadoActual, setEstado, valor) => {
    if (estadoActual.includes(valor)) {
      setEstado(estadoActual.filter(item => item !== valor));
    } else {
      setEstado([...estadoActual, valor]);
    }
  };

  const productosFiltrados = productos.filter(prod => {
    if (busqueda && !prod.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
    if (prod.precio > precioMaximo) return false;
    if (categoriasSel.length > 0 && !categoriasSel.includes(prod.categoria)) return false;
    if (marcasSel.length > 0) {
      const coincideMarca = marcasSel.some(marca => prod.nombre.toLowerCase().includes(marca.toLowerCase()));
      if (!coincideMarca) return false;
    }
    if (soSel.length > 0) {
      const coincideSo = soSel.some(so => prod.requisitos?.so?.toLowerCase().includes(so.toLowerCase()));
      if (!coincideSo) return false;
    }
    return true;
  });

  // --- MATEMÁTICA DE PAGINACIÓN ---
  const indiceUltimoProducto = paginaActual * productosPorPagina;
  const indicePrimerProducto = indiceUltimoProducto - productosPorPagina;
  const productosPaginados = productosFiltrados.slice(indicePrimerProducto, indiceUltimoProducto);
  const totalPaginas = Math.ceil(productosFiltrados.length / productosPorPagina);

  // --- ESTILOS DE BOTONES ---
  const minimalButtonStyle = {
    padding: '8px 16px', cursor: 'pointer', background: 'transparent', color: '#e2e8f0',
    border: '1px solid #475569', borderRadius: '20px', fontWeight: '600', display: 'flex',
    alignItems: 'center', gap: '8px', transition: 'all 0.3s ease', outline: 'none', whiteSpace: 'nowrap',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 0 15px rgba(148, 163, 184, 0.2)'
  };

  const primaryButtonStyle = {
    padding: '8px 20px', cursor: 'pointer', background: '#e2e8f0', color: '#0f172a',
    border: 'none', borderRadius: '20px', fontWeight: 'bold', transition: 'all 0.3s ease', outline: 'none', whiteSpace: 'nowrap',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 0 15px rgba(148, 163, 184, 0.4)'
  };

  const darkButtonStyle = {
    background: '#0f172a', color: 'white', border: 'none', padding: '10px', width: '100%',
    borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem',
    transition: 'all 0.3s ease', outline: 'none', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 0 15px rgba(148, 163, 184, 0.3)'
  };

  const payButtonStyle = {
    background: '#22c55e', color: 'white', border: 'none', padding: '12px', width: '100%',
    cursor: 'pointer', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem',
    transition: 'all 0.3s ease', outline: 'none', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 0 15px rgba(34, 197, 94, 0.4)'
  }

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* 1. EL ENCABEZADO */}
      <nav style={{ background: '#0a0e17', color: 'white', padding: '10px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid #1e293b' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', flexShrink: 0 }} onClick={() => window.scrollTo(0, 0)}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '45px', height: '45px', border: '2px solid #0a27a8', borderRadius: '10px', boxShadow: '0 0 10px #00aeff, inset 0 0 10px #00aeff', color: '#0a27a8', fontSize: '26px', fontWeight: '900', position: 'relative' }}>
            <span style={{ textShadow: '0 0 10px #00aeff, 0 0 20px #00aeff' }}>M</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ fontSize: '26px', fontWeight: '900', color: '#ffffff', letterSpacing: '2px', lineHeight: '1', textShadow: '0 0 10px rgba(0, 174, 255, 1), 0 0 20px rgba(0, 174, 255, 1)' }}>
              MONTERO
            </span>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#00aeff', letterSpacing: '7px', marginTop: '2px', textShadow: '0 0 5px #0a27a8' }}>
              TECH STORE
            </span>
          </div>
        </div>

        <div style={{ position: 'relative', flex: 1, maxWidth: '800px', margin: '0 40px' }}>
          <span style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '1rem' }}>🔍</span>
          <input 
            type="text" 
            placeholder="Buscar antivirus, sistemas operativos, herramientas..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            style={{ width: '100%', padding: '12px 15px 12px 45px', borderRadius: '8px', border: isFocused ? '2px solid #00aeff' : '2px solid #334155', outline: 'none', background: '#1e293b', color: '#f8fafc', fontSize: '1rem', boxSizing: 'border-box', transition: 'border-color 0.3s ease' }} 
          />
        </div>
        
        {/* BOTONES INTELIGENTES */}
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexShrink: 0 }}>
          <button onClick={() => navigate('/carrito')} style={minimalButtonStyle}>
            🛒 Mi Carrito <span style={{ background: '#3b82f6', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem' }}>{carrito.reduce((acc, item) => acc + item.cantidad, 0)}</span>
          </button>

          {usuarioLogueado ? (
            <>
              <button 
                onClick={() => navigate('/mis-pedidos')} 
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '0.95rem', marginRight: '5px', cursor: 'pointer', textDecoration: 'underline' }}>
                Hola, <strong style={{ color: 'white' }}>{usuarioLogueado.nombre.split(' ')[0]}</strong>
              </button>
              
              {/* Botón secreto que solo aparece si eres Admin */}
              {usuarioLogueado.rol === 'admin' && (
                 <button onClick={() => navigate('/admin')} style={{...minimalButtonStyle, color: '#00aeff', borderColor: '#00aeff'}}>
                   ⚙️ Panel Admin
                 </button>
              )}
              
              <button onClick={cerrarSesion} style={{...minimalButtonStyle, color: '#ef4444', borderColor: '#ef4444'}}>
                Cerrar Sesión
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('/registro')} style={minimalButtonStyle}>Registrarse</button>
              <button onClick={() => navigate('/login')} style={primaryButtonStyle}>Iniciar Sesión</button>
            </>
          )}
        </div>
      </nav>

      {/* 2. EL CARRUSEL */}
      <section style={{ width: '100%', position: 'relative', overflow: 'hidden', borderBottom: '1px solid #1e293b' }}>
        <div style={{ display: 'flex', transition: 'transform 0.5s ease-in-out', transform: `translateX(-${(indiceCarrusel * 100) / totalMultimedia}%)`, width: `${totalMultimedia * 100}%` }}>
          {multimediaCarrusel.map((media) => (
            <div key={media.id} style={{ width: `${100 / totalMultimedia}%`, position: 'relative', flexShrink: 0 }}>
              <video src={media.url} autoPlay loop muted playsInline style={{ width: '100%', height: '480px', objectFit: 'cover', display: 'block' }} />
              <div style={{ position: 'absolute', bottom: '20px', left: '20px', background: 'rgba(10, 14, 23, 0.85)', padding: '15px 30px', borderRadius: '8px', color: '#e2e8f0', fontSize: '1.5rem', fontWeight: 'bold', backdropFilter: 'blur(10px)', borderLeft: '5px solid #00aeff' }}>
                {media.titulo}
              </div>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', bottom: '20px', left: '0', width: '100%', display: 'flex', justifyContent: 'center', gap: '8px', zIndex: 10 }}>
            {multimediaCarrusel.map((_, index) => (
                <div key={index} style={{ width: index === indiceCarrusel ? '25px' : '8px', height: '8px', borderRadius: '4px', background: index === indiceCarrusel ? '#00aeff' : 'rgba(255, 255, 255, 0.5)', transition: 'all 0.3s ease' }}></div>
            ))}
        </div>
      </section>

      {/* 3. ZONA DE TRABAJO */}
      <div style={{ display: 'flex', padding: '30px 15px', width: '100%', boxSizing: 'border-box', gap: '15px', alignItems: 'flex-start', flex: 1 }}>
        
        {/* COLUMNA 1: FILTROS DINÁMICOS */}
        <aside style={{ width: '200px', flexShrink: 0, background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', position: 'sticky', top: '90px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#0f172a', marginBottom: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px', fontSize: '1.1rem' }}>Filtros</h3>
          
          <h4 style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '10px', textTransform: 'uppercase' }}>Categorías</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', marginBottom: '25px' }}>
            {/* CATEGORÍAS CORREGIDAS PARA MONGODB */}
            {['Sistemas Operativos', 'Diseño y Arquitectura', 'Seguridad y Mantenimiento', 'Ofimática'].map(cat => (
              <label key={cat} style={{ cursor: 'pointer', color: '#475569', display: 'flex', alignItems: 'center' }}>
                <input type="checkbox" checked={categoriasSel.includes(cat)} onChange={() => manejarFiltro(categoriasSel, setCategoriasSel, cat)} style={{ marginRight: '8px' }} /> {cat}
              </label>
            ))}
          </div>

          <h4 style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '10px', textTransform: 'uppercase' }}>Rango Máximo</h4>
          <div style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '25px' }}>
            {/* LÍMITE SUBIDO A 5000 */}
            <input type="range" min="0" max="5000" step="50" value={precioMaximo} onChange={(e) => setPrecioMaximo(Number(e.target.value))} style={{ width: '100%', cursor: 'pointer' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                <span>S/ 0</span><span style={{ fontWeight: 'bold', color: '#0f172a' }}>S/ {precioMaximo}</span>
            </div>
          </div>

          <h4 style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '10px', textTransform: 'uppercase' }}>Marcas</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', marginBottom: '25px' }}>
            {['Microsoft', 'Kaspersky', 'Starsoft', 'Veeam', 'Faronics', 'ESET'].map(marca => (
              <label key={marca} style={{ cursor: 'pointer', color: '#475569', display: 'flex', alignItems: 'center' }}>
                <input type="checkbox" checked={marcasSel.includes(marca)} onChange={() => manejarFiltro(marcasSel, setMarcasSel, marca)} style={{ marginRight: '8px' }} /> {marca}
              </label>
            ))}
          </div>

          <h4 style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '10px', textTransform: 'uppercase' }}>Sistema Operativo</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            {['Windows', 'Mac', 'Linux'].map(so => (
              <label key={so} style={{ cursor: 'pointer', color: '#475569', display: 'flex', alignItems: 'center' }}>
                <input type="checkbox" checked={soSel.includes(so)} onChange={() => manejarFiltro(soSel, setSoSel, so)} style={{ marginRight: '8px' }} /> {so}
              </label>
            ))}
          </div>
        </aside>

        {/* COLUMNA 2: CUADRÍCULA DE PRODUCTOS (USA productosPaginados) */}
        <main style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', alignContent: 'flex-start' }}>
          {productosPaginados.length === 0 ? (
             <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '50px', color: '#64748b', fontSize: '1.2rem' }}>
               No se encontraron productos con estos filtros.
             </div>
          ) : (
            productosPaginados.map((prod, index) => (
              <div key={index} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '15px', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', background: 'white', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                <div onClick={() => navigate('/producto', { state: { producto: prod } })} style={{ background: 'white', height: '140px', borderRadius: '8px', marginBottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: '10px', border: '1px solid #f1f5f9' }}>
                  <img src={prod.imagen} alt={prod.nombre} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
                <h3 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '1rem', minHeight: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{prod.nombre}</h3>
                <div><span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: 'bold' }}>{prod.categoria}</span></div>
                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', marginTop: '15px', textAlign: 'left', fontSize: '0.8rem', color: '#475569', border: '1px solid #f1f5f9' }}>
                  <div style={{ marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><strong>SO:</strong> {prod.requisitos?.so}</div>
                  <div style={{ marginBottom: '4px' }}><strong>RAM:</strong> {prod.requisitos?.ram}</div>
                </div>
                <div style={{ flexGrow: 1 }}></div>
                <h2 style={{ color: '#0f172a', margin: '15px 0 10px 0', fontSize: '1.3rem' }}>S/ {prod.precio.toFixed(2)}</h2>
                <button onClick={(e) => agregarAlCarrito(prod, e)} style={darkButtonStyle}>Añadir al Carrito</button>
              </div>
            ))
          )}

          {/* CONTROLES DE PAGINACIÓN */}
          {totalPaginas > 1 && (
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginTop: '20px', padding: '20px', background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <button 
                onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))}
                disabled={paginaActual === 1}
                style={{ padding: '8px 20px', borderRadius: '5px', border: 'none', background: paginaActual === 1 ? '#e2e8f0' : '#0f172a', color: paginaActual === 1 ? '#94a3b8' : 'white', cursor: paginaActual === 1 ? 'not-allowed' : 'pointer', fontWeight: 'bold', transition: 'background 0.3s' }}
              >
                Anterior
              </button>
              
              <span style={{ color: '#475569', fontWeight: 'bold', fontSize: '1.1rem' }}>
                Página {paginaActual} de {totalPaginas}
              </span>
              
              <button 
                onClick={() => setPaginaActual(prev => Math.min(prev + 1, totalPaginas))}
                disabled={paginaActual === totalPaginas}
                style={{ padding: '8px 20px', borderRadius: '5px', border: 'none', background: paginaActual === totalPaginas ? '#e2e8f0' : '#0f172a', color: paginaActual === totalPaginas ? '#94a3b8' : 'white', cursor: paginaActual === totalPaginas ? 'not-allowed' : 'pointer', fontWeight: 'bold', transition: 'background 0.3s' }}
              >
                Siguiente
              </button>
            </div>
          )}
        </main>

        {/* COLUMNA 3: EL PANEL LATERAL DEL CARRITO */}
        <aside style={{ width: '300px', flexShrink: 0, background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 120px)', position: 'sticky', top: '90px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
          <div style={{ padding: '15px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', borderRadius: '10px 10px 0 0' }}>
            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>Mi Carrito</h3>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
            {carrito.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#94a3b8', margin: '20px 0', fontSize: '0.9rem' }}>Tu carrito está vacío.</p>
            ) : (
              carrito.map((item, index) => (
                <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #f1f5f9' }}>
                  <img src={item.imagen} alt={item.nombre} style={{ width: '45px', height: '45px', objectFit: 'contain', border: '1px solid #e2e8f0', borderRadius: '5px', padding: '2px' }} />
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#0f172a', lineHeight: '1.2' }}>{item.nombre}</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#64748b', fontSize: '0.8rem' }}>Cant: {item.cantidad}</span>
                      <span style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '0.9rem' }}>S/ {(item.precio * item.cantidad).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          {carrito.length > 0 && (
            <div style={{ padding: '15px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', borderRadius: '0 0 10px 10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a' }}>
                <span>Total:</span>
                <span>S/ {totalCarrito.toFixed(2)}</span>
              </div>
              <button onClick={() => navigate('/checkout', { state: { carrito: carrito, total: totalCarrito } })} style={payButtonStyle}>Ir a Pagar</button>
            </div>
          )}
        </aside>

      </div>

      {/* 4. EL PIE DE PÁGINA */}
      <footer style={{ background: '#0a0e17', color: '#94a3b8', padding: '50px 30px', borderTop: '1px solid #1e293b', marginTop: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '30px', maxWidth: '1400px', margin: '0 auto' }}>
            <div>
                <h3 style={{ color: '#e2e8f0', marginBottom: '15px', fontSize: '1.1rem' }}>MONTERO STORE</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>Tu aliado tecnológico. Ofrecemos el mejor software con licencias 100% originales para potenciar tu productividad.</p>
                <p style={{ fontSize: '0.85rem', marginTop: '15px' }}>© 2026 Montero Store. Todos los derechos reservados.</p>
            </div>
            <div>
                <h3 style={{ color: '#e2e8f0', marginBottom: '15px', fontSize: '1.1rem' }}>Enlaces Rápidos</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li><Link to="/" style={{ color: '#94a3b8', textDecoration: 'none' }}>Catálogo de Productos</Link></li>
                    <li><Link to="/terminos" style={{ color: '#94a3b8', textDecoration: 'none' }}>Términos y Condiciones</Link></li>
                    <li><Link to="/reembolso" style={{ color: '#94a3b8', textDecoration: 'none' }}>Políticas de Reembolso</Link></li>
                    <li><Link to="/soporte" style={{ color: '#94a3b8', textDecoration: 'none' }}>Soporte Técnico</Link></li>
                </ul>
            </div>
            <div>
                <h3 style={{ color: '#e2e8f0', marginBottom: '15px', fontSize: '1.1rem' }}>Síguenos</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li><a href="https://www.facebook.com/IamJuniorMontero" target="_blank" rel="noopener noreferrer" style={{ color: '#94a3b8', textDecoration: 'none' }}>🔵 Facebook</a></li>
                    <li><a href="https://www.instagram.com/juniormontero.7/" target="_blank" rel="noopener noreferrer" style={{ color: '#94a3b8', textDecoration: 'none' }}>📸 Instagram</a></li>
                    <li><a href="https://wa.me/51953854084" target="_blank" rel="noopener noreferrer" style={{ color: '#94a3b8', textDecoration: 'none' }}>🟢 WhatsApp</a></li>
                </ul>
            </div>
            <div>
                <h3 style={{ color: '#e2e8f0', marginBottom: '15px', fontSize: '1.1rem' }}>Contacto</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li>✉️ <a href="mailto:juniorydiego2020@gmail.com" style={{ color: '#94a3b8', textDecoration: 'none' }}>juniorydiego2020@gmail.com</a></li>
                    <li>📞 +51 953 854 084</li>
                    <li>📍 Dirección: Lima Perú Comas.</li>
                </ul>
            </div>
        </div>
      </footer>
    </div>
  )
}

export default Catalogo