import { useNavigate } from 'react-router-dom';

function Exito() {
  const navigate = useNavigate();

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', background: '#f8fafc', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', padding: '50px', borderRadius: '15px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', textAlign: 'center', maxWidth: '600px' }}>
        
        <div style={{ width: '80px', height: '80px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto', color: '#22c55e', fontSize: '3rem' }}>
          ✓
        </div>

        <h1 style={{ color: '#0f172a', marginBottom: '15px', fontSize: '2.5rem' }}>¡Pedido Recibido!</h1>
        <h2 style={{ color: '#0369a1', marginBottom: '20px', fontSize: '1.2rem' }}>Orden #1024</h2>
        
        <p style={{ color: '#475569', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '15px' }}>
          Hemos recibido tu solicitud y la captura de pago exitosamente.
        </p>
        
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '15px', borderRadius: '8px', color: '#92400e', fontWeight: 'bold', marginBottom: '30px' }}>
          Estado Actual: Pendiente de Validar Captura ⏳
        </div>

        <p style={{ color: '#64748b', fontSize: '1rem', marginBottom: '30px' }}>
          Revisaremos tu pago a la brevedad. Nos comunicaremos a tu WhatsApp registrado para coordinar la instalación presencial del software en tu equipo.
        </p>

        <button onClick={() => navigate('/')} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '12px 30px', cursor: 'pointer', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.1rem' }}>
          Volver al Inicio
        </button>

      </div>
    </div>
  );
}

export default Exito;