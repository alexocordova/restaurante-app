import { useState } from "react";

function Caja({
  mesa,
  pedido,
  ventas = [],
  ultimaVenta,
  limpiarUltimaVenta,
  finalizarCobro,
  cobrarPedido,
  cerrarSesion
}) {

  /* ==================================================
     ESTADOS
  ================================================== */

  const [seccion, setSeccion] = useState("cobros");

  const [metodoPago, setMetodoPago] = useState("");

  const [efectivoRecibido, setEfectivoRecibido] =
    useState("");

  const [referencia, setReferencia] =
    useState("");

  const [procesando, setProcesando] =
    useState(false);

  const [comprobanteSeleccionado, setComprobanteSeleccionado] =
    useState(null);


  /* ==================================================
     CÁLCULOS
  ================================================== */

  const subtotal = pedido.reduce(
    (acumulador, item) =>
      acumulador +
      Number(item.precio) * Number(item.cantidad),
    0
  );

  const total = subtotal;

  const efectivoNumero =
    Number(efectivoRecibido) || 0;

  const cambio =
    efectivoNumero >= total
      ? efectivoNumero - total
      : 0;

const finalizarPago = () => {

  setSeccion("cobros");
  setMetodoPago("");
  setEfectivoRecibido("");
  setReferencia("");
  setProcesando(false);

  finalizarCobro();
};
  /* ==================================================
     VALIDAR PAGO
  ================================================== */

  const pagoValido = () => {

    if (!metodoPago) {
      return false;
    }

    if (
      metodoPago === "efectivo" &&
      efectivoNumero < total
    ) {
      return false;
    }

    if (
      metodoPago === "transferencia" &&
      referencia.trim().length < 3
    ) {
      return false;
    }

    return true;
  };


  /* ==================================================
     CONFIRMAR COBRO
  ================================================== */

  const confirmarCobro = () => {

    if (!metodoPago) {
      alert("Seleccione un método de pago.");
      return;
    }

    if (
      metodoPago === "efectivo" &&
      efectivoNumero < total
    ) {
      alert(
        "El valor recibido es menor al total de la cuenta."
      );
      return;
    }

    if (
      metodoPago === "transferencia" &&
      referencia.trim().length < 3
    ) {
      alert(
        "Ingrese el número o referencia de la transferencia."
      );
      return;
    }

    const confirmar = window.confirm(
      `¿Confirmar el cobro de $${total.toFixed(2)} para la Mesa ${mesa}?`
    );

    if (!confirmar) {
      return;
    }

    setProcesando(true);

    cobrarPedido({
      metodoPago,
      total,

      efectivoRecibido:
        metodoPago === "efectivo"
          ? efectivoNumero
          : null,

      cambio:
        metodoPago === "efectivo"
          ? cambio
          : null,

      referencia:
        metodoPago === "transferencia"
          ? referencia.trim()
          : null
    });
  };


  /* ==================================================
     IMPRIMIR COMPROBANTE
  ================================================== */

  const imprimirComprobante = (venta) => {

    const productosHTML = venta.productos
      .map(
        (item) => `
          <tr>
            <td>${item.nombre}</td>
            <td style="text-align:center;">
              ${item.cantidad}
            </td>
            <td style="text-align:right;">
              $${Number(item.precio).toFixed(2)}
            </td>
            <td style="text-align:right;">
              $${(
                Number(item.precio) *
                Number(item.cantidad)
              ).toFixed(2)}
            </td>
          </tr>
        `
      )
      .join("");

    const ventana = window.open(
      "",
      "",
      "width=600,height=750"
    );

    ventana.document.write(`
      <html>
        <head>
          <title>
            Comprobante ${venta.numeroComprobante}
          </title>

          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 30px;
              color: #111;
            }

            h1, h2, p {
              text-align: center;
              margin: 5px 0;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 25px;
            }

            th, td {
              padding: 8px;
              border-bottom: 1px solid #ccc;
            }

            .total {
              margin-top: 25px;
              text-align: right;
              font-size: 22px;
              font-weight: bold;
            }

            .datos {
              margin-top: 20px;
              line-height: 1.7;
            }

            .gracias {
              margin-top: 35px;
              text-align: center;
            }
          </style>
        </head>

        <body>

          <h1>LA SANTA</h1>
          <h2>Comprobante de pago</h2>

          <p>
            Comprobante #${venta.numeroComprobante}
          </p>

          <div class="datos">
            <strong>Fecha:</strong>
            ${venta.fecha} ${venta.hora}
            <br>

            <strong>Mesa:</strong>
            ${venta.mesa}
            <br>

            <strong>Cajero:</strong>
            ${venta.cajero}
          </div>

          <table>

            <thead>
              <tr>
                <th>Producto</th>
                <th>Cant.</th>
                <th>Precio</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              ${productosHTML}
            </tbody>

          </table>

          <div class="total">
            TOTAL:
            $${Number(venta.total).toFixed(2)}
          </div>

          <div class="datos">

            <strong>Método:</strong>
            ${
              venta.metodoPago === "efectivo"
                ? "Efectivo"
                : "Transferencia"
            }

            ${
              venta.metodoPago === "efectivo"
                ? `
                  <br>
                  <strong>Recibido:</strong>
                  $${Number(
                    venta.efectivoRecibido
                  ).toFixed(2)}

                  <br>
                  <strong>Cambio:</strong>
                  $${Number(
                    venta.cambio
                  ).toFixed(2)}
                `
                : `
                  <br>
                  <strong>Referencia:</strong>
                  ${venta.referencia}
                `
            }

            <br>

            <strong>Estado:</strong>
            ${venta.estado}

          </div>

          <div class="gracias">
            <strong>
              ¡Gracias por su visita!
            </strong>

            <p>
              ¡Comida como en casa!
            </p>
          </div>

        </body>
      </html>
    `);

    ventana.document.close();

    ventana.focus();

    setTimeout(() => {
      ventana.print();
    }, 300);
  };


  return (

    <div className="caja-layout">

      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside className="caja-sidebar">

       <div className="caja-logo">

  <img
    src="/logot.png"
    alt="La Santa"
    className="caja-logo-imagen"
  />

  <span className="caja-logo-modulo">
    Caja
  </span>

</div>


        <nav className="caja-menu">

          <button
            className={
              seccion === "cobros"
                ? "caja-opcion activa"
                : "caja-opcion"
            }
            onClick={() =>
              setSeccion("cobros")
            }
          >
            💳 Cobros
          </button>


          <button
            className={
              seccion === "comprobantes"
                ? "caja-opcion activa"
                : "caja-opcion"
            }
            onClick={() =>
              setSeccion("comprobantes")
            }
          >
            🧾 Comprobantes
          </button>


          <button
            className={
              seccion === "historial"
                ? "caja-opcion activa"
                : "caja-opcion"
            }
            onClick={() =>
              setSeccion("historial")
            }
          >
            🕘 Historial
          </button>

        </nav>


        <div className="caja-usuario">

          <div className="caja-avatar">
            AO
          </div>

          <div>

            <strong>
              Alex Oña
            </strong>

            <span>
              Cajero
            </span>

          </div>

        </div>


        {cerrarSesion && (

          <button
            className="caja-cerrar"
            onClick={cerrarSesion}
          >
            🚪 Cerrar sesión
          </button>

        )}

      </aside>


      {/* ==================================================
          CONTENIDO
      ================================================== */}

      <main className="caja-contenido">
{ultimaVenta && (
  <div className="pago-exitoso-overlay">

    <div className="pago-exitoso-modal">

      <div className="pago-exitoso-icono">
        ✅
      </div>

      <h2>
        Pago registrado correctamente
      </h2>

      <p>
        Comprobante #{ultimaVenta.numeroComprobante}
      </p>

      <div className="pago-exitoso-resumen">

        <div>
          <span>Mesa</span>
          <strong>{ultimaVenta.mesa}</strong>
        </div>

        <div>
          <span>Total</span>
          <strong>
            ${Number(ultimaVenta.total).toFixed(2)}
          </strong>
        </div>

        <div>
          <span>Método</span>
          <strong>
            {ultimaVenta.metodoPago === "efectivo"
              ? "Efectivo"
              : "Transferencia"}
          </strong>
        </div>

        <div>
          <span>Cajero</span>
          <strong>{ultimaVenta.cajero}</strong>
        </div>

      </div>

      <div className="pago-exitoso-acciones">

        <button
          className="btn-imprimir-inmediato"
          onClick={() =>
            imprimirComprobante(ultimaVenta)
          }
        >
          🖨️ Imprimir comprobante
        </button>

        <button
          className="btn-finalizar-pago"
          onClick={finalizarPago}
        >
          ✓ Finalizar
        </button>

      </div>

    </div>

  </div>
)}

        {/* ==================================================
            SECCIÓN COBROS
        ================================================== */}

        {seccion === "cobros" && (

          <>

            <div className="caja-encabezado caja-encabezado-compacto">

  <div className="caja-encabezado-info">

    <div className="caja-ruta">
      <span>CAJA</span>
      <strong>/ PAGO</strong>
    </div>

    <h1>
      Gestión de Cobros
    </h1>

    <p>
      Registre y confirme los pagos de las mesas.
    </p>

  </div>


  <div className="caja-encabezado-estado">

    <div className="caja-mesa-compacta">

      <span>
        Mesa
      </span>

      <strong>
        {mesa || "-"}
      </strong>

    </div>


    <div
      className={
        pedido.length > 0
          ? "caja-estado-cuenta pendiente"
          : "caja-estado-cuenta libre"
      }
    >

      <span className="caja-estado-punto"></span>

      {pedido.length > 0
        ? "Cuenta pendiente"
        : "Sin cuenta pendiente"}

    </div>

  </div>

</div>


            {pedido.length === 0 ? (

              <div className="caja-vacia caja-vacia-mejorada">

  <div className="caja-vacia-icono">
    🧾
  </div>

  <h2>
    No existen cuentas pendientes
  </h2>

  <p>
    Cuando un mesero solicite una cuenta,
    aparecerá automáticamente en esta sección.
  </p>

  <div className="caja-vacia-estado">
    <span></span>
    Caja disponible
  </div>

</div>

            ) : (

              <div className="caja-grid">


                {/* CUENTA */}

                <section className="caja-cuenta">

                  <div className="caja-cuenta-cabecera">

                    <div>

                      <span className="caja-numero">
                        CUENTA ACTUAL
                      </span>

                      <h2>
                        Mesa {mesa}
                      </h2>

                    </div>


                    <span className="caja-estado">
                      Pendiente de pago
                    </span>

                  </div>


                  <div className="caja-productos">

                    {pedido.map(
                      (item, index) => (

                        <div
                          className="caja-producto"
                          key={
                            item.estadoKey ||
                            `${item.nombre}-${index}`
                          }
                        >

                          <div className="caja-producto-principal">

                            <div className="caja-producto-icono">
                              {item.icono}
                            </div>


                            <div className="caja-producto-info">

                              <strong>
                                {item.nombre}
                              </strong>


                              {item.esAdicional && (

                                <span className="caja-adicional">
                                  ADICIONAL
                                </span>

                              )}


                              <small>
                                {item.cantidad} x $
                                {Number(
                                  item.precio
                                ).toFixed(2)}
                              </small>


                              {item.observacion && (

                                <span className="caja-observacion">
                                  📝 {item.observacion}
                                </span>

                              )}

                            </div>

                          </div>


                          <strong className="caja-producto-subtotal">

                            $
                            {(
                              Number(item.precio) *
                              Number(item.cantidad)
                            ).toFixed(2)}

                          </strong>

                        </div>

                      )
                    )}

                  </div>


                  <div className="caja-totales">

                    <div>

                      <span>
                        Subtotal
                      </span>

                      <strong>
                        ${subtotal.toFixed(2)}
                      </strong>

                    </div>


                    <div className="caja-total-final">

                      <span>
                        TOTAL
                      </span>

                      <strong>
                        ${total.toFixed(2)}
                      </strong>

                    </div>

                  </div>

                </section>


                {/* PAGO */}

                <section className="caja-pago">

                  <div className="caja-pago-titulo">

                    <span>
                      💳
                    </span>

                    <div>

                      <h2>
                        Registrar pago
                      </h2>

                      <p>
                        Seleccione el método
                        de pago.
                      </p>

                    </div>

                  </div>


                  <div className="caja-metodos">

                    <button
                      className={
                        metodoPago === "efectivo"
                          ? "caja-metodo seleccionado"
                          : "caja-metodo"
                      }
                      onClick={() => {
                        setMetodoPago(
                          "efectivo"
                        );

                        setReferencia("");
                      }}
                    >
                      💵 Efectivo
                    </button>


                    <button
                      className={
                        metodoPago ===
                        "transferencia"
                          ? "caja-metodo seleccionado"
                          : "caja-metodo"
                      }
                      onClick={() => {

                        setMetodoPago(
                          "transferencia"
                        );

                        setEfectivoRecibido(
                          ""
                        );

                      }}
                    >
                      📱 Transferencia
                    </button>

                  </div>


                  {metodoPago ===
                    "efectivo" && (

                    <div className="caja-formulario-pago">

                      <label>
                        Valor recibido
                      </label>

                      <div className="caja-input-dinero">

                        <span>
                          $
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            efectivoRecibido
                          }
                          onChange={(event) =>
                            setEfectivoRecibido(
                              event.target.value
                            )
                          }
                          placeholder="0.00"
                        />

                      </div>


                      {efectivoNumero >=
                        total && (

                        <div className="caja-cambio">

                          <span>
                            Cambio
                          </span>

                          <strong>
                            $
                            {cambio.toFixed(2)}
                          </strong>

                        </div>

                      )}

                    </div>

                  )}


                  {metodoPago ===
                    "transferencia" && (

                    <div className="caja-formulario-pago">

                      <label>
                        Número o referencia
                      </label>

                      <input
                        className="caja-input-referencia"
                        type="text"
                        value={referencia}
                        onChange={(event) =>
                          setReferencia(
                            event.target.value
                          )
                        }
                        placeholder="Ej: TRX-458721"
                        maxLength={40}
                      />

                    </div>

                  )}


                  <div className="caja-total-cobrar">

                    <span>
                      Total a cobrar
                    </span>

                    <strong>
                      ${total.toFixed(2)}
                    </strong>

                  </div>


                  <button
                    className="caja-btn-cobrar"
                    onClick={confirmarCobro}
                    disabled={
                      !pagoValido() ||
                      procesando
                    }
                  >

                    {procesando
                      ? "Procesando..."
                      : `✓ Confirmar pago $${total.toFixed(2)}`}

                  </button>

                </section>

              </div>

            )}

          </>

        )}


        {/* ==================================================
            COMPROBANTES
        ================================================== */}

        {seccion === "comprobantes" && (

          <div className="caja-seccion-listado">

            <div className="caja-encabezado">

              <div>

                <p className="caja-etiqueta">
                  DOCUMENTOS DE PAGO
                </p>

                <h1>
                  Comprobantes
                </h1>

                <p>
                  Consulte e imprima los
                  comprobantes registrados.
                </p>

              </div>

            </div>


            {ventas.length === 0 ? (

              <div className="caja-vacia">

                <span>
                  🧾
                </span>

                <h2>
                  No existen comprobantes
                </h2>

                <p>
                  Los pagos registrados
                  aparecerán aquí.
                </p>

              </div>

            ) : (

              <div className="caja-historial-lista">

                {[...ventas]
                  .reverse()
                  .map((venta) => (

                    <div
                      className="caja-historial-item"
                      key={venta.id}
                    >

                      <div>

                        <strong>
                          Comprobante #
                          {venta.numeroComprobante}
                        </strong>

                        <span>
                          {venta.fecha} ·{" "}
                          {venta.hora}
                        </span>

                        <span>
                          Mesa {venta.mesa} ·{" "}
                          {venta.cajero}
                        </span>

                      </div>


                      <div className="caja-historial-derecha">

                        <strong>
                          $
                          {Number(
                            venta.total
                          ).toFixed(2)}
                        </strong>

                        <button
                          className="btn-ver-comprobante"
                          onClick={() =>
                            setComprobanteSeleccionado(
                              venta
                            )
                          }
                        >
                          Ver
                        </button>

                      </div>

                    </div>

                  ))}

              </div>

            )}

          </div>

        )}


        {/* ==================================================
            HISTORIAL
        ================================================== */}

        {seccion === "historial" && (

          <div>

            <div className="caja-encabezado">

              <div>

                <p className="caja-etiqueta">
                  MOVIMIENTOS DE CAJA
                </p>

                <h1>
                  Historial
                </h1>

                <p>
                  Registro de pagos realizados.
                </p>

              </div>

            </div>


            {ventas.length === 0 ? (

              <div className="caja-vacia">

                <span>
                  🕘
                </span>

                <h2>
                  No existen pagos registrados
                </h2>

              </div>

            ) : (

              <div className="caja-historial-lista">

                {[...ventas]
                  .reverse()
                  .map((venta) => (

                    <div
                      className="caja-historial-item"
                      key={venta.id}
                    >

                      <div>

                        <strong>
                          Mesa {venta.mesa}
                        </strong>

                        <span>
                          {venta.fecha} ·{" "}
                          {venta.hora}
                        </span>

                        <span>
                          Cajero: {venta.cajero}
                        </span>

                      </div>


                      <div className="caja-historial-derecha">

                        <span
                          className="historial-metodo"
                        >
                          {venta.metodoPago ===
                          "efectivo"
                            ? "💵 Efectivo"
                            : "📱 Transferencia"}
                        </span>

                        <strong>
                          $
                          {Number(
                            venta.total
                          ).toFixed(2)}
                        </strong>

                      </div>

                    </div>

                  ))}

              </div>

            )}

          </div>

        )}


        {/* ==================================================
            MODAL / DETALLE COMPROBANTE
        ================================================== */}

        {comprobanteSeleccionado && (

          <div className="comprobante-overlay">

            <div className="comprobante-modal">

              <button
                className="comprobante-cerrar"
                onClick={() =>
                  setComprobanteSeleccionado(
                    null
                  )
                }
              >
                ✕
              </button>


              <div className="comprobante-logo">

                <h2>
                  LA SANTA
                </h2>

                <span>
                  Comprobante de pago
                </span>

              </div>


              <div className="comprobante-datos">

                <p>
                  <strong>
                    Comprobante:
                  </strong>{" "}
                  #
                  {
                    comprobanteSeleccionado.numeroComprobante
                  }
                </p>

                <p>
                  <strong>
                    Fecha:
                  </strong>{" "}
                  {
                    comprobanteSeleccionado.fecha
                  }{" "}
                  {
                    comprobanteSeleccionado.hora
                  }
                </p>

                <p>
                  <strong>
                    Mesa:
                  </strong>{" "}
                  {
                    comprobanteSeleccionado.mesa
                  }
                </p>

                <p>
                  <strong>
                    Cajero:
                  </strong>{" "}
                  {
                    comprobanteSeleccionado.cajero
                  }
                </p>

              </div>


              <div className="comprobante-productos">

                {comprobanteSeleccionado.productos.map(
                  (item, index) => (

                    <div
                      key={
                        item.estadoKey ||
                        `${item.nombre}-${index}`
                      }
                    >

                      <span>
                        {item.cantidad} x{" "}
                        {item.nombre}
                      </span>

                      <strong>
                        $
                        {(
                          Number(item.precio) *
                          Number(item.cantidad)
                        ).toFixed(2)}
                      </strong>

                    </div>

                  )
                )}

              </div>


              <div className="comprobante-total">

                <span>
                  TOTAL
                </span>

                <strong>
                  $
                  {Number(
                    comprobanteSeleccionado.total
                  ).toFixed(2)}
                </strong>

              </div>


              <div className="comprobante-pago">

                <p>
                  Método:{" "}
                  <strong>
                    {
                      comprobanteSeleccionado.metodoPago ===
                      "efectivo"
                        ? "Efectivo"
                        : "Transferencia"
                    }
                  </strong>
                </p>


                {comprobanteSeleccionado.metodoPago ===
                  "efectivo" && (

                  <>
                    <p>
                      Recibido: $
                      {Number(
                        comprobanteSeleccionado.efectivoRecibido
                      ).toFixed(2)}
                    </p>

                    <p>
                      Cambio: $
                      {Number(
                        comprobanteSeleccionado.cambio
                      ).toFixed(2)}
                    </p>
                  </>

                )}


                {comprobanteSeleccionado.metodoPago ===
                  "transferencia" && (

                  <p>
                    Referencia:{" "}
                    {
                      comprobanteSeleccionado.referencia
                    }
                  </p>

                )}

              </div>


              <button
                className="comprobante-imprimir"
                onClick={() =>
                  imprimirComprobante(
                    comprobanteSeleccionado
                  )
                }
              >
                🖨️ Imprimir comprobante
              </button>

            </div>

          </div>

        )}

      </main>

    </div>

  );
}

export default Caja;