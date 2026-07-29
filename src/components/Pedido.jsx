function Pedido({
  pedido,
  aumentarItem,
  eliminarItem,
  eliminarTodo,
  enviarPedido,
  pedidoEnviado,
  irCaja
}) {
  const total = pedido.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  return (
    <div className="pedido-panel">

      <div className="pedido-encabezado">
        <div>
          <h2>🧾 Pedido Actual</h2>
          <p>Revise los productos antes de enviar</p>
        </div>
      </div>

      {pedido.length === 0 ? (
        <div className="pedido-vacio">
          <span>🛒</span>
          <p>No hay productos agregados</p>
        </div>
      ) : (
        <div className="pedido-lista">
          {pedido.map((item) => (
            <div className="pedido-item" key={item.nombre}>

              <div className="pedido-item-datos">
                <span className="pedido-item-icono">
                  {item.icono}
                </span>

                <div>
                  <strong>{item.nombre}</strong>
                  <small>
                    $ {Number(item.precio).toFixed(2)}
                  </small>
                </div>
              </div>

              <div className="pedido-item-acciones">

                <button
                  className="btn-cantidad"
                  onClick={() => eliminarItem(item.nombre)}
                >
                  −
                </button>

                <span className="cantidad">
                  {item.cantidad}
                </span>

                <button
                  className="btn-cantidad"
                  onClick={() => aumentarItem(item.nombre)}
                >
                  +
                </button>

                <button
                  className="btn-basura"
                  onClick={() => eliminarTodo(item.nombre)}
                >
                  🗑️
                </button>

              </div>

              <div className="pedido-item-subtotal">
                Subtotal: $
                {(item.precio * item.cantidad).toFixed(2)}
              </div>

            </div>
          ))}
        </div>
      )}

      <div className="pedido-resumen">

        <div className="pedido-total">
          <span>Total</span>
          <strong>$ {total.toFixed(2)}</strong>
        </div>

        <button
          className="btn-enviar"
          onClick={enviarPedido}
        >
          📤 Enviar a Despacho
        </button>

        {pedidoEnviado && (
          <p className="pedido-confirmado">
            ✅ Pedido enviado a despacho
          </p>
        )}

        <button
          className="btn-caja"
          onClick={irCaja}
        >
          💳 Solicitar Cuenta
        </button>

      </div>

    </div>
  );
}

export default Pedido;