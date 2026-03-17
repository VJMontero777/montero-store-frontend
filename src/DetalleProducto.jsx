import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function DetalleProducto() {
  const navigate = useNavigate();
  const location = useLocation();
  const producto = location.state?.producto;
  
  // 🧠 ESTADO PARA NUESTRO MOTOR DE RECOMENDACIÓN IA
  const [recomendados, setRecomendados] = useState([]);

  // 🧠 EFECTO: EJECUTA EL ALGORITMO CUANDO CARGA EL PRODUCTO
  useEffect(() => {
    if (producto) {
      fetch('https://montero-store-backend.onrender.com/productos')
        .then(res => res.json())
        .then(data => {
          // Algoritmo de Filtrado Basado en Contenido (Content-Based Filtering)
          const filtrados = data.productos.filter(
            p => p.categoria === producto.categoria && p.nombre !== producto.nombre
          );
          
          setRecomendados(filtrados.slice(0, 3));
        })
        .catch(err => console.error("Error cargando recomendaciones", err));
    }
  }, [producto]);

  if (!producto) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'Segoe UI' }}>
        <h2>Producto no encontrado</h2>
        <button onClick={() => navigate('/')} style={{ padding: '10px 20px', cursor: 'pointer' }}>Volver al Catálogo</button>
      </div>
    );
  }

  const agregarAlCarritoGlobal = () => {
    let carritoActual = JSON.parse(localStorage.getItem('carritoOTI')) || [];
    const existe = carritoActual.find(item => item.nombre === producto.nombre);
    
    if (existe) {
      carritoActual = carritoActual.map(item => item.nombre === producto.nombre ? { ...item, cantidad: item.cantidad + 1 } : item);
    } else {
      carritoActual.push({ ...producto, cantidad: 1 });
    }
    
    localStorage.setItem('carritoOTI', JSON.stringify(carritoActual));
    navigate('/carrito'); 
  };

  // 🚀 AQUÍ ESTÁ LA CORRECCIÓN: Apuntamos a '/producto'
  const verRecomendado = (item) => {
    navigate('/producto', { state: { producto: item } });
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Sube la pantalla suavemente
  };

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', background: '#f8fafc', minHeight: '100vh', padding: '40px' }}>
        <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: '#475569', cursor: 'pointer', marginBottom: '20px', fontSize: '1rem', fontWeight: 'bold' }}>
         ← Volver al catálogo
        </button>

        {/* --- TARJETA PRINCIPAL DEL PRODUCTO --- */}
        <div style={{ display: 'flex', background: 'white', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', maxWidth: '1000px', margin: '0 auto', marginBottom: '50px' }}>
            <div style={{ flex: 1, background: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '500px', borderRight: '1px solid #e2e8f0', padding: '40px' }}>
                <img src={producto.imagen} alt={producto.nombre} style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
            </div>

            <div style={{ flex: 1, padding: '50px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '5px 15px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', width: 'fit-content', marginBottom: '15px' }}>
                  {producto.categoria}
                </span>

                <h1 style={{ margin: '0 0 15px 0', color: '#0f172a', fontSize: '2.2rem' }}>{producto.nombre}</h1>
                
                <p style={{ color: '#475569', fontSize: '1.1rem', marginBottom: '25px', lineHeight: '1.6' }}>
                  {producto.descripcion}
                </p>

                <div style={{ background: '#f1f5f9', padding: '20px', borderRadius: '10px', marginBottom: '30px' }}>
                    <h3 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '1.1rem' }}>Requisitos del Sistema:</h3>
                    <ul style={{ color: '#475569', margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
                        <li><strong>Tipo de Licencia:</strong> {producto.requisitos?.licencia}</li>
                        <li><strong>Sistema Operativo:</strong> {producto.requisitos?.so}</li>
                        <li><strong>Memoria RAM Mínima:</strong> {producto.requisitos?.ram}</li>
                        <li><strong>Disponibilidad en Almacén:</strong> {producto.stock} unidades listas.</li>
                    </ul>
                </div>

                <h2 style={{ color: '#0f172a', fontSize: '2.5rem', margin: '0 0 20px 0' }}>S/ {producto.precio.toFixed(2)}</h2>

                <button onClick={agregarAlCarritoGlobal} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '15px', width: '100%', cursor: 'pointer', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '15px' }}>
                  Añadir a mi Carrito de Compras
                </button>
            </div>
        </div>

        {/* --- 🧠 MOTOR DE RECOMENDACIONES IA --- */}
        {recomendados.length > 0 && (
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <h3 style={{ color: '#0f172a', fontSize: '1.5rem', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ✨ Productos recomendados para ti
            </h3>
            
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              {recomendados.map((item, index) => (
                <div 
                  key={index} 
                  onClick={() => verRecomendado(item)}
                  style={{ flex: '1 1 calc(33.333% - 20px)', minWidth: '250px', background: 'white', borderRadius: '12px', padding: '20px', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', transition: 'transform 0.2s', textAlign: 'center' }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <img src={item.imagen} alt={item.nombre} style={{ height: '120px', objectFit: 'contain', marginBottom: '15px' }} />
                  <h4 style={{ margin: '0 0 10px 0', color: '#1e293b', fontSize: '1.1rem' }}>{item.nombre}</h4>
                  <p style={{ margin: 0, color: '#2563eb', fontWeight: 'bold', fontSize: '1.2rem' }}>S/ {item.precio.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}

export default DetalleProducto;