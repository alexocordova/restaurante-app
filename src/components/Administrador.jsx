import { useMemo, useState } from "react";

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
  cambiarEstadoUsuario,
  actualizarConfiguracion,
  cerrarSesion
}) {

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

  const [modalUsuario, setModalUsuario] =
    useState(false);

  const [formUsuario, setFormUsuario] =
    useState({
      nombre: "",
      usuario: "",
      clave: "",
      rol: "mesero"
    });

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
        configuracion.numeroMesas || 9
    });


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


  const guardarProducto = () => {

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


    if (productoEditando) {

      actualizarProducto(
        productoEditando,
        datos
      );

    } else {

      agregarProducto(datos);

    }


    setModalProducto(false);

  };


  /* ==================================================
     MENÚ DEL DÍA
  ================================================== */

  const guardarMenu = () => {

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


    guardarMenuDia({

      ...formMenuDia,

      precioCompleto:
        Number(formMenuDia.precioCompleto),

      precioSoloSopa:
        Number(formMenuDia.precioSoloSopa),

      precioSoloSegundo:
        Number(formMenuDia.precioSoloSegundo)

    });


    window.alert(
      "Menú del día guardado correctamente."
    );

  };


  /* ==================================================
     USUARIOS
  ================================================== */

  const guardarUsuario = () => {

    if (
      formUsuario.nombre.trim().length < 3
    ) {
      window.alert(
        "Ingrese el nombre del usuario."
      );
      return;
    }

    if (
      formUsuario.usuario.trim().length < 3
    ) {
      window.alert(
        "Ingrese un nombre de usuario."
      );
      return;
    }

    if (
      formUsuario.clave.trim().length < 4
    ) {
      window.alert(
        "La contraseña debe tener al menos 4 caracteres."
      );
      return;
    }


    agregarUsuario({
      nombre:
        formUsuario.nombre.trim(),
      usuario:
        formUsuario.usuario.trim(),
      clave:
        formUsuario.clave,
      rol:
        formUsuario.rol
    });


    setFormUsuario({
      nombre: "",
      usuario: "",
      clave: "",
      rol: "mesero"
    });

    setModalUsuario(false);

  };


  /* ==================================================
     CONFIGURACIÓN
  ================================================== */

  const guardarConfiguracion = () => {

    actualizarConfiguracion(
      formConfiguracion
    );

    window.alert(
      "Configuración guardada correctamente."
    );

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
                onClick={() =>
                  setModalUsuario(true)
                }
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
                      <th>Acción</th>
                    </tr>
                  </thead>

                  <tbody>

                    {usuarios.map((usuario) => (

                      <tr key={usuario.id}>

                        <td>
                          {usuario.nombre}
                        </td>

                        <td>
                          {usuario.usuario}
                        </td>

                        <td>
                          {
                            textoRol(
                              usuario.rol
                            )
                          }
                        </td>

                        <td>
                          <span
                            className={
                              usuario.activo
                                ? "admin2-estado activo"
                                : "admin2-estado inactivo"
                            }
                          >
                            {
                              usuario.activo
                                ? "Activo"
                                : "Inactivo"
                            }
                          </span>
                        </td>

                        <td>
                          <button
                            className="admin2-btn-tabla"
                            onClick={() =>
                              cambiarEstadoUsuario(
                                usuario.id
                              )
                            }
                          >
                            {
                              usuario.activo
                                ? "Desactivar"
                                : "Activar"
                            }
                          </button>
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
              descripcion="Resumen operativo de ventas y productos."
            />


            <div className="admin2-reportes-grid">

              <section className="admin2-panel">

                <h2>
                  Resumen de ventas
                </h2>

                <div className="admin2-reporte-dato">
                  <span>
                    Total vendido
                  </span>

                  <strong>
                    $
                    {
                      resumen.totalVentas.toFixed(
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
                    {ventas.length}
                  </strong>
                </div>

                <div className="admin2-reporte-dato">
                  <span>
                    Ticket promedio
                  </span>

                  <strong>
                    $
                    {
                      resumen.ticketPromedio.toFixed(
                        2
                      )
                    }
                  </strong>
                </div>

              </section>


              <section className="admin2-panel">

                <h2>
                  Formas de pago
                </h2>

                <div className="admin2-reporte-dato">
                  <span>
                    Efectivo
                  </span>

                  <strong>
                    $
                    {
                      resumen.ventasEfectivo.toFixed(
                        2
                      )
                    }
                  </strong>
                </div>

                <div className="admin2-reporte-dato">
                  <span>
                    Transferencia
                  </span>

                  <strong>
                    $
                    {
                      resumen.ventasTransferencia.toFixed(
                        2
                      )
                    }
                  </strong>
                </div>

              </section>

            </div>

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


              <label>
                Icono
                <input
                  value={
                    formProducto.icono
                  }
                  onChange={(event) =>
                    setFormProducto({
                      ...formProducto,
                      icono:
                        event.target.value
                    })
                  }
                  placeholder="🍽️"
                />
              </label>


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
              Nuevo usuario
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
                Contraseña
                <input
                  type="password"
                  value={
                    formUsuario.clave
                  }
                  onChange={(event) =>
                    setFormUsuario({
                      ...formUsuario,
                      clave:
                        event.target.value
                    })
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
              ✓ Crear usuario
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
