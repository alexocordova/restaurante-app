import { useState } from "react";

function Pedido({
  pedido,
  pedidoAdicional,
  aumentarItem,
  actualizarObservacion,
  actualizarObservacionAdicional,
  eliminarItem,
  eliminarTodo,
  aumentarAdicional,
  disminuirAdicional,
  eliminarAdicional,
  enviarAdicional,
  enviarPedido,
  pedidoEnviado,
  estadoPedido,
  estadoProductos,
  retirarProducto,
  irCaja
}) {
  /* ==================================================
     ESTADOS PARA OBSERVACIONES
  ================================================== */

  const [productoEditando, setProductoEditando] =
    useState(null);

  const [textoObservacion, setTextoObservacion] =
    useState("");

  const [adicionalEditando, setAdicionalEditando] =
    useState(null);

  const [textoObservacionAdicional, setTextoObservacionAdicional] =
    useState("");

  /* ==================================================
     TOTALES
  ================================================== */

  const totalPedido = pedido.reduce(
    (acc, item) =>
      acc + item.precio * item.cantidad,
    0
  );

  const totalAdicional = pedidoAdicional.reduce(
    (acc, item) =>
      acc + item.precio * item.cantidad,
    0
  );

  const totalGeneral =
    totalPedido + totalAdicional;

  /* ==================================================
     ESTADO DE PRODUCTOS
  ================================================== */

  /*
    IMPORTANTE:
    Los productos originales usan el nombre.
    Los adicionales enviados pueden utilizar estadoKey.
  */
  const obtenerClaveEstado = (item) => {
    return item.estadoKey || item.nombre;
  };

  const obtenerEstadoProducto = (item) => {
    const clave = obtenerClaveEstado(item);

    return (
      estadoProductos?.[clave] ||
      "pendiente"
    );
  };

  /*
    Todos los productos enviados deben estar retirados
    antes de poder solicitar la cuenta.

    Además no puede existir un adicional pendiente
    de enviar.
  */
  const todosRetirados =
    pedido.length > 0 &&
    pedido.every((item) => {
      const clave = obtenerClaveEstado(item);

      return (
        estadoProductos?.[clave] ===
        "retirado"
      );
    }) &&
    pedidoAdicional.length === 0;

  /* ==================================================
     OBSERVACIÓN PEDIDO ORIGINAL
  ================================================== */

  const abrirObservacion = (item) => {
    setProductoEditando(item.nombre);

    setTextoObservacion(
      item.observacion || ""
    );
  };

  const guardarObservacion = (
    nombreProducto
  ) => {
    actualizarObservacion(
      nombreProducto,
      textoObservacion.trim()
    );

    setProductoEditando(null);
    setTextoObservacion("");
  };

  const cancelarObservacion = () => {
    setProductoEditando(null);
    setTextoObservacion("");
  };

  /* ==================================================
     OBSERVACIÓN ADICIONAL
  ================================================== */

  const abrirObservacionAdicional = (item) => {
    setAdicionalEditando(item.nombre);

    setTextoObservacionAdicional(
      item.observacion || ""
    );
  };

  const guardarObservacionAdicional = (
    nombreProducto
  ) => {
    actualizarObservacionAdicional(
      nombreProducto,
      textoObservacionAdicional.trim()
    );

    setAdicionalEditando(null);
    setTextoObservacionAdicional("");
  };

  const cancelarObservacionAdicional = () => {
    setAdicionalEditando(null);
    setTextoObservacionAdicional("");
  };

  return (
    <div className="pedido-panel">

      {/* ==================================================
          ENCABEZADO
      ================================================== */}

      <div className="pedido-encabezado">

        <div>
          <h2>🧾 Pedido Actual</h2>

          <p>
            {pedidoEnviado
              ? "Seguimiento del pedido de la mesa"
              : "Revise los productos antes de enviar"}
          </p>
        </div>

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

      {/* ==================================================
          PEDIDO ORIGINAL / PRODUCTOS YA ENVIADOS
      ================================================== */}

      {pedido.length === 0 ? (

        <div className="pedido-vacio">
          <span>🛒</span>
          <p>No hay productos agregados</p>
        </div>

      ) : (

        <div className="pedido-lista">

          {pedido.map((item, index) => {

            const estadoProducto =
              obtenerEstadoProducto(item);

            const claveEstado =
              obtenerClaveEstado(item);

            return (
              <div
                className={`pedido-item pedido-item-${estadoProducto}`}
                key={
                  item.estadoKey ||
                  `${item.nombre}-${index}`
                }
              >

                {/* PRODUCTO */}

                <div className="pedido-item-datos">

                  <span className="pedido-item-icono">
                    {item.icono}
                  </span>

                  <div>

                    <strong>
                      {item.nombre}

                      {item.esAdicional && (
                        <span className="etiqueta-adicional">
                          {" "}ADICIONAL
                        </span>
                      )}
                    </strong>

                    <small>
                      $ {Number(item.precio).toFixed(2)}
                    </small>

                  </div>

                </div>

                {/* ESTADO */}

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
                        <strong>Entregado</strong>
                      </>
                    )}

                  </div>
                )}

                {/* ENTREGAR AL CLIENTE */}

                {estadoProducto === "listo" && (
                  <button
                    className="btn-retirar-producto"
                    onClick={() =>
                      retirarProducto(claveEstado)
                    }
                  >
                    🍽️ Entregar
                  </button>
                )}

                {/* BOTONES DEL PEDIDO ORIGINAL */}

                <div className="pedido-item-acciones">

                  <button
                    className="btn-cantidad"
                    onClick={() =>
                      eliminarItem(item.nombre)
                    }
                    disabled={pedidoEnviado}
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
                  >
                    +
                  </button>

                  <button
                    className="btn-observacion"
                    onClick={() =>
                      abrirObservacion(item)
                    }
                    disabled={pedidoEnviado}
                  >
                    📝
                  </button>

                  <button
                    className="btn-basura"
                    onClick={() =>
                      eliminarTodo(item.nombre)
                    }
                    disabled={pedidoEnviado}
                  >
                    🗑️
                  </button>

                </div>

                {/* OBSERVACIÓN GUARDADA */}

                {item.observacion && (
                  <div className="pedido-observacion-guardada">

                    <span>📝</span>

                    <p>
                      {item.observacion}
                    </p>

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

                {/* FORMULARIO OBSERVACIÓN */}

                {productoEditando ===
                  item.nombre &&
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

                <div className="pedido-item-subtotal">
                  Subtotal: ${" "}
                  {(
                    item.precio *
                    item.cantidad
                  ).toFixed(2)}
                </div>

              </div>
            );
          })}

        </div>
      )}

      {/* ==================================================
          NUEVO PEDIDO ADICIONAL
      ================================================== */}

      {pedidoEnviado &&
        pedidoAdicional.length > 0 && (

          <div className="pedido-adicional-panel">

            <div className="pedido-adicional-encabezado">

              <div>
                <span className="pedido-adicional-etiqueta">
                  ➕ ADICIONAL
                </span>

                <h3>
                  Productos adicionales
                </h3>

                <p>
                  Estos productos todavía no han
                  sido enviados a Despacho.
                </p>
              </div>

            </div>

            <div className="pedido-adicional-lista">

              {pedidoAdicional.map((item) => (

                <div
                  className="pedido-adicional-item"
                  key={item.nombre}
                >

                  <div className="pedido-item-datos">

                    <span className="pedido-item-icono">
                      {item.icono}
                    </span>

                    <div>
                      <strong>
                        {item.nombre}
                      </strong>

                      <small>
                        $ {Number(
                          item.precio
                        ).toFixed(2)}
                      </small>
                    </div>

                  </div>

                  {/* BOTONES DEL ADICIONAL */}

                  <div className="pedido-item-acciones">

                    <button
                      className="btn-cantidad"
                      onClick={() =>
                        disminuirAdicional(
                          item.nombre
                        )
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
                        aumentarAdicional(
                          item.nombre
                        )
                      }
                    >
                      +
                    </button>

                    <button
                      className="btn-observacion"
                      onClick={() =>
                        abrirObservacionAdicional(
                          item
                        )
                      }
                    >
                      📝
                    </button>

                    <button
                      className="btn-basura"
                      onClick={() =>
                        eliminarAdicional(
                          item.nombre
                        )
                      }
                    >
                      🗑️
                    </button>

                  </div>

                  {/* OBSERVACIÓN ADICIONAL */}

                  {item.observacion && (
                    <div className="pedido-observacion-guardada">

                      <span>📝</span>

                      <p>
                        {item.observacion}
                      </p>

                      <button
                        onClick={() =>
                          abrirObservacionAdicional(
                            item
                          )
                        }
                      >
                        Editar
                      </button>

                    </div>
                  )}

                  {/* FORMULARIO ADICIONAL */}

                  {adicionalEditando ===
                    item.nombre && (

                      <div className="pedido-observacion-formulario">

                        <label>
                          Observación para adicional{" "}
                          {item.nombre}
                        </label>

                        <textarea
                          value={
                            textoObservacionAdicional
                          }
                          onChange={(event) =>
                            setTextoObservacionAdicional(
                              event.target.value
                            )
                          }
                          placeholder="Ejemplo: sin cebolla, sin tomate..."
                          maxLength={120}
                          autoFocus
                        />

                        <div className="pedido-observacion-contador">
                          {
                            textoObservacionAdicional.length
                          }
                          /120
                        </div>

                        <div className="pedido-observacion-botones">

                          <button
                            className="btn-cancelar-observacion"
                            onClick={
                              cancelarObservacionAdicional
                            }
                          >
                            Cancelar
                          </button>

                          <button
                            className="btn-guardar-observacion"
                            onClick={() =>
                              guardarObservacionAdicional(
                                item.nombre
                              )
                            }
                          >
                            Guardar
                          </button>

                        </div>

                      </div>
                    )}

                  <div className="pedido-item-subtotal">
                    Subtotal: ${" "}
                    {(
                      item.precio *
                      item.cantidad
                    ).toFixed(2)}
                  </div>

                </div>
              ))}

            </div>

            {/* TOTAL ADICIONAL */}

            <div className="pedido-adicional-total">

              <span>
                Total adicional
              </span>

              <strong>
                $ {totalAdicional.toFixed(2)}
              </strong>

            </div>

            <button
              className="btn-enviar-adicional"
              onClick={enviarAdicional}
            >
              📤 Enviar adicional a Despacho
            </button>

          </div>
        )}

      {/* ==================================================
          RESUMEN
      ================================================== */}

      <div className="pedido-resumen">

        <div className="pedido-total">

          <span>
            {pedidoAdicional.length > 0
              ? "Total acumulado"
              : "Total"}
          </span>

          <strong>
            $ {totalGeneral.toFixed(2)}
          </strong>

        </div>

        {/* ENVÍO DEL PEDIDO ORIGINAL */}

        {!pedidoEnviado && (
          <button
            className="btn-enviar"
            onClick={enviarPedido}
            disabled={
              pedido.length === 0
            }
          >
            📤 Enviar a Despacho
          </button>
        )}

        {/* ESTADO DEL PEDIDO */}

        {pedidoEnviado && (
          <p className="pedido-confirmado">

            {estadoPedido === "nuevo" &&
              "✅ Pedido recibido por Despacho"}

            {estadoPedido === "preparando" &&
              "👨‍🍳 Despacho está preparando el pedido"}

            {estadoPedido === "listo" &&
              "🔔 Productos listos para retirar"}

          </p>
        )}

        {/* TODO ENTREGADO */}

        {todosRetirados && (
          <div className="pedido-todo-entregado">
            ✅ Todos los productos fueron
            entregados a la mesa.
          </div>
        )}

        {/* AVISO DE ADICIONAL PENDIENTE */}

        {pedidoAdicional.length > 0 && (
          <div className="pedido-adicional-aviso">
            ⚠️ Tiene productos adicionales
            pendientes de enviar.
          </div>
        )}

        {/* SOLICITAR CUENTA */}

        <button
          className="btn-caja"
          onClick={irCaja}
          disabled={!todosRetirados}
          title={
            todosRetirados
              ? "Solicitar cuenta"
              : "Primero deben entregarse todos los productos"
          }
        >
          💳 Solicitar Cuenta
        </button>

      </div>

    </div>
  );
}

export default Pedido;