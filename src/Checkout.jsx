import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { initMercadoPago, Wallet } from '@mercadopago/sdk-react';

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [preferenceId, setPreferenceId] = useState(null);

  const carrito = location.state?.carrito;
  const total = location.state?.total;

  useEffect(() => {
    // Tu Public Key correcta
    initMercadoPago('APP_USR-d4ef8a46-2fba-4684-915a-5fd7726dd9c5', { locale: 'es-PE' });
  }, []);

  if (!carrito || carrito.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'Segoe UI' }}>
        <h2>No hay ningún pedido en proceso</h2>
        <button onClick={() => navigate('/')} style={{ padding: '10px 20px', cursor: 'pointer' }}>Volver al catálogo</button>
      </div>
    );
  }

  const generarPago = async () => {
    const usuarioGuardado = JSON.parse(localStorage.getItem('usuarioOTI'));
    if (!usuarioGuardado) { alert("Debes iniciar sesión"); navigate('/login'); return; }

    const datosPedido = {
      id_usuario: usuarioGuardado.id_usuario,
      cliente: usuarioGuardado.nombre,
      metodo_pago: "mercadopago",
      total: total,
      productos: carrito.map(item => ({ nombre: item.nombre, cantidad: item.cantidad, precio: item.precio }))
    };

    try {
      const resPedido = await fetch('https://montero-store-backend.onrender.com/pedidos', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datosPedido)
      });
      
      if (resPedido.ok) {
        const resPreferencia = await fetch('https://montero-store-backend.onrender.com/crear-preferencia', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datosPedido)
        });
        const dataPreferencia = await resPreferencia.json();
        
        if (resPreferencia.ok) {
            setPreferenceId(dataPreferencia.id);
        } else {
            alert("Error de Mercado Pago: " + dataPreferencia.detail);
        }
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión con el servidor.");
    }
  };

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, sans-serif', background: '#f8fafc', minHeight: '100vh', padding: '40px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <h1 style={{ color: '#0f172a', marginBottom: '20px', textAlign: 'center' }}>Pasarela de Pagos</h1>
        
        <div style={{ marginBottom: '30px', background: '#f1f5f9', padding: '25px', borderRadius: '10px' }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#0f172a', borderBottom: '1px solid #cbd5e1', paddingBottom: '10px' }}>Resumen de Compra</h3>
            {carrito.map((item, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#475569' }}>
                <span>{item.cantidad}x {item.nombre}</span><span>S/ {(item.precio * item.cantidad).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px', paddingTop: '15px', borderTop: '2px solid #cbd5e1', color: '#0f172a', fontSize: '1.5rem', fontWeight: 'bold' }}>
              <span>Total:</span><span>S/ {total.toFixed(2)}</span>
            </div>
        </div>

        {!preferenceId ? (
          <button onClick={generarPago} style={{ background: '#0ea5e9', color: 'white', border: 'none', padding: '15px', width: '100%', cursor: 'pointer', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.1rem' }}>
            🔒 Pagar de forma Segura
          </button>
        ) : (
          <div style={{ marginTop: '20px' }}>
            <h3 style={{ textAlign: 'center', color: '#64748b', marginBottom: '10px' }}>Elige tu método de pago:</h3>
            {/* VOLVEMOS AL DISEÑO LIMPIO */}
            <Wallet initialization={{ preferenceId: preferenceId, redirectMode: "self" }} customization={{ texts: { valueProp: 'security_details' } }} />
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', textDecoration: 'underline' }}>← Volver al catálogo</button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;