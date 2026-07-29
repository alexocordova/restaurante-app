function Menu({ productos, agregarPedido, mesa, cambiarMesa }) {
  return (
    <div className="menu-panel">

      <div className="titulo-seccion">
        <div>
          <h1>🍽️ Nuevo Pedido</h1>
          <p>Seleccione los productos del pedido</p>
        </div>
      <div className="mesa-actual">
    <span>🍽 Mesa {mesa}</span>

    <button
      className="btn-cambiar-mesa"
      onClick={cambiarMesa}
    >
      Cambiar mesa
    </button>
    </div>
   </div>

      <div className="menu-grid">
        {productos.map((p) => (
          <button
            className="producto-card"
            key={p.nombre}
            onClick={() => agregarPedido(p)}
          >
            <span className="producto-icono">
              {p.icono}
            </span>

            <span className="producto-datos">
              <strong>{p.nombre}</strong>
              <small>$ {Number(p.precio).toFixed(2)}</small>
            </span>
          </button>
        ))}
      </div>

    </div>
  );
}

export default Menu;