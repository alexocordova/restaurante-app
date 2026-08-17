import { useEffect, useMemo, useState } from "react";

function Administrador({
  ventas = [],
  estadoMesas = {},
  productos = [],
  datosMesas = {},
  menuDia = {},
  usuarios = [],
  configuracion = {},
  agregarProducto,
  actualizarProducto,
  cambiarDisponibilidadProducto,
  cambiarEstadoProducto,
  guardarMenuDia,
  cambiarDisponibilidadMenuDia,
  agregarUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
  desbloquearUsuario,
  cerrarSesionUsuario,
  actualizarConfiguracion,
  cerrarSesion,
  usuarioActual
}) {

  const iconosProducto = [
    "🍽️", "🍔", "🍕", "🍗", "🥩", "🍖",
    "🥘", "🍲", "🍛", "🍝", "🍚", "🥗",
    "🥪", "🌮", "🌯", "🍟", "🥟", "🍳",
    "🥣", "☕", "🧃", "🥤", "🍹", "💧",
    "🍰", "🍮", "🍨", "🍪", "🍞", "🥐"
  ];

  const [seccion, setSeccion] =
    useState("dashboard");

  const [modalProducto, setModalProducto] =
    useState(false);

  const [productoEditando, setProductoEditando] =
    useState(null);

  const [formProducto, setFormProducto] =
    useState({
      nombre: "",
      precio: "",
      icono: "🍽️",
      categoria: "Platos",
      requiereCocina: true
    });

  const [formMenuDia, setFormMenuDia] =
    useState({
      fecha:
        menuDia.fecha ||
        new Date().toLocaleDateString("en-CA"),

      sopa1: menuDia.sopa1 || "",
      sopa2: menuDia.sopa2 || "",

      platoPrincipal1:
        menuDia.platoPrincipal1 || "",

      platoPrincipal2:
        menuDia.platoPrincipal2 || "",

      bebida: menuDia.bebida || "",
      postre: menuDia.postre || "",

      precioCompleto:
        menuDia.precioCompleto ?? 3.5,

      precioSoloSopa:
        menuDia.precioSoloSopa ?? 1.5,

      precioSoloSegundo:
        menuDia.precioSoloSegundo ?? 2.5
    });


  /*
    El menú llega de PostgreSQL de forma asíncrona.
    Cuando App.jsx lo carga, actualizamos el formulario
    del Administrador sin tocar el diseño.
  */
  useEffect(() => {

    setFormMenuDia({
      fecha:
        menuDia.fecha ||
        new Date().toLocaleDateString("en-CA"),

      sopa1:
        menuDia.sopa1 || "",

      sopa2:
        menuDia.sopa2 || "",

      platoPrincipal1:
        menuDia.platoPrincipal1 || "",

      platoPrincipal2:
        menuDia.platoPrincipal2 || "",

      bebida:
        menuDia.bebida || "",

      postre:
        menuDia.postre || "",

      precioCompleto:
        menuDia.precioCompleto ?? 3.5,

      precioSoloSopa:
        menuDia.precioSoloSopa ?? 1.5,

      precioSoloSegundo:
        menuDia.precioSoloSegundo ?? 2.5
    });

  }, [menuDia]);

  const [modalUsuario, setModalUsuario] =
    useState(false);

  const [usuarioEditando, setUsuarioEditando] =
    useState(null);

  const [formUsuario, setFormUsuario] =
    useState({
      nombre: "",
      usuario: "",
      clave: "",
      rol: "mesero"
    });

  /* ==================================================
     FILTROS DE REPORTES
  ================================================== */

  const fechaHoyReporte =
    new Date().toLocaleDateString("en-CA");

  const [reporteDesde, setReporteDesde] =
    useState(fechaHoyReporte);

  const [reporteHasta, setReporteHasta] =
    useState(fechaHoyReporte);


  const [formConfiguracion, setFormConfiguracion] =
    useState({
      nombreNegocio:
        configuracion.nombreNegocio ||
        "Restaurante La Santa",
      ruc: configuracion.ruc || "",
      direccion:
        configuracion.direccion ||
        "Quito - Ecuador",
      telefono: configuracion.telefono || "",
      correo: configuracion.correo || "",
      numeroMesas:
        configuracion.numeroMesas || 10,
      ivaPorcentaje:
        configuracion.ivaPorcentaje ?? 0
    });


  useEffect(() => {
    setFormConfiguracion({
      nombreNegocio:
        configuracion.nombreNegocio || "Restaurante La Santa",
      ruc: configuracion.ruc || "",
      direccion:
        configuracion.direccion || "Quito - Ecuador",
      telefono: configuracion.telefono || "",
      correo: configuracion.correo || "",
      numeroMesas:
        Number(configuracion.numeroMesas || 10),
      ivaPorcentaje:
        Number(configuracion.ivaPorcentaje || 0)
    });
  }, [configuracion]);


  /* ==================================================
     CÁLCULOS GENERALES
  ================================================== */

  const resumen = useMemo(() => {

    const totalVentas = ventas.reduce(
      (acumulador, venta) =>
        acumulador + Number(venta.total || 0),
      0
    );

    const ventasEfectivo = ventas
      .filter(
        (venta) =>
          venta.metodoPago === "efectivo"
      )
      .reduce(
        (acumulador, venta) =>
          acumulador + Number(venta.total || 0),
        0
      );

    const ventasTransferencia = ventas
      .filter(
        (venta) =>
          venta.metodoPago === "transferencia"
      )
      .reduce(
        (acumulador, venta) =>
          acumulador + Number(venta.total || 0),
        0
      );

    const ticketPromedio =
      ventas.length > 0
        ? totalVentas / ventas.length
        : 0;


    const conteoProductos = {};

    ventas.forEach((venta) => {

      (venta.productos || []).forEach(
        (item) => {

          const nombre =
            item.nombreBase ||
            item.nombre || "Producto";

          conteoProductos[nombre] =
            (conteoProductos[nombre] || 0) +
            Number(item.cantidad || 0);

        }
      );

    });


    const productosMasVendidos =
      Object.entries(conteoProductos)
        .map(([nombre, cantidad]) => ({
          nombre,
          cantidad
        }))
        .sort(
          (a, b) =>
            b.cantidad - a.cantidad
        );


    const estadosMesa =
      Object.values(estadoMesas);

    const disponibles =
      estadosMesa.filter(
        (estado) =>
          estado === "disponible"
      ).length;

    const ocupadas =
      estadosMesa.filter(
        (estado) =>
          estado === "ocupada"
      ).length;

    const porCobrar =
      estadosMesa.filter(
        (estado) =>
          estado === "cuenta"
      ).length;


    const pedidosGuardados =
      Object.values(datosMesas);

    const pedidosNuevos =
      pedidosGuardados.filter(
        (datos) =>
          datos.estadoPedido === "nuevo"
      ).length;

    const pedidosPreparando =
      pedidosGuardados.filter(
        (datos) =>
          datos.estadoPedido === "preparando"
      ).length;

    const pedidosListos =
      pedidosGuardados.filter(
        (datos) =>
          datos.estadoPedido === "listo"
      ).length;


    const clientesIdentificados = [];

    const clientesVistos = new Set();

    ventas.forEach((venta) => {

      const cliente = venta.cliente;

      if (
        !cliente ||
        cliente.tipo !== "datos"
      ) {
        return;
      }

      const clave =
        cliente.identificacion ||
        cliente.nombre;

      if (clientesVistos.has(clave)) {
        return;
      }

      clientesVistos.add(clave);

      clientesIdentificados.push(cliente);

    });


    return {
      totalVentas,
      ventasEfectivo,
      ventasTransferencia,
      ticketPromedio,
      productosMasVendidos,
      disponibles,
      ocupadas,
      porCobrar,
      pedidosNuevos,
      pedidosPreparando,
      pedidosListos,
      clientesIdentificados
    };

  }, [ventas, estadoMesas, datosMesas]);


  const porcentajeEfectivo =
    resumen.totalVentas > 0
      ? Math.round(
          (resumen.ventasEfectivo /
            resumen.totalVentas) *
            100
        )
      : 0;

  const porcentajeTransferencia =
    resumen.totalVentas > 0
      ? 100 - porcentajeEfectivo
      : 0;


  /* ==================================================
     REPORTES POR FECHA E IMPRESIÓN
  ================================================== */

  const obtenerFechaVentaReporte = (
    venta
  ) => {

    if (venta.fechaVenta) {

      return new Date(
        venta.fechaVenta
      ).toLocaleDateString("en-CA");

    }


    /*
      Compatibilidad con ventas antiguas que pudieran
      tener únicamente el texto de fecha.
    */
    if (venta.fecha) {

      const partes =
        String(venta.fecha).split("/");

      if (partes.length === 3) {

        const [
          dia,
          mes,
          anio
        ] = partes;

        return (
          `${anio}-` +
          `${String(mes).padStart(2, "0")}-` +
          `${String(dia).padStart(2, "0")}`
        );

      }

    }


    return "";

  };


  const ventasReporte = useMemo(
    () => {

      return ventas.filter(
        (venta) => {

          const fechaVenta =
            obtenerFechaVentaReporte(
              venta
            );


          if (!fechaVenta) {
            return false;
          }


          return (
            fechaVenta >= reporteDesde &&
            fechaVenta <= reporteHasta
          );

        }
      );

    },
    [
      ventas,
      reporteDesde,
      reporteHasta
    ]
  );


  const resumenReporte = useMemo(
    () => {

      const efectivo =
        ventasReporte.filter(
          (venta) =>
            venta.metodoPago ===
            "efectivo"
        );

      const transferencias =
        ventasReporte.filter(
          (venta) =>
            venta.metodoPago ===
            "transferencia"
        );


      const totalVentas =
        ventasReporte.reduce(
          (total, venta) =>
            total +
            Number(
              venta.total || 0
            ),
          0
        );


      const totalEfectivo =
        efectivo.reduce(
          (total, venta) =>
            total +
            Number(
              venta.total || 0
            ),
          0
        );


      const totalTransferencias =
        transferencias.reduce(
          (total, venta) =>
            total +
            Number(
              venta.total || 0
            ),
          0
        );


      const efectivoRecibido =
        efectivo.reduce(
          (total, venta) =>
            total +
            Number(
              venta.efectivoRecibido ??
              venta.total ??
              0
            ),
          0
        );


      const cambioEntregado =
        efectivo.reduce(
          (total, venta) =>
            total +
            Number(
              venta.cambio || 0
            ),
          0
        );


      return {

        ventas: ventasReporte.length,

        totalVentas,

        ticketPromedio:
          ventasReporte.length > 0
            ? totalVentas /
              ventasReporte.length
            : 0,

        efectivo,
        transferencias,

        totalEfectivo,
        totalTransferencias,

        efectivoRecibido,
        cambioEntregado

      };

    },
    [ventasReporte]
  );


  const fechaBonitaReporte = (
    fecha
  ) => {

    if (!fecha) {
      return "";
    }


    return new Date(
      `${fecha}T00:00:00`
    ).toLocaleDateString(
      "es-EC",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      }
    );

  };


  const escaparHtml = (
    valor
  ) => {

    return String(
      valor ?? ""
    )
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  };


  const validarPeriodoReporte = () => {

    if (
      !reporteDesde ||
      !reporteHasta
    ) {

      window.alert(
        "Seleccione la fecha inicial y final."
      );

      return false;

    }


    if (
      reporteDesde >
      reporteHasta
    ) {

      window.alert(
        "La fecha inicial no puede ser mayor que la fecha final."
      );

      return false;

    }


    return true;

  };


  const imprimirDocumento = (
    titulo,
    contenido
  ) => {

    const ventana =
      window.open(
        "",
        "_blank",
        "width=1050,height=800"
      );


    if (!ventana) {

      window.alert(
        "El navegador bloqueó la ventana de impresión. Permita ventanas emergentes para La Santa."
      );

      return;

    }


    const nombreNegocio =
      configuracion.nombreNegocio ||
      "Restaurante La Santa";


    const datosNegocio = [

      configuracion.ruc
        ? `RUC: ${escaparHtml(configuracion.ruc)}`
        : "",

      configuracion.direccion
        ? escaparHtml(configuracion.direccion)
        : "",

      configuracion.telefono
        ? `Tel: ${escaparHtml(configuracion.telefono)}`
        : ""

    ]
      .filter(Boolean)
      .join(" · ");


    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>${escaparHtml(titulo)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #111;
            margin: 24px;
            font-size: 12px;
          }

          .cabecera {
            text-align: center;
            padding-bottom: 14px;
            border-bottom: 2px solid #111;
            margin-bottom: 18px;
          }

          .cabecera h1 {
            margin: 0 0 5px;
            font-size: 22px;
          }

          .cabecera h2 {
            margin: 8px 0 5px;
            font-size: 17px;
          }

          .cabecera p {
            margin: 3px 0;
          }

          .resumen {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            margin: 16px 0;
          }

          .resumen div {
            border: 1px solid #bbb;
            padding: 10px;
          }

          .resumen span {
            display: block;
            font-size: 10px;
            text-transform: uppercase;
            margin-bottom: 4px;
          }

          .resumen strong {
            font-size: 16px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 14px;
          }

          th,
          td {
            border-bottom: 1px solid #ccc;
            padding: 7px 5px;
            text-align: left;
            vertical-align: top;
          }

          th {
            border-top: 1px solid #222;
            border-bottom: 1px solid #222;
            font-size: 10px;
            text-transform: uppercase;
          }

          td.numero,
          th.numero {
            text-align: right;
            white-space: nowrap;
          }

          .total-final {
            margin-top: 18px;
            border-top: 2px solid #111;
            padding-top: 10px;
            text-align: right;
            font-size: 18px;
            font-weight: bold;
          }

          .sin-datos {
            text-align: center;
            padding: 30px;
            border: 1px solid #ccc;
            margin-top: 15px;
          }

          .pie {
            margin-top: 28px;
            padding-top: 10px;
            border-top: 1px solid #bbb;
            font-size: 10px;
            color: #555;
          }

          @media print {
            @page {
              size: A4;
              margin: 12mm;
            }

            body {
              margin: 0;
            }
          }
        </style>
      </head>

      <body>

        <div class="cabecera">

          <h1>
            ${escaparHtml(nombreNegocio)}
          </h1>

          ${
            datosNegocio
              ? `<p>${datosNegocio}</p>`
              : ""
          }

          <h2>
            ${escaparHtml(titulo)}
          </h2>

          <p>
            Período:
            <strong>
              ${fechaBonitaReporte(reporteDesde)}
              -
              ${fechaBonitaReporte(reporteHasta)}
            </strong>
          </p>

        </div>

        ${contenido}

        <div class="pie">
          Generado:
          ${new Date().toLocaleString("es-EC")}
        </div>

      </body>
      </html>
    `);


    ventana.document.close();
    ventana.focus();


    setTimeout(
      () => {
        ventana.print();
      },
      250
    );

  };


  const filaComunVenta = (
    venta
  ) => {

    const fecha =
      venta.fechaVenta
        ? new Date(
            venta.fechaVenta
          )
        : null;


    const fechaTexto =
      fecha
        ? fecha.toLocaleDateString(
            "es-EC"
          )
        : venta.fecha || "";


    const horaTexto =
      venta.hora ||
      (
        fecha
          ? fecha.toLocaleTimeString(
              "es-EC",
              {
                hour: "2-digit",
                minute: "2-digit"
              }
            )
          : ""
      );


    return {
      comprobante:
        venta.numeroComprobante ||
        venta.id ||
        "",

      fecha:
        `${fechaTexto} ${horaTexto}`.trim(),

      mesa:
        venta.mesa ||
        venta.mesaNumero ||
        "-",

      cliente:
        venta.cliente?.nombre ||
        "CONSUMIDOR FINAL",

      total:
        Number(
          venta.total || 0
        )

    };

  };


  const imprimirCierreCompleto = () => {

    if (!validarPeriodoReporte()) {
      return;
    }


    const filas =
      ventasReporte.map(
        (venta) => {

          const datos =
            filaComunVenta(
              venta
            );


          const metodo =
            venta.metodoPago ===
              "efectivo"
              ? "Efectivo"
              : "Transferencia";


          const referencia =
            venta.metodoPago ===
              "transferencia"
              ? venta.referencia || "-"
              : "-";


          return `
            <tr>
              <td>
                #${escaparHtml(datos.comprobante)}
              </td>

              <td>
                ${escaparHtml(datos.fecha)}
              </td>

              <td>
                Mesa ${escaparHtml(datos.mesa)}
              </td>

              <td>
                ${escaparHtml(datos.cliente)}
              </td>

              <td>
                ${metodo}
              </td>

              <td>
                ${escaparHtml(referencia)}
              </td>

              <td class="numero">
                $${datos.total.toFixed(2)}
              </td>
            </tr>
          `;

        }
      )
      .join("");


    const contenido = `

      <div class="resumen">

        <div>
          <span>Total vendido</span>
          <strong>
            $${resumenReporte.totalVentas.toFixed(2)}
          </strong>
        </div>

        <div>
          <span>Ventas realizadas</span>
          <strong>
            ${resumenReporte.ventas}
          </strong>
        </div>

        <div>
          <span>Ticket promedio</span>
          <strong>
            $${resumenReporte.ticketPromedio.toFixed(2)}
          </strong>
        </div>

        <div>
          <span>Efectivo</span>
          <strong>
            $${resumenReporte.totalEfectivo.toFixed(2)}
          </strong>
        </div>

        <div>
          <span>Transferencias</span>
          <strong>
            $${resumenReporte.totalTransferencias.toFixed(2)}
          </strong>
        </div>

      </div>

      ${
        ventasReporte.length === 0
          ? `
            <div class="sin-datos">
              No existen ventas en el período seleccionado.
            </div>
          `
          : `
            <table>

              <thead>
                <tr>
                  <th>Comprobante</th>
                  <th>Fecha / hora</th>
                  <th>Mesa</th>
                  <th>Cliente</th>
                  <th>Forma de pago</th>
                  <th>Referencia</th>
                  <th class="numero">Total</th>
                </tr>
              </thead>

              <tbody>
                ${filas}
              </tbody>

            </table>

            <div class="total-final">
              TOTAL VENTAS:
              $${resumenReporte.totalVentas.toFixed(2)}
            </div>
          `
      }
    `;


    imprimirDocumento(
      "CIERRE / RESUMEN DE VENTAS",
      contenido
    );

  };


  const imprimirEfectivo = () => {

    if (!validarPeriodoReporte()) {
      return;
    }


    const filas =
      resumenReporte.efectivo.map(
        (venta) => {

          const datos =
            filaComunVenta(
              venta
            );


          const recibido =
            Number(
              venta.efectivoRecibido ??
              venta.total ??
              0
            );


          const cambio =
            Number(
              venta.cambio || 0
            );


          return `
            <tr>

              <td>
                #${escaparHtml(datos.comprobante)}
              </td>

              <td>
                ${escaparHtml(datos.fecha)}
              </td>

              <td>
                Mesa ${escaparHtml(datos.mesa)}
              </td>

              <td>
                ${escaparHtml(datos.cliente)}
              </td>

              <td class="numero">
                $${datos.total.toFixed(2)}
              </td>

              <td class="numero">
                $${recibido.toFixed(2)}
              </td>

              <td class="numero">
                $${cambio.toFixed(2)}
              </td>

            </tr>
          `;

        }
      )
      .join("");


    const contenido = `

      <div class="resumen">

        <div>
          <span>Ventas en efectivo</span>
          <strong>
            ${resumenReporte.efectivo.length}
          </strong>
        </div>

        <div>
          <span>Total ventas efectivo</span>
          <strong>
            $${resumenReporte.totalEfectivo.toFixed(2)}
          </strong>
        </div>

        <div>
          <span>Efectivo recibido</span>
          <strong>
            $${resumenReporte.efectivoRecibido.toFixed(2)}
          </strong>
        </div>

        <div>
          <span>Cambio entregado</span>
          <strong>
            $${resumenReporte.cambioEntregado.toFixed(2)}
          </strong>
        </div>

      </div>

      ${
        resumenReporte.efectivo.length === 0
          ? `
            <div class="sin-datos">
              No existen ventas en efectivo en el período seleccionado.
            </div>
          `
          : `
            <table>

              <thead>
                <tr>
                  <th>Comprobante</th>
                  <th>Fecha / hora</th>
                  <th>Mesa</th>
                  <th>Cliente</th>
                  <th class="numero">Venta</th>
                  <th class="numero">Recibido</th>
                  <th class="numero">Cambio</th>
                </tr>
              </thead>

              <tbody>
                ${filas}
              </tbody>

            </table>

            <div class="total-final">
              EFECTIVO DE VENTAS:
              $${resumenReporte.totalEfectivo.toFixed(2)}
            </div>
          `
      }
    `;


    imprimirDocumento(
      "REPORTE DE VENTAS EN EFECTIVO",
      contenido
    );

  };


  const imprimirTransferencias = () => {

    if (!validarPeriodoReporte()) {
      return;
    }


    const filas =
      resumenReporte.transferencias.map(
        (venta) => {

          const datos =
            filaComunVenta(
              venta
            );


          return `
            <tr>

              <td>
                #${escaparHtml(datos.comprobante)}
              </td>

              <td>
                ${escaparHtml(datos.fecha)}
              </td>

              <td>
                Mesa ${escaparHtml(datos.mesa)}
              </td>

              <td>
                ${escaparHtml(datos.cliente)}
              </td>

              <td>
                ${escaparHtml(
                  venta.referencia ||
                  "SIN REFERENCIA"
                )}
              </td>

              <td class="numero">
                $${datos.total.toFixed(2)}
              </td>

            </tr>
          `;

        }
      )
      .join("");


    const contenido = `

      <div class="resumen">

        <div>
          <span>Transferencias</span>
          <strong>
            ${resumenReporte.transferencias.length}
          </strong>
        </div>

        <div>
          <span>Total transferencias</span>
          <strong>
            $${resumenReporte.totalTransferencias.toFixed(2)}
          </strong>
        </div>

      </div>

      ${
        resumenReporte.transferencias.length === 0
          ? `
            <div class="sin-datos">
              No existen transferencias en el período seleccionado.
            </div>
          `
          : `
            <table>

              <thead>
                <tr>
                  <th>Comprobante</th>
                  <th>Fecha / hora</th>
                  <th>Mesa</th>
                  <th>Cliente</th>
                  <th>Referencia bancaria</th>
                  <th class="numero">Total</th>
                </tr>
              </thead>

              <tbody>
                ${filas}
              </tbody>

            </table>

            <div class="total-final">
              TOTAL TRANSFERENCIAS:
              $${resumenReporte.totalTransferencias.toFixed(2)}
            </div>
          `
      }
    `;


    imprimirDocumento(
      "REPORTE DE TRANSFERENCIAS",
      contenido
    );

  };


  /* ==================================================
     PRODUCTOS
  ================================================== */

  const abrirNuevoProducto = () => {

    setProductoEditando(null);

    setFormProducto({
      nombre: "",
      precio: "",
      icono: "🍽️",
      categoria: "Platos",
      requiereCocina: true
    });

    setModalProducto(true);

  };


  const abrirEditarProducto = (producto) => {

    setProductoEditando(
      producto.nombre
    );

    setFormProducto({
      nombre: producto.nombre,
      precio: producto.precio,
      icono: producto.icono || "🍽️",
      categoria:
        producto.categoria || "Platos",
      requiereCocina:
        producto.requiereCocina !== false
    });

    setModalProducto(true);

  };


  const guardarProducto = async () => {

    if (
      formProducto.nombre.trim().length < 2
    ) {
      window.alert(
        "Ingrese el nombre del producto."
      );
      return;
    }

    if (
      Number(formProducto.precio) <= 0
    ) {
      window.alert(
        "Ingrese un precio válido."
      );
      return;
    }

    if (
      !productoEditando &&
      productos.some(
        (producto) =>
          producto.nombre
            .toLowerCase() ===
          formProducto.nombre
            .trim()
            .toLowerCase()
      )
    ) {
      window.alert(
        "Ya existe un producto con ese nombre."
      );
      return;
    }


    const datos = {
      nombre:
        formProducto.nombre.trim(),
      precio:
        Number(formProducto.precio),
      icono:
        formProducto.icono.trim() ||
        "🍽️",
      categoria:
        formProducto.categoria,
      requiereCocina:
        formProducto.requiereCocina
    };


    let guardado = false;


    if (productoEditando) {

      guardado = await actualizarProducto(
        productoEditando,
        datos
      );

    } else {

      guardado = await agregarProducto(
        datos
      );

    }


    if (guardado !== false) {

      setModalProducto(false);

    }

  };


  /* ==================================================
     MENÚ DEL DÍA
  ================================================== */

  const guardarMenu = async () => {

    if (
      Number(formMenuDia.precioCompleto) <= 0 ||
      Number(formMenuDia.precioSoloSopa) <= 0 ||
      Number(formMenuDia.precioSoloSegundo) <= 0
    ) {

      window.alert(
        "Revise los precios del almuerzo."
      );

      return;

    }


    const guardado =
      await guardarMenuDia({

        ...formMenuDia,

        precioCompleto:
          Number(formMenuDia.precioCompleto),

        precioSoloSopa:
          Number(formMenuDia.precioSoloSopa),

        precioSoloSegundo:
          Number(formMenuDia.precioSoloSegundo)

      });


    if (guardado !== false) {

      window.alert(
        "Menú del día guardado correctamente."
      );

    }

  };


  /* ==================================================
     USUARIOS
  ================================================== */

  const abrirNuevoUsuario = () => {
    setUsuarioEditando(null);
    setFormUsuario({
      nombre: "",
      usuario: "",
      clave: "",
      rol: "mesero"
    });
    setModalUsuario(true);
  };


  const abrirEditarUsuario = (usuario) => {
    setUsuarioEditando(usuario);
    setFormUsuario({
      nombre: usuario.nombre || "",
      usuario: usuario.usuario || "",
      clave: "",
      rol: usuario.rol || "mesero"
    });
    setModalUsuario(true);
  };


  const guardarUsuario = async () => {

    if (formUsuario.nombre.trim().length < 3) {
      window.alert("Ingrese el nombre del usuario.");
      return;
    }

    if (formUsuario.usuario.trim().length < 3) {
      window.alert("Ingrese un nombre de usuario.");
      return;
    }

    /*
      Al crear, la contraseña es obligatoria.
      Al editar, dejarla vacía conserva la contraseña actual.
    */
    if (
      !usuarioEditando &&
      formUsuario.clave.trim().length < 8
    ) {
      window.alert(
        "La contraseña debe tener al menos 8 caracteres."
      );
      return;
    }

    if (
      usuarioEditando &&
      formUsuario.clave.length > 0 &&
      formUsuario.clave.length < 8
    ) {
      window.alert(
        "La nueva contraseña debe tener al menos 8 caracteres."
      );
      return;
    }

    let guardado = false;

    if (usuarioEditando) {
      guardado = await actualizarUsuario(
        usuarioEditando.id,
        {
          nombre: formUsuario.nombre.trim(),
          usuario: formUsuario.usuario.trim(),
          clave: formUsuario.clave,
          rol: formUsuario.rol,
          activo: usuarioEditando.activo
        }
      );
    } else {
      guardado = await agregarUsuario({
        nombre: formUsuario.nombre.trim(),
        usuario: formUsuario.usuario.trim(),
        clave: formUsuario.clave,
        rol: formUsuario.rol
      });
    }

    if (guardado !== false) {
      setFormUsuario({
        nombre: "",
        usuario: "",
        clave: "",
        rol: "mesero"
      });
      setUsuarioEditando(null);
      setModalUsuario(false);
      window.alert(
        usuarioEditando
          ? "Usuario actualizado correctamente."
          : "Usuario creado correctamente."
      );
    }
  };


  const manejarDesbloqueo = async (usuario) => {
    const confirmar = window.confirm(
      `¿Desbloquear al usuario ${usuario.usuario}?`
    );

    if (!confirmar) return;

    const correcto = await desbloquearUsuario(
      usuario.id
    );

    if (correcto !== false) {
      window.alert("Usuario desbloqueado correctamente.");
    }
  };


  const manejarCerrarSesionUsuario = async (usuario) => {
    const confirmar = window.confirm(
      `¿Cerrar la sesión activa de ${usuario.nombre}?`
    );

    if (!confirmar) return;

    const correcto = await cerrarSesionUsuario(
      usuario.id
    );

    if (correcto !== false) {
      window.alert("Sesión cerrada correctamente.");
    }
  };


  /* ==================================================
     CONFIGURACIÓN
  ================================================== */

  const guardarConfiguracion = async () => {

    const guardado = await actualizarConfiguracion(
      formConfiguracion
    );

    if (guardado !== false) {
      window.alert(
        "Configuración guardada correctamente."
      );
    }

  };


  /* ==================================================
     AYUDANTES
  ================================================== */

  const textoRol = (rol) => {

    const nombres = {
      admin: "Administrador",
      mesero: "Mesero",
      cocina: "Cocina / Despacho",
      caja: "Caja"
    };

    return nombres[rol] || rol;

  };


  const textoEstadoMesa = (estado) => {

    if (estado === "ocupada") {
      return "Ocupada";
    }

    if (estado === "cuenta") {
      return "Cuenta solicitada";
    }

    return "Disponible";

  };


  const iconoEstadoMesa = (estado) => {

    if (estado === "ocupada") {
      return "🔴";
    }

    if (estado === "cuenta") {
      return "🟡";
    }

    return "🟢";

  };


  /* ==================================================
     VISTA
  ================================================== */

  return (

    <div className="admin2-layout">


      {/* SIDEBAR */}

      <aside className="admin2-sidebar">

        <div className="admin2-logo">

          <img
            src="/logot.png"
            alt="La Santa"
          />

          <span>
            Administración
          </span>

        </div>


        <nav className="admin2-menu">

          {[
            ["dashboard", "🏠", "Dashboard"],
            ["ventas", "📈", "Ventas"],
            ["pedidos", "🧾", "Pedidos"],
            ["productos", "📦", "Productos"],
            ["mesas", "🍽️", "Mesas"],
            ["clientes", "👥", "Clientes"],
            ["usuarios", "👤", "Usuarios"],
            ["reportes", "📊", "Reportes"],
            ["configuracion", "⚙️", "Configuración"]
          ].map(
            ([clave, icono, texto]) => (

              <button
                key={clave}
                className={
                  seccion === clave
                    ? "admin2-menu-btn activo"
                    : "admin2-menu-btn"
                }
                onClick={() =>
                  setSeccion(clave)
                }
              >
                <span>{icono}</span>
                {texto}
              </button>

            )
          )}

        </nav>


        <button
          className="admin2-cerrar"
          onClick={cerrarSesion}
        >
          ↪ Cerrar Sesión
        </button>

      </aside>


      {/* CONTENIDO */}

      <main className="admin2-contenido">


        {/* ==================================================
            DASHBOARD
        ================================================== */}

        {seccion === "dashboard" && (

          <>

            <div className="admin2-header">

              <div>

                <p className="admin2-ruta">
                  ADMINISTRADOR
                  <span> / DASHBOARD</span>
                </p>

                <h1>
                  Resumen del restaurante
                </h1>

              </div>

              <div className="admin2-fecha">
                📅{" "}
                {new Date().toLocaleDateString(
                  "es-EC",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                  }
                )}
              </div>

            </div>


            <div className="admin2-kpis">

              <article>
                <span>
                  Ventas del Día
                </span>

                <strong>
                  $
                  {
                    resumen.totalVentas.toFixed(
                      2
                    )
                  }
                </strong>

                <small>
                  {ventas.length} venta(s) registrada(s)
                </small>
              </article>


              <article>
                <span>
                  Pedidos del Día
                </span>

                <strong>
                  {ventas.length}
                </strong>

                <small>
                  Pedidos cobrados
                </small>
              </article>


              <article>
                <span>
                  Ticket Promedio
                </span>

                <strong>
                  $
                  {
                    resumen.ticketPromedio.toFixed(
                      2
                    )
                  }
                </strong>

                <small>
                  Promedio por venta
                </small>
              </article>


              <article>
                <span>
                  Clientes Atendidos
                </span>

                <strong>
                  {ventas.length}
                </strong>

                <small>
                  Mesas finalizadas
                </small>
              </article>

            </div>


            <div className="admin2-dashboard-grid">


              {/* MÉTODO DE PAGO */}

              <section className="admin2-panel">

                <h2>
                  Ventas por Método de Pago
                </h2>


                <div className="admin2-pago-grafico">

                  <div
                    className="admin2-donut"
                    style={{
                      background:
                        resumen.totalVentas > 0
                          ? `conic-gradient(
                              #d9a928 0 ${porcentajeEfectivo}%,
                              #5a5a5a ${porcentajeEfectivo}% 100%
                            )`
                          : "#343434"
                    }}
                  >
                    <div></div>
                  </div>


                  <div className="admin2-leyenda">

                    <div>
                      <span className="admin2-punto dorado"></span>

                      <p>
                        <strong>
                          Efectivo
                        </strong>

                        <small>
                          $
                          {
                            resumen.ventasEfectivo.toFixed(
                              2
                            )
                          }
                        </small>
                      </p>

                      <b>
                        {porcentajeEfectivo}%
                      </b>
                    </div>


                    <div>
                      <span className="admin2-punto gris"></span>

                      <p>
                        <strong>
                          Transferencia
                        </strong>

                        <small>
                          $
                          {
                            resumen.ventasTransferencia.toFixed(
                              2
                            )
                          }
                        </small>
                      </p>

                      <b>
                        {porcentajeTransferencia}%
                      </b>
                    </div>

                  </div>

                </div>

              </section>


              {/* ESTADO DEL SALÓN */}

              <section className="admin2-panel">

                <h2>
                  Estado del Salón
                </h2>


                <div className="admin2-estado-salon">

                  <div>
                    <span>🟢</span>
                    <strong>
                      {resumen.disponibles}
                    </strong>
                    <small>
                      Disponibles
                    </small>
                  </div>

                  <div>
                    <span>🔴</span>
                    <strong>
                      {resumen.ocupadas}
                    </strong>
                    <small>
                      Ocupadas
                    </small>
                  </div>

                  <div>
                    <span>🟡</span>
                    <strong>
                      {resumen.porCobrar}
                    </strong>
                    <small>
                      Por cobrar
                    </small>
                  </div>

                </div>

              </section>


              {/* MÁS VENDIDOS */}

              <section className="admin2-panel">

                <h2>
                  Platos Más Solicitados
                </h2>


                {resumen.productosMasVendidos.length ===
                0 ? (

                  <div className="admin2-vacio">
                    Todavía no existen ventas.
                  </div>

                ) : (

                  <div className="admin2-ranking">

                    {resumen.productosMasVendidos
                      .slice(0, 5)
                      .map(
                        (producto, index) => {

                          const maximo =
                            resumen.productosMasVendidos[0]
                              ?.cantidad || 1;

                          const porcentaje =
                            (producto.cantidad /
                              maximo) *
                            100;

                          return (

                            <div
                              key={producto.nombre}
                              className="admin2-ranking-fila"
                            >

                              <span>
                                {index + 1}
                              </span>

                              <strong>
                                {producto.nombre}
                              </strong>

                              <div className="admin2-barra">

                                <i
                                  style={{
                                    width: `${porcentaje}%`
                                  }}
                                ></i>

                              </div>

                              <b>
                                {producto.cantidad}
                              </b>

                            </div>

                          );

                        }
                      )}

                  </div>

                )}

              </section>


              {/* PEDIDOS POR ESTADO */}

              <section className="admin2-panel">

                <h2>
                  Pedidos por Estado
                </h2>


                <div className="admin2-pedidos-estado">

                  <div>
                    <span>Nuevos</span>
                    <strong>
                      {resumen.pedidosNuevos}
                    </strong>
                  </div>

                  <div>
                    <span>
                      En preparación
                    </span>
                    <strong>
                      {
                        resumen.pedidosPreparando
                      }
                    </strong>
                  </div>

                  <div>
                    <span>Listos</span>
                    <strong>
                      {resumen.pedidosListos}
                    </strong>
                  </div>

                </div>

              </section>

            </div>

          </>

        )}


        {/* ==================================================
            VENTAS
        ================================================== */}

        {seccion === "ventas" && (

          <>

            <Encabezado
              titulo="Ventas"
              ruta="VENTAS"
              descripcion="Historial de cobros registrados en Caja."
            />


            <section className="admin2-panel">

              {ventas.length === 0 ? (

                <div className="admin2-vacio">
                  No existen ventas registradas.
                </div>

              ) : (

                <div className="admin2-tabla-scroll">

                  <table className="admin2-tabla">

                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Fecha</th>
                        <th>Mesa</th>
                        <th>Cliente</th>
                        <th>Método</th>
                        <th>Total</th>
                      </tr>
                    </thead>

                    <tbody>

                      {[...ventas]
                        .reverse()
                        .map((venta) => (

                          <tr key={venta.id}>

                            <td>
                              #
                              {
                                venta.numeroComprobante
                              }
                            </td>

                            <td>
                              {venta.fecha}{" "}
                              {venta.hora}
                            </td>

                            <td>
                              Mesa {venta.mesa}
                            </td>

                            <td>
                              {
                                venta.cliente?.nombre ||
                                "CONSUMIDOR FINAL"
                              }
                            </td>

                            <td>
                              {
                                venta.metodoPago ===
                                "efectivo"
                                  ? "💵 Efectivo"
                                  : "📱 Transferencia"
                              }
                            </td>

                            <td>
                              <strong>
                                $
                                {
                                  Number(
                                    venta.total
                                  ).toFixed(2)
                                }
                              </strong>
                            </td>

                          </tr>

                        ))}

                    </tbody>

                  </table>

                </div>

              )}

            </section>

          </>

        )}


        {/* ==================================================
            PEDIDOS
        ================================================== */}

        {seccion === "pedidos" && (

          <>

            <Encabezado
              titulo="Pedidos"
              ruta="PEDIDOS"
              descripcion="Seguimiento de pedidos registrados por mesa."
            />


            <div className="admin2-pedidos-grid">

              {Object.keys(datosMesas).length ===
              0 ? (

                <div className="admin2-panel admin2-vacio">
                  No existen pedidos activos guardados.
                </div>

              ) : (

                Object.entries(datosMesas).map(
                  ([numeroMesa, datos]) => {

                    const totalPedido =
                      (datos.pedido || []).reduce(
                        (total, item) =>
                          total +
                          Number(item.precio) *
                            Number(item.cantidad),
                        0
                      );

                    return (

                      <article
                        key={numeroMesa}
                        className="admin2-pedido-card"
                      >

                        <div>
                          <span>
                            Mesa {numeroMesa}
                          </span>

                          <strong>
                            $
                            {
                              totalPedido.toFixed(
                                2
                              )
                            }
                          </strong>
                        </div>

                        <p>
                          {
                            (datos.pedido || [])
                              .length
                          } producto(s)
                        </p>

                        <small>
                          Estado:{" "}
                          {
                            datos.estadoPedido ||
                            "nuevo"
                          }
                        </small>

                      </article>

                    );

                  }
                )

              )}

            </div>

          </>

        )}


        {/* ==================================================
            PRODUCTOS
        ================================================== */}

        {seccion === "productos" && (

          <>

            <div className="admin2-header">

              <div>

                <p className="admin2-ruta">
                  ADMINISTRADOR
                  <span> / PRODUCTOS</span>
                </p>

                <h1>
                  Productos y menú
                </h1>

                <p className="admin2-descripcion">
                  Agregue productos, cambie precios
                  y controle disponibilidad.
                </p>

              </div>


              <button
                className="admin2-btn-principal"
                onClick={abrirNuevoProducto}
              >
                + Nuevo producto
              </button>

            </div>


            {/* MENÚ DEL DÍA */}

            <section className="admin2-panel admin2-menu-dia">

              <div className="admin2-panel-cabecera">

                <div>
                  <span className="admin2-chip">
                    🍽️ ALMUERZO
                  </span>

                  <h2>
                    Menú del Día
                  </h2>

                  <p>
                    El producto "Almuerzos" mantiene
                    su precio, pero el contenido puede
                    cambiar cada día.
                  </p>
                </div>

                <input
                  type="date"
                  value={formMenuDia.fecha}
                  onChange={(event) =>
                    setFormMenuDia({
                      ...formMenuDia,
                      fecha: event.target.value
                    })
                  }
                />

              </div>


              <div className="admin2-menu-dia-explicacion">

                <span>
                  El almuerzo puede venderse de tres formas:
                </span>

                <strong>
                  Completo · Solo sopa · Solo segundo
                </strong>

              </div>


              <div className="admin2-menu-dia-grid">


                {/* SOPA 1 */}

                <div className="admin2-menu-opcion-control">

                  <label>
                    Sopa 1

                    <input
                      value={formMenuDia.sopa1}
                      onChange={(event) =>
                        setFormMenuDia({
                          ...formMenuDia,
                          sopa1: event.target.value
                        })
                      }
                      placeholder="Ej: Locro de papa"
                    />

                  </label>


                  <button
                    type="button"
                    className={
                      menuDia.sopa1Disponible !== false
                        ? "admin2-disponibilidad disponible"
                        : "admin2-disponibilidad agotado"
                    }
                    disabled={!menuDia.sopa1}
                    onClick={() =>
                      cambiarDisponibilidadMenuDia(
                        "sopa1Disponible"
                      )
                    }
                  >
                    {
                      menuDia.sopa1Disponible !== false
                        ? "🟢 Disponible"
                        : "🔴 Agotada"
                    }
                  </button>

                </div>


                {/* SOPA 2 */}

                <div className="admin2-menu-opcion-control">

                  <label>
                    Sopa 2

                    <input
                      value={formMenuDia.sopa2}
                      onChange={(event) =>
                        setFormMenuDia({
                          ...formMenuDia,
                          sopa2: event.target.value
                        })
                      }
                      placeholder="Ej: Consomé de pollo"
                    />

                  </label>


                  <button
                    type="button"
                    className={
                      menuDia.sopa2Disponible !== false
                        ? "admin2-disponibilidad disponible"
                        : "admin2-disponibilidad agotado"
                    }
                    disabled={!menuDia.sopa2}
                    onClick={() =>
                      cambiarDisponibilidadMenuDia(
                        "sopa2Disponible"
                      )
                    }
                  >
                    {
                      menuDia.sopa2Disponible !== false
                        ? "🟢 Disponible"
                        : "🔴 Agotada"
                    }
                  </button>

                </div>


                {/* PLATO FUERTE 1 */}

                <div className="admin2-menu-opcion-control">

                  <label>
                    Plato fuerte 1

                    <input
                      value={
                        formMenuDia.platoPrincipal1
                      }
                      onChange={(event) =>
                        setFormMenuDia({
                          ...formMenuDia,
                          platoPrincipal1:
                            event.target.value
                        })
                      }
                      placeholder="Ej: Seco de pollo"
                    />

                  </label>


                  <button
                    type="button"
                    className={
                      menuDia.platoPrincipal1Disponible !== false
                        ? "admin2-disponibilidad disponible"
                        : "admin2-disponibilidad agotado"
                    }
                    disabled={!menuDia.platoPrincipal1}
                    onClick={() =>
                      cambiarDisponibilidadMenuDia(
                        "platoPrincipal1Disponible"
                      )
                    }
                  >
                    {
                      menuDia.platoPrincipal1Disponible !== false
                        ? "🟢 Disponible"
                        : "🔴 Agotado"
                    }
                  </button>

                </div>


                {/* PLATO FUERTE 2 */}

                <div className="admin2-menu-opcion-control">

                  <label>
                    Plato fuerte 2

                    <input
                      value={
                        formMenuDia.platoPrincipal2
                      }
                      onChange={(event) =>
                        setFormMenuDia({
                          ...formMenuDia,
                          platoPrincipal2:
                            event.target.value
                        })
                      }
                      placeholder="Ej: Camarones apanados"
                    />

                  </label>


                  <button
                    type="button"
                    className={
                      menuDia.platoPrincipal2Disponible !== false
                        ? "admin2-disponibilidad disponible"
                        : "admin2-disponibilidad agotado"
                    }
                    disabled={!menuDia.platoPrincipal2}
                    onClick={() =>
                      cambiarDisponibilidadMenuDia(
                        "platoPrincipal2Disponible"
                      )
                    }
                  >
                    {
                      menuDia.platoPrincipal2Disponible !== false
                        ? "🟢 Disponible"
                        : "🔴 Agotado"
                    }
                  </button>

                </div>


                {/* BEBIDA */}

                <label>
                  Bebida del completo

                  <input
                    value={formMenuDia.bebida}
                    onChange={(event) =>
                      setFormMenuDia({
                        ...formMenuDia,
                        bebida: event.target.value
                      })
                    }
                    placeholder="Ej: Jugo de mora"
                  />

                </label>


                {/* POSTRE */}

                <label>
                  Postre del completo

                  <input
                    value={formMenuDia.postre}
                    onChange={(event) =>
                      setFormMenuDia({
                        ...formMenuDia,
                        postre: event.target.value
                      })
                    }
                    placeholder="Ej: Gelatina"
                  />

                </label>

              </div>


              {/* PRECIOS */}

              <div className="admin2-precios-almuerzo">

                <label>
                  Almuerzo completo

                  <div>
                    <span>$</span>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        formMenuDia.precioCompleto
                      }
                      onChange={(event) =>
                        setFormMenuDia({
                          ...formMenuDia,
                          precioCompleto:
                            event.target.value
                        })
                      }
                    />
                  </div>

                </label>


                <label>
                  Solo sopa

                  <div>
                    <span>$</span>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        formMenuDia.precioSoloSopa
                      }
                      onChange={(event) =>
                        setFormMenuDia({
                          ...formMenuDia,
                          precioSoloSopa:
                            event.target.value
                        })
                      }
                    />
                  </div>

                </label>


                <label>
                  Solo segundo

                  <div>
                    <span>$</span>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        formMenuDia.precioSoloSegundo
                      }
                      onChange={(event) =>
                        setFormMenuDia({
                          ...formMenuDia,
                          precioSoloSegundo:
                            event.target.value
                        })
                      }
                    />
                  </div>

                </label>

              </div>


              <button
                className="admin2-btn-principal"
                onClick={guardarMenu}
              >
                ✓ Guardar menú del día
              </button>

            </section>


            {/* PRODUCTOS */}

            <div className="admin2-productos-grid">

              {productos.map((producto) => (

                <article
                  key={producto.nombre}
                  className={
                    producto.activo === false
                      ? "admin2-producto inactivo"
                      : producto.disponible === false
                        ? "admin2-producto agotado"
                        : "admin2-producto"
                  }
                >

                  <div className="admin2-producto-arriba">

                    <span className="admin2-producto-icono">
                      {producto.icono}
                    </span>

                    <div>
                      <strong>
                        {producto.nombre}
                      </strong>

                      <small>
                        {
                          producto.categoria ||
                          "Sin categoría"
                        }
                      </small>
                    </div>

                  </div>


                  <div className="admin2-producto-precio">
                    $
                    {
                      Number(
                        producto.precio
                      ).toFixed(2)
                    }
                  </div>


                  <div className="admin2-producto-tags">

                    <span
                      className={
                        producto.disponible !== false
                          ? "disponible"
                          : "agotado"
                      }
                    >
                      {
                        producto.disponible !== false
                          ? "● Disponible"
                          : "● Agotado"
                      }
                    </span>

                    <span>
                      {
                        producto.requiereCocina !==
                        false
                          ? "👨‍🍳 Cocina"
                          : "⚡ Directo"
                      }
                    </span>

                  </div>


                  <div className="admin2-producto-acciones">

                    <button
                      onClick={() =>
                        abrirEditarProducto(
                          producto
                        )
                      }
                    >
                      ✏️ Editar
                    </button>


                    <button
                      onClick={() =>
                        cambiarDisponibilidadProducto(
                          producto.nombre
                        )
                      }
                    >
                      {
                        producto.disponible !== false
                          ? "🚫 Agotar"
                          : "✅ Disponible"
                      }
                    </button>


                    <button
                      onClick={() =>
                        cambiarEstadoProducto(
                          producto.nombre
                        )
                      }
                    >
                      {
                        producto.activo !== false
                          ? "⏸ Desactivar"
                          : "▶ Activar"
                      }
                    </button>

                  </div>

                </article>

              ))}

            </div>

          </>

        )}


        {/* ==================================================
            MESAS
        ================================================== */}

        {seccion === "mesas" && (

          <>

            <Encabezado
              titulo="Mesas"
              ruta="MESAS"
              descripcion="Estado general del salón."
            />


            <div className="admin2-mesas-grid">

              {Object.entries(estadoMesas)
                .map(
                  ([numero, estado]) => (

                    <article
                      key={numero}
                      className={`admin2-mesa ${estado}`}
                    >

                      <span>
                        Mesa
                      </span>

                      <strong>
                        {numero}
                      </strong>

                      <div>
                        {
                          iconoEstadoMesa(
                            estado
                          )
                        }{" "}
                        {
                          textoEstadoMesa(
                            estado
                          )
                        }
                      </div>

                    </article>

                  )
                )}

            </div>

          </>

        )}


        {/* ==================================================
            CLIENTES
        ================================================== */}

        {seccion === "clientes" && (

          <>

            <Encabezado
              titulo="Clientes"
              ruta="CLIENTES"
              descripcion="Clientes identificados registrados en las ventas."
            />


            <section className="admin2-panel">

              {
                resumen.clientesIdentificados
                  .length === 0
                  ? (

                    <div className="admin2-vacio">
                      Todavía no existen clientes
                      identificados.
                    </div>

                  )
                  : (

                    <div className="admin2-tabla-scroll">

                      <table className="admin2-tabla">

                        <thead>
                          <tr>
                            <th>
                              Identificación
                            </th>
                            <th>
                              Nombres / Razón social
                            </th>
                            <th>Teléfono</th>
                            <th>Correo</th>
                          </tr>
                        </thead>

                        <tbody>

                          {
                            resumen.clientesIdentificados
                              .map(
                                (
                                  cliente,
                                  index
                                ) => (

                                  <tr
                                    key={
                                      cliente.identificacion ||
                                      index
                                    }
                                  >

                                    <td>
                                      {
                                        cliente.identificacion
                                      }
                                    </td>

                                    <td>
                                      {
                                        cliente.nombre
                                      }
                                    </td>

                                    <td>
                                      {
                                        cliente.telefono ||
                                        "-"
                                      }
                                    </td>

                                    <td>
                                      {
                                        cliente.correo ||
                                        "-"
                                      }
                                    </td>

                                  </tr>

                                )
                              )
                          }

                        </tbody>

                      </table>

                    </div>

                  )
              }

            </section>

          </>

        )}


        {/* ==================================================
            USUARIOS
        ================================================== */}

        {seccion === "usuarios" && (

          <>

            <div className="admin2-header">

              <div>

                <p className="admin2-ruta">
                  ADMINISTRADOR
                  <span> / USUARIOS</span>
                </p>

                <h1>
                  Usuarios y roles
                </h1>

                <p className="admin2-descripcion">
                  Cree usuarios y asigne permisos
                  según su rol.
                </p>

              </div>


              <button
                className="admin2-btn-principal"
                onClick={abrirNuevoUsuario}
              >
                + Nuevo usuario
              </button>

            </div>


            <section className="admin2-panel">

              <div className="admin2-tabla-scroll">

                <table className="admin2-tabla">

                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Usuario</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th>Sesión</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>

                    {usuarios.map((usuario) => (

                      <tr key={usuario.id}>

                        <td>{usuario.nombre}</td>

                        <td>{usuario.usuario}</td>

                        <td>{textoRol(usuario.rol)}</td>

                        <td>
                          <div className="admin2-usuario-estados">
                            <span
                              className={
                                usuario.activo
                                  ? "admin2-estado activo"
                                  : "admin2-estado inactivo"
                              }
                            >
                              {usuario.activo ? "Activo" : "Inactivo"}
                            </span>

                            {usuario.bloqueado && (
                              <span className="admin2-estado bloqueado">
                                🔒 Bloqueado
                              </span>
                            )}
                          </div>
                        </td>

                        <td>
                          <span
                            className={
                              usuario.sesionActiva
                                ? "admin2-sesion activa"
                                : "admin2-sesion"
                            }
                          >
                            {usuario.sesionActiva
                              ? "🟢 Iniciada"
                              : "⚪ Sin sesión"}
                          </span>
                        </td>

                        <td>
                          <div className="admin2-acciones-usuario">

                            <button
                              className="admin2-btn-tabla"
                              onClick={() => abrirEditarUsuario(usuario)}
                            >
                              ✏️ Editar
                            </button>

                            <button
                              className="admin2-btn-tabla"
                              onClick={() => cambiarEstadoUsuario(usuario.id)}
                              disabled={
                                Number(usuario.id) === Number(usuarioActual?.id)
                              }
                            >
                              {usuario.activo ? "Desactivar" : "Activar"}
                            </button>

                            {usuario.bloqueado && (
                              <button
                                className="admin2-btn-tabla"
                                onClick={() => manejarDesbloqueo(usuario)}
                              >
                                🔓 Desbloquear
                              </button>
                            )}

                            {usuario.sesionActiva &&
                              Number(usuario.id) !== Number(usuarioActual?.id) && (
                              <button
                                className="admin2-btn-tabla peligro"
                                onClick={() => manejarCerrarSesionUsuario(usuario)}
                              >
                                🚪 Cerrar sesión
                              </button>
                            )}

                          </div>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </section>

          </>

        )}


        {/* ==================================================
            REPORTES
        ================================================== */}

        {seccion === "reportes" && (

          <>

            <Encabezado
              titulo="Reportes"
              ruta="REPORTES"
              descripcion="Cierre de ventas y cuadre por formas de pago."
            />


            <section className="admin2-panel admin2-reportes-filtros">

              <div className="admin2-reportes-filtros-campos">

                <label>
                  Desde

                  <input
                    type="date"
                    value={reporteDesde}
                    onChange={(event) =>
                      setReporteDesde(
                        event.target.value
                      )
                    }
                  />

                </label>


                <label>
                  Hasta

                  <input
                    type="date"
                    value={reporteHasta}
                    onChange={(event) =>
                      setReporteHasta(
                        event.target.value
                      )
                    }
                  />

                </label>

              </div>


              <div className="admin2-reportes-filtros-info">

                <span>
                  Ventas encontradas
                </span>

                <strong>
                  {resumenReporte.ventas}
                </strong>

              </div>


              <button
                type="button"
                className="admin2-btn-principal admin2-btn-reporte"
                onClick={
                  imprimirCierreCompleto
                }
              >
                🖨️ Imprimir cierre completo
              </button>

            </section>


            <div className="admin2-reportes-grid">

              <section className="admin2-panel">

                <div className="admin2-reporte-cabecera">

                  <h2>
                    Resumen de ventas
                  </h2>

                  <button
                    type="button"
                    className="admin2-btn-reporte-secundario"
                    onClick={
                      imprimirCierreCompleto
                    }
                  >
                    🖨️ Imprimir
                  </button>

                </div>


                <div className="admin2-reporte-dato">

                  <span>
                    Total vendido
                  </span>

                  <strong>
                    $
                    {
                      resumenReporte.totalVentas.toFixed(
                        2
                      )
                    }
                  </strong>

                </div>


                <div className="admin2-reporte-dato">

                  <span>
                    Ventas realizadas
                  </span>

                  <strong>
                    {resumenReporte.ventas}
                  </strong>

                </div>


                <div className="admin2-reporte-dato">

                  <span>
                    Ticket promedio
                  </span>

                  <strong>
                    $
                    {
                      resumenReporte.ticketPromedio.toFixed(
                        2
                      )
                    }
                  </strong>

                </div>

              </section>


              <section className="admin2-panel">

                <div className="admin2-reporte-cabecera">

                  <h2>
                    Formas de pago
                  </h2>

                </div>


                <div className="admin2-reporte-forma">

                  <div className="admin2-reporte-dato">

                    <span>
                      Efectivo
                    </span>

                    <strong>
                      $
                      {
                        resumenReporte.totalEfectivo.toFixed(
                          2
                        )
                      }
                    </strong>

                  </div>


                  <button
                    type="button"
                    className="admin2-btn-reporte-secundario"
                    onClick={
                      imprimirEfectivo
                    }
                  >
                    🖨️ Imprimir efectivo
                  </button>

                </div>


                <div className="admin2-reporte-forma">

                  <div className="admin2-reporte-dato">

                    <span>
                      Transferencia
                    </span>

                    <strong>
                      $
                      {
                        resumenReporte.totalTransferencias.toFixed(
                          2
                        )
                      }
                    </strong>

                  </div>


                  <button
                    type="button"
                    className="admin2-btn-reporte-secundario"
                    onClick={
                      imprimirTransferencias
                    }
                  >
                    🖨️ Imprimir transferencias
                  </button>

                </div>

              </section>

            </div>


            <section className="admin2-panel admin2-reporte-cuadre">

              <h2>
                Cuadre del período
              </h2>


              <div className="admin2-reporte-cuadre-grid">

                <div>

                  <span>
                    Total ventas
                  </span>

                  <strong>
                    $
                    {
                      resumenReporte.totalVentas.toFixed(
                        2
                      )
                    }
                  </strong>

                </div>


                <div>

                  <span>
                    Efectivo de ventas
                  </span>

                  <strong>
                    $
                    {
                      resumenReporte.totalEfectivo.toFixed(
                        2
                      )
                    }
                  </strong>

                </div>


                <div>

                  <span>
                    Transferencias
                  </span>

                  <strong>
                    $
                    {
                      resumenReporte.totalTransferencias.toFixed(
                        2
                      )
                    }
                  </strong>

                </div>

              </div>

            </section>

          </>

        )}


        {/* ==================================================
            CONFIGURACIÓN
        ================================================== */}

        {seccion === "configuracion" && (

          <>

            <Encabezado
              titulo="Configuración"
              ruta="CONFIGURACIÓN"
              descripcion="Datos generales del restaurante."
            />


            <section className="admin2-panel">

              <div className="admin2-config-grid">

                <label>
                  Nombre del negocio
                  <input
                    value={
                      formConfiguracion.nombreNegocio
                    }
                    onChange={(event) =>
                      setFormConfiguracion({
                        ...formConfiguracion,
                        nombreNegocio:
                          event.target.value
                      })
                    }
                  />
                </label>


                <label>
                  RUC
                  <input
                    value={
                      formConfiguracion.ruc
                    }
                    onChange={(event) =>
                      setFormConfiguracion({
                        ...formConfiguracion,
                        ruc:
                          event.target.value
                      })
                    }
                  />
                </label>


                <label className="admin2-campo-ancho">
                  Dirección
                  <input
                    value={
                      formConfiguracion.direccion
                    }
                    onChange={(event) =>
                      setFormConfiguracion({
                        ...formConfiguracion,
                        direccion:
                          event.target.value
                      })
                    }
                  />
                </label>


                <label>
                  Teléfono
                  <input
                    value={
                      formConfiguracion.telefono
                    }
                    onChange={(event) =>
                      setFormConfiguracion({
                        ...formConfiguracion,
                        telefono:
                          event.target.value
                      })
                    }
                  />
                </label>


                <label>
                  Correo
                  <input
                    type="email"
                    value={
                      formConfiguracion.correo
                    }
                    onChange={(event) =>
                      setFormConfiguracion({
                        ...formConfiguracion,
                        correo:
                          event.target.value
                      })
                    }
                  />
                </label>


                <label>
                  Número de mesas
                  <input
                    type="number"
                    min="1"
                    max="200"
                    value={formConfiguracion.numeroMesas}
                    onChange={(event) =>
                      setFormConfiguracion({
                        ...formConfiguracion,
                        numeroMesas: event.target.value
                      })
                    }
                  />
                </label>


                <label>
                  IVA (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={formConfiguracion.ivaPorcentaje}
                    onChange={(event) =>
                      setFormConfiguracion({
                        ...formConfiguracion,
                        ivaPorcentaje: event.target.value
                      })
                    }
                  />
                </label>

              </div>


              <button
                className="admin2-btn-principal"
                onClick={
                  guardarConfiguracion
                }
              >
                ✓ Guardar configuración
              </button>

            </section>

          </>

        )}

      </main>


      {/* ==================================================
          MODAL PRODUCTO
      ================================================== */}

      {modalProducto && (

        <div className="admin2-modal-overlay">

          <div className="admin2-modal">

            <button
              className="admin2-modal-cerrar"
              onClick={() =>
                setModalProducto(false)
              }
            >
              ✕
            </button>


            <span className="admin2-chip">
              PRODUCTOS
            </span>

            <h2>
              {
                productoEditando
                  ? "Editar producto"
                  : "Nuevo producto"
              }
            </h2>


            <div className="admin2-form-grid">

              <label className="admin2-campo-ancho">
                Nombre
                <input
                  value={
                    formProducto.nombre
                  }
                  onChange={(event) =>
                    setFormProducto({
                      ...formProducto,
                      nombre:
                        event.target.value
                    })
                  }
                />
              </label>


              <label>
                Precio
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={
                    formProducto.precio
                  }
                  onChange={(event) =>
                    setFormProducto({
                      ...formProducto,
                      precio:
                        event.target.value
                    })
                  }
                />
              </label>


              <div className="admin2-campo-ancho">
                <label>Icono</label>

                <div className="admin2-iconos-grid">
                  {iconosProducto.map((icono) => (
                    <button
                      key={icono}
                      type="button"
                      className={
                        formProducto.icono === icono
                          ? "admin2-icono-opcion seleccionado"
                          : "admin2-icono-opcion"
                      }
                      onClick={() =>
                        setFormProducto({
                          ...formProducto,
                          icono
                        })
                      }
                    >
                      {icono}
                    </button>
                  ))}
                </div>
              </div>


              <label>
                Categoría

                <select
                  value={
                    formProducto.categoria
                  }
                  onChange={(event) =>
                    setFormProducto({
                      ...formProducto,
                      categoria:
                        event.target.value
                    })
                  }
                >
                  <option>
                    Desayunos
                  </option>
                  <option>
                    Almuerzos
                  </option>
                  <option>
                    Platos
                  </option>
                  <option>
                    Bebidas
                  </option>
                  <option>
                    Postres
                  </option>
                </select>
              </label>


              <label>
                Preparación

                <select
                  value={
                    formProducto.requiereCocina
                      ? "si"
                      : "no"
                  }
                  onChange={(event) =>
                    setFormProducto({
                      ...formProducto,
                      requiereCocina:
                        event.target.value ===
                        "si"
                    })
                  }
                >
                  <option value="si">
                    Requiere cocina
                  </option>

                  <option value="no">
                    Entrega directa
                  </option>
                </select>
              </label>

            </div>


            <button
              className="admin2-btn-principal admin2-btn-completo"
              onClick={guardarProducto}
            >
              ✓ Guardar producto
            </button>

          </div>

        </div>

      )}


      {/* ==================================================
          MODAL USUARIO
      ================================================== */}

      {modalUsuario && (

        <div className="admin2-modal-overlay">

          <div className="admin2-modal">

            <button
              className="admin2-modal-cerrar"
              onClick={() =>
                setModalUsuario(false)
              }
            >
              ✕
            </button>


            <span className="admin2-chip">
              USUARIOS
            </span>

            <h2>
              {usuarioEditando
                ? "Editar usuario"
                : "Nuevo usuario"}
            </h2>


            <div className="admin2-form-grid">

              <label className="admin2-campo-ancho">
                Nombre completo
                <input
                  value={
                    formUsuario.nombre
                  }
                  onChange={(event) =>
                    setFormUsuario({
                      ...formUsuario,
                      nombre:
                        event.target.value
                    })
                  }
                />
              </label>


              <label>
                Usuario
                <input
                  value={
                    formUsuario.usuario
                  }
                  onChange={(event) =>
                    setFormUsuario({
                      ...formUsuario,
                      usuario:
                        event.target.value
                    })
                  }
                />
              </label>


              <label>
                {usuarioEditando
                  ? "Nueva contraseña"
                  : "Contraseña"}
                <input
                  type="password"
                  value={formUsuario.clave}
                  onChange={(event) =>
                    setFormUsuario({
                      ...formUsuario,
                      clave: event.target.value
                    })
                  }
                  placeholder={
                    usuarioEditando
                      ? "Dejar vacío para conservar la actual"
                      : "Mínimo 8 caracteres"
                  }
                />
              </label>


              <label className="admin2-campo-ancho">
                Rol

                <select
                  value={
                    formUsuario.rol
                  }
                  onChange={(event) =>
                    setFormUsuario({
                      ...formUsuario,
                      rol:
                        event.target.value
                    })
                  }
                >
                  <option value="mesero">
                    Mesero
                  </option>

                  <option value="cocina">
                    Cocina / Despacho
                  </option>

                  <option value="caja">
                    Caja
                  </option>

                  <option value="admin">
                    Administrador
                  </option>
                </select>
              </label>

            </div>


            <button
              className="admin2-btn-principal admin2-btn-completo"
              onClick={guardarUsuario}
            >
              {usuarioEditando
                ? "✓ Guardar cambios"
                : "✓ Crear usuario"}
            </button>

          </div>

        </div>

      )}

    </div>

  );
}


/* ==================================================
   ENCABEZADO REUTILIZABLE
================================================== */

function Encabezado({
  titulo,
  ruta,
  descripcion
}) {

  return (

    <div className="admin2-header">

      <div>

        <p className="admin2-ruta">
          ADMINISTRADOR
          <span> / {ruta}</span>
        </p>

        <h1>
          {titulo}
        </h1>

        <p className="admin2-descripcion">
          {descripcion}
        </p>

      </div>

    </div>

  );

}

export default Administrador;
