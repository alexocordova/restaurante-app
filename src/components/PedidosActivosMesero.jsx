function PedidosActivosMesero({
  estadoMesas = {},
  datosMesas = {},
  abrirMesa,
  irMesas
}) {

  /* ==================================================
     MESAS QUE ESTÁN EN SERVICIO O ESPERANDO COBRO

     App.jsx carga estos datos desde PostgreSQL.
  ================================================== */

  const mesasActivas = Object.entries(
    estadoMesas
  )
    .filter(
      ([, estado]) =>
        estado === "ocupada" ||
        estado === "cuenta"
    )
    .map(
      ([numeroMesa, estado]) => {

        const datos =
          datosMesas[numeroMesa] || {};

        const pedido =
          datos.pedido || [];


        const totalProductos =
          pedido.reduce(
            (acumulador, item) =>
              acumulador +
              Number(item.cantidad || 0),
            0
          );


        const totalPedido =
          pedido.reduce(
            (acumulador, item) =>
              acumulador +
              Number(item.precio || 0) *
              Number(item.cantidad || 0),
            0
          );


        const productosListos =
          pedido.filter(
            (item) => {

              const clave =
                item.estadoKey ||
                item.nombre;

              const estadoProducto =
                datos.estadoProductos?.[
                  clave
                ];

              return (
                estadoProducto === "listo" ||
                estadoProducto ===
                  "retirado"
              );

            }
          ).length;


        return {

          numeroMesa:
            Number(numeroMesa),

          estado,

          pedido,

          totalProductos,

          totalPedido,

          productosListos,

          estadoPedido:
            datos.estadoPedido ||
            "nuevo"

        };

      }
    )
    .sort(
      (a, b) =>
        a.numeroMesa -
        b.numeroMesa
    );


  const ocupadas =
    mesasActivas.filter(
      (mesa) =>
        mesa.estado === "ocupada"
    ).length;


  const cuentas =
    mesasActivas.filter(
      (mesa) =>
        mesa.estado === "cuenta"
    ).length;


  return (

    <div className="mesero-activos">


      {/* ENCABEZADO */}

      <div className="mesero-activos-header">

        <div>

          <span className="mesero-activos-etiqueta">
            CONTROL DE SALÓN
          </span>

          <h1>
            🧾 Pedidos Activos
          </h1>

          <p>
            Revise las mesas que todavía
            se encuentran en servicio.
          </p>

        </div>


        <button
          className="mesero-activos-nuevo"
          onClick={irMesas}
        >
          + Seleccionar mesa
        </button>

      </div>


      {/* RESUMEN */}

      <div className="mesero-activos-resumen">

        <div>

          <span>
            Pedidos activos
          </span>

          <strong>
            {mesasActivas.length}
          </strong>

        </div>


        <div>

          <span>
            En servicio
          </span>

          <strong>
            {ocupadas}
          </strong>

        </div>


        <div>

          <span>
            Cuenta solicitada
          </span>

          <strong>
            {cuentas}
          </strong>

        </div>

      </div>


      {/* SIN PEDIDOS */}

      {mesasActivas.length === 0 ? (

        <div className="mesero-activos-vacio">

          <span>
            🍽️
          </span>

          <h2>
            No hay pedidos activos
          </h2>

          <p>
            Seleccione una mesa para
            comenzar un nuevo pedido.
          </p>


          <button
            onClick={irMesas}
          >
            Ver mesas
          </button>

        </div>

      ) : (

        <div className="mesero-activos-grid">

          {mesasActivas.map(
            (mesaActiva) => (

              <article
                className="mesero-activo-card"
                key={
                  mesaActiva.numeroMesa
                }
              >


                <div className="mesero-activo-cabecera">

                  <div>

                    <small>
                      MESA
                    </small>

                    <h2>
                      {
                        mesaActiva.numeroMesa
                      }
                    </h2>

                  </div>


                  <span
                    className={
                      mesaActiva.estado ===
                      "cuenta"
                        ? "mesero-activo-estado cuenta"
                        : "mesero-activo-estado ocupada"
                    }
                  >

                    {
                      mesaActiva.estado ===
                      "cuenta"
                        ? "🟡 Cuenta solicitada"
                        : "🔴 En servicio"
                    }

                  </span>

                </div>


                <div className="mesero-activo-datos">

                  <div>

                    <span>
                      Productos
                    </span>

                    <strong>
                      {
                        mesaActiva
                          .totalProductos
                      }
                    </strong>

                  </div>


                  <div>

                    <span>
                      Listos
                    </span>

                    <strong>
                      {
                        mesaActiva
                          .productosListos
                      }
                      /
                      {
                        mesaActiva
                          .pedido.length
                      }
                    </strong>

                  </div>


                  <div>

                    <span>
                      Total
                    </span>

                    <strong>
                      $
                      {
                        mesaActiva
                          .totalPedido
                          .toFixed(2)
                      }
                    </strong>

                  </div>

                </div>


                <div className="mesero-activo-productos">

                  {
                    mesaActiva.pedido
                      .slice(0, 3)
                      .map(
                        (item, index) => (

                          <span
                            key={
                              item.estadoKey ||
                              `${item.nombre}-${index}`
                            }
                          >
                            {item.icono}{" "}
                            {item.nombre}
                            {
                              item.cantidad > 1
                                ? ` x${item.cantidad}`
                                : ""
                            }
                          </span>

                        )
                      )
                  }


                  {
                    mesaActiva.pedido.length >
                      3 && (

                      <small>
                        +
                        {
                          mesaActiva
                            .pedido.length -
                          3
                        }{" "}
                        productos más
                      </small>

                    )
                  }

                </div>


                {
                  mesaActiva.estado ===
                    "ocupada" ? (

                    <button
                      className="mesero-activo-abrir"
                      onClick={() =>
                        abrirMesa(
                          mesaActiva.numeroMesa
                        )
                      }
                    >
                      Abrir Mesa{" "}
                      {
                        mesaActiva.numeroMesa
                      }
                      →
                    </button>

                  ) : (

                    <div className="mesero-activo-caja">
                      💳 Esperando pago en Caja
                    </div>

                  )
                }

              </article>

            )
          )}

        </div>

      )}

    </div>

  );

}

export default PedidosActivosMesero;
