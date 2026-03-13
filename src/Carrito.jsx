import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Carrito() {
  const navigate = useNavigate();
  
  // 1. Convertimos el carrito en un Estado interactivo
  const [carrito, setCarrito] = useState(() => {
    return JSON.parse(localStorage.getItem('carritoOTI')) || [];
  });

  // 2. Estado para guardar los productos que tienen el "check" marcado
  const [seleccionados, setSeleccionados] = useState([]);

  // 3. Cada vez que el carrito cambie, guardamos automáticamente en la memoria (localStorage)
  useEffect(() => {
    localStorage.setItem('carritoOTI', JSON.stringify(carrito));
  }, [carrito]);

  const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  // --- FUNCIONES AVANZADAS DEL CARRITO ---

  const actualizarCantidad = (nombre, nuevaCantidad) => {
    if (nuevaCantidad < 1) return; // Evita que la cantidad sea 0 o negativa
    setCarrito(carrito.map(item => item.nombre === nombre ? { ...item, cantidad: nuevaCantidad } : item));
  };

  const eliminarProducto = (nombre) => {
    setCarrito(carrito.filter(item => item.nombre !== nombre));
    setSeleccionados(seleccionados.filter(n => n !== nombre)); // Lo quita también de los seleccionados
  };

  const toggleSeleccion = (nombre) => {
    if (seleccionados.includes(nombre)) {
      setSeleccionados(seleccionados.filter(n => n !== nombre));
    } else {
      setSeleccionados([...seleccionados, nombre]);
    }
  };

  const toggleSeleccionarTodos = () => {
    if (seleccionados.length === carrito.length) {
      setSeleccionados([]); // Desmarcar todos
    } else {
      setSeleccionados(carrito.map(item => item.nombre)); // Marcar todos
    }
  };

  const eliminarSeleccionados = () => {
    if (window.confirm("¿Estás seguro de eliminar los productos seleccionados?")) {
      setCarrito(carrito.filter(item => !seleccionados.includes(item.nombre)));
      setSeleccionados([]);
    }
  };

  // --- RENDERIZADO ---

  if (carrito.length === 0) {
    return (
      <div style={{ fontFamily: 'Segoe UI', background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h2 style={{ color: '#0f172a' }}>Tu carrito está vacío 🛒</h2>
        <button onClick={() => navigate('/')} style={{ marginTop: '20px', background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}>Volver al Catálogo</button>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', background: '#f8fafc', minHeight: '100vh', padding: '40px' }}>
      <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: '#475569', cursor: 'pointer', marginBottom: '20px', fontSize: '1rem', fontWeight: 'bold' }}>
        ← Seguir Comprando
      </button>

      <div style={{ maxWidth: '900px', margin: '0 auto', background: 'white', padding: '30px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
            <h1 style={{ color: '#0f172a', margin: 0 }}>Tu Lista de Compras</h1>
            <span style={{ color: '#64748b', fontWeight: 'bold' }}>{carrito.length} productos</span>
        </div>

        {/* BARRA DE HERRAMIENTAS MÚLTIPLES (Seleccionar todo y Eliminar masa) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f1f5f9', padding: '10px 20px', borderRadius: '8px', marginBottom: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 'bold', color: '#475569' }}>
                <input 
                    type="checkbox" 
                    checked={seleccionados.length === carrito.length && carrito.length > 0} 
                    onChange={toggleSeleccionarTodos} 
                    style={{ width: '18px', height: '18px' }} 
                />
                Seleccionar Todo
            </label>

            {seleccionados.length > 0 && (
                <button onClick={eliminarSeleccionados} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                    🗑️ Eliminar ({seleccionados.length})
                </button>
            )}
        </div>

        {/* LISTA DE PRODUCTOS DINÁMICA */}
        {carrito.map((item, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', padding: '15px', border: '1px solid #e2e8f0', borderRadius: '10px', background: seleccionados.includes(item.nombre) ? '#f0f9ff' : 'white', transition: 'background 0.3s' }}>
                
                {/* Checkbox individual */}
                <input 
                    type="checkbox" 
                    checked={seleccionados.includes(item.nombre)} 
                    onChange={() => toggleSeleccion(item.nombre)} 
                    style={{ width: '20px', height: '20px', marginRight: '20px', cursor: 'pointer' }} 
                />

                <img src={item.imagen} alt={item.nombre} style={{ width: '80px', height: '80px', objectFit: 'contain', marginRight: '20px' }} />
                
                <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 5px 0', color: '#0f172a' }}>{item.nombre}</h3>
                    <div style={{ color: '#0369a1', fontWeight: 'bold', fontSize: '1.1rem' }}>S/ {item.precio.toFixed(2)} c/u</div>
                </div>

                {/* Controles de Cantidad */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginRight: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                        <button onClick={() => actualizarCantidad(item.nombre, item.cantidad - 1)} style={{ background: '#f1f5f9', border: 'none', padding: '10px 15px', cursor: 'pointer', fontWeight: 'bold', color: '#475569', fontSize: '1.2rem' }}>-</button>
                        <div style={{ padding: '0 15px', fontWeight: 'bold', color: '#0f172a' }}>{item.cantidad}</div>
                        <button onClick={() => actualizarCantidad(item.nombre, item.cantidad + 1)} style={{ background: '#f1f5f9', border: 'none', padding: '10px 15px', cursor: 'pointer', fontWeight: 'bold', color: '#475569', fontSize: '1.2rem' }}>+</button>
                    </div>
                </div>

                {/* Subtotal del item y Botón de eliminar individual */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: '120px' }}>
                    <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '10px' }}>
                        S/ {(item.precio * item.cantidad).toFixed(2)}
                    </div>
                    <button onClick={() => eliminarProducto(item.nombre)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}>
                        Quitar
                    </button>
                </div>
            </div>
        ))}

        <div style={{ background: '#f1f5f9', padding: '20px', borderRadius: '10px', marginTop: '30px', marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.5rem', color: '#0f172a' }}>
            <span>Total a pagar:</span>
            <span>S/ {total.toFixed(2)}</span>
          </div>
        </div>

        <button onClick={() => navigate('/checkout', { state: { carrito: carrito, total: total } })} style={{ background: '#22c55e', color: 'white', border: 'none', padding: '15px', width: '100%', cursor: 'pointer', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.2rem', boxShadow: '0 4px 6px rgba(34, 197, 94, 0.3)' }}>
          Proceder al Pago Seguro
        </button>
      </div>
    </div>
  );
}

export default Carrito;