import { useState } from "react";

function Pedido({
  pedido,
  aumentarItem,
  actualizarObservacion,
  eliminarItem,
  eliminarTodo,
  enviarPedido,
  pedidoEnviado,
  estadoPedido,
  estadoProductos,
  irCaja
}) {
  /*
    Guarda el nombre del producto cuya observación
    se está editando en ese momento.
  */
  const [productoEditando, setProductoEditando] =
    useState(null);

  /*
    Guarda temporalmente el texto escrito antes
    de enviarlo a App.jsx.
  */
  const [textoObservacion, setTextoObservacion] =
    useState("");

  /*
    Calcula el total completo del pedido.
  */
  const total = pedido.reduce(
    (acumulador, item) =>
      acumulador + item.precio * item.cantidad,
    0
  );

  /*
    Abre el formulario de observación.

    Si el producto ya tiene una observación,
    muestra el texto guardado para poder editarlo.
  */
  const abrirObservacion = (item) => {
    setProductoEditando(item.nombre);
    setTextoObservacion(item.observacion || "");
  };

  /*
    Guarda la observación en App.jsx.
  */
  const guardarObservacion = (nombreProducto) => {
    actualizarObservacion(
      nombreProducto,
      textoObservacion.trim()
    );

    setProductoEditando(null);
    setTextoObservacion("");
  };

  /*
    Cierra el formulario sin guardar cambios.
  */
  const cancelarObservacion = () => {
    setProductoEditando(null);
    setTextoObservacion("");
  };

  /*
    Obtiene el estado individual de un producto.

    Si todavía no tiene un estado registrado,
    se considera pendiente.
  */
  const obtenerEstadoProducto = (nombreProducto) => {
    return (
      estadoProductos?.[nombreProducto] ||
      "pendiente"
    );
  };

  return (
    <div className="pedido-panel">

      {/* ===========================================
          ENCABEZADO DEL PEDIDO
      ============================================ */}

      <div className="pedido-encabezado">

        <div>
          <h2>🧾 Pedido Actual</h2>

          <p>
            Revise los productos antes de enviar
          </p>
        </div>

        {/* ESTADO GENERAL DEL PEDIDO */}

        {pedidoEnviado && (
          <span
            className={`pedido-estado-general pedido-estado-${estadoPedido}`}
          >
            {estadoPedido === "nuevo" &&
              "🔔 Pedido enviado"}

            {estadoPedido === "preparando" &&
              "👨‍🍳 En preparación"}

            {estadoPedido === "listo" &&
              "✅ Pedido listo"}
          </span>
        )}

      </div>

      {/* ===========================================
          PEDIDO VACÍO
      ============================================ */}

      {pedido.length === 0 ? (

        <div className="pedido-vacio">

          <span>🛒</span>

          <p>No hay productos agregados</p>

        </div>

      ) : (

        /* =========================================
           LISTA DE PRODUCTOS
        ========================================== */

        <div className="pedido-lista">

          {pedido.map((item) => {
            /*
              Busca el estado actual del producto
              enviado por Despacho.
            */
            const estadoProducto =
              obtenerEstadoProducto(item.nombre);

            return (
              <div
                className={`pedido-item pedido-item-${estadoProducto}`}
                key={item.nombre}
              >

                {/* INFORMACIÓN DEL PRODUCTO */}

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

                {/* =================================
                    ESTADO INDIVIDUAL DEL PRODUCTO
                ================================== */}

                {pedidoEnviado && (
                  <div
                    className={`pedido-producto-estado estado-mesero-${estadoProducto}`}
                  >
                    {estadoProducto === "pendiente" && (
                      <>
                        <span>⏳</span>
                        <strong>Pendiente</strong>
                      </>
                    )}

                    {estadoProducto === "preparando" && (
                      <>
                        <span>👨‍🍳</span>
                        <strong>Preparando</strong>
                      </>
                    )}

                    {estadoProducto === "listo" && (
                      <>
                        <span>✅</span>
                        <strong>
                          Listo para retirar
                        </strong>
                      </>
                    )}

                    {estadoProducto === "retirado" && (
                      <>
                        <span>🛎️</span>
                        <strong>Retirado</strong>
                      </>
                    )}
                  </div>
                )}

                {/* =================================
                    BOTONES DE CANTIDAD
                ================================== */}

                <div className="pedido-item-acciones">

                  <button
                    className="btn-cantidad"
                    onClick={() =>
                      eliminarItem(item.nombre)
                    }
                    disabled={pedidoEnviado}
                    title={
                      pedidoEnviado
                        ? "El pedido ya fue enviado"
                        : "Disminuir cantidad"
                    }
                  >
                    −
                  </button>

                  <span className="cantidad">
                    {item.cantidad}
                  </span>

                  <button
                    className="btn-cantidad"
                    onClick={() =>
                      aumentarItem(item.nombre)
                    }
                    disabled={pedidoEnviado}
                    title={
                      pedidoEnviado
                        ? "El pedido ya fue enviado"
                        : "Aumentar cantidad"
                    }
                  >
                    +
                  </button>

                  <button
                    className="btn-observacion"
                    onClick={() =>
                      abrirObservacion(item)
                    }
                    disabled={pedidoEnviado}
                    title={
                      pedidoEnviado
                        ? "El pedido ya fue enviado"
                        : "Agregar observación"
                    }
                  >
                    📝
                  </button>

                  <button
                    className="btn-basura"
                    onClick={() =>
                      eliminarTodo(item.nombre)
                    }
                    disabled={pedidoEnviado}
                    title={
                      pedidoEnviado
                        ? "El pedido ya fue enviado"
                        : "Eliminar producto"
                    }
                  >
                    🗑️
                  </button>

                </div>

                {/* =================================
                    OBSERVACIÓN GUARDADA
                ================================== */}

                {item.observacion && (
                  <div className="pedido-observacion-guardada">

                    <span>📝</span>

                    <p>{item.observacion}</p>

                    {!pedidoEnviado && (
                      <button
                        onClick={() =>
                          abrirObservacion(item)
                        }
                      >
                        Editar
                      </button>
                    )}

                  </div>
                )}

                {/* =================================
                    FORMULARIO DE OBSERVACIÓN
                ================================== */}

                {productoEditando === item.nombre &&
                  !pedidoEnviado && (
                    <div className="pedido-observacion-formulario">

                      <label>
                        Observación para{" "}
                        {item.nombre}
                      </label>

                      <textarea
                        value={textoObservacion}
                        onChange={(event) =>
                          setTextoObservacion(
                            event.target.value
                          )
                        }
                        placeholder="Ejemplo: sin cebolla, sin tomate..."
                        maxLength={120}
                        autoFocus
                      />

                      <div className="pedido-observacion-contador">
                        {textoObservacion.length}/120
                      </div>

                      <div className="pedido-observacion-botones">

                        <button
                          className="btn-cancelar-observacion"
                          onClick={
                            cancelarObservacion
                          }
                        >
                          Cancelar
                        </button>

                        <button
                          className="btn-guardar-observacion"
                          onClick={() =>
                            guardarObservacion(
                              item.nombre
                            )
                          }
                        >
                          Guardar
                        </button>

                      </div>

                    </div>
                  )}

                {/* SUBTOTAL DEL PRODUCTO */}

                <div className="pedido-item-subtotal">

                  Subtotal: ${" "}

                  {(
                    item.precio * item.cantidad
                  ).toFixed(2)}

                </div>

              </div>
            );
          })}

        </div>
      )}

      {/* ===========================================
          RESUMEN DEL PEDIDO
      ============================================ */}

      <div className="pedido-resumen">

        <div className="pedido-total">

          <span>Total</span>

          <strong>
            $ {total.toFixed(2)}
          </strong>

        </div>

        <button
          className="btn-enviar"
          onClick={enviarPedido}
          disabled={
            pedido.length === 0 ||
            pedidoEnviado
          }
        >
          {pedidoEnviado
            ? "✅ Pedido enviado"
            : "📤 Enviar a Despacho"}
        </button>

        {pedidoEnviado && (
          <p className="pedido-confirmado">

            {estadoPedido === "nuevo" &&
              "✅ Pedido recibido por Despacho"}

            {estadoPedido === "preparando" &&
              "👨‍🍳 Despacho está preparando el pedido"}

            {estadoPedido === "listo" &&
              "🔔 El pedido está listo para retirar"}

          </p>
        )}

        <button
          className="btn-caja"
          onClick={irCaja}
          disabled={pedido.length === 0}
        >
          💳 Solicitar Cuenta
        </button>

      </div>

    </div>
  );
}

export default Pedido;