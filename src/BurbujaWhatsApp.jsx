import { useLocation } from 'react-router-dom'; // 👈 1. IMPORTAMOS ESTO

function BurbujaWhatsApp() {
  // 👈 2. LEEMOS LA RUTA ACTUAL
  const location = useLocation(); 

  // 👈 3. LA REGLA DE ORO: Si la ruta es /admin, no renderizamos nada (return null)
  if (location.pathname === '/admin') {
    return null; 
  }

  const numeroWhatsApp = "51953854084"; 
  const mensaje = "Hola Montero Tech Store, vengo de la Tienda Virtual y necesito información.";
  const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;

  return (
    <a 
      href={urlWhatsApp} 
      target="_blank" 
      rel="noopener noreferrer"
      style={{
        position: 'fixed',
        bottom: '30px',
        right: '30px',
        backgroundColor: '#25D366',
        color: 'white',
        borderRadius: '50px',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
        textDecoration: 'none',
        zIndex: 999999,
        fontWeight: 'bold',
        fontFamily: 'Segoe UI, sans-serif',
        transition: 'transform 0.3s'
      }}
      onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
      onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '10px' }}>
        <path d="M12.031 0C5.394 0 0 5.394 0 12.031C0 14.162 0.562 16.194 1.562 17.969L0.5 24L6.688 23.031C8.375 23.906 10.156 24.344 12.031 24.344C18.669 24.344 24.062 18.95 24.062 12.312C24.062 5.675 18.669 0.281 12.031 0.281V0ZM12.031 2.031C17.656 2.031 22.219 6.594 22.219 12.219C22.219 17.844 17.656 22.406 12.031 22.406C10.25 22.406 8.562 21.938 7.062 21.094L6.656 20.844L3.062 21.406L3.656 17.938L3.375 17.5C2.406 15.906 1.875 14.031 1.875 12.094C1.875 6.469 6.438 1.906 12.062 1.906V2.031ZM7.781 6.844C7.531 6.844 7.156 6.938 6.844 7.281C6.531 7.625 5.656 8.438 5.656 10.094C5.656 11.75 6.875 13.344 7.031 13.562C7.188 13.781 9.375 17.156 12.719 18.625C13.5 18.969 14.125 19.156 14.625 19.312C15.438 19.562 16.156 19.531 16.719 19.438C17.344 19.312 18.656 18.594 18.938 17.812C19.219 17.031 19.219 16.375 19.125 16.219C19.031 16.062 18.781 15.969 18.406 15.781C18.031 15.594 16.156 14.656 15.812 14.531C15.469 14.406 15.219 14.344 14.969 14.719C14.719 15.094 14.031 15.844 13.812 16.094C13.594 16.344 13.375 16.375 13 16.188C12.625 16 11.375 15.594 9.875 14.25C8.688 13.188 7.875 11.906 7.656 11.531C7.438 11.156 7.625 10.969 7.812 10.781C7.969 10.625 8.156 10.375 8.344 10.156C8.531 9.938 8.594 9.781 8.719 9.531C8.844 9.281 8.781 9.062 8.688 8.875C8.594 8.688 7.875 6.938 7.562 6.188C7.25 5.5 6.938 5.562 6.719 5.562C6.531 5.562 6.281 5.562 6.031 5.562H7.781Z" />
      </svg>
      <span>Ayuda en línea</span>
    </a>
  );
}

export default BurbujaWhatsApp;