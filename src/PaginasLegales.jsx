import { useLocation, Link } from 'react-router-dom';

function PaginasLegales() {
  const location = useLocation();

  const contenidos = {
    '/terminos': {
      titulo: 'Términos y Condiciones',
      texto: 'Bienvenido a Montero Tech Store, proveedor oficial de licencias para la OTI - UNHEVAL. Al utilizar nuestra plataforma, usted acepta nuestros términos de servicio. Todo el software adquirido está destinado a fines académicos y profesionales. Nos reservamos el derecho de auditar el uso de las licencias corporativas.'
    },
    '/reembolso': {
      titulo: 'Políticas de Reembolso',
      texto: 'Dado que nuestros productos son licencias digitales y bienes intangibles, las devoluciones solo se procesarán si la clave de activación provista resulta defectuosa de origen, previa verificación por nuestro Soporte Técnico. No se emitirán reembolsos por incompatibilidad de hardware si el cliente no revisó los "Requisitos del Sistema".'
    },
    '/soporte': {
      titulo: 'Soporte Técnico',
      texto: 'Si experimenta problemas durante la instalación o activación de su software, nuestro equipo de ingenieros está disponible. Puede contactarnos a través del botón verde de "Ayuda en línea" situado en la esquina inferior derecha, o enviando un correo a juniorydiego2020@gmail.com adjuntando su número de orden.'
    }
  };

  const paginaActual = contenidos[location.pathname] || { titulo: 'Página no encontrada', texto: 'El documento solicitado no existe.' };

  return (
    <div style={{ padding: '50px 20px', backgroundColor: '#f8fafc', minHeight: '70vh', fontFamily: 'Segoe UI, Tahoma, sans-serif' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
        
        <Link to="/" style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 'bold', display: 'block', marginBottom: '20px' }}>
          ← Volver al Catálogo
        </Link>
        
        <h1 style={{ color: '#0f172a', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px', marginBottom: '25px' }}>
          {paginaActual.titulo}
        </h1>
        
        <p style={{ color: '#475569', lineHeight: '1.8', fontSize: '1.1rem', textAlign: 'justify' }}>
          {paginaActual.texto}
        </p>

      </div>
    </div>
  );
}

export default PaginasLegales;