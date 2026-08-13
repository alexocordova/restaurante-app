import { useEffect } from "react";

function Cocina({
  pedido,
  mesa,
  estadoPedido,
  setEstadoPedido,
  estadoProductos,
  setEstadoProductos,
  cerrarSesion,
  volverMesero
}) {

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


  return (

    <div className="despacho-layout">

      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside className="despacho-sidebar">

        <div className="despacho-logo">

          <h2>LA SANTA</h2>

          <span>
            Despacho
          </span>

        </div>


        <nav className="despacho-menu">

          <button
            className={
              estadoPedido === "nuevo"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
          >
            🔔 Pedidos nuevos
          </button>


          <button
            className={
              estadoPedido === "preparando"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
          >
            👨‍🍳 En preparación
          </button>


          <button
            className={
              estadoPedido === "listo"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
          >
            ✅ Pedidos listos
          </button>


          <button
            className="despacho-opcion"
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
              CONTROL DE PEDIDOS
            </p>

            <h1>
              Despacho de Cocina
            </h1>

            <p>
              Administre la preparación y entrega
              de los pedidos
            </p>

          </div>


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

        </div>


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

      </main>

    </div>

  );
}

export default Cocina;