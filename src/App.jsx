import { useState } from "react";

import AppLayout from "./layout/AppLayout";
import Login from "./components/Login";
import SeleccionMesa from "./components/SeleccionMesa";
import Menu from "./components/Menu";
import Pedido from "./components/Pedido";
import Cocina from "./components/Cocina";
import Caja from "./components/Caja";

function App() {
  /* ==================================================
     ESTADOS GENERALES DEL SISTEMA
  ================================================== */

  const [logueado, setLogueado] = useState(false);
  const [rol, setRol] = useState("");
  const [mesa, setMesa] = useState(null);

  /* ESTADO VISUAL DE LAS MESAS */
const [estadoMesas, setEstadoMesas] = useState({
  1: "disponible",
  2: "disponible",
  3: "disponible",
  4: "disponible",
  5: "disponible",
  6: "disponible",
  7: "disponible",
  8: "disponible",
  9: "disponible"
});

/*GUARDA EL PEDIDO Y ESTADOS DE CADA MESA*/
const [datosMesas, setDatosMesas] = useState({});


  const [pedido, setPedido] = useState([]);
  const [pedidoAdicional, setPedidoAdicional] = useState([]);
  const [pedidoEnviado, setPedidoEnviado] = useState(false);

  const [pantallaCocina, setPantallaCocina] = useState(false);
  const [pantallaCaja, setPantallaCaja] = useState(false);

  /*
    Estado general del pedido.

    Valores posibles:
    nuevo
    preparando
    listo
  */
  const [estadoPedido, setEstadoPedido] = useState("nuevo");

  /*
    Guarda el estado individual de cada producto.

    Ejemplo:
    {
      Encebollado: "preparando",
      Hamburguesa: "listo"
    }
  */
  const [estadoProductos, setEstadoProductos] = useState({});

  /* ==================================================
   HISTORIAL DE VENTAS Y COMPROBANTES
================================================== */

const [ventas, setVentas] = useState([]);
const [ultimaVenta, setUltimaVenta] = useState(null);

  /* ==================================================
     PRODUCTOS TEMPORALES
  ================================================== */

  const productos = [
    {
      nombre: "Desayuno",
      precio: 3.0,
      icono: "☕️"
    },
    {
      nombre: "D.Continen",
      precio: 3.5,
      icono: "🍚"
    },
    {
      nombre: "Encebollado",
      precio: 3.0,
      icono: "🥘"
    },
    {
      nombre: "Almuerzos",
      precio: 3.5,
      icono: "🍽️"
    },
    {
      nombre: "Hamburguesa",
      precio: 8.0,
      icono: "🍔"
    },
    {
      nombre: "Pizza",
      precio: 10.0,
      icono: "🍕"
    },
    {
      nombre: "Churrasco",
      precio: 5.8,
      icono: "🍖"
    },
    {
      nombre: "Postre",
      precio: 3.0,
      icono: "🍰"
    },
    {
      nombre: "Jugo",
      precio: 3.0,
      icono: "🧃"
    }
  ];

  /* ==================================================
     INICIO Y CIERRE DE SESIÓN
  ================================================== */

  const iniciarSesion = (rolSeleccionado) => {
    setRol(rolSeleccionado);
    setLogueado(true);
  };

  const cerrarSesion = () => {
    const respuesta = window.confirm(
      "¿Está seguro que desea cerrar la sesión?"
    );

    if (!respuesta) {
      return;
    }

    setLogueado(false);
    setRol("");
    setMesa(null);
    setPedido([]);

    setPedidoEnviado(false);
    setPantallaCocina(false);
    setPantallaCaja(false);

    setEstadoPedido("nuevo");
    setEstadoProductos({});
  };

  /* ==================================================
     CONTROL DE LA MESA
  ================================================== */

  const seleccionarMesa = (numeroMesa) => {

  const datosGuardados =
    datosMesas[numeroMesa];

  setMesa(numeroMesa);

  /*
    Cada vez que entramos a una mesa,
    volvemos primero a la pantalla del mesero.
  */
  setPantallaCocina(false);
  setPantallaCaja(false);


  /* =========================================
     SI LA MESA YA TENÍA PEDIDO
  ========================================= */

  if (datosGuardados) {

    setPedido(
      datosGuardados.pedido || []
    );

    setPedidoAdicional(
      datosGuardados.pedidoAdicional || []
    );

    setPedidoEnviado(
      datosGuardados.pedidoEnviado || false
    );

    setEstadoPedido(
      datosGuardados.estadoPedido || "nuevo"
    );

    setEstadoProductos(
      datosGuardados.estadoProductos || {}
    );

    return;
  }


  /* =========================================
     MESA NUEVA / DISPONIBLE
  ========================================= */

  setPedido([]);

  setPedidoAdicional([]);

  setPedidoEnviado(false);

  setEstadoPedido("nuevo");

  setEstadoProductos({});

};

 const cambiarMesa = () => {

  /*
    Antes de salir de la mesa actual,
    guardamos TODO su pedido.
  */

  if (mesa !== null) {

    setDatosMesas((prev) => ({

      ...prev,

      [mesa]: {

        pedido: pedido.map(
          (item) => ({ ...item })
        ),

        pedidoAdicional:
          pedidoAdicional.map(
            (item) => ({ ...item })
          ),

        pedidoEnviado,

        estadoPedido,

        estadoProductos: {
          ...estadoProductos
        }

      }

    }));

  }


  /*
    Regresamos al salón.
  */

  setPantallaCocina(false);

  setPantallaCaja(false);

  setMesa(null);

};

  /* ==================================================
     CONTROL DE PRODUCTOS DEL PEDIDO
  ================================================== */

  /* AGREGA UN PRODUCTO AL PEDIDO */
  const agregarPedido = (producto) => {

  /* SI EL PEDIDO YA FUE ENVIADO,
     EL PRODUCTO PASA A ADICIONALES */
  if (pedidoEnviado) {

    setPedidoAdicional((prevPedido) => {
      const existe = prevPedido.find(
        (item) => item.nombre === producto.nombre
      );

      if (existe) {
        return prevPedido.map((item) =>
          item.nombre === producto.nombre
            ? {
                ...item,
                cantidad: item.cantidad + 1
              }
            : item
        );
      }

      return [
        ...prevPedido,
        {
          ...producto,
          cantidad: 1,
          observacion: ""
        }
      ];
    });

    return;
  }

  /* PEDIDO ORIGINAL */
  setPedido((prevPedido) => {
    const existe = prevPedido.find(
      (item) => item.nombre === producto.nombre
    );

    if (existe) {
      return prevPedido.map((item) =>
        item.nombre === producto.nombre
          ? {
              ...item,
              cantidad: item.cantidad + 1
            }
          : item
      );
    }

    return [
      ...prevPedido,
      {
        ...producto,
        cantidad: 1,
        observacion: ""
      }
    ];
  });
};
  /* DISMINUYE UNA UNIDAD */
  const eliminarItem = (nombre) => {
    setPedido((prevPedido) =>
      prevPedido
        .map((item) =>
          item.nombre === nombre
            ? {
                ...item,
                cantidad: item.cantidad - 1
              }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  /* AUMENTA UNA UNIDAD */
  const aumentarItem = (nombre) => {
    setPedido((prevPedido) =>
      prevPedido.map((item) =>
        item.nombre === nombre
          ? {
              ...item,
              cantidad: item.cantidad + 1
            }
          : item
      )
    );
  };
/*PEDIDOADCIONAL*/
const aumentarAdicional = (nombre) => {
  setPedidoAdicional((prevPedido) =>
    prevPedido.map((item) =>
      item.nombre === nombre
        ? { ...item, cantidad: item.cantidad + 1 }
        : item
    )
  );
};

const disminuirAdicional = (nombre) => {
  setPedidoAdicional((prevPedido) =>
    prevPedido
      .map((item) =>
        item.nombre === nombre
          ? { ...item, cantidad: item.cantidad - 1 }
          : item
      )
      .filter((item) => item.cantidad > 0)
  );
};

const eliminarAdicional = (nombre) => {
  setPedidoAdicional((prevPedido) =>
    prevPedido.filter(
      (item) => item.nombre !== nombre
    )
  );
};

  /* ELIMINA COMPLETAMENTE UN PRODUCTO */
  const eliminarTodo = (nombre) => {
    setPedido((prevPedido) =>
      prevPedido.filter(
        (item) => item.nombre !== nombre
      )
    );

    /*
      También elimina el estado del producto,
      en caso de que ya hubiera sido registrado.
    */
    setEstadoProductos((prevEstados) => {
      const nuevosEstados = {
        ...prevEstados
      };

      delete nuevosEstados[nombre];

      return nuevosEstados;
    });
  };

  /* GUARDA LA OBSERVACIÓN DE UN PRODUCTO */
  const actualizarObservacion = (
    nombre,
    observacion
  ) => {
    setPedido((prevPedido) =>
      prevPedido.map((item) =>
        item.nombre === nombre
          ? {
              ...item,
              observacion
            }
          : item
      )
    );
  };
/* =========================================
   ENVIAR PEDIDO ADICIONAL A DESPACHO
========================================= */
const enviarAdicional = () => {
  if (pedidoAdicional.length === 0) {
    window.alert("No hay productos adicionales.");
    return;
  }

  const confirmar = window.confirm(
    "¿Desea enviar los productos adicionales a Despacho?"
  );

  if (!confirmar) {
    return;
  }

  /*
    A cada adicional le damos una clave única.
    Así puede existir una Hamburguesa original
    y otra Hamburguesa adicional sin mezclar estados.
  */
  const adicionalesConClave = pedidoAdicional.map(
    (item, index) => ({
      ...item,
      esAdicional: true,
      estadoKey: `${item.nombre}-adicional-${Date.now()}-${index}`
    })
  );

  /* AGREGA LOS ADICIONALES AL PEDIDO GENERAL */
  setPedido((prevPedido) => [
    ...prevPedido,
    ...adicionalesConClave
  ]);

  /* LOS NUEVOS PRODUCTOS COMIENZAN PENDIENTES */
  setEstadoProductos((prevEstados) => {
    const nuevosEstados = { ...prevEstados };

    adicionalesConClave.forEach((item) => {
      nuevosEstados[item.estadoKey] = "pendiente";
    });

    return nuevosEstados;
  });

  setPedidoAdicional([]);

  /*
  El pedido ya estaba trabajando.
  El adicional no debe reiniciar los estados anteriores.
*/
setEstadoPedido("preparando");
setPantallaCocina(true);
};
/* OBSERVACIÓN DE PRODUCTO ADICIONAL */
const actualizarObservacionAdicional = (
  nombre,
  observacion
) => {
  setPedidoAdicional((prevPedido) =>
    prevPedido.map((item) =>
      item.nombre === nombre
        ? {
            ...item,
            observacion
          }
        : item
    )
  );
};
  /* ==================================================
     ENVÍO DEL PEDIDO A DESPACHO
  ================================================== */

  const enviarPedido = () => {
    if (pedido.length === 0) {
      window.alert(
        "No se seleccionaron productos."
      );

      return;
    }

    const confirmar = window.confirm(
      "¿Está seguro de enviar el pedido a Despacho?"
    );

    if (!confirmar) {
      return;
    }

    /*
      Crea el estado inicial de cada producto.
      Todos comienzan pendientes.
    */
    const estadosIniciales = {};

    pedido.forEach((item) => {
      estadosIniciales[item.nombre] = "pendiente";
    });

    setEstadoProductos(estadosIniciales);
    setEstadoPedido("nuevo");
    setPedidoEnviado(true);

    /* LA MESA PASA A OCUPADA */
setEstadoMesas((prev) => ({
  ...prev,
  [mesa]: "ocupada"
}));

    /*
      Por ahora abrimos Despacho para poder probar
      todo desde el mismo computador.

      Cuando tengamos usuarios, backend y Socket.io,
      el mesero permanecerá en su pantalla y el pedido
      aparecerá automáticamente en Despacho.
    */
    setPantallaCocina(true);
  };

/* ==================================================
   EL MESERO ENTREGA UN PRODUCTO A LA MESA
================================================== */

const retirarProducto = (nombreProducto) => {
  setEstadoProductos((prev) => ({
    ...prev,
    [nombreProducto]: "retirado"
  }));
};

  /* ==================================================
     CONTROL DE CAJA
  ================================================== */

  const cobrarPedido = (datosPago) => {

  const ahora = new Date();

  const numeroComprobante = String(
    ventas.length + 1
  ).padStart(4, "0");

  const nuevaVenta = {
    id: Date.now(),

    numeroComprobante,

    fecha: ahora.toLocaleDateString("es-EC"),

    hora: ahora.toLocaleTimeString("es-EC", {
      hour: "2-digit",
      minute: "2-digit"
    }),

    mesa,

    cajero: "Alex Oña",

    productos: pedido.map((item) => ({
      ...item
    })),

    total: Number(datosPago.total),

    metodoPago: datosPago.metodoPago,

    efectivoRecibido:
      datosPago.efectivoRecibido,

    cambio: datosPago.cambio,

    referencia: datosPago.referencia,

    estado: "Pagado"
  };

  setVentas((ventasAnteriores) => [
    ...ventasAnteriores,
    nuevaVenta
  ]);
  setUltimaVenta(nuevaVenta);

  /*window.alert(
    `Pago registrado correctamente.\n\n` +
    `Comprobante #${numeroComprobante}\n` +
    `Mesa ${mesa}\n` +
    `Total: $${Number(datosPago.total).toFixed(2)}\n\n` +
    `Mesa liberada.`
  );

  setPedido([]);
  setPedidoAdicional([]);
  setMesa(null);

  setPantallaCaja(false);
  setPantallaCocina(false);

  setPedidoEnviado(false);
  setEstadoPedido("nuevo");
  setEstadoProductos({});*/
};

/* ==================================================
   FINALIZAR COBRO Y LIBERAR MESA
================================================== */

const finalizarCobro = () => {

  setUltimaVenta(null);

  setPedido([]);
  setPedidoAdicional([]);

  /* LA MESA VUELVE A ESTAR DISPONIBLE */
  setEstadoMesas((prev) => ({
    ...prev,
    [mesa]: "disponible"
  }));

  /* ELIMINA LOS DATOS GUARDADOS DE LA MESA COBRADA */
  setDatosMesas((prev) => {

    const nuevosDatos = {
      ...prev
    };

    delete nuevosDatos[mesa];

    return nuevosDatos;

  });

  setMesa(null);

  setPantallaCaja(false);
  setPantallaCocina(false);

  setPedidoEnviado(false);

  setEstadoPedido("nuevo");
  setEstadoProductos({});
};
  /* ==================================================
     CONTROL DE PANTALLAS SEGÚN EL ROL
  ================================================== */

  /* LOGIN */
  if (!logueado) {
    return (
      <Login
        iniciarSesion={iniciarSesion}
      />
    );
  }

  /* ROL DESPACHO */
  if (rol === "cocina") {
    return (
      <Cocina
        mesa={mesa}
        pedido={pedido}
        estadoPedido={estadoPedido}
        setEstadoPedido={setEstadoPedido}
        estadoProductos={estadoProductos}
        setEstadoProductos={setEstadoProductos}
        cerrarSesion={cerrarSesion}
        volverMesero={() => setPantallaCocina(false)}
      />
    );
  }

  /* ROL CAJA */
  if (rol === "caja") {
  return (
    <Caja
      mesa={mesa}
      pedido={pedido}
      ventas={ventas}
      cobrarPedido={cobrarPedido}
      cerrarSesion={cerrarSesion}
      ultimaVenta={ultimaVenta}
limpiarUltimaVenta={() => setUltimaVenta(null)}
finalizarCobro={finalizarCobro}
    />
  );
}

  /* SELECCIÓN DE MESA DEL MESERO */
  if (rol === "mesero" && !mesa) {
    return (
      <AppLayout
        cerrarSesion={cerrarSesion}
      >
        <SeleccionMesa
          seleccionarMesa={seleccionarMesa}
          cerrarSesion={cerrarSesion}
          estadoMesas={estadoMesas}
        />
      </AppLayout>
    );
  }

  /*
    PANTALLA DE DESPACHO TEMPORAL.

    La usamos para probar el flujo desde
    la sesión del mesero.
  */
  if (pantallaCocina) {
    return (
      <Cocina
        pedido={pedido}
        mesa={mesa}
        estadoPedido={estadoPedido}
        setEstadoPedido={setEstadoPedido}
        estadoProductos={estadoProductos}
        setEstadoProductos={setEstadoProductos}
        cerrarSesion={cerrarSesion}
        volverMesero={() => setPantallaCocina(false)}
      />
    );
  }

  /* PANTALLA DE CAJA TEMPORAL */
  if (pantallaCaja) {
  return (
    <Caja
      mesa={mesa}
      pedido={pedido}
      ventas={ventas}
      cobrarPedido={cobrarPedido}
      cerrarSesion={cerrarSesion}
      ultimaVenta={ultimaVenta}
limpiarUltimaVenta={() => setUltimaVenta(null)}
finalizarCobro={finalizarCobro}
    />
  );
}

  /* ==================================================
     PANTALLA PRINCIPAL DEL MESERO
  ================================================== */

  return (
    <AppLayout
      cerrarSesion={cerrarSesion}
    >
      <div className="pedido-layout">

        <Menu
          productos={productos}
          agregarPedido={agregarPedido}
          mesa={mesa}
          cambiarMesa={cambiarMesa}
          cerrarSesion={cerrarSesion}
          estadoPedido={estadoPedido}
        />

        <Pedido
  pedido={pedido}
  pedidoAdicional={pedidoAdicional}

  aumentarItem={aumentarItem}
  eliminarItem={eliminarItem}
  eliminarTodo={eliminarTodo}

  aumentarAdicional={aumentarAdicional}
  disminuirAdicional={disminuirAdicional}
  eliminarAdicional={eliminarAdicional}
  enviarAdicional={enviarAdicional}

  actualizarObservacion={actualizarObservacion}
  actualizarObservacionAdicional={
    actualizarObservacionAdicional
  }

  enviarPedido={enviarPedido}
  pedidoEnviado={pedidoEnviado}

  estadoPedido={estadoPedido}
  estadoProductos={estadoProductos}

  retirarProducto={retirarProducto}

  irCaja={() => {

  setEstadoMesas((prev) => ({
    ...prev,
    [mesa]: "cuenta"
  }));

  setPantallaCaja(true);
}}
/>

      </div>
    </AppLayout>
  );
}

export default App;