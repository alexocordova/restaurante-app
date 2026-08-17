import { useState } from "react";

function Caja({
  mesa,
  pedido,
  ventas = [],
  cuentasPendientes = [],
  seleccionarCuenta,
  usuarioActual,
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
     DATOS DEL CLIENTE
  ================================================== */

  const [tipoCliente, setTipoCliente] =
    useState("consumidor_final");

  const [identificacionCliente, setIdentificacionCliente] =
    useState("");

  const [nombreCliente, setNombreCliente] =
    useState("");

  const [direccionCliente, setDireccionCliente] =
    useState("");

  const [telefonoCliente, setTelefonoCliente] =
    useState("");

  const [correoCliente, setCorreoCliente] =
    useState("");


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

  setTipoCliente("consumidor_final");
  setIdentificacionCliente("");
  setNombreCliente("");
  setDireccionCliente("");
  setTelefonoCliente("");
  setCorreoCliente("");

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

    if (tipoCliente === "datos") {

      if (identificacionCliente.trim().length < 5) {
        return false;
      }

      if (nombreCliente.trim().length < 3) {
        return false;
      }

      if (
        correoCliente.trim() &&
        !correoCliente.includes("@")
      ) {
        return false;
      }
    }

    return true;
  };


  /* ==================================================
     CONFIRMAR COBRO
  ================================================== */

  const confirmarCobro = async () => {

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

    if (tipoCliente === "datos") {

      if (identificacionCliente.trim().length < 5) {
        alert(
          "Ingrese la cédula o RUC del cliente."
        );
        return;
      }

      if (nombreCliente.trim().length < 3) {
        alert(
          "Ingrese los nombres o razón social del cliente."
        );
        return;
      }

      if (
        correoCliente.trim() &&
        !correoCliente.includes("@")
      ) {
        alert(
          "Ingrese un correo electrónico válido."
        );
        return;
      }
    }

    const confirmar = window.confirm(
      `¿Confirmar el cobro de $${total.toFixed(2)} para la Mesa ${mesa}?`
    );

    if (!confirmar) {
      return;
    }

    setProcesando(true);

    const cobrado = await cobrarPedido({
      metodoPago,
      total,

      cliente:
        tipoCliente === "consumidor_final"
          ? {
              tipo: "consumidor_final",
              identificacion: "9999999999999",
              nombre: "CONSUMIDOR FINAL",
              direccion: "",
              telefono: "",
              correo: ""
            }
          : {
              tipo: "datos",
              identificacion: identificacionCliente.trim(),
              nombre: nombreCliente.trim(),
              direccion: direccionCliente.trim(),
              telefono: telefonoCliente.trim(),
              correo: correoCliente.trim()
            },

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

    if (!cobrado) {
      setProcesando(false);
    }
  };


  /* ==================================================
     IMPRIMIR COMPROBANTE
  ================================================== */

  const imprimirComprobante = (venta) => {

  const ventanaImpresion = window.open(
    "",
    "_blank",
    "width=380,height=750"
  );

  if (!ventanaImpresion) {
    alert("El navegador bloqueó la ventana de impresión.");
    return;
  }


  /* ==================================================
     CÁLCULOS DEL TICKET
     El precio mostrado al cliente YA incluye IVA
  ================================================== */

  const totalVenta = Number(venta.total) || 0;

  const ivaPorcentaje =
    Number(venta.ivaPorcentaje || 0);

  const subtotal15 =
    ivaPorcentaje > 0
      ? Number(
          venta.subtotalSinIva ||
          totalVenta / (1 + ivaPorcentaje / 100)
        )
      : totalVenta;

  const iva15 =
    ivaPorcentaje > 0
      ? Number(
          venta.ivaValor ||
          totalVenta - subtotal15
        )
      : 0;

  const subtotal0 =
    ivaPorcentaje > 0 ? 0 : totalVenta;

  const descuento = 0;

  const numeroFactura =
    String(venta.numeroComprobante).padStart(
      9,
      "0"
    );


  /* ==================================================
     DATOS DEL CLIENTE
  ================================================== */

  const cliente =
    venta.cliente || {
      tipo: "consumidor_final",
      nombre: "CONSUMIDOR FINAL"
    };


  const datosClienteHTML =
    ["datos", "cliente"].includes(cliente.tipo)
      ? `
          <div>
            <strong>Cliente:</strong>
            ${cliente.nombre}
          </div>

          <div>
            <strong>Cédula/RUC:</strong>
            ${cliente.identificacion}
          </div>
        `
      : `
          <div>
            <strong>Cliente:</strong>
            CONSUMIDOR FINAL
          </div>
        `;


  /* ==================================================
     PRODUCTOS
  ================================================== */

  const productosHTML = venta.productos
    .map((item) => {

      const subtotalProducto =
        Number(item.precio) *
        Number(item.cantidad);

      return `
        <tr>

          <td class="cantidad">
            ${item.cantidad}
          </td>

          <td class="descripcion">
            ${item.nombre}

            ${
              item.esAdicional
                ? `<div class="detalle">ADICIONAL</div>`
                : ""
            }

            ${
              item.observacion
                ? `<div class="detalle">Obs: ${item.observacion}</div>`
                : ""
            }
          </td>

          <td class="numero">
            ${Number(item.precio).toFixed(2)}
          </td>

          <td class="numero">
            ${subtotalProducto.toFixed(2)}
          </td>

        </tr>
      `;
    })
    .join("");


  /* ==================================================
     FORMA DE PAGO
  ================================================== */

  const formaPagoHTML =
    venta.metodoPago === "efectivo"
      ? `
          <div class="fila">
            <span>Forma de pago:</span>
            <strong>EFECTIVO</strong>
          </div>

          <div class="fila">
            <span>Recibido:</span>
            <span>
              $${Number(
                venta.efectivoRecibido || 0
              ).toFixed(2)}
            </span>
          </div>

          <div class="fila">
            <span>Cambio:</span>
            <span>
              $${Number(
                venta.cambio || 0
              ).toFixed(2)}
            </span>
          </div>
        `
      : `
          <div class="fila">
            <span>Forma de pago:</span>
            <strong>TRANSFERENCIA</strong>
          </div>

          <div>
            <strong>Referencia:</strong>
            ${venta.referencia || "-"}
          </div>
        `;


  /* ==================================================
     TICKET
  ================================================== */

  ventanaImpresion.document.write(`

    <!DOCTYPE html>

    <html>

    <head>

      <meta charset="UTF-8">

      <title>
        Ticket ${numeroFactura}
      </title>


      <style>

        @page {
          size: 80mm auto;
          margin: 3mm;
        }


        * {
          box-sizing: border-box;
        }


        body {

          width: 72mm;

          margin: 0;
          padding: 0;

          font-family:
            "Courier New",
            monospace;

          font-size: 10px;

          color: #000;

          background: #fff;
        }


        .ticket {
          width: 100%;
        }


        .centrado {
          text-align: center;
        }


        .titulo {

          font-size: 14px;
          font-weight: bold;

          margin-bottom: 2px;
        }


        .subtitulo {

          font-size: 11px;
          font-weight: bold;

          margin-top: 5px;
        }


        .separador {

          border-top:
            1px dashed #000;

          margin: 6px 0;
        }


        .datos div {
          margin: 2px 0;
        }


        table {

          width: 100%;

          border-collapse: collapse;

          table-layout: fixed;

          margin-top: 3px;
        }


        th {

          padding: 3px 1px;

          border-bottom:
            1px dashed #000;

          font-size: 9px;

          text-align: left;
        }


        td {

          padding: 3px 1px;

          vertical-align: top;

          font-size: 9px;
        }


        .cantidad {
          width: 9%;
        }


        .descripcion {
          width: 45%;
        }


        .numero {

          width: 23%;

          text-align: right;
        }


        .detalle {

          margin-top: 1px;

          font-size: 8px;
        }


        .fila {

          display: flex;

          justify-content: space-between;

          gap: 5px;

          margin: 2px 0;
        }


        .total {

          margin-top: 4px;

          padding-top: 4px;

          border-top:
            1px dashed #000;

          font-size: 12px;

          font-weight: bold;
        }


        .pie {

          margin-top: 12px;

          text-align: center;

          font-size: 9px;

          line-height: 1.4;
        }


        @media print {

          body {
            width: 72mm;
          }

        }

      </style>

    </head>


    <body>

      <div class="ticket">


        <!-- NEGOCIO -->

        <div class="centrado">

          <div class="titulo">
            RESTAURANTE LA SANTA
          </div>

          <div>
            RUC: 0000000000001
          </div>

          <div>
            Quito - Ecuador
          </div>

          <div>
            Tel: 0999999999
          </div>

        </div>


        <div class="separador"></div>


        <!-- FACTURA -->

        <div class="centrado">

          <div class="subtitulo">
            FACTURA
          </div>

          <div>
            No. ${numeroFactura}
          </div>

        </div>


        <div class="separador"></div>


        <!-- INFORMACIÓN -->

        <div class="datos">

          <div>
            <strong>Mesa:</strong>
            ${venta.mesa}
          </div>

          <div>
            <strong>Fecha:</strong>
            ${venta.fecha}
          </div>

          <div>
            <strong>Hora:</strong>
            ${venta.hora}
          </div>

          <div>
            <strong>Cajero/a:</strong>
            ${venta.cajero}
          </div>

        </div>


        <div class="separador"></div>


        <!-- CLIENTE -->

        <div class="datos">

          ${datosClienteHTML}

        </div>


        <div class="separador"></div>


        <!-- PRODUCTOS -->

        <table>

          <thead>

            <tr>

              <th class="cantidad">
                CNT
              </th>

              <th class="descripcion">
                DESCRIPCIÓN
              </th>

              <th class="numero">
                P.UNI
              </th>

              <th class="numero">
                VALOR
              </th>

            </tr>

          </thead>


          <tbody>

            ${productosHTML}

          </tbody>

        </table>


        <div class="separador"></div>


        <!-- TOTALES -->

        <div>

          <div class="fila">

            <span>
              Subtotal ${ivaPorcentaje}%
            </span>

            <span>
              $${subtotal15.toFixed(2)}
            </span>

          </div>


          <div class="fila">

            <span>
              Subtotal 0%
            </span>

            <span>
              $${subtotal0.toFixed(2)}
            </span>

          </div>


          <div class="fila">

            <span>
              Subtotal sin impuestos
            </span>

            <span>
              $${subtotal15.toFixed(2)}
            </span>

          </div>


          <div class="fila">

            <span>
              Descuento
            </span>

            <span>
              $${descuento.toFixed(2)}
            </span>

          </div>


          <div class="fila">

            <span>
              IVA ${ivaPorcentaje}%
            </span>

            <span>
              $${iva15.toFixed(2)}
            </span>

          </div>


          <div class="fila total">

            <span>
              VALOR TOTAL
            </span>

            <span>
              $${totalVenta.toFixed(2)}
            </span>

          </div>

        </div>


        <div class="separador"></div>


        <!-- PAGO -->

        <div>

          ${formaPagoHTML}

        </div>


        <div class="separador"></div>


        <!-- PIE -->

        <div class="pie">

          <strong>
            ¡GRACIAS POR SU VISITA!
          </strong>

          <div>
            ¡Comida como en casa!
          </div>

        </div>


      </div>


      <script>

        window.onload = function () {

          window.print();

        };

      </script>


    </body>

    </html>

  `);


  ventanaImpresion.document.close();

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
            {(usuarioActual?.nombreCompleto || "Caja")
              .split(" ")
              .slice(0, 2)
              .map((parte) => parte[0])
              .join("")
              .toUpperCase()}
          </div>

          <div>

            <strong>
              {usuarioActual?.nombreCompleto || "Caja"}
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
          <span>Cliente</span>
          <strong>
            {ultimaVenta.cliente?.nombre || "CONSUMIDOR FINAL"}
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


            {cuentasPendientes.length > 0 && (
              <div className="caja-cuentas-pendientes">
                <span className="caja-cuentas-titulo">Cuentas pendientes</span>
                <div className="caja-cuentas-lista">
                  {cuentasPendientes.map((cuenta) => (
                    <button
                      type="button"
                      key={cuenta.pedidoId}
                      className={
                        Number(mesa) === Number(cuenta.mesaNumero)
                          ? "caja-cuenta-pendiente activa"
                          : "caja-cuenta-pendiente"
                      }
                      onClick={() => seleccionarCuenta?.(cuenta)}
                    >
                      <strong>Mesa {cuenta.mesaNumero}</strong>
                      <span>${Number(cuenta.total || 0).toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}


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


                  {/* =========================================
                      DATOS DEL CLIENTE
                  ========================================= */}

                  <div className="caja-cliente">

                    <div className="caja-cliente-titulo">

                      <div>
                        <span>👤</span>

                        <div>
                          <h3>Datos del cliente</h3>
                          <p>
                            Seleccione consumidor final o
                            registre los datos para el comprobante.
                          </p>
                        </div>
                      </div>

                    </div>


                    <div className="caja-cliente-opciones">

                      <button
                        type="button"
                        className={
                          tipoCliente === "consumidor_final"
                            ? "caja-cliente-opcion seleccionada"
                            : "caja-cliente-opcion"
                        }
                        onClick={() => {
                          setTipoCliente("consumidor_final");
                          setIdentificacionCliente("");
                          setNombreCliente("");
                          setDireccionCliente("");
                          setTelefonoCliente("");
                          setCorreoCliente("");
                        }}
                      >
                        👥 Consumidor final
                      </button>


                      <button
                        type="button"
                        className={
                          tipoCliente === "datos"
                            ? "caja-cliente-opcion seleccionada"
                            : "caja-cliente-opcion"
                        }
                        onClick={() =>
                          setTipoCliente("datos")
                        }
                      >
                        🪪 Ingresar datos
                      </button>

                    </div>


                    {tipoCliente === "datos" && (

                      <div className="caja-cliente-formulario">

                        <label>
                          Cédula / RUC *
                          <input
                            type="text"
                            value={identificacionCliente}
                            onChange={(event) =>
                              setIdentificacionCliente(
                                event.target.value.replace(/\D/g, "")
                              )
                            }
                            placeholder="Ej: 1712345678"
                            maxLength={13}
                          />
                        </label>


                        <label>
                          Nombres / Razón social *
                          <input
                            type="text"
                            value={nombreCliente}
                            onChange={(event) =>
                              setNombreCliente(
                                event.target.value
                              )
                            }
                            placeholder="Nombre del cliente"
                            maxLength={100}
                          />
                        </label>


                        <label className="caja-cliente-campo-completo">
                          Dirección
                          <input
                            type="text"
                            value={direccionCliente}
                            onChange={(event) =>
                              setDireccionCliente(
                                event.target.value
                              )
                            }
                            placeholder="Dirección"
                            maxLength={150}
                          />
                        </label>


                        <label>
                          Teléfono
                          <input
                            type="text"
                            value={telefonoCliente}
                            onChange={(event) =>
                              setTelefonoCliente(
                                event.target.value.replace(/\D/g, "")
                              )
                            }
                            placeholder="Ej: 0999999999"
                            maxLength={15}
                          />
                        </label>


                        <label>
                          Correo
                          <input
                            type="email"
                            value={correoCliente}
                            onChange={(event) =>
                              setCorreoCliente(
                                event.target.value
                              )
                            }
                            placeholder="cliente@correo.com"
                            maxLength={100}
                          />
                        </label>

                      </div>

                    )}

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

                <p>
                  <strong>
                    Cliente:
                  </strong>{" "}
                  {
                    comprobanteSeleccionado.cliente?.nombre ||
                    "CONSUMIDOR FINAL"
                  }
                </p>

                {comprobanteSeleccionado.cliente?.tipo ===
                  "datos" && (

                  <>
                    <p>
                      <strong>
                        Cédula / RUC:
                      </strong>{" "}
                      {
                        comprobanteSeleccionado.cliente.identificacion
                      }
                    </p>

                    <p>
                      <strong>
                        Dirección:
                      </strong>{" "}
                      {
                        comprobanteSeleccionado.cliente.direccion ||
                        "-"
                      }
                    </p>

                    <p>
                      <strong>
                        Teléfono:
                      </strong>{" "}
                      {
                        comprobanteSeleccionado.cliente.telefono ||
                        "-"
                      }
                    </p>

                    <p>
                      <strong>
                        Correo:
                      </strong>{" "}
                      {
                        comprobanteSeleccionado.cliente.correo ||
                        "-"
                      }
                    </p>
                  </>

                )}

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