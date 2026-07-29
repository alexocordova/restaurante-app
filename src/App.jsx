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

  const [pedido, setPedido] = useState([]);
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
    setMesa(numeroMesa);
  };

  const cambiarMesa = () => {
    setMesa(null);
  };

  /* ==================================================
     CONTROL DE PRODUCTOS DEL PEDIDO
  ================================================== */

  /* AGREGA UN PRODUCTO AL PEDIDO */
  const agregarPedido = (producto) => {
    setPedido((prevPedido) => {
      const existe = prevPedido.find(
        (item) => item.nombre === producto.nombre
      );

      /*
        Si el producto ya existe,
        aumenta su cantidad.
      */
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

      /*
        Si el producto todavía no existe,
        lo agrega con cantidad 1 y observación vacía.
      */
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
     CONTROL DE CAJA
  ================================================== */

  const cobrarPedido = () => {
    const confirmar = window.confirm(
      "¿Desea cobrar este pedido?"
    );

    if (!confirmar) {
      return;
    }

    window.alert(
      "Pago registrado. Mesa liberada."
    );

    setPedido([]);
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
      />
    );
  }

  /* ROL CAJA */
  if (rol === "caja") {
    return (
      <Caja
        mesa={mesa}
        pedido={pedido}
        cobrarPedido={cobrarPedido}
        cerrarSesion={cerrarSesion}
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
      />
    );
  }

  /* PANTALLA DE CAJA TEMPORAL */
  if (pantallaCaja) {
    return (
      <Caja
        mesa={mesa}
        pedido={pedido}
        cobrarPedido={cobrarPedido}
        cerrarSesion={cerrarSesion}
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
          aumentarItem={aumentarItem}
          eliminarItem={eliminarItem}
          eliminarTodo={eliminarTodo}
          enviarPedido={enviarPedido}
          pedidoEnviado={pedidoEnviado}
          actualizarObservacion={
            actualizarObservacion
          }
          estadoPedido={estadoPedido}
          estadoProductos={estadoProductos}
          irCaja={() =>
            setPantallaCaja(true)
          }
        />

      </div>
    </AppLayout>
  );
}

export default App;