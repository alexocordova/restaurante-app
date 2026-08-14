import { useEffect, useState } from "react";

function Cocina({
  pedido,
  mesa,
  estadoPedido,
  setEstadoPedido,
  estadoProductos,
  setEstadoProductos,
  cerrarSesion,
  volverMesero,

  /* DISPONIBILIDAD OPERATIVA */
  productos = [],
  menuDia = {},
  cambiarDisponibilidadProducto,
  cambiarDisponibilidadMenuDia
}) {

  /*
    Vista principal de Cocina.

    "pedidos" mantiene libre el espacio para trabajar
    con los pedidos y mesas.

    "productos" abre únicamente el control operativo
    de productos disponibles o agotados.
  */
  const [vistaCocina, setVistaCocina] =
    useState("pedidos");


  /* ==================================================
     INFORMACIÓN GENERAL DEL PEDIDO
  ================================================== */

  const totalProductos = pedido.reduce(
    (acumulador, item) =>
      acumulador + item.cantidad,
    0
  );

  const horaActual = new Date().toLocaleTimeString(
    "es-EC",
    {
      hour: "2-digit",
      minute: "2-digit"
    }
  );

  /* ==================================================
     CONTROL DEL ESTADO GENERAL
  ================================================== */

  useEffect(() => {

    if (
      pedido.length > 0 &&
      !["nuevo", "preparando", "listo"].includes(
        estadoPedido
      )
    ) {
      setEstadoPedido("nuevo");
    }

  }, [
    pedido,
    estadoPedido,
    setEstadoPedido
  ]);


  /* ==================================================
     INICIAR PREPARACIÓN
  ================================================== */

  /*
    El botón general inicia únicamente los productos
    que todavía están pendientes.

    Los productos listos o entregados conservan
    su estado.
  */

  const iniciarPreparacion = () => {

    setEstadoPedido("preparando");

    setEstadoProductos((estadosAnteriores) => {

      const nuevosEstados = {
        ...estadosAnteriores
      };

      pedido.forEach((item) => {

        const claveEstado =
          item.estadoKey || item.nombre;

        const estadoActual =
          estadosAnteriores[claveEstado] ||
          "pendiente";

        if (estadoActual === "pendiente") {
          nuevosEstados[claveEstado] =
            "preparando";
        }

      });

      return nuevosEstados;

    });
  };


  /* ==================================================
     MARCAR PRODUCTO INDIVIDUAL COMO LISTO
  ================================================== */

  const marcarProductoListo = (
    claveProducto
  ) => {

    setEstadoProductos(
      (estadosAnteriores) => ({
        ...estadosAnteriores,
        [claveProducto]: "listo"
      })
    );

  };


  /* ==================================================
     COMPROBAR SI TODO EL PEDIDO ESTÁ TERMINADO
  ================================================== */

  useEffect(() => {

    if (pedido.length === 0) {
      return;
    }

    const todosListos = pedido.every(
      (item) => {

        const claveEstado =
          item.estadoKey || item.nombre;

        const estado =
          estadoProductos[claveEstado];

        return (
          estado === "listo" ||
          estado === "retirado"
        );
      }
    );

    if (
      todosListos &&
      estadoPedido !== "listo"
    ) {
      setEstadoPedido("listo");
    }

  }, [
    estadoProductos,
    pedido,
    estadoPedido,
    setEstadoPedido
  ]);


  /* ==================================================
     PRODUCTOS TERMINADOS
  ================================================== */

  const productosListos = pedido.filter(
    (item) => {

      const clave =
        item.estadoKey || item.nombre;

      const estado =
        estadoProductos[clave];

      return (
        estado === "listo" ||
        estado === "retirado"
      );

    }
  ).length;


  /* ==================================================
     PORCENTAJE DE AVANCE
  ================================================== */

  const porcentajeAvance =
    pedido.length === 0
      ? 0
      : Math.round(
          (productosListos /
            pedido.length) *
            100
        );


  /* ==================================================
     DISPONIBILIDAD DE PRODUCTOS

     Cocina puede informar en el momento que un producto
     se termina o vuelve a estar disponible.

     Se muestran únicamente productos activos que requieren
     preparación en cocina. El Almuerzo se controla aparte
     mediante las opciones del menú del día.
  ================================================== */

  const productosCocina = productos.filter(
    (producto) =>
      producto.activo !== false &&
      producto.requiereCocina !== false &&
      !producto.nombre
        .toLowerCase()
        .includes("almuerzo")
  );


  const opcionesMenuDia = [

    {
      tipo: "Sopa",
      nombre: menuDia?.sopa1 || "",
      campo: "sopa1Disponible",
      disponible:
        menuDia?.sopa1Disponible !== false
    },

    {
      tipo: "Sopa",
      nombre: menuDia?.sopa2 || "",
      campo: "sopa2Disponible",
      disponible:
        menuDia?.sopa2Disponible !== false
    },

    {
      tipo: "Plato fuerte",
      nombre:
        menuDia?.platoPrincipal1 || "",
      campo:
        "platoPrincipal1Disponible",
      disponible:
        menuDia?.platoPrincipal1Disponible !==
        false
    },

    {
      tipo: "Plato fuerte",
      nombre:
        menuDia?.platoPrincipal2 || "",
      campo:
        "platoPrincipal2Disponible",
      disponible:
        menuDia?.platoPrincipal2Disponible !==
        false
    }

  ].filter(
    (opcion) =>
      opcion.nombre.trim().length > 0
  );


  const cambiarProductoDesdeCocina = (
    nombreProducto
  ) => {

    if (!cambiarDisponibilidadProducto) {
      return;
    }

    cambiarDisponibilidadProducto(
      nombreProducto
    );

  };


  const cambiarOpcionMenuDesdeCocina = (
    campoDisponibilidad
  ) => {

    if (!cambiarDisponibilidadMenuDia) {
      return;
    }

    cambiarDisponibilidadMenuDia(
      campoDisponibilidad
    );

  };


  return (

    <div className="despacho-layout">

      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside className="despacho-sidebar">

        <div className="despacho-logo">

          <img
            src="/logot.png"
            alt="La Santa"
            className="despacho-logo-imagen"
          />

          <span>
            Despacho
          </span>

        </div>


        <nav className="despacho-menu">

          <button
            className={
              vistaCocina === "pedidos" &&
              estadoPedido === "nuevo"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina("pedidos")
            }
          >
            🔔 Pedidos nuevos
          </button>


          <button
            className={
              vistaCocina === "pedidos" &&
              estadoPedido === "preparando"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina("pedidos")
            }
          >
            👨‍🍳 En preparación
          </button>


          <button
            className={
              vistaCocina === "pedidos" &&
              estadoPedido === "listo"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina("pedidos")
            }
          >
            ✅ Pedidos listos
          </button>


          <button
            className={
              vistaCocina === "productos"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina("productos")
            }
          >
            📦 Productos
          </button>


          <button
            className="despacho-opcion"
            onClick={() =>
              setVistaCocina("pedidos")
            }
          >
            🕘 Historial
          </button>

        </nav>


        {/* USUARIO */}

        <div className="despacho-usuario">

          <div className="despacho-avatar">
            AO
          </div>

          <div>

            <strong>
              Alex Oña
            </strong>

            <span>
              Despachador
            </span>

          </div>

        </div>


        {/* BOTÓN TEMPORAL PARA REGRESAR AL MESERO */}

        {volverMesero && (

          <button
            className="despacho-volver-mesero"
            onClick={volverMesero}
          >
            ← Volver a Mesero
          </button>

        )}


        {/* CERRAR SESIÓN */}

        <button
          className="despacho-cerrar"
          onClick={cerrarSesion}
        >
          🚪 Cerrar sesión
        </button>

      </aside>


      {/* ==================================================
          CONTENIDO PRINCIPAL
      ================================================== */}

      <main className="despacho-contenido">


        {/* ENCABEZADO */}

        <div className="despacho-encabezado">

          <div>

            <p className="despacho-etiqueta">
              {
                vistaCocina === "productos"
                  ? "CONTROL DE DISPONIBILIDAD"
                  : "CONTROL DE PEDIDOS"
              }
            </p>

            <h1>
              {
                vistaCocina === "productos"
                  ? "Productos de Cocina"
                  : "Despacho de Cocina"
              }
            </h1>

            <p>
              {
                vistaCocina === "productos"
                  ? "Marque únicamente los productos agotados o disponibles."
                  : "Administre la preparación y entrega de los pedidos."
              }
            </p>

          </div>


          {vistaCocina !== "productos" && (

            <div className="despacho-resumen-superior">

              <div>

                <span>
                  Mesa
                </span>

                <strong>
                  {mesa || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Productos
                </span>

                <strong>
                  {totalProductos}
                </strong>

              </div>


              <div>

                <span>
                  Listos
                </span>

                <strong>
                  {productosListos}/{pedido.length}
                </strong>

              </div>

            </div>

          )}

        </div>


        {
          vistaCocina === "productos" ? (

            <>
        {/* ==================================================
            DISPONIBILIDAD OPERATIVA
        ================================================== */}

        <section className="cocina-disponibilidad">

          <div className="cocina-disponibilidad-cabecera">

            <div>

              <span className="cocina-disponibilidad-etiqueta">
                DISPONIBILIDAD
              </span>

              <h2>
                Productos disponibles
              </h2>

              <p>
                Marque como agotado cuando Cocina ya no pueda
                preparar un producto.
              </p>

            </div>

          </div>


          <div className="cocina-disponibilidad-grid">


            {/* PRODUCTOS GENERALES */}

            <div className="cocina-disponibilidad-bloque">

              <h3>
                🍔 Productos de cocina
              </h3>


              {productosCocina.length === 0 ? (

                <div className="cocina-disponibilidad-vacio">
                  No hay productos de cocina registrados.
                </div>

              ) : (

                <div className="cocina-disponibilidad-lista">

                  {productosCocina.map(
                    (producto) => {

                      const disponible =
                        producto.disponible !== false;

                      return (

                        <div
                          className="cocina-disponibilidad-item"
                          key={producto.nombre}
                        >

                          <div>

                            <span className="cocina-disponibilidad-icono">
                              {producto.icono}
                            </span>

                            <strong>
                              {producto.nombre}
                            </strong>

                          </div>


                          <button
                            type="button"
                            className={
                              disponible
                                ? "cocina-btn-disponibilidad disponible"
                                : "cocina-btn-disponibilidad agotado"
                            }
                            onClick={() =>
                              cambiarProductoDesdeCocina(
                                producto.nombre
                              )
                            }
                          >
                            {
                              disponible
                                ? "🟢 Disponible"
                                : "🔴 Agotado"
                            }
                          </button>

                        </div>

                      );

                    }
                  )}

                </div>

              )}

            </div>


            {/* MENÚ DEL DÍA */}

            <div className="cocina-disponibilidad-bloque">

              <div className="cocina-menu-dia-titulo">

                <h3>
                  🍽️ Menú del día
                </h3>

                <small>
                  {
                    menuDia?.fecha ||
                    "Sin fecha"
                  }
                </small>

              </div>


              {opcionesMenuDia.length === 0 ? (

                <div className="cocina-disponibilidad-vacio">
                  El Administrador todavía no ha registrado
                  el menú del día.
                </div>

              ) : (

                <div className="cocina-disponibilidad-lista">

                  {opcionesMenuDia.map(
                    (opcion) => (

                      <div
                        className="cocina-disponibilidad-item"
                        key={
                          `${opcion.tipo}-${opcion.nombre}`
                        }
                      >

                        <div className="cocina-opcion-menu-info">

                          <small>
                            {opcion.tipo}
                          </small>

                          <strong>
                            {opcion.nombre}
                          </strong>

                        </div>


                        <button
                          type="button"
                          className={
                            opcion.disponible
                              ? "cocina-btn-disponibilidad disponible"
                              : "cocina-btn-disponibilidad agotado"
                          }
                          onClick={() =>
                            cambiarOpcionMenuDesdeCocina(
                              opcion.campo
                            )
                          }
                        >
                          {
                            opcion.disponible
                              ? "🟢 Disponible"
                              : opcion.tipo === "Sopa"
                                ? "🔴 Agotada"
                                : "🔴 Agotado"
                          }
                        </button>

                      </div>

                    )
                  )}

                </div>

              )}

            </div>

          </div>

        </section>
            </>

          ) : (

            <>
        {/* ==================================================
            SIN PEDIDOS
        ================================================== */}

        {pedido.length === 0 ? (

          <div className="despacho-vacio">

            <span>
              🔔
            </span>

            <h2>
              No existen pedidos pendientes
            </h2>

            <p>
              Los pedidos enviados por los meseros
              aparecerán aquí.
            </p>

          </div>

        ) : (

          /* ==================================================
             TARJETA DEL PEDIDO
          ================================================== */

          <section className="despacho-pedido-card">


            {/* CABECERA */}

            <div className="despacho-pedido-cabecera">

              <div>

                <span className="despacho-numero">
                  Pedido #001
                </span>

                <h2>
                  Mesa {mesa}
                </h2>

                <p>
                  Recibido a las {horaActual}
                </p>

              </div>


              <span
                className={
                  `despacho-estado estado-${estadoPedido}`
                }
              >

                {estadoPedido === "nuevo" &&
                  "Pedido nuevo"}

                {estadoPedido === "preparando" &&
                  "En preparación"}

                {estadoPedido === "listo" &&
                  "Pedido listo"}

              </span>

            </div>


            {/* ==================================================
                PROGRESO
            ================================================== */}

            <div className="despacho-progreso">

              <div className="despacho-progreso-texto">

                <span>
                  Progreso del pedido
                </span>

                <strong>
                  {productosListos} de{" "}
                  {pedido.length} productos listos
                </strong>

              </div>


              <div className="despacho-progreso-barra">

                <div
                  className="despacho-progreso-relleno"
                  style={{
                    width:
                      `${porcentajeAvance}%`
                  }}
                />

              </div>

            </div>


            {/* ==================================================
                PRODUCTOS
            ================================================== */}

            <div className="despacho-productos">

              {pedido.map((item, index) => {

                /*
                  Esta clave permite diferenciar:
                  Hamburguesa original
                  Hamburguesa adicional
                */

                const claveEstado =
                  item.estadoKey ||
                  item.nombre;


                const estadoProducto =
                  estadoProductos[claveEstado] ||
                  "pendiente";


                return (

                  <div
                    className={
                      `despacho-producto producto-${estadoProducto}`
                    }
                    key={
                      item.estadoKey ||
                      `${item.nombre}-${index}`
                    }
                  >


                    {/* CANTIDAD */}

                    <div className="despacho-producto-cantidad">

                      {item.cantidad}

                    </div>


                    {/* ICONO */}

                    <div className="despacho-producto-icono">

                      {item.icono}

                    </div>


                    {/* INFORMACIÓN */}

                    <div className="despacho-producto-info">

                      <strong>
                        {item.nombre}
                      </strong>


                      {/* INDICA QUE ES UN ADICIONAL */}

                      {item.esAdicional && (

                        <span className="despacho-etiqueta-adicional">

                          🚨 ADICIONAL - MESA {mesa}

                        </span>

                      )}


                      <span>

                        Cantidad solicitada:{" "}
                        {item.cantidad}

                      </span>


                      {/* OBSERVACIÓN DEL MESERO */}

                      {item.observacion && (

                        <div className="despacho-producto-observacion">

                          <strong>
                            📝 Observación
                          </strong>

                          <p>
                            {item.observacion}
                          </p>

                        </div>

                      )}


                      {/* ESTADO INDIVIDUAL */}

                      <span
                        className={
                          `producto-estado estado-producto-${estadoProducto}`
                        }
                      >

                        {estadoProducto ===
                          "pendiente" &&
                          "⏳ Pendiente"}


                        {estadoProducto ===
                          "preparando" &&
                          "👨‍🍳 Preparando"}


                        {estadoProducto ===
                          "listo" &&
                          "✅ Listo"}


                        {estadoProducto ===
                          "retirado" &&
                          "🛎️ Entregado"}

                      </span>

                    </div>


                    {/* ==================================================
                        ACCIONES INDIVIDUALES
                    ================================================== */}

                    <div className="despacho-producto-accion">


                      {/* PENDIENTE */}

                      {estadoProducto ===
                        "pendiente" && (

                        <span className="producto-espera">

                          ⏳ Esperando preparación

                        </span>

                      )}


                      {/* PREPARANDO */}

                      {estadoProducto ===
                        "preparando" && (

                        <button
                          className="btn-producto-listo"
                          onClick={() =>
                            marcarProductoListo(
                              claveEstado
                            )
                          }
                        >

                          ✅ Marcar listo

                        </button>

                      )}


                      {/* LISTO */}

                      {estadoProducto ===
                        "listo" && (

                        <span className="producto-terminado">

                          ✅ Listo para retirar

                        </span>

                      )}


                      {/* ENTREGADO */}

                      {estadoProducto ===
                        "retirado" && (

                        <span className="producto-retirado">

                          🛎️ Entregado

                        </span>

                      )}

                    </div>

                  </div>

                );

              })}

            </div>


            {/* ==================================================
                OBSERVACIONES GENERALES
            ================================================== */}

            <div className="despacho-observaciones">

              <span>
                📝 Observaciones generales
              </span>

              <p>
                Sin observaciones adicionales
                para este pedido.
              </p>

            </div>


            {/* ==================================================
                BOTONES GENERALES
            ================================================== */}

            <div className="despacho-acciones">


              <button
                className="btn-estado btn-nuevo"
                disabled
              >

                🔔 Pedido nuevo

              </button>


              <button
                className="btn-estado btn-preparando"
                onClick={iniciarPreparacion}
                disabled={
                  estadoPedido === "listo"
                }
              >

                👨‍🍳 Iniciar preparación

              </button>


              <button
                className="btn-estado btn-listo"
                disabled={
                  estadoPedido !== "listo"
                }
              >

                ✅ Pedido completo

              </button>

            </div>


            {/* ==================================================
                CONFIRMACIÓN FINAL
            ================================================== */}

            {estadoPedido === "listo" && (

              <div className="despacho-confirmacion">

                <div>

                  <strong>

                    ✅ Pedido completo y listo
                    para retirar

                  </strong>

                  <span>

                    Despachado por: Alex Oña

                  </span>

                  <span>

                    Todos los productos están
                    terminados. Esperando que el
                    mesero retire el pedido.

                  </span>

                </div>

              </div>

            )}

          </section>

        )}
            </>

          )
        }

      </main>

    </div>

  );
}

export default Cocina;
