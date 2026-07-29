function Caja({ mesa, pedido, cobrarPedido }) {
  const total = pedido.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  return (
    <div className="container">
      <h1>💳 Caja</h1>

      <h2>Seleccione la mesa para cobrar</h2>

      <button className="btn-caja">
        🍽 Mesa {mesa}
      </button>

      <h2>Detalle del pedido</h2>

      <ul>
        {pedido.map((item) => (
          <li key={item.nombre}>
            <div className="producto-info">
              {item.icono} {item.nombre} x{item.cantidad} - $
              {(item.precio * item.cantidad).toFixed(2)}
            </div>
          </li>
        ))}
      </ul>

      <h2>Total a cobrar: $ {total.toFixed(2)}</h2>

      <button
        className="btn-cobrar"
        onClick={cobrarPedido}
      >
        💰 Cobrar
      </button>
    </div>
  );
}

export default Caja;