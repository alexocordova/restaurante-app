import { useState } from "react";

function Menu({
  productos,
  agregarPedido,
  mesa,
  cambiarMesa,
  menuDia
}) {

  const [productoAlmuerzo, setProductoAlmuerzo] =
    useState(null);

  const [tipoAlmuerzo, setTipoAlmuerzo] =
    useState("");

  const [sopaSeleccionada, setSopaSeleccionada] =
    useState("");

  const [
    platoPrincipalSeleccionado,
    setPlatoPrincipalSeleccionado
  ] = useState("");


  /* ==================================================
     PRODUCTOS VISIBLES
  ================================================== */

  const productosVisibles = productos.filter(
    (producto) =>
      producto.activo !== false
  );


  /* ==================================================
     OPCIONES DEL MENÚ DEL DÍA
  ================================================== */

  const sopasMenu = [

    {
      nombre: menuDia?.sopa1 || "",
      disponible:
        menuDia?.sopa1Disponible !== false
    },

    {
      nombre: menuDia?.sopa2 || "",
      disponible:
        menuDia?.sopa2Disponible !== false
    }

  ].filter(
    (opcion) =>
      opcion.nombre.trim().length > 0
  );


  const platosMenu = [

    {
      nombre:
        menuDia?.platoPrincipal1 || "",
      disponible:
        menuDia?.platoPrincipal1Disponible !==
        false
    },

    {
      nombre:
        menuDia?.platoPrincipal2 || "",
      disponible:
        menuDia?.platoPrincipal2Disponible !==
        false
    }

  ].filter(
    (opcion) =>
      opcion.nombre.trim().length > 0
  );


  const haySopaDisponible =
    sopasMenu.some(
      (opcion) =>
        opcion.disponible
    );


  const hayPlatoDisponible =
    platosMenu.some(
      (opcion) =>
        opcion.disponible
    );


  const hayAlgoDisponible =
    haySopaDisponible ||
    hayPlatoDisponible;


  const menuRegistrado =
    sopasMenu.length > 0 ||
    platosMenu.length > 0;


  /* ==================================================
     PRECIOS DEL ALMUERZO
  ================================================== */

  const precioCompleto =
    Number(
      menuDia?.precioCompleto ?? 3.5
    );


  const precioSoloSopa =
    Number(
      menuDia?.precioSoloSopa ?? 1.5
    );


  const precioSoloSegundo =
    Number(
      menuDia?.precioSoloSegundo ?? 2.5
    );


  /* ==================================================
     ABRIR ALMUERZO
  ================================================== */

  const abrirAlmuerzo = (producto) => {

    if (!menuRegistrado) {

      window.alert(
        "El Administrador todavía no ha registrado " +
        "el menú del día."
      );

      return;
    }


    if (!hayAlgoDisponible) {

      window.alert(
        "El almuerzo del día se encuentra agotado."
      );

      return;
    }


    setProductoAlmuerzo(producto);

    setTipoAlmuerzo("");

    setSopaSeleccionada("");

    setPlatoPrincipalSeleccionado("");

  };


  /* ==================================================
     CAMBIAR MODALIDAD
  ================================================== */

  const seleccionarTipoAlmuerzo = (
    tipo
  ) => {

    setTipoAlmuerzo(tipo);

    setSopaSeleccionada("");

    setPlatoPrincipalSeleccionado("");

  };


  /* ==================================================
     VALIDACIÓN DEL ALMUERZO
  ================================================== */

  const almuerzoValido = () => {

    if (
      tipoAlmuerzo === "completo"
    ) {

      return (
        sopaSeleccionada &&
        platoPrincipalSeleccionado
      );

    }


    if (
      tipoAlmuerzo === "solo_sopa"
    ) {

      return Boolean(
        sopaSeleccionada
      );

    }


    if (
      tipoAlmuerzo === "solo_segundo"
    ) {

      return Boolean(
        platoPrincipalSeleccionado
      );

    }


    return false;

  };


  /* ==================================================
     CONFIRMAR ALMUERZO
  ================================================== */

  const confirmarAlmuerzo = () => {

    if (!almuerzoValido()) {

      window.alert(
        "Complete la selección del almuerzo."
      );

      return;
    }


    let nombrePedido = "";

    let precioPedido = 0;


    if (
      tipoAlmuerzo === "completo"
    ) {

      nombrePedido =
        `Almuerzo completo - ` +
        `${sopaSeleccionada} / ` +
        `${platoPrincipalSeleccionado}`;

      precioPedido =
        precioCompleto;

    }


    if (
      tipoAlmuerzo === "solo_sopa"
    ) {

      nombrePedido =
        `Solo sopa - ` +
        `${sopaSeleccionada}`;

      precioPedido =
        precioSoloSopa;

    }


    if (
      tipoAlmuerzo === "solo_segundo"
    ) {

      nombrePedido =
        `Solo segundo - ` +
        `${platoPrincipalSeleccionado}`;

      precioPedido =
        precioSoloSegundo;

    }


    const almuerzoSeleccionado = {

      ...productoAlmuerzo,

      nombreBase:
        productoAlmuerzo.nombre,

      nombre:
        nombrePedido,

      precio:
        precioPedido,

      tipoAlmuerzo,

      seleccionMenu: {

        sopa:
          sopaSeleccionada,

        platoPrincipal:
          platoPrincipalSeleccionado,

        bebida:
          tipoAlmuerzo === "completo"
            ? menuDia?.bebida || ""
            : "",

        postre:
          tipoAlmuerzo === "completo"
            ? menuDia?.postre || ""
            : ""

      }

    };


    agregarPedido(
      almuerzoSeleccionado
    );


    setProductoAlmuerzo(null);

    setTipoAlmuerzo("");

    setSopaSeleccionada("");

    setPlatoPrincipalSeleccionado("");

  };


  /* ==================================================
     SELECCIONAR PRODUCTO
  ================================================== */

  const seleccionarProducto = (
    producto
  ) => {

    if (
      producto.disponible === false
    ) {
      return;
    }


    const esAlmuerzo =
      producto.nombre
        .toLowerCase()
        .includes("almuerzo");


    if (esAlmuerzo) {

      abrirAlmuerzo(producto);

      return;
    }


    agregarPedido(producto);

  };


  return (

    <div className="menu-panel">


      {/* ==================================================
          ENCABEZADO
      ================================================== */}

      <div className="titulo-seccion">

        <div>

          <h1>
            🍽️ Nuevo Pedido
          </h1>

          <p>
            Seleccione los productos del pedido
          </p>

        </div>


        <div className="mesa-actual">

          <span>
            🍽 Mesa {mesa}
          </span>


          <button
            className="btn-cambiar-mesa"
            onClick={cambiarMesa}
          >
            Cambiar mesa
          </button>

        </div>

      </div>


      {/* ==================================================
          PRODUCTOS
      ================================================== */}

      <div className="menu-grid">

        {productosVisibles.map(
          (producto) => {

            const esAlmuerzo =
              producto.nombre
                .toLowerCase()
                .includes("almuerzo");


            const almuerzoSinOpciones =
              esAlmuerzo &&
              menuRegistrado &&
              !hayAlgoDisponible;


            const agotado =
              producto.disponible === false ||
              almuerzoSinOpciones;


            return (

              <button
                className={
                  agotado
                    ? "producto-card producto-agotado"
                    : "producto-card"
                }
                key={producto.nombre}
                onClick={() =>
                  seleccionarProducto(
                    producto
                  )
                }
                disabled={agotado}
              >


                <span className="producto-icono">
                  {producto.icono}
                </span>


                <span className="producto-datos">

                  <strong>
                    {producto.nombre}
                  </strong>


                  {!esAlmuerzo && (

                    <small>
                      $ {Number(
                        producto.precio
                      ).toFixed(2)}
                    </small>

                  )}


                  {esAlmuerzo && (

                    <>

                      <small className="almuerzo-precios-card">

                        Completo $
                        {
                          precioCompleto.toFixed(
                            2
                          )
                        }

                        {" · "}Sopa $
                        {
                          precioSoloSopa.toFixed(
                            2
                          )
                        }

                        {" · "}Segundo $
                        {
                          precioSoloSegundo.toFixed(
                            2
                          )
                        }

                      </small>


                      <span className="menu-dia-resumen">

                        <b>
                          MENÚ DE HOY
                        </b>


                        {sopasMenu.length >
                        0 ? (

                          sopasMenu.map(
                            (opcion) => (

                              <small
                                key={`sopa-${opcion.nombre}`}
                                className={
                                  opcion.disponible
                                    ? ""
                                    : "menu-opcion-agotada"
                                }
                              >
                                🥣{" "}
                                {opcion.nombre}
                                {
                                  opcion.disponible
                                    ? ""
                                    : " — AGOTADA"
                                }
                              </small>

                            )
                          )

                        ) : (

                          <small className="menu-opcion-agotada">
                            🥣 Sin sopas registradas
                          </small>

                        )}


                        {platosMenu.length >
                        0 ? (

                          platosMenu.map(
                            (opcion) => (

                              <small
                                key={`plato-${opcion.nombre}`}
                                className={
                                  opcion.disponible
                                    ? ""
                                    : "menu-opcion-agotada"
                                }
                              >
                                🍛{" "}
                                {opcion.nombre}
                                {
                                  opcion.disponible
                                    ? ""
                                    : " — AGOTADO"
                                }
                              </small>

                            )
                          )

                        ) : (

                          <small className="menu-opcion-agotada">
                            🍛 Sin platos registrados
                          </small>

                        )}

                      </span>

                    </>

                  )}

                </span>


                {agotado && (

                  <span className="producto-agotado-etiqueta">
                    AGOTADO
                  </span>

                )}

              </button>

            );

          }
        )}

      </div>


      {/* ==================================================
          MODAL DEL ALMUERZO
      ================================================== */}

      {productoAlmuerzo && (

        <div className="almuerzo-modal-overlay">

          <div className="almuerzo-modal">

            <button
              className="almuerzo-modal-cerrar"
              onClick={() =>
                setProductoAlmuerzo(null)
              }
            >
              ✕
            </button>


            <div className="almuerzo-modal-cabecera">

              <span>
                🍽️
              </span>

              <div>

                <small>
                  ALMUERZO DEL DÍA
                </small>

                <h2>
                  ¿Qué desea el cliente?
                </h2>

                <p>
                  Puede pedir el almuerzo completo,
                  solo sopa o solo segundo.
                </p>

              </div>

            </div>


            {/* =========================================
                MODALIDAD
            ========================================= */}

            <div className="almuerzo-tipos">

              <button
                type="button"
                className={
                  tipoAlmuerzo === "completo"
                    ? "almuerzo-tipo seleccionado"
                    : "almuerzo-tipo"
                }
                disabled={
                  !haySopaDisponible ||
                  !hayPlatoDisponible
                }
                onClick={() =>
                  seleccionarTipoAlmuerzo(
                    "completo"
                  )
                }
              >

                <span>
                  🍽️ Completo
                </span>

                <strong>
                  ${precioCompleto.toFixed(2)}
                </strong>

                {
                  !haySopaDisponible ||
                  !hayPlatoDisponible
                    ? (
                      <small>
                        No disponible
                      </small>
                    )
                    : (
                      <small>
                        Sopa + segundo
                      </small>
                    )
                }

              </button>


              <button
                type="button"
                className={
                  tipoAlmuerzo === "solo_sopa"
                    ? "almuerzo-tipo seleccionado"
                    : "almuerzo-tipo"
                }
                disabled={
                  !haySopaDisponible
                }
                onClick={() =>
                  seleccionarTipoAlmuerzo(
                    "solo_sopa"
                  )
                }
              >

                <span>
                  🥣 Solo sopa
                </span>

                <strong>
                  ${precioSoloSopa.toFixed(2)}
                </strong>

                {
                  !haySopaDisponible && (
                    <small>
                      Agotada
                    </small>
                  )
                }

              </button>


              <button
                type="button"
                className={
                  tipoAlmuerzo === "solo_segundo"
                    ? "almuerzo-tipo seleccionado"
                    : "almuerzo-tipo"
                }
                disabled={
                  !hayPlatoDisponible
                }
                onClick={() =>
                  seleccionarTipoAlmuerzo(
                    "solo_segundo"
                  )
                }
              >

                <span>
                  🍛 Solo segundo
                </span>

                <strong>
                  $
                  {
                    precioSoloSegundo.toFixed(
                      2
                    )
                  }
                </strong>

                {
                  !hayPlatoDisponible && (
                    <small>
                      Agotado
                    </small>
                  )
                }

              </button>

            </div>


            {/* =========================================
                SOPAS
            ========================================= */}

            {(tipoAlmuerzo === "completo" ||
              tipoAlmuerzo === "solo_sopa") && (

              <div className="almuerzo-opciones-bloque">

                <h3>
                  🥣 Seleccione la sopa
                </h3>


                <div className="almuerzo-opciones">

                  {sopasMenu.map(
                    (opcion) => (

                      <button
                        key={opcion.nombre}
                        type="button"
                        disabled={
                          !opcion.disponible
                        }
                        className={
                          !opcion.disponible
                            ? "almuerzo-opcion agotada"
                            : sopaSeleccionada ===
                              opcion.nombre
                              ? "almuerzo-opcion seleccionada"
                              : "almuerzo-opcion"
                        }
                        onClick={() =>
                          setSopaSeleccionada(
                            opcion.nombre
                          )
                        }
                      >

                        <span>
                          {opcion.nombre}
                        </span>


                        <i>
                          {
                            !opcion.disponible
                              ? "AGOTADA"
                              : sopaSeleccionada ===
                                opcion.nombre
                                ? "✓"
                                : ""
                          }
                        </i>

                      </button>

                    )
                  )}

                </div>

              </div>

            )}


            {/* =========================================
                PLATOS FUERTES
            ========================================= */}

            {(tipoAlmuerzo === "completo" ||
              tipoAlmuerzo ===
                "solo_segundo") && (

              <div className="almuerzo-opciones-bloque">

                <h3>
                  🍛 Seleccione el plato fuerte
                </h3>


                <div className="almuerzo-opciones">

                  {platosMenu.map(
                    (opcion) => (

                      <button
                        key={opcion.nombre}
                        type="button"
                        disabled={
                          !opcion.disponible
                        }
                        className={
                          !opcion.disponible
                            ? "almuerzo-opcion agotada"
                            : platoPrincipalSeleccionado ===
                              opcion.nombre
                              ? "almuerzo-opcion seleccionada"
                              : "almuerzo-opcion"
                        }
                        onClick={() =>
                          setPlatoPrincipalSeleccionado(
                            opcion.nombre
                          )
                        }
                      >

                        <span>
                          {opcion.nombre}
                        </span>


                        <i>
                          {
                            !opcion.disponible
                              ? "AGOTADO"
                              : platoPrincipalSeleccionado ===
                                opcion.nombre
                                ? "✓"
                                : ""
                          }
                        </i>

                      </button>

                    )
                  )}

                </div>

              </div>

            )}


            {/* =========================================
                INCLUYE EN COMPLETO
            ========================================= */}

            {tipoAlmuerzo === "completo" &&
              (menuDia?.bebida ||
                menuDia?.postre) && (

                <div className="almuerzo-incluye">

                  <strong>
                    El completo incluye:
                  </strong>

                  {menuDia?.bebida && (
                    <span>
                      🧃 {menuDia.bebida}
                    </span>
                  )}

                  {menuDia?.postre && (
                    <span>
                      🍰 {menuDia.postre}
                    </span>
                  )}

                </div>

              )}


            {/* =========================================
                CONFIRMAR
            ========================================= */}

            <button
              className="almuerzo-confirmar"
              onClick={
                confirmarAlmuerzo
              }
              disabled={
                !almuerzoValido()
              }
            >
              {
                tipoAlmuerzo
                  ? "✓ Agregar al pedido"
                  : "Seleccione una opción"
              }
            </button>

          </div>

        </div>

      )}

    </div>

  );

}

export default Menu;
