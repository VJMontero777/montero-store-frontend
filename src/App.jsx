import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Catalogo from './Catalogo'
import Login from './Login'
import DetalleProducto from './DetalleProducto'
import Carrito from './Carrito'
import Checkout from './Checkout'
import Exito from './Exito'
import Registro from './Registro'
import AdminDashboard from './AdminDashboard'
import MisPedidos from './MisPedidos'
import BurbujaWhatsApp from './BurbujaWhatsApp';
import { useEffect } from 'react';
import PaginasLegales from './PaginasLegales';

function App() {

// 🛡️ EL ANTÍDOTO CONTRA EL EFECTO "ATRÁS" DEL NAVEGADOR
  useEffect(() => {
    const limpiarCacheNavegador = (evento) => {
      // event.persisted es true si la página se cargó desde la memoria caché (al darle Atrás)
      if (evento.persisted) {
        window.location.reload(); // Obliga a React a recargar todo limpio
      }
    };

    window.addEventListener('pageshow', limpiarCacheNavegador);
    return () => window.removeEventListener('pageshow', limpiarCacheNavegador);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Catalogo />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/producto" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/exito" element={<Exito />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/mis-pedidos" element={<MisPedidos />} />
        <Route path="/terminos" element={<PaginasLegales />} />
        <Route path="/reembolso" element={<PaginasLegales />} />
        <Route path="/soporte" element={<PaginasLegales />} />
      </Routes>
      <BurbujaWhatsApp />
    </BrowserRouter>
  )
}

export default App