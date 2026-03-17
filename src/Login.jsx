import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');

  const manejarLogin = async (e) => {
    e.preventDefault();
    try {
      const respuesta = await fetch('https://montero-store-backend.onrender.com/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password })
      });

      if (respuesta.ok) {
        const data = await respuesta.json();
        // Guardamos los datos del usuario en la memoria del navegador
        localStorage.setItem('usuarioOTI', JSON.stringify(data.usuario));
        
        // ¡LA MAGIA DE LOS ROLES!
        if (data.usuario.rol === 'admin') {
          navigate('/admin'); // Si es admin, va al panel
        } else {
          navigate('/'); // Si es alumno, va al catálogo
        }
      } else {
        const errorData = await respuesta.json();
        alert(errorData.detail || "Correo o contraseña incorrectos.");
      }
    } catch (error) {
      alert("Error conectando con el servidor.");
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', margin: 0, padding: 0 }}>
      {/* Mitad Izquierda Oscura */}
      <div style={{ flex: 1, background: '#1e293b', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <span style={{ fontSize: '3rem' }}>🛒</span>
          <h1 style={{ margin: 0, fontSize: '3.5rem', fontWeight: '800', letterSpacing: '1px' }}>MONTERO STORE</h1>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '1.2rem', textAlign: 'center', maxWidth: '400px', lineHeight: '1.6' }}>Portal exclusivo de validación y distribución de licencias de software institucional.</p>
      </div>

      {/* Mitad Derecha Blanca */}
      <div style={{ flex: 1, background: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <h2 style={{ color: '#0f172a', fontSize: '2.5rem', marginBottom: '5px', fontWeight: '800', textAlign: 'center' }}>Bienvenido</h2>
          <p style={{ color: '#64748b', marginBottom: '40px', textAlign: 'center' }}>Ingresa con tu cuenta asignada.</p>
          
          <form onSubmit={manejarLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#475569', fontSize: '0.9rem', fontWeight: 'bold' }}>Correo</label>
              <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="correo@ejemplo.com" style={{ padding: '15px', borderRadius: '5px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#475569', fontSize: '0.9rem', fontWeight: 'bold' }}>Contraseña</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ padding: '15px', borderRadius: '5px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
            </div>
            <button type="submit" style={{ background: '#2563eb', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.2rem', marginTop: '10px' }}>
              Ingresar al Sistema
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.95rem', textDecoration: 'underline' }}>
              ← Volver a la vitrina pública
            </button>
          </div>
          <div style={{ textAlign: 'center', marginTop: '30px', fontSize: '0.95rem', color: '#64748b' }}>
            ¿No tienes cuenta? <span onClick={() => navigate('/registro')} style={{ color: '#2563eb', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>Regístrate aquí</span>.
          </div>
        </div>
      </div>
    </div>
  );
}
export default Login;