import { useState } from "react";
import AppLayout from "./layout/AppLayout";
import Login from "./components/Login";
import SeleccionMesa from "./components/SeleccionMesa";
import Menu from "./components/Menu";
import Pedido from "./components/Pedido";
import Cocina from "./components/Cocina";
import Caja from "./components/Caja"


function App() {
  const [logueado, setLogueado] = useState(false);
  const [rol, setRol] = useState("");
  const [mesa, setMesa] = useState(null);
  const [pedido, setPedido] = useState([]);
  const [pedidoEnviado, setPedidoEnviado] = useState(false);
  const [pantallaCocina, setPantallaCocina] = useState(false);
  const [pantallaCaja, setPantallaCaja] = useState(false);
  const [estadoPedido, setEstadoPedido] = useState("Pendiente");




  const productos = [
    { nombre: "Desayuno", precio: 3.00, icono: "☕️" },
    { nombre: "D.Continen", precio: 3.50, icono: "🍚" },
    { nombre: "Encebollado", precio: 3.00, icono: "🥘" },
    { nombre: "Almuerzos", precio: 3.50, icono: "🍽️" },
    { nombre: "Hamburguesa", precio: 8, icono: "🍔" },
    { nombre: "Pizza", precio: 10.00, icono: "🍕" },
    { nombre: "Churrasco", precio: 5.80, icono: "🍖" },
    { nombre: "Postre", precio: 3, icono: "🍰" },
    { nombre: "Jugo", precio: 3, icono: "🧃" }
  ];

  const iniciarSesion = (rolSeleccionado) => {
  setRol(rolSeleccionado);
  setLogueado(true);
};

  const seleccionarMesa = (numeroMesa) => {
    setMesa(numeroMesa);
  };

  /*CAMBIAR MESA*/
const cambiarMesa = () => {
  setMesa(null);
};
const cerrarSesion = () => {

  const respuesta = window.confirm(
    "¿Está seguro que desea cerrar la sesión?"
  );

  if (respuesta) {
    setLogueado(false);
    setRol("");
    setMesa(null);
    setPedido([]);
    setPedidoEnviado(false);
    setPantallaCocina(false);
    setPantallaCaja(false);
    setEstadoPedido("Pendiente");
  }
};
  const agregarPedido = (producto) => {
    setPedido((prevPedido) => {
      const existe = prevPedido.find((item) => item.nombre === producto.nombre);

      if (existe) {
        return prevPedido.map((item) =>
          item.nombre === producto.nombre
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }

      return [...prevPedido, { ...producto, cantidad: 1 }];
    });
  };

  const eliminarItem = (nombre) => {
    setPedido((prevPedido) =>
      prevPedido
        .map((item) =>
          item.nombre === nombre
            ? { ...item, cantidad: item.cantidad - 1 }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

/*AUMENTAR UNA UNIDAD*/
const aumentarItem = (nombre) => {
  setPedido((prevPedido) =>
    prevPedido.map((item) =>
      item.nombre === nombre
        ? { ...item, cantidad: item.cantidad + 1 }
        : item
    )
  );
};
  const eliminarTodo = (nombre) => {
    setPedido((prevPedido) =>
      prevPedido.filter((item) => item.nombre !== nombre)
    );
  };
/*Envio del pedido a cocina*/
const enviarPedido = () => {
  if (pedido.length === 0) {
    alert("no se selecciono Pedidos");
    return;
  }

  const confirmar = window.confirm("¿SEGURO DE ENVIAR EL PEDIDO?");

  if (confirmar) {
    setPedidoEnviado(true);
    setEstadoPedido("Pendiente");
    setPantallaCocina(true);
  }
};

/*COBRAR PEDIDO*/
const cobrarPedido = () => {
  const confirmar = window.confirm("¿Desea cobrar este pedido?");

  if (confirmar) {
    alert("Pago registrado. Mesa liberada.");
    setPedido([]);
    setMesa(null);
    setPantallaCaja(false);
    setPantallaCocina(false);
    setPedidoEnviado(false);
  }
};
  if (!logueado) {
    return <Login iniciarSesion={iniciarSesion} />;
  }
  if (rol === "cocina") {
  return (
    <Cocina
  mesa={mesa}
  pedido={pedido}
  volverMenu={() => setPantallaCocina(false)}
  setEstadoPedido={setEstadoPedido}
  cerrarSesion={cerrarSesion}
/>
  );
}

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

 if (rol === "mesero" && !mesa) {
  return (
    <AppLayout cerrarSesion={cerrarSesion}>
    <SeleccionMesa
      seleccionarMesa={seleccionarMesa}
      cerrarSesion={cerrarSesion}
    />
    </AppLayout>
  );
}

if (pantallaCocina) {
  return (
    <Cocina
  pedido={pedido}
  mesa={mesa}
  estadoPedido={estadoPedido}
  setEstadoPedido={setEstadoPedido}
  cerrarSesion={cerrarSesion}
/>
  );
}

 if (pantallaCaja) {
  return (
    <Caja
      mesa={mesa}
      pedido={pedido}
      cobrarPedido={cobrarPedido}
    />
  );
}

  return (
    <AppLayout cerrarSesion={cerrarSesion}>
    <div className="pedido-layout">
     

      <Menu productos={productos}
      agregarPedido={agregarPedido} 
      mesa={mesa} 
      cambiarMesa={cambiarMesa} 
      cerrarSesion={cerrarSesion}
      estadoPedido={estadoPedido}/>

      <Pedido
        pedido={pedido}
        aumentarItem={aumentarItem}
        eliminarItem={eliminarItem}
        eliminarTodo={eliminarTodo}
        enviarPedido={enviarPedido}
        pedidoEnviado={pedidoEnviado}
        irCaja={() => setPantallaCaja(true)}
        
        
      />
      
    </div>
    </AppLayout>
  );
}

export default App;