import { useEffect, useState } from "react";

function Cocina({
  pedido,
  mesa,
  estadoPedido,
  setEstadoPedido,
  cerrarSesion
}) {
  /*
    GUARDA EL ESTADO INDIVIDUAL DE CADA PRODUCTO.

    Ejemplo:
    {
      Pizza: "preparando",
      Hamburguesa: "listo"
    }
  */
  const [estadoProductos, setEstadoProductos] = useState({});

  /* CALCULA LA CANTIDAD TOTAL DE PRODUCTOS */
  const totalProductos = pedido.reduce(
    (acumulador, item) => acumulador + item.cantidad,
    0
  );

  /* HORA EN LA QUE SE VISUALIZA EL PEDIDO */
  const horaActual = new Date().toLocaleTimeString("es-EC", {
    hour: "2-digit",
    minute: "2-digit"
  });

  /*
    CUANDO LLEGA UN NUEVO PEDIDO,
    CREA EL ESTADO INICIAL DE CADA PRODUCTO.
  */
  useEffect(() => {
    if (pedido.length === 0) {
      setEstadoProductos({});
      return;
    }

    setEstadoProductos((estadosAnteriores) => {
      const nuevosEstados = {};

      pedido.forEach((item) => {
        /*
          Si el producto ya tenía un estado, lo conserva.
          Si es nuevo, comienza como "pendiente".
        */
        nuevosEstados[item.nombre] =
          estadosAnteriores[item.nombre] || "pendiente";
      });

      return nuevosEstados;
    });
  }, [pedido]);

  /*
    CORRIGE EL ESTADO GENERAL CUANDO LLEGA UN PEDIDO.

    Esto evita que todos los botones aparezcan bloqueados
    si estadoPedido tenía otro valor.
  */
  useEffect(() => {
    if (
      pedido.length > 0 &&
      !["nuevo", "preparando", "listo"].includes(estadoPedido)
    ) {
      setEstadoPedido("nuevo");
    }
  }, [pedido, estadoPedido, setEstadoPedido]);

  /*
    INICIA LA PREPARACIÓN DEL PEDIDO COMPLETO.
    Todos los productos pendientes pasan a "preparando".
  */
  const iniciarPreparacion = () => {
    setEstadoPedido("preparando");

    setEstadoProductos((estadosAnteriores) => {
      const nuevosEstados = {};

      pedido.forEach((item) => {
        nuevosEstados[item.nombre] =
          estadosAnteriores[item.nombre] === "listo"
            ? "listo"
            : "preparando";
      });

      return nuevosEstados;
    });
  };

  /*
    MARCA UN PRODUCTO ESPECÍFICO COMO LISTO.
  */
  const marcarProductoListo = (nombreProducto) => {
    setEstadoProductos((estadosAnteriores) => ({
      ...estadosAnteriores,
      [nombreProducto]: "listo"
    }));
  };

  /*
    REVISA SI TODOS LOS PRODUCTOS ESTÁN LISTOS.

    Cuando todos estén listos, cambia automáticamente
    el estado general del pedido a "listo".
  */
  useEffect(() => {
    if (pedido.length === 0) {
      return;
    }

    const todosListos = pedido.every(
      (item) => estadoProductos[item.nombre] === "listo"
    );

    if (todosListos && estadoPedido !== "listo") {
      setEstadoPedido("listo");
    }
  }, [
    estadoProductos,
    pedido,
    estadoPedido,
    setEstadoPedido
  ]);

  /* CUENTA CUÁNTOS PRODUCTOS ESTÁN LISTOS */
  const productosListos = pedido.filter(
    (item) => estadoProductos[item.nombre] === "listo"
  ).length;

  /* CALCULA EL PORCENTAJE DE AVANCE */
  const porcentajeAvance =
    pedido.length === 0
      ? 0
      : Math.round((productosListos / pedido.length) * 100);

  return (
    <div className="despacho-layout">

      {/* SIDEBAR DEL DESPACHO */}
      <aside className="despacho-sidebar">

        <div className="despacho-logo">
          <h2>LA SANTA</h2>
          <span>Despacho</span>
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

          <button className="despacho-opcion">
            🕘 Historial
          </button>

        </nav>

        <div className="despacho-usuario">

          <div className="despacho-avatar">
            AO
          </div>

          <div>
            <strong>Alex Oña</strong>
            <span>Despachador</span>
          </div>

        </div>

        <button
          className="despacho-cerrar"
          onClick={cerrarSesion}
        >
          🚪 Cerrar sesión
        </button>

      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="despacho-contenido">

        {/* ENCABEZADO */}
        <div className="despacho-encabezado">

          <div>
            <p className="despacho-etiqueta">
              CONTROL DE PEDIDOS
            </p>

            <h1>Despacho de Cocina</h1>

            <p>
              Administre la preparación y entrega de los pedidos
            </p>
          </div>

          <div className="despacho-resumen-superior">

            <div>
              <span>Mesa</span>
              <strong>{mesa || "-"}</strong>
            </div>

            <div>
              <span>Productos</span>
              <strong>{totalProductos}</strong>
            </div>

            <div>
              <span>Listos</span>
              <strong>
                {productosListos}/{pedido.length}
              </strong>
            </div>

          </div>

        </div>

        {/* MENSAJE SIN PEDIDOS */}
        {pedido.length === 0 ? (

          <div className="despacho-vacio">
            <span>🔔</span>

            <h2>No existen pedidos pendientes</h2>

            <p>
              Los pedidos enviados por los meseros aparecerán aquí.
            </p>
          </div>

        ) : (

          /* TARJETA DEL PEDIDO */
          <section className="despacho-pedido-card">

            {/* CABECERA DEL PEDIDO */}
            <div className="despacho-pedido-cabecera">

              <div>
                <span className="despacho-numero">
                  Pedido #001
                </span>

                <h2>Mesa {mesa}</h2>

                <p>
                  Recibido a las {horaActual}
                </p>
              </div>

              <span
                className={`despacho-estado estado-${estadoPedido}`}
              >
                {estadoPedido === "nuevo" &&
                  "Pedido nuevo"}

                {estadoPedido === "preparando" &&
                  "En preparación"}

                {estadoPedido === "listo" &&
                  "Pedido listo"}
              </span>

            </div>

            {/* PROGRESO DEL PEDIDO */}
            <div className="despacho-progreso">

              <div className="despacho-progreso-texto">
                <span>Progreso del pedido</span>

                <strong>
                  {productosListos} de {pedido.length} productos listos
                </strong>
              </div>

              <div className="despacho-progreso-barra">
                <div
                  className="despacho-progreso-relleno"
                  style={{
                    width: `${porcentajeAvance}%`
                  }}
                />
              </div>

            </div>

            {/* PRODUCTOS DEL PEDIDO */}
            <div className="despacho-productos">

              {pedido.map((item) => {
                const estadoProducto =
                  estadoProductos[item.nombre] || "pendiente";

                return (
                  <div
                    className={`despacho-producto producto-${estadoProducto}`}
                    key={item.nombre}
                  >

                    <div className="despacho-producto-cantidad">
                      {item.cantidad}
                    </div>

                    <div className="despacho-producto-icono">
                      {item.icono}
                    </div>

                    <div className="despacho-producto-info">

                      <strong>{item.nombre}</strong>

                      <span>
                        Cantidad solicitada: {item.cantidad}
                      </span>

                      <span
                        className={`producto-estado estado-producto-${estadoProducto}`}
                      >
                        {estadoProducto === "pendiente" &&
                          "⏳ Pendiente"}

                        {estadoProducto === "preparando" &&
                          "👨‍🍳 Preparando"}

                        {estadoProducto === "listo" &&
                          "✅ Listo"}
                      </span>

                    </div>

                    <div className="despacho-producto-accion">

                      {estadoPedido === "nuevo" && (
                        <span className="producto-espera">
                          Esperando inicio
                        </span>
                      )}

                      {estadoPedido === "preparando" &&
                        estadoProducto !== "listo" && (
                          <button
                            className="btn-producto-listo"
                            onClick={() =>
                              marcarProductoListo(item.nombre)
                            }
                          >
                            ✅ Marcar listo
                          </button>
                        )}

                      {estadoProducto === "listo" && (
                        <span className="producto-terminado">
                          Terminado
                        </span>
                      )}

                    </div>

                  </div>
                );
              })}

            </div>

            {/* OBSERVACIONES */}
            <div className="despacho-observaciones">
              <span>📝 Observaciones</span>

              <p>
                Sin observaciones adicionales para este pedido.
              </p>
            </div>

            {/* ESTADOS GENERALES */}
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
                disabled={estadoPedido !== "nuevo"}
              >
                👨‍🍳 Iniciar preparación
              </button>

              <button
                className="btn-estado btn-listo"
                disabled={estadoPedido !== "listo"}
              >
                ✅ Pedido completo
              </button>

            </div>

            {/* CONFIRMACIÓN FINAL */}
            {estadoPedido === "listo" && (
              <div className="despacho-confirmacion">

                <div>
                  <strong>
                    ✅ Pedido completo y listo para retirar
                  </strong>

                  <span>
                    Despachado por: Alex Oña
                  </span>

                  <span>
                    Todos los productos están terminados.
                    Esperando que el mesero retire el pedido.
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