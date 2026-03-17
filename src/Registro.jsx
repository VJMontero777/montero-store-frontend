import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Registro() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');

  const manejarRegistro = async (e) => {
    e.preventDefault(); // Evita que la página se recargue
    try {
      const respuesta = await fetch('https://montero-store-backend.onrender.com/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, correo, password })
      });

      if (respuesta.ok) {
        alert("¡Cuenta creada con éxito! Ahora puedes iniciar sesión.");
        navigate('/login');
      } else {
        const errorData = await respuesta.json();
        alert(errorData.detail || "Error al registrar la cuenta.");
      }
    } catch (error) {
      alert("Error de conexión con el servidor.");
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', margin: 0, padding: 0 }}>
      {/* Mitad Izquierda Oscura */}
      <div style={{ flex: 1, background: '#1e293b', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <span style={{ fontSize: '3rem' }}>💻</span>
          <h1 style={{ margin: 0, fontSize: '3.5rem', fontWeight: '800', letterSpacing: '1px' }}>MONTERO STORE</h1>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '1.2rem', textAlign: 'center', maxWidth: '400px', lineHeight: '1.6' }}>Únete a la plataforma oficial para gestionar tu software.</p>
      </div>

      {/* Mitad Derecha Blanca */}
      <div style={{ flex: 1, background: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <h2 style={{ color: '#0f172a', fontSize: '2.5rem', marginBottom: '5px', fontWeight: '800', textAlign: 'center' }}>Crear Cuenta</h2>
          <p style={{ color: '#64748b', marginBottom: '30px', textAlign: 'center' }}>Ingresa tus datos para registrarte.</p>
          
          <form onSubmit={manejarRegistro} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#475569', fontSize: '0.9rem', fontWeight: 'bold' }}>Nombre Completo</label>
              <input type="text" required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Víctor Montero" style={{ padding: '15px', borderRadius: '5px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#475569', fontSize: '0.9rem', fontWeight: 'bold' }}>Correo</label>
              <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="correo@ejemplo.com" style={{ padding: '15px', borderRadius: '5px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#475569', fontSize: '0.9rem', fontWeight: 'bold' }}>Contraseña</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ padding: '15px', borderRadius: '5px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
            </div>
            <button type="submit" style={{ background: '#2563eb', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.2rem', marginTop: '10px' }}>
              Registrar mi Cuenta
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '30px', fontSize: '0.95rem', color: '#64748b' }}>
            ¿Ya tienes cuenta? <span onClick={() => navigate('/login')} style={{ color: '#2563eb', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>Inicia sesión aquí</span>.
          </div>
        </div>
      </div>
    </div>
  );
}
export default Registro;