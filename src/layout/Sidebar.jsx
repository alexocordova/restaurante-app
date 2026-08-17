function Sidebar({
  cerrarSesion,
  vistaMesero = "mesas",
  cambiarVistaMesero,
  mesa,
  cantidadPedidosActivos = 0,
  usuarioActual
}) {

  const irA = (vista) => {

    if (cambiarVistaMesero) {
      cambiarVistaMesero(vista);
    }

  };


  return (

    <aside className="sidebar">


      {/* LOGO */}

      <div className="sidebar-logo">

        <img
          src="/logot.png"
          alt="Logo La Santa"
        />

      </div>


      {/* MENÚ DEL MESERO */}

      <nav className="sidebar-menu">


        <button
          className={
            vistaMesero === "pedido"
              ? "sidebar-opcion activa"
              : "sidebar-opcion"
          }
          onClick={() =>
            irA("pedido")
          }
        >

          <span>
            📝 Nuevo Pedido
          </span>

          {mesa && (

            <b className="sidebar-badge-mesa">
              M{mesa}
            </b>

          )}

        </button>


        <button
          className={
            vistaMesero === "mesas"
              ? "sidebar-opcion activa"
              : "sidebar-opcion"
          }
          onClick={() =>
            irA("mesas")
          }
        >

          <span>
            🍽️ Mesas
          </span>

        </button>


        <button
          className={
            vistaMesero === "activos"
              ? "sidebar-opcion activa"
              : "sidebar-opcion"
          }
          onClick={() =>
            irA("activos")
          }
        >

          <span>
            🧾 Pedidos Activos
          </span>


          {cantidadPedidosActivos > 0 && (

            <b className="sidebar-badge">
              {cantidadPedidosActivos}
            </b>

          )}

        </button>


      </nav>


      {/* USUARIO */}

      <div className="sidebar-usuario">

        <div>

          <strong>
            👤 {usuarioActual?.nombreCompleto || "Mesero"}
          </strong>

          <span>
            Mesero
          </span>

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
