function Sidebar({ cerrarSesion }) {
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <img src="/logot.png" alt="Logo La Santa" />
      </div>

      <nav className="sidebar-menu">

        <button className="sidebar-opcion activa">
          📝 Nuevo Pedido
        </button>

        <button className="sidebar-opcion">
          🍽️ Mesas
        </button>

        <button className="sidebar-opcion">
          🧾 Pedidos Activos
        </button>

        <button className="sidebar-opcion">
          📋 Historial
        </button>

        <button className="sidebar-opcion">
          👥 Clientes
        </button>

      </nav>

      <div className="sidebar-usuario">
        <div>
          <strong>👤 Alex Oña</strong>
          <span>Mesero</span>
        </div>

        <button
          className="sidebar-salir"
          onClick={cerrarSesion}
        >
          🚪 Cerrar Sesión
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;