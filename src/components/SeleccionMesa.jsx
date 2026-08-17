function SeleccionMesa({
  seleccionarMesa,
  cerrarSesion,
  estadoMesas = {},
  usuarioActual
}) {

  /*
    Las mesas ya no están escritas manualmente.
    Se muestran las que llegan desde PostgreSQL.
  */
  const mesas = Object.keys(
    estadoMesas
  )
    .map(Number)
    .sort(
      (a, b) => a - b
    );


  /* ==================================================
     INFORMACIÓN VISUAL DEL ESTADO
  ================================================== */

  const obtenerDatosEstado = (numeroMesa) => {

    const estado =
      estadoMesas[numeroMesa] || "disponible";


    if (estado === "ocupada") {
      return {
        texto: "Ocupada",
        icono: "🔴",
        clase: "mesa-ocupada"
      };
    }


    if (estado === "cuenta") {
      return {
        texto: "Cuenta solicitada",
        icono: "🟡",
        clase: "mesa-cuenta"
      };
    }


    return {
      texto: "Disponible",
      icono: "🟢",
      clase: "mesa-disponible"
    };
  };


  /* ==================================================
     SELECCIONAR MESA
  ================================================== */

 const manejarSeleccion = (numeroMesa) => {

  const estado =
    estadoMesas[numeroMesa] || "disponible";


  /* =========================================
     MESA OCUPADA
     Permite continuar con pedido adicional
  ========================================= */

  if (estado === "ocupada") {

    const continuar = window.confirm(
      `La Mesa ${numeroMesa} tiene un pedido activo.\n\n` +
      `¿Desea continuar con un pedido adicional?`
    );

    if (!continuar) {
      return;
    }

    seleccionarMesa(numeroMesa);

    return;
  }


  /* =========================================
     MESA CON CUENTA SOLICITADA
  ========================================= */

  if (estado === "cuenta") {

    window.alert(
      `La Mesa ${numeroMesa} ya solicitó la cuenta y está pendiente de cobro.`
    );

    return;
  }


  /* =========================================
     MESA DISPONIBLE
  ========================================= */

  seleccionarMesa(numeroMesa);
};

  return (

    <div className="container">


      {/* ==================================================
          BARRA SUPERIOR
      ================================================== */}

      <div className="barra-superiorM">

        <span className="usuario">
          👤 {usuarioActual?.nombreCompleto || "Mesero"}
        </span>


        <div className="barra-botones">

          <button
            className="btn-salir"
            onClick={cerrarSesion}
          >
            🚪 Cerrar Sesión
          </button>

        </div>

      </div>


      {/* ==================================================
          ENCABEZADO
      ================================================== */}

      <div className="mesas-encabezado">

        <div>

          <span className="mesas-etiqueta">
            CONTROL DEL SALÓN
          </span>

          <h1>
            🍽️ Seleccionar Mesa
          </h1>

          <p>
            Seleccione una mesa disponible para
            registrar un nuevo pedido.
          </p>

        </div>


        {/* LEYENDA */}

        <div className="mesas-leyenda">

          <span>
            🟢 Disponible
          </span>

          <span>
            🔴 Ocupada
          </span>

          <span>
            🟡 Cuenta solicitada
          </span>

        </div>

      </div>


      {/* ==================================================
          MESAS
      ================================================== */}

      <div className="menu-grid mesas-grid">

        {mesas.length === 0 && (

          <div className="mesas-cargando">
            Cargando mesas...
          </div>

        )}


        {mesas.map((numeroMesa) => {

          const datos =
            obtenerDatosEstado(numeroMesa);


          return (

            <button
              key={numeroMesa}
              className={`mesa-card ${datos.clase}`}
              onClick={() =>
                manejarSeleccion(numeroMesa)
              }
            >

              <div className="mesa-card-numero">

                <span>
                  Mesa
                </span>

                <strong>
                  {numeroMesa}
                </strong>

              </div>


              <div className="mesa-card-estado">

                <span>
                  {datos.icono}
                </span>

                <strong>
                  {datos.texto}
                </strong>

              </div>

            </button>

          );

        })}

      </div>

    </div>

  );
}

export default SeleccionMesa;
