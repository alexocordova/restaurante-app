import { useState } from "react";

function Cocina({
  datosMesas = {},
  estadoMesas = {},
  iniciarPreparacionMesa,
  marcarProductoListoMesa,
  productos = [],
  menuDia = {},
  historialCocina = [],
  cambiarDisponibilidadProducto,
  cambiarDisponibilidadMenuDia,
  cerrarSesion,
  volverMesero,
  usuarioActual
}) {

  /* ==================================================
     VISTA ACTUAL DE COCINA
  ================================================== */

  const [vistaCocina, setVistaCocina] =
    useState("nuevos");


  /* ==================================================
     PEDIDOS ACTIVOS DE TODAS LAS MESAS
  ================================================== */

  const pedidosActivos = Object.entries(
    datosMesas
  )
    .map(([numeroMesa, datos]) => ({
      numeroMesa: Number(numeroMesa),
      ...datos
    }))
    .filter(
      (datos) =>
        datos.pedidoEnviado === true &&
        Array.isArray(datos.pedido) &&
        datos.pedido.length > 0 &&

        /*
          Cocina ignora mesas que tienen únicamente
          productos de entrega directa.
        */
        datos.pedido.some(
          (item) =>
            item.requiereCocina !==
            false
        ) &&

        estadoMesas[datos.numeroMesa] !==
          "disponible" &&
        estadoMesas[datos.numeroMesa] !==
          "cuenta"
    )
    .sort(
      (a, b) =>
        (a.enviadoEn || 0) -
        (b.enviadoEn || 0)
    );


  /*
    Una misma mesa puede tener productos en diferentes
    momentos.

    Ejemplo:
    - Hamburguesa = listo
    - Pizza = listo
    - Churrasco adicional = pendiente

    En ese caso Mesa 1 aparece en PEDIDOS NUEVOS por
    el Churrasco. Después de iniciar ese producto,
    desaparece de Nuevos y continúa en Preparación.
  */

  const mesaTieneEstado = (
    datos,
    estadoBuscado
  ) =>
    datos.pedido.some(
      (item) => {

        /*
          Los productos directos pertenecen al Mesero,
          no al flujo de Cocina.
        */
        if (
          item.requiereCocina === false
        ) {
          return false;
        }


        const clave =
          item.estadoKey ||
          item.nombre;

        const estado =
          datos.estadoProductos?.[
            clave
          ] || "pendiente";

        return (
          estado === estadoBuscado
        );

      }
    );


  const mesaEstaTotalmenteLista = (
    datos
  ) => {

    const productosDeCocina =
      datos.pedido.filter(
        (item) =>
          item.requiereCocina !==
          false
      );


    return (
      productosDeCocina.length > 0 &&
      productosDeCocina.every(
        (item) => {

          const clave =
            item.estadoKey ||
            item.nombre;

          const estado =
            datos.estadoProductos?.[
              clave
            ] || "pendiente";

          return (
            estado === "listo" ||
            estado === "retirado"
          );

        }
      )
    );

  };


  const pedidosNuevos =
    pedidosActivos.filter(
      (datos) =>
        mesaTieneEstado(
          datos,
          "pendiente"
        )
    );


  const pedidosPreparando =
    pedidosActivos.filter(
      (datos) =>
        mesaTieneEstado(
          datos,
          "preparando"
        )
    );


  const pedidosListos =
    pedidosActivos.filter(
      (datos) =>
        mesaEstaTotalmenteLista(
          datos
        )
    );


  const pedidosSegunVista = (() => {

    if (vistaCocina === "nuevos") {
      return pedidosNuevos;
    }

    if (vistaCocina === "preparando") {
      return pedidosPreparando;
    }

    if (vistaCocina === "listos") {
      return pedidosListos;
    }

    return [];

  })();


  /* ==================================================
     DISPONIBILIDAD DE PRODUCTOS
  ================================================== */

  const productosCocina =
    productos.filter(
      (producto) =>
        producto.activo !== false &&
        producto.requiereCocina !==
          false &&
        !producto.nombre
          .toLowerCase()
          .includes("almuerzo")
    );


  const opcionesMenuDia = [

    {
      tipo: "Sopa",
      nombre:
        menuDia?.sopa1 || "",
      campo:
        "sopa1Disponible",
      disponible:
        menuDia?.sopa1Disponible !==
        false
    },

    {
      tipo: "Sopa",
      nombre:
        menuDia?.sopa2 || "",
      campo:
        "sopa2Disponible",
      disponible:
        menuDia?.sopa2Disponible !==
        false
    },

    {
      tipo: "Plato fuerte",
      nombre:
        menuDia?.platoPrincipal1 || "",
      campo:
        "platoPrincipal1Disponible",
      disponible:
        menuDia
          ?.platoPrincipal1Disponible !==
        false
    },

    {
      tipo: "Plato fuerte",
      nombre:
        menuDia?.platoPrincipal2 || "",
      campo:
        "platoPrincipal2Disponible",
      disponible:
        menuDia
          ?.platoPrincipal2Disponible !==
        false
    }

  ].filter(
    (opcion) =>
      opcion.nombre.trim().length > 0
  );


  /* ==================================================
     FUNCIONES AUXILIARES
  ================================================== */

  const obtenerClaveEstado = (
    item
  ) =>
    item.estadoKey ||
    item.nombre;


  const obtenerEstadoProducto = (
    datosMesa,
    item
  ) => {

    const clave =
      obtenerClaveEstado(item);

    return (
      datosMesa.estadoProductos?.[
        clave
      ] || "pendiente"
    );

  };


  const contarProductosListos = (
    datosMesa
  ) =>
    datosMesa.pedido.filter(
      (item) => {

        const estado =
          obtenerEstadoProducto(
            datosMesa,
            item
          );

        return (
          estado === "listo" ||
          estado === "retirado"
        );

      }
    ).length;


  const calcularPorcentaje = (
    datosMesa
  ) => {

    if (
      datosMesa.pedido.length === 0
    ) {
      return 0;
    }

    return Math.round(
      (
        contarProductosListos(
          datosMesa
        ) /
        datosMesa.pedido.length
      ) *
        100
    );

  };


  const tituloAlmuerzo = (
    item
  ) => {

    if (
      item.tipoAlmuerzo ===
      "completo"
    ) {
      return "Almuerzo completo";
    }

    if (
      item.tipoAlmuerzo ===
      "solo_sopa"
    ) {
      return "Solo sopa";
    }

    if (
      item.tipoAlmuerzo ===
      "solo_segundo"
    ) {
      return "Solo segundo";
    }

    return item.nombre;

  };


  const textoEstadoPedido = (
    estado
  ) => {

    if (estado === "nuevo") {
      return "Pedido nuevo";
    }

    if (
      estado === "preparando"
    ) {
      return "En preparación";
    }

    if (estado === "listo") {
      return "Pedido listo";
    }

    return estado;

  };


  const cambiarProducto =
    (nombreProducto) => {

      if (
        cambiarDisponibilidadProducto
      ) {
        cambiarDisponibilidadProducto(
          nombreProducto
        );
      }

    };


  const cambiarOpcionMenu =
    (campo) => {

      if (
        cambiarDisponibilidadMenuDia
      ) {
        cambiarDisponibilidadMenuDia(
          campo
        );
      }

    };


  /* ==================================================
     TARJETA DE UNA MESA
  ================================================== */

  const renderPedidoMesa = (
    datosMesa
  ) => {

    /*
      Cada bandeja muestra solamente los productos
      que le corresponden.

      PEDIDOS NUEVOS:
      únicamente productos pendientes.

      EN PREPARACIÓN:
      productos que ya fueron iniciados, listos o
      retirados. Los adicionales pendientes no se
      mezclan aquí hasta que Cocina los acepte.

      LISTOS:
      se muestra el pedido completo.
    */
    const productosVisibles =
      datosMesa.pedido.filter(
        (item) => {

          /*
            Jugo, agua, postre directo, gaseosa, etc.
            nunca aparecen en Cocina.
          */
          if (
            item.requiereCocina === false
          ) {
            return false;
          }


          const estado =
            obtenerEstadoProducto(
              datosMesa,
              item
            );


          if (
            vistaCocina === "nuevos"
          ) {
            return (
              estado === "pendiente"
            );
          }


          if (
            vistaCocina ===
            "preparando"
          ) {
            return (
              estado ===
                "preparando" ||
              estado === "listo" ||
              estado === "retirado"
            );
          }


          return true;

        }
      );


    const productosListos =
      productosVisibles.filter(
        (item) => {

          const estado =
            obtenerEstadoProducto(
              datosMesa,
              item
            );

          return (
            estado === "listo" ||
            estado === "retirado"
          );

        }
      ).length;


    const porcentaje =
      productosVisibles.length === 0
        ? 0
        : Math.round(
            (
              productosListos /
              productosVisibles.length
            ) *
              100
          );


    const adicionales =
      productosVisibles.filter(
        (item) =>
          item.esAdicional
      ).length;


    /*
      El estado visual depende de la bandeja.
      Una Mesa 1 que ya estaba preparando puede volver
      a aparecer en NUEVOS cuando llegue un adicional.
    */
    const estadoVisual =
      vistaCocina === "nuevos"
        ? "nuevo"
        : vistaCocina ===
          "preparando"
          ? "preparando"
          : "listo";


    const textoResumen =
      vistaCocina === "nuevos"
        ? productosVisibles.length === 1
          ? "producto nuevo"
          : "productos nuevos"
        : "productos";


    return (

      <article
        className="cocina-mesa-card"
        key={datosMesa.numeroMesa}
      >


        {/* CABECERA */}

        <div className="cocina-mesa-cabecera">

          <div>

            <span className="cocina-mesa-etiqueta">
              MESA
            </span>

            <h2>
              {datosMesa.numeroMesa}
            </h2>

          </div>


          <div className="cocina-mesa-cabecera-derecha">

            <span
              className={
                `cocina-mesa-estado ` +
                `estado-${estadoVisual}`
              }
            >
              {
                textoEstadoPedido(
                  estadoVisual
                )
              }
            </span>

            <small>
              {datosMesa.horaEnvio
                ? `Recibido ${datosMesa.horaEnvio}`
                : "Pedido recibido"}
            </small>

          </div>

        </div>


        {/* RESUMEN */}

        <div className="cocina-mesa-resumen">

          <span>
            <b>
              {productosVisibles.length}
            </b>{" "}
            {textoResumen}
          </span>


          {
            vistaCocina !== "nuevos" && (

              <span>
                <b>
                  {productosListos}
                </b>
                /
                {
                  productosVisibles.length
                }{" "}
                listos
              </span>

            )
          }


          {adicionales > 0 && (

            <span className="cocina-adicional-resumen">
              🚨 {adicionales} adicional
              {adicionales > 1
                ? "es"
                : ""}
            </span>

          )}

        </div>


        {/* PROGRESO */}

        {
          vistaCocina !== "nuevos" && (

            <div className="cocina-mesa-progreso">

              <div
                style={{
                  width:
                    `${porcentaje}%`
                }}
              />

            </div>

          )
        }


        {/* PRODUCTOS */}

        <div className="cocina-mesa-productos">

          {productosVisibles.map(
            (item, index) => {

              const claveEstado =
                obtenerClaveEstado(
                  item
                );

              const estadoProducto =
                obtenerEstadoProducto(
                  datosMesa,
                  item
                );


              return (

                <div
                  className={
                    `cocina-mesa-producto ` +
                    `producto-${estadoProducto}`
                  }
                  key={
                    item.estadoKey ||
                    `${item.nombre}-${index}`
                  }
                >


                  <div className="cocina-mesa-producto-cantidad">
                    {item.cantidad}
                  </div>


                  <div className="cocina-mesa-producto-info">

                    <div className="cocina-mesa-producto-titulo">

                      <span>
                        {item.icono}
                      </span>

                      <strong>
                        {
                          tituloAlmuerzo(
                            item
                          )
                        }
                      </strong>

                    </div>


                    {/* DETALLE DEL ALMUERZO */}

                    {item.seleccionMenu && (

                      <div className="cocina-almuerzo-detalle">

                        {
                          item.seleccionMenu
                            .sopa && (
                            <span>
                              🥣{" "}
                              {
                                item
                                  .seleccionMenu
                                  .sopa
                              }
                            </span>
                          )
                        }

                        {
                          item.seleccionMenu
                            .platoPrincipal && (
                            <span>
                              🍛{" "}
                              {
                                item
                                  .seleccionMenu
                                  .platoPrincipal
                              }
                            </span>
                          )
                        }

                        {
                          item.seleccionMenu
                            .bebida && (
                            <span>
                              🧃{" "}
                              {
                                item
                                  .seleccionMenu
                                  .bebida
                              }
                            </span>
                          )
                        }

                        {
                          item.seleccionMenu
                            .postre && (
                            <span>
                              🍰{" "}
                              {
                                item
                                  .seleccionMenu
                                  .postre
                              }
                            </span>
                          )
                        }

                      </div>

                    )}


                    {item.esAdicional && (

                      <span className="cocina-producto-adicional">
                        🚨 ADICIONAL
                      </span>

                    )}


                    {item.observacion && (

                      <div className="cocina-producto-observacion">

                        <b>
                          📝
                        </b>

                        <span>
                          {item.observacion}
                        </span>

                      </div>

                    )}


                    <span
                      className={
                        `cocina-producto-estado ` +
                        `estado-${estadoProducto}`
                      }
                    >

                      {
                        estadoProducto ===
                          "pendiente" &&
                        "⏳ Pendiente"
                      }

                      {
                        estadoProducto ===
                          "preparando" &&
                        "👨‍🍳 Preparando"
                      }

                      {
                        estadoProducto ===
                          "listo" &&
                        "✅ Listo"
                      }

                      {
                        estadoProducto ===
                          "retirado" &&
                        "🛎️ Entregado"
                      }

                    </span>

                  </div>


                  <div className="cocina-mesa-producto-accion">

                    {
                      estadoProducto ===
                        "preparando" && (

                        <button
                          type="button"
                          className="btn-producto-listo"
                          onClick={() =>
                            marcarProductoListoMesa(
                              datosMesa.numeroMesa,
                              claveEstado
                            )
                          }
                        >
                          ✅ Listo
                        </button>

                      )
                    }


                    {
                      estadoProducto ===
                        "pendiente" && (

                        <small>
                          Esperando inicio
                        </small>

                      )
                    }


                    {
                      estadoProducto ===
                        "listo" && (

                        <small className="cocina-espera-retiro">
                          Esperando mesero
                        </small>

                      )
                    }


                    {
                      estadoProducto ===
                        "retirado" && (

                        <small className="cocina-entregado">
                          Entregado
                        </small>

                      )
                    }

                  </div>

                </div>

              );

            }
          )}

        </div>


        {/* ACCIÓN PARA PRODUCTOS NUEVOS */}

        {
          vistaCocina === "nuevos" &&
          productosVisibles.length > 0 && (

            <button
              type="button"
              className="cocina-iniciar-mesa"
              onClick={() =>
                iniciarPreparacionMesa(
                  datosMesa.numeroMesa
                )
              }
            >
              {
                adicionales > 0
                  ? "👨‍🍳 Iniciar productos nuevos"
                  : "👨‍🍳 Iniciar preparación"
              }
            </button>

          )
        }


        {
          vistaCocina === "listos" && (

            <div className="cocina-mesa-lista-aviso">
              ✅ Pedido completo. Esperando retiro del Mesero.
            </div>

          )
        }

      </article>

    );

  };


  /* ==================================================
     RENDER
  ================================================== */

  return (

    <div className="despacho-layout">


      {/* ==================================================
          MENÚ LATERAL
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
              vistaCocina === "nuevos"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina("nuevos")
            }
          >
            <span>
              🔔 Pedidos nuevos
            </span>

            {
              pedidosNuevos.length >
                0 && (
                <b className="cocina-menu-contador">
                  {
                    pedidosNuevos.length
                  }
                </b>
              )
            }
          </button>


          <button
            className={
              vistaCocina ===
              "preparando"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina(
                "preparando"
              )
            }
          >
            <span>
              👨‍🍳 En preparación
            </span>

            {
              pedidosPreparando.length >
                0 && (
                <b className="cocina-menu-contador">
                  {
                    pedidosPreparando
                      .length
                  }
                </b>
              )
            }
          </button>


          <button
            className={
              vistaCocina === "listos"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina("listos")
            }
          >
            <span>
              ✅ Pedidos listos
            </span>

            {
              pedidosListos.length >
                0 && (
                <b className="cocina-menu-contador">
                  {
                    pedidosListos.length
                  }
                </b>
              )
            }
          </button>


          <button
            className={
              vistaCocina === "productos"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina(
                "productos"
              )
            }
          >
            📦 Productos
          </button>


          <button
            className={
              vistaCocina === "historial"
                ? "despacho-opcion activa"
                : "despacho-opcion"
            }
            onClick={() =>
              setVistaCocina(
                "historial"
              )
            }
          >
            🕘 Historial
          </button>

        </nav>


        <div className="despacho-usuario">

          <div className="despacho-avatar">
            {(usuarioActual?.nombreCompleto || "Cocina")
              .split(" ")
              .slice(0, 2)
              .map((parte) => parte[0])
              .join("")
              .toUpperCase()}
          </div>

          <div>

            <strong>
              {usuarioActual?.nombreCompleto || "Cocina"}
            </strong>

            <span>
              Despachador
            </span>

          </div>

        </div>


        {volverMesero && (

          <button
            className="despacho-volver-mesero"
            onClick={volverMesero}
          >
            ← Volver a Mesero
          </button>

        )}


        <button
          className="despacho-cerrar"
          onClick={cerrarSesion}
        >
          🚪 Cerrar sesión
        </button>

      </aside>


      {/* ==================================================
          CONTENIDO
      ================================================== */}

      <main className="despacho-contenido">


        {/* ENCABEZADO */}

        <div className="despacho-encabezado">

          <div>

            <p className="despacho-etiqueta">

              {
                vistaCocina ===
                  "productos"
                  ? "CONTROL DE DISPONIBILIDAD"
                  : vistaCocina ===
                    "historial"
                    ? "HISTORIAL DE COCINA"
                    : "CONTROL DE PEDIDOS"
              }

            </p>


            <h1>

              {
                vistaCocina ===
                  "productos"
                  ? "Productos de Cocina"
                  : vistaCocina ===
                    "historial"
                    ? "Historial"
                    : "Despacho de Cocina"
              }

            </h1>


            <p>

              {
                vistaCocina ===
                  "productos"
                  ? "Marque los productos agotados o disponibles."
                  : vistaCocina ===
                    "historial"
                    ? "Los pedidos terminados se almacenarán aquí."
                    : "Administre varias mesas desde una sola pantalla."
              }

            </p>

          </div>


          {
            ![
              "productos",
              "historial"
            ].includes(
              vistaCocina
            ) && (

              <div className="cocina-resumen-multimesa">

                <div>
                  <span>
                    Nuevos
                  </span>
                  <strong>
                    {
                      pedidosNuevos
                        .length
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Preparando
                  </span>
                  <strong>
                    {
                      pedidosPreparando
                        .length
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Listos
                  </span>
                  <strong>
                    {
                      pedidosListos
                        .length
                    }
                  </strong>
                </div>

              </div>

            )
          }

        </div>


        {/* ==================================================
            PEDIDOS MULTI-MESA
        ================================================== */}

        {
          [
            "nuevos",
            "preparando",
            "listos"
          ].includes(
            vistaCocina
          ) && (

            <>

              {
                pedidosSegunVista
                  .length === 0 ? (

                  <div className="despacho-vacio">

                    <span>
                      {
                        vistaCocina ===
                          "nuevos"
                          ? "🔔"
                          : vistaCocina ===
                            "preparando"
                            ? "👨‍🍳"
                            : "✅"
                      }
                    </span>

                    <h2>
                      No hay pedidos en esta sección
                    </h2>

                    <p>
                      Los pedidos de las mesas aparecerán aquí automáticamente.
                    </p>

                  </div>

                ) : (

                  <section className="cocina-mesas-masonry">

                    {/*
                      En monitor de Cocina usamos dos columnas
                      independientes.

                      Así, si una mesa tiene muchos productos,
                      no obliga a dejar un espacio vacío debajo
                      de la tarjeta más pequeña de la otra columna.
                    */}

                    <div className="cocina-mesas-columna">

                      {
                        pedidosSegunVista
                          .filter(
                            (_, index) =>
                              index % 2 === 0
                          )
                          .map(
                            renderPedidoMesa
                          )
                      }

                    </div>


                    <div className="cocina-mesas-columna">

                      {
                        pedidosSegunVista
                          .filter(
                            (_, index) =>
                              index % 2 !== 0
                          )
                          .map(
                            renderPedidoMesa
                          )
                      }

                    </div>

                  </section>

                )
              }

            </>

          )
        }


        {/* ==================================================
            PRODUCTOS / DISPONIBILIDAD
        ================================================== */}

        {
          vistaCocina ===
            "productos" && (

            <section className="cocina-disponibilidad">


              <div className="cocina-disponibilidad-grid">


                {/* PRODUCTOS GENERALES */}

                <div className="cocina-disponibilidad-bloque">

                  <h3>
                    🍔 Productos de cocina
                  </h3>


                  {
                    productosCocina.length ===
                      0 ? (

                      <div className="cocina-disponibilidad-vacio">
                        No hay productos de cocina registrados.
                      </div>

                    ) : (

                      <div className="cocina-disponibilidad-lista">

                        {
                          productosCocina.map(
                            (producto) => {

                              const disponible =
                                producto.disponible !==
                                false;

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
                                      cambiarProducto(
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
                          )
                        }

                      </div>

                    )
                  }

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


                  {
                    opcionesMenuDia.length ===
                      0 ? (

                      <div className="cocina-disponibilidad-vacio">
                        El Administrador todavía no ha registrado el menú del día.
                      </div>

                    ) : (

                      <div className="cocina-disponibilidad-lista">

                        {
                          opcionesMenuDia.map(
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
                                    cambiarOpcionMenu(
                                      opcion.campo
                                    )
                                  }
                                >
                                  {
                                    opcion.disponible
                                      ? "🟢 Disponible"
                                      : opcion.tipo ===
                                        "Sopa"
                                        ? "🔴 Agotada"
                                        : "🔴 Agotado"
                                  }
                                </button>

                              </div>

                            )
                          )
                        }

                      </div>

                    )
                  }

                </div>

              </div>

            </section>

          )
        }


        {/* ==================================================
            HISTORIAL TEMPORAL
        ================================================== */}

        {
          vistaCocina === "historial" && (

            <section className="cocina-historial-real">

              {historialCocina.length === 0 ? (
                <div className="despacho-vacio">
                  <span>🕘</span>
                  <h2>Historial de Cocina</h2>
                  <p>Todavía no existen pedidos finalizados.</p>
                </div>
              ) : (
                <div className="cocina-historial-grid">
                  {historialCocina.map((registro) => (
                    <article
                      className="cocina-mesa-card"
                      key={registro.id}
                    >
                      <div className="cocina-mesa-cabecera">
                        <div>
                          <span className="cocina-mesa-etiqueta">MESA</span>
                          <h2>{registro.mesaNumero}</h2>
                        </div>
                        <small>Pedido #{registro.id}</small>
                      </div>

                      <div className="cocina-mesa-productos">
                        {(registro.detalles || []).map((item) => (
                          <div
                            className="cocina-mesa-producto producto-retirado"
                            key={item.id}
                          >
                            <div className="cocina-mesa-producto-cantidad">
                              {item.cantidad}
                            </div>
                            <div className="cocina-mesa-producto-info">
                              <strong>
                                {item.icono || "🍽️"} {item.nombreProducto}
                              </strong>
                              {item.esAdicional && (
                                <span className="cocina-producto-adicional">
                                  🚨 ADICIONAL
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}

            </section>

          )
        }

      </main>

    </div>

  );

}

export default Cocina;
