import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function MisPedidos() {
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState([]);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    // 1. Verificamos quién está logueado
    const usuarioGuardado = localStorage.getItem('usuarioOTI');
    if (!usuarioGuardado) {
      navigate('/login');
      return;
    }
    
    const user = JSON.parse(usuarioGuardado);
    setUsuario(user);

    // 2. Le pedimos a Python únicamente las facturas de este usuario
    fetch(`https://montero-store-backend.onrender.com/mis-pedidos/${user.id_usuario}`)
      .then(res => res.json())
      .then(data => setPedidos(data.mis_pedidos))
      .catch(err => console.error("Error trayendo historial:", err));
  }, [navigate]);

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, sans-serif', background: '#f8fafc', minHeight: '100vh', padding: '40px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '20px', marginBottom: '30px' }}>
          <div>
            <h1 style={{ color: '#0f172a', margin: '0 0 5px 0', fontSize: '2rem' }}>Mis Compras</h1>
            <p style={{ color: '#64748b', margin: 0 }}>Historial de licencias de {usuario?.nombre}</p>
          </div>
          <button onClick={() => navigate('/')} style={{ background: '#0a0e17', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
            ← Volver a la Tienda
          </button>
        </div>

        {pedidos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px', color: '#94a3b8', fontSize: '1.2rem' }}>
            Aún no has realizado ninguna compra en el sistema.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {pedidos.map(p => (
              <div key={p.id_pedido} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                <div>
                  <h3 style={{ margin: '0 0 5px 0', color: '#0f172a' }}>Orden #{p.id_pedido}</h3>
                  <span style={{ color: '#64748b', fontSize: '0.9rem' }}>{new Date(p.fecha_pedido).toLocaleString()} • Pago vía {p.metodo_pago.toUpperCase()}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h3 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '1.4rem' }}>S/ {p.total}</h3>
                  <span style={{ 
                        background: p.estado === 'aprobado' ? '#d1fae5' : p.estado === 'rechazado' ? '#fee2e2' : '#fef3c7',
                        color: p.estado === 'aprobado' ? '#059669' : p.estado === 'rechazado' ? '#dc2626' : '#d97706',
                        padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'capitalize'
                      }}>
                        {p.estado}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default MisPedidos;