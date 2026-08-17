import { useEffect, useState } from "react";

import AppLayout from "./layout/AppLayout";
import Login from "./components/Login";
import SeleccionMesa from "./components/SeleccionMesa";
import Menu from "./components/Menu";
import Pedido from "./components/Pedido";
import Cocina from "./components/Cocina";
import Caja from "./components/Caja";
import Administrador from "./components/Administrador";
import PedidosActivosMesero from "./components/PedidosActivosMesero";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://192.168.1.8:3000";

function App() {
  /* ==================================================
     ESTADOS GENERALES DEL SISTEMA
  ================================================== */

  /*
    SESIÓN REAL

    El Login guarda el token y los datos del usuario
    en localStorage.

    Aquí los recuperamos para que al actualizar la página
    no se pierda inmediatamente la sesión.
  */
  const [usuarioActual, setUsuarioActual] = useState(() => {
    try {
      const usuarioGuardado =
        localStorage.getItem("lasanta_usuario");

      return usuarioGuardado
        ? JSON.parse(usuarioGuardado)
        : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () =>
      localStorage.getItem("lasanta_token") || ""
  );

  const [logueado, setLogueado] = useState(
    () =>
      Boolean(
        localStorage.getItem("lasanta_token") &&
        localStorage.getItem("lasanta_usuario")
      )
  );

  const [rol, setRol] = useState(() => {
    try {
      const usuarioGuardado =
        localStorage.getItem("lasanta_usuario");

      if (!usuarioGuardado) {
        return "";
      }

      const usuario =
        JSON.parse(usuarioGuardado);

      return usuario.rol === "administrador"
        ? "admin"
        : usuario.rol || "";
    } catch {
      return "";
    }
  });

  const [mesa, setMesa] = useState(null);

  /*
    Controla únicamente las pantallas del Mesero.

    pedido  -> pedido actual
    mesas   -> selección de mesa
    activos -> pedidos activos
  */
  const [vistaMesero, setVistaMesero] =
    useState("mesas");

  /* ==================================================
     MESAS REALES DESDE POSTGRESQL
  ================================================== */

  const [estadoMesas, setEstadoMesas] =
    useState({});

  const [idsMesas, setIdsMesas] =
    useState({});

/*GUARDA EL PEDIDO Y ESTADOS DE CADA MESA*/
const [datosMesas, setDatosMesas] = useState({});


/*
  Convierte el estado general del backend
  al formato visual que ya usa el frontend.
*/
const convertirEstadoPedidoBackend = (estado) => {

  if (estado === "en_preparacion") {
    return "preparando";
  }

  if (
    estado === "listo" ||
    estado === "entregado"
  ) {
    return "listo";
  }

  return "nuevo";
};


/*
  Convierte una línea guardada en PostgreSQL
  al formato que ya entiende el frontend.
*/
const convertirDetalleBackend = (detalle) => {

  const estadoKey =
    `detalle-${detalle.id}`;

  return {
    id: detalle.productoId,
    productoId: detalle.productoId,
    detalleId: detalle.id,
    codigoLinea: detalle.codigoLinea,
    estadoKey,

    nombre: detalle.nombreProducto,

    nombreBase:
      detalle.tipoAlmuerzo
        ? "Almuerzos"
        : detalle.nombreProducto,

    icono:
      detalle.icono || "🍽️",

    cantidad:
      Number(detalle.cantidad || 0),

    precio:
      Number(detalle.precioUnitario || 0),

    requiereCocina:
      detalle.requiereCocina !== false,

    esAdicional:
      detalle.esAdicional === true,

    observacion:
      detalle.observacion || "",

    tipoAlmuerzo:
      detalle.tipoAlmuerzo || null,

    seleccionMenu:
      detalle.tipoAlmuerzo
        ? {
            sopa:
              detalle.sopaSeleccionada || "",
            platoPrincipal:
              detalle.platoPrincipalSeleccionado || "",
            bebida:
              detalle.bebidaSeleccionada || "",
            postre:
              detalle.postreSeleccionado || ""
          }
        : undefined
  };

};


const convertirPedidoBackend = (
  pedidoServidor
) => {

  const pedidoConvertido =
    (pedidoServidor.detalles || [])
      .map(convertirDetalleBackend);

  const estados = {};

  (pedidoServidor.detalles || [])
    .forEach((detalle) => {

      estados[
        `detalle-${detalle.id}`
      ] = detalle.estado;

    });


  return {
    pedidoId:
      pedidoServidor.id,

    mesaId:
      pedidoServidor.mesaId,

    pedido:
      pedidoConvertido,

    pedidoAdicional: [],

    pedidoEnviado:
      pedidoServidor.estado !== "abierto",

    estadoPedido:
      convertirEstadoPedidoBackend(
        pedidoServidor.estado
      ),

    estadoProductos:
      estados,

    horaEnvio:
      pedidoServidor.enviadoEn
        ? new Date(
            pedidoServidor.enviadoEn
          ).toLocaleTimeString(
            "es-EC",
            {
              hour: "2-digit",
              minute: "2-digit"
            }
          )
        : "",

    enviadoEn:
      pedidoServidor.enviadoEn
        ? new Date(
            pedidoServidor.enviadoEn
          ).getTime()
        : null,

    estadoBackend:
      pedidoServidor.estado,

    cuentaSolicitadaEn:
      pedidoServidor.cuentaSolicitadaEn ||
      null
  };

};


/*
  Mesas reales de PostgreSQL.
*/
const cargarMesas = async () => {

  try {

    const respuesta = await fetch(
      `${API_URL}/api/mesas`
    );

    const resultado =
      await respuesta.json();

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(
        resultado.mensaje ||
        "No se pudieron cargar las mesas"
      );
    }

    const nuevosEstados = {};
    const nuevosIds = {};

    (resultado.datos || []).forEach(
      (mesaServidor) => {

        nuevosEstados[
          mesaServidor.numero
        ] = mesaServidor.estado;

        nuevosIds[
          mesaServidor.numero
        ] = mesaServidor.id;

      }
    );

    setEstadoMesas(nuevosEstados);
    setIdsMesas(nuevosIds);

    return resultado.datos || [];

  } catch (error) {

    console.error(
      "Error cargando mesas:",
      error
    );

    return [];

  }

};


/*
  Pedidos activos reales de PostgreSQL.
*/
const cargarPedidosActivos = async () => {

  try {

    const respuesta = await fetch(
      `${API_URL}/api/pedidos/activos`
    );

    const resultado =
      await respuesta.json();

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(
        resultado.mensaje ||
        "No se pudieron cargar los pedidos activos"
      );
    }

    const pedidosPorMesa = {};

    (resultado.datos || []).forEach(
      (pedidoServidor) => {

        pedidosPorMesa[
          pedidoServidor.mesaNumero
        ] =
          convertirPedidoBackend(
            pedidoServidor
          );

      }
    );

    setDatosMesas(
      pedidosPorMesa
    );

    return resultado.datos || [];

  } catch (error) {

    console.error(
      "Error cargando pedidos activos:",
      error
    );

    return [];

  }

};


/*
  Contador que aparece en el menú lateral del Mesero.
*/
const cantidadPedidosActivos =
  Object.values(
    estadoMesas
  ).filter(
    (estado) =>
      estado === "ocupada" ||
      estado === "cuenta"
  ).length;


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
const [historialCocina, setHistorialCocina] = useState([]);

  /* ==================================================
     PRODUCTOS REALES DESDE POSTGRESQL
  ================================================== */

  const [productos, setProductos] =
    useState([]);

  const [categorias, setCategorias] =
    useState([]);


  const normalizarProducto = (producto) => ({
    ...producto,
    precio: Number(producto.precio || 0),
    requiereCocina:
      producto.requiereCocina !== false,
    activo:
      producto.activo !== false,
    disponible:
      producto.disponible !== false
  });


  const cargarCategorias = async () => {

    try {

      const respuesta = await fetch(
        `${API_URL}/api/categorias`
      );

      const resultado =
        await respuesta.json();

      if (respuesta.ok && resultado.ok) {
        setCategorias(
          resultado.datos || []
        );
      }

    } catch (error) {

      console.error(
        "Error cargando categorías:",
        error
      );

    }

  };


  const cargarProductos = async () => {

    try {

      const respuesta = await fetch(
        `${API_URL}/api/productos`
      );

      const resultado =
        await respuesta.json();

      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudieron cargar los productos"
        );
      }

      setProductos(
        (resultado.datos || []).map(
          normalizarProducto
        )
      );

    } catch (error) {

      console.error(
        "Error cargando productos:",
        error
      );

      window.alert(
        "No se pudieron cargar los productos del servidor."
      );

    }

  };


  /* ==================================================
     MENÚ DEL DÍA
  ================================================== */

  const [menuDia, setMenuDia] = useState({
    fecha: new Date().toLocaleDateString("en-CA"),

    sopa1: "",
    sopa1Disponible: true,

    sopa2: "",
    sopa2Disponible: true,

    platoPrincipal1: "",
    platoPrincipal1Disponible: true,

    platoPrincipal2: "",
    platoPrincipal2Disponible: true,

    bebida: "",
    postre: "",

    precioCompleto: 3.5,
    precioSoloSopa: 1.5,
    precioSoloSegundo: 2.5
  });



  const normalizarMenuDia = (menu) => {

    if (!menu) {
      return {
        fecha:
          new Date().toLocaleDateString("en-CA"),

        sopa1: "",
        sopa1Disponible: true,

        sopa2: "",
        sopa2Disponible: true,

        platoPrincipal1: "",
        platoPrincipal1Disponible: true,

        platoPrincipal2: "",
        platoPrincipal2Disponible: true,

        bebida: "",
        postre: "",

        precioCompleto: 3.5,
        precioSoloSopa: 1.5,
        precioSoloSegundo: 2.5
      };
    }


    return {
      ...menu,

      fecha:
        String(menu.fecha).slice(0, 10),

      precioCompleto:
        Number(menu.precioCompleto || 0),

      precioSoloSopa:
        Number(menu.precioSoloSopa || 0),

      precioSoloSegundo:
        Number(menu.precioSoloSegundo || 0)
    };

  };


  const cargarMenuDia = async () => {

    try {

      const respuesta = await fetch(
        `${API_URL}/api/menu-diario/hoy`
      );

      const resultado =
        await respuesta.json();

      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudo cargar el menú del día"
        );
      }

      if (resultado.datos) {

        setMenuDia(
          normalizarMenuDia(
            resultado.datos
          )
        );

      }

    } catch (error) {

      console.error(
        "Error cargando menú diario:",
        error
      );

    }

  };


  /*
    Productos, categorías y menú se cargan
    desde el servidor al abrir el sistema.
  */
  useEffect(() => {

    cargarCategorias();
    cargarProductos();
    cargarMenuDia();

    const cargarSalon = async () => {

      await cargarMesas();
      await cargarPedidosActivos();

    };

    cargarSalon();

  }, []);


  /* ==================================================
     USUARIOS, CONFIGURACIÓN Y CAJA DESDE POSTGRESQL
  ================================================== */

  const [usuariosSistema, setUsuariosSistema] =
    useState([]);

  const [configuracionSistema, setConfiguracionSistema] =
    useState({
      nombreNegocio: "Restaurante La Santa",
      ruc: "",
      direccion: "Quito - Ecuador",
      telefono: "",
      correo: "",
      numeroMesas: 10,
      ivaPorcentaje: 0
    });

  const [cuentasPendientes, setCuentasPendientes] =
    useState([]);


  const cabecerasAuth = () => ({
    "Content-Type": "application/json",
    ...(token
      ? { Authorization: `Bearer ${token}` }
      : {})
  });


  const normalizarVenta = (venta) => {

    const pago = venta.pagos?.[0] || {};
    const fecha = venta.fechaVenta
      ? new Date(venta.fechaVenta)
      : new Date();

    return {
      ...venta,
      mesa: venta.mesaNumero,
      fecha: fecha.toLocaleDateString("es-EC"),
      hora: fecha.toLocaleTimeString("es-EC", {
        hour: "2-digit",
        minute: "2-digit"
      }),
      cliente: venta.cliente
        ? {
            ...venta.cliente,
            tipo:
              venta.cliente.tipo === "cliente"
                ? "datos"
                : venta.cliente.tipo
          }
        : {
            tipo: "consumidor_final",
            nombre: "CONSUMIDOR FINAL"
          },
      cajero: venta.cajero || "Caja",
      productos: (venta.productos || []).map((item) => ({
        ...item,
        precio: Number(item.precio || 0),
        cantidad: Number(item.cantidad || 0)
      })),
      total: Number(venta.total || 0),
      subtotalSinIva: Number(venta.subtotalSinIva || 0),
      ivaPorcentaje: Number(venta.ivaPorcentaje || 0),
      ivaValor: Number(venta.ivaValor || 0),
      metodoPago: pago.metodo || "",
      efectivoRecibido:
        pago.efectivoRecibido === null ||
        pago.efectivoRecibido === undefined
          ? null
          : Number(pago.efectivoRecibido),
      cambio:
        pago.cambio === null ||
        pago.cambio === undefined
          ? null
          : Number(pago.cambio),
      referencia: pago.referencia || null
    };
  };


  const cargarHistorialCocina = async () => {
    try {
      const respuesta = await fetch(
        `${API_URL}/api/pedidos/historial`
      );
      const resultado = await respuesta.json();
      if (respuesta.ok && resultado.ok) {
        setHistorialCocina(resultado.datos || []);
      }
    } catch (error) {
      console.error("Error cargando historial de Cocina:", error);
    }
  };


  const cargarVentas = async () => {
    try {
      const respuesta = await fetch(
        `${API_URL}/api/ventas`
      );
      const resultado = await respuesta.json();
      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudieron cargar las ventas");
      }
      setVentas((resultado.datos || []).map(normalizarVenta));
    } catch (error) {
      console.error("Error cargando ventas:", error);
    }
  };


  const cargarCuentasPendientes = async () => {
    try {
      const respuesta = await fetch(
        `${API_URL}/api/ventas/pendientes`
      );
      const resultado = await respuesta.json();
      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudieron cargar las cuentas");
      }

      const cuentas = (resultado.datos || []).map((cuenta) => ({
        ...cuenta,
        total: Number(cuenta.total || 0),
        pedido: (cuenta.detalles || []).map(convertirDetalleBackend)
      }));

      setCuentasPendientes(cuentas);

      /*
        Caja abre automáticamente la primera cuenta pendiente
        si todavía no tiene una seleccionada.
      */
      if (rol === "caja" && mesa === null && cuentas.length > 0) {
        const primera = cuentas[0];
        setMesa(Number(primera.mesaNumero));
        setPedido(primera.pedido);
        setPedidoEnviado(true);
        setDatosMesas((prev) => ({
          ...prev,
          [primera.mesaNumero]: {
            ...(prev[primera.mesaNumero] || {}),
            pedidoId: primera.pedidoId,
            mesaId: primera.mesaId,
            pedido: primera.pedido,
            pedidoAdicional: [],
            pedidoEnviado: true,
            estadoBackend: "cuenta_solicitada"
          }
        }));
      }

      return cuentas;
    } catch (error) {
      console.error("Error cargando cuentas pendientes:", error);
      return [];
    }
  };


  const seleccionarCuentaCaja = (cuenta) => {
    setMesa(Number(cuenta.mesaNumero));
    setPedido(cuenta.pedido || []);
    setPedidoAdicional([]);
    setPedidoEnviado(true);
    setEstadoProductos({});
  };


  const cargarUsuarios = async () => {
    if (!token || rol !== "admin") return;

    try {
      const respuesta = await fetch(
        `${API_URL}/api/usuarios`,
        { headers: cabecerasAuth() }
      );
      const resultado = await respuesta.json();
      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudieron cargar los usuarios");
      }

      setUsuariosSistema(
        (resultado.datos || []).map((usuario) => ({
          ...usuario,
          nombre: usuario.nombreCompleto,
          rol: usuario.rol === "administrador" ? "admin" : usuario.rol
        }))
      );
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    }
  };


  const cargarConfiguracion = async () => {
    try {
      const respuesta = await fetch(
        `${API_URL}/api/configuracion`
      );
      const resultado = await respuesta.json();
      if (respuesta.ok && resultado.ok && resultado.datos) {
        setConfiguracionSistema({
          ...resultado.datos,
          numeroMesas: Number(resultado.datos.numeroMesas || 10),
          ivaPorcentaje: Number(resultado.datos.ivaPorcentaje || 0)
        });
      }
    } catch (error) {
      console.error("Error cargando configuración:", error);
    }
  };

  /* ==================================================
     ADMINISTRACIÓN DE PRODUCTOS - POSTGRESQL
  ================================================== */

  const obtenerCategoriaId = (
    nombreCategoria
  ) => {

    const categoria =
      categorias.find(
        (item) =>
          item.nombre
            ?.toLowerCase() ===
          nombreCategoria
            ?.toLowerCase()
      );

    return categoria?.id || null;

  };


  const agregarProductoAdmin = async (
    nuevoProducto
  ) => {

    try {

      const categoriaId =
        obtenerCategoriaId(
          nuevoProducto.categoria
        );

      if (!categoriaId) {

        window.alert(
          `La categoría "${nuevoProducto.categoria}" ` +
          "no existe todavía en PostgreSQL."
        );

        return false;

      }


      const respuesta = await fetch(
        `${API_URL}/api/productos`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            nombre:
              nuevoProducto.nombre,
            precio:
              Number(
                nuevoProducto.precio
              ),
            icono:
              nuevoProducto.icono || "",
            categoriaId,
            requiereCocina:
              nuevoProducto.requiereCocina,
            activo: true,
            disponible: true
          })
        }
      );


      const resultado =
        await respuesta.json();


      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudo crear el producto"
        );
      }


      await cargarProductos();

      return true;

    } catch (error) {

      console.error(
        "Error creando producto:",
        error
      );

      window.alert(
        error.message ||
        "No se pudo guardar el producto."
      );

      return false;

    }

  };


  const actualizarProductoAdmin = async (
    nombreOriginal,
    datosActualizados
  ) => {

    try {

      const productoActual =
        productos.find(
          (producto) =>
            producto.nombre ===
            nombreOriginal
        );


      if (!productoActual?.id) {

        window.alert(
          "No se encontró el producto en PostgreSQL."
        );

        return false;

      }


      const categoriaId =
        obtenerCategoriaId(
          datosActualizados.categoria
        );


      if (!categoriaId) {

        window.alert(
          `La categoría "${datosActualizados.categoria}" ` +
          "no existe todavía en PostgreSQL."
        );

        return false;

      }


      const respuesta = await fetch(
        `${API_URL}/api/productos/${productoActual.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            nombre:
              datosActualizados.nombre,
            precio:
              Number(
                datosActualizados.precio
              ),
            icono:
              datosActualizados.icono || "",
            categoriaId,
            requiereCocina:
              datosActualizados.requiereCocina
          })
        }
      );


      const resultado =
        await respuesta.json();


      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudo actualizar el producto"
        );
      }


      await cargarProductos();

      return true;

    } catch (error) {

      console.error(
        "Error actualizando producto:",
        error
      );

      window.alert(
        error.message ||
        "No se pudo actualizar el producto."
      );

      return false;

    }

  };


  const cambiarDisponibilidadProducto =
    async (nombre) => {

      try {

        const producto =
          productos.find(
            (item) =>
              item.nombre === nombre
          );


        if (!producto?.id) {
          return;
        }


        const respuesta = await fetch(
          `${API_URL}/api/productos/${producto.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              disponible:
                !producto.disponible
            })
          }
        );


        const resultado =
          await respuesta.json();


        if (!respuesta.ok || !resultado.ok) {
          throw new Error(
            resultado.mensaje ||
            "No se pudo cambiar la disponibilidad"
          );
        }


        await cargarProductos();

      } catch (error) {

        console.error(
          "Error cambiando disponibilidad:",
          error
        );

        window.alert(
          error.message ||
          "No se pudo cambiar la disponibilidad."
        );

      }

    };


  const cambiarEstadoProducto =
    async (nombre) => {

      try {

        const producto =
          productos.find(
            (item) =>
              item.nombre === nombre
          );


        if (!producto?.id) {
          return;
        }


        const respuesta = await fetch(
          `${API_URL}/api/productos/${producto.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              activo:
                !producto.activo
            })
          }
        );


        const resultado =
          await respuesta.json();


        if (!respuesta.ok || !resultado.ok) {
          throw new Error(
            resultado.mensaje ||
            "No se pudo cambiar el estado"
          );
        }


        await cargarProductos();

      } catch (error) {

        console.error(
          "Error cambiando estado:",
          error
        );

        window.alert(
          error.message ||
          "No se pudo cambiar el estado del producto."
        );

      }

    };


  const guardarMenuDia = async (
    nuevoMenu
  ) => {

    try {

      const menuParaGuardar = {
        ...menuDia,
        ...nuevoMenu,

        /*
          Si cambia el nombre de una preparación,
          comienza nuevamente disponible.
        */
        sopa1Disponible:
          nuevoMenu.sopa1 !== menuDia.sopa1
            ? true
            : menuDia.sopa1Disponible,

        sopa2Disponible:
          nuevoMenu.sopa2 !== menuDia.sopa2
            ? true
            : menuDia.sopa2Disponible,

        platoPrincipal1Disponible:
          nuevoMenu.platoPrincipal1 !==
          menuDia.platoPrincipal1
            ? true
            : menuDia.platoPrincipal1Disponible,

        platoPrincipal2Disponible:
          nuevoMenu.platoPrincipal2 !==
          menuDia.platoPrincipal2
            ? true
            : menuDia.platoPrincipal2Disponible
      };


      const respuesta = await fetch(
        `${API_URL}/api/menu-diario`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify(
            menuParaGuardar
          )
        }
      );


      const resultado =
        await respuesta.json();


      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudo guardar el menú"
        );
      }


      setMenuDia(
        normalizarMenuDia(
          resultado.datos
        )
      );

      return true;

    } catch (error) {

      console.error(
        "Error guardando menú:",
        error
      );

      window.alert(
        error.message ||
        "No se pudo guardar el menú del día."
      );

      return false;

    }

  };


  /* ==================================================
     DISPONIBILIDAD DEL MENÚ DEL DÍA - POSTGRESQL
  ================================================== */

  const cambiarDisponibilidadMenuDia =
    async (campoDisponibilidad) => {

      try {

        const menuActualizado = {
          ...menuDia,

          [campoDisponibilidad]:
            !menuDia[
              campoDisponibilidad
            ]
        };


        const respuesta = await fetch(
          `${API_URL}/api/menu-diario`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify(
              menuActualizado
            )
          }
        );


        const resultado =
          await respuesta.json();


        if (!respuesta.ok || !resultado.ok) {
          throw new Error(
            resultado.mensaje ||
            "No se pudo cambiar la disponibilidad"
          );
        }


        setMenuDia(
          normalizarMenuDia(
            resultado.datos
          )
        );

      } catch (error) {

        console.error(
          "Error cambiando disponibilidad del menú:",
          error
        );

        window.alert(
          error.message ||
          "No se pudo cambiar la disponibilidad."
        );

      }

    };


  /* ==================================================
     ADMINISTRACIÓN DE USUARIOS Y CONFIGURACIÓN
  ================================================== */

  const agregarUsuarioAdmin = async (nuevoUsuario) => {
    try {
      const respuesta = await fetch(
        `${API_URL}/api/usuarios`,
        {
          method: "POST",
          headers: cabecerasAuth(),
          body: JSON.stringify({
            usuario: nuevoUsuario.usuario,
            nombreCompleto: nuevoUsuario.nombre,
            password: nuevoUsuario.clave,
            rol: nuevoUsuario.rol === "admin"
              ? "administrador"
              : nuevoUsuario.rol,
            activo: true
          })
        }
      );
      const resultado = await respuesta.json();
      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudo crear el usuario");
      }
      await cargarUsuarios();
      return true;
    } catch (error) {
      console.error("Error creando usuario:", error);
      window.alert(error.message || "No se pudo crear el usuario.");
      return false;
    }
  };


  const cambiarEstadoUsuarioAdmin = async (idUsuario) => {
    const usuario = usuariosSistema.find((item) => item.id === idUsuario);
    if (!usuario) return false;

    try {
      const respuesta = await fetch(
        `${API_URL}/api/usuarios/${idUsuario}`,
        {
          method: "PUT",
          headers: cabecerasAuth(),
          body: JSON.stringify({ activo: !usuario.activo })
        }
      );
      const resultado = await respuesta.json();
      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudo actualizar el usuario");
      }
      await cargarUsuarios();
      return true;
    } catch (error) {
      console.error("Error actualizando usuario:", error);
      window.alert(error.message || "No se pudo actualizar el usuario.");
      return false;
    }
  };




  const actualizarUsuarioAdmin = async (
    idUsuario,
    datosUsuario
  ) => {

    try {

      const respuesta = await fetch(
        `${API_URL}/api/usuarios/${idUsuario}`,
        {
          method: "PUT",
          headers: cabecerasAuth(),
          body: JSON.stringify({
            usuario: datosUsuario.usuario,
            nombreCompleto: datosUsuario.nombre,
            password: datosUsuario.clave || "",
            rol:
              datosUsuario.rol === "admin"
                ? "administrador"
                : datosUsuario.rol,
            activo: datosUsuario.activo
          })
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudo actualizar el usuario"
        );
      }

      await cargarUsuarios();
      return true;

    } catch (error) {

      console.error(
        "Error actualizando usuario:",
        error
      );

      window.alert(
        error.message ||
        "No se pudo actualizar el usuario."
      );

      return false;
    }
  };


  const desbloquearUsuarioAdmin = async (
    idUsuario
  ) => {

    try {
      const respuesta = await fetch(
        `${API_URL}/api/usuarios/${idUsuario}/desbloquear`,
        {
          method: "POST",
          headers: cabecerasAuth()
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudo desbloquear el usuario"
        );
      }

      await cargarUsuarios();
      return true;

    } catch (error) {
      console.error("Error desbloqueando usuario:", error);
      window.alert(error.message || "No se pudo desbloquear el usuario.");
      return false;
    }
  };


  const cerrarSesionUsuarioAdmin = async (
    idUsuario
  ) => {

    try {
      const respuesta = await fetch(
        `${API_URL}/api/usuarios/${idUsuario}/cerrar-sesion`,
        {
          method: "POST",
          headers: cabecerasAuth()
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.ok) {
        throw new Error(
          resultado.mensaje ||
          "No se pudo cerrar la sesión del usuario"
        );
      }

      await cargarUsuarios();
      return true;

    } catch (error) {
      console.error("Error cerrando sesión del usuario:", error);
      window.alert(error.message || "No se pudo cerrar la sesión del usuario.");
      return false;
    }
  };


  const actualizarConfiguracionAdmin = async (nuevaConfiguracion) => {
    try {
      const respuesta = await fetch(
        `${API_URL}/api/configuracion`,
        {
          method: "PUT",
          headers: cabecerasAuth(),
          body: JSON.stringify({
            ...configuracionSistema,
            ...nuevaConfiguracion,
            numeroMesas: Number(nuevaConfiguracion.numeroMesas || 10)
          })
        }
      );
      const resultado = await respuesta.json();
      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudo guardar la configuración");
      }
      setConfiguracionSistema(resultado.datos);
      await cargarMesas();
      return true;
    } catch (error) {
      console.error("Error guardando configuración:", error);
      window.alert(error.message || "No se pudo guardar la configuración.");
      return false;
    }
  };

  /* ==================================================
     VALIDAR SESIÓN GUARDADA
  ================================================== */

  useEffect(() => {

    if (!token) {
      return;
    }

    const validarSesion = async () => {

      try {

        const respuesta = await fetch(
          `${API_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );


        if (!respuesta.ok) {

          localStorage.removeItem(
            "lasanta_token"
          );

          localStorage.removeItem(
            "lasanta_usuario"
          );

          setToken("");
          setUsuarioActual(null);
          setRol("");
          setLogueado(false);

          return;
        }


        const resultado =
          await respuesta.json();


        if (resultado.ok) {

          const usuarioValidado =
            resultado.datos;

          setUsuarioActual(
            usuarioValidado
          );

          localStorage.setItem(
            "lasanta_usuario",
            JSON.stringify(
              usuarioValidado
            )
          );


          setRol(
            usuarioValidado.rol ===
              "administrador"
              ? "admin"
              : usuarioValidado.rol
          );

          setLogueado(true);

        }

      } catch (error) {

        /*
          Si temporalmente se cae la red,
          no borramos la sesión automáticamente.

          Así evitamos expulsar al usuario
          únicamente por una desconexión breve.
        */
        console.error(
          "No se pudo validar la sesión:",
          error
        );

      }

    };


    validarSesion();

  }, [token]);


  /* ==================================================
     INICIO Y CIERRE DE SESIÓN
  ================================================== */

  const iniciarSesion = (
    rolSeleccionado,
    usuarioAutenticado,
    tokenAutenticacion
  ) => {

    setRol(rolSeleccionado);

    setUsuarioActual(
      usuarioAutenticado || null
    );

    setToken(
      tokenAutenticacion || ""
    );

    setLogueado(true);


    /*
      Guardamos también desde App.jsx.

      Login.jsx ya lo hace, pero mantenerlo aquí
      asegura que App sea dueño de la sesión.
    */
    if (tokenAutenticacion) {

      localStorage.setItem(
        "lasanta_token",
        tokenAutenticacion
      );

    }


    if (usuarioAutenticado) {

      localStorage.setItem(
        "lasanta_usuario",
        JSON.stringify(
          usuarioAutenticado
        )
      );

    }


    /*
      El Mesero siempre comienza viendo el salón.
    */
    if (
      rolSeleccionado === "mesero"
    ) {
      setVistaMesero("mesas");
    }

  };

  const limpiarSesionLocal = () => {
    localStorage.removeItem("lasanta_token");
    localStorage.removeItem("lasanta_usuario");

    setToken("");
    setUsuarioActual(null);
    setLogueado(false);
    setRol("");
    setMesa(null);
    setPedido([]);
    setPedidoAdicional([]);
    setPedidoEnviado(false);
    setPantallaCocina(false);
    setPantallaCaja(false);
    setEstadoPedido("nuevo");
    setEstadoProductos({});
    setVistaMesero("mesas");
  };


  const cerrarSesion = async () => {
    const respuesta = window.confirm(
      "¿Está seguro que desea cerrar la sesión?"
    );

    if (!respuesta) {
      return;
    }

    try {
      if (token) {
        await fetch(
          `${API_URL}/api/auth/logout`,
          {
            method: "POST",
            headers: cabecerasAuth()
          }
        );
      }
    } catch (error) {
      console.error("No se pudo informar el cierre al servidor:", error);
    } finally {
      limpiarSesionLocal();
    }
  };


  /*
    Comprueba periódicamente que esta sesión siga siendo
    la sesión autorizada para el usuario.

    Si el Administrador la cierra desde otro equipo,
    el navegador vuelve automáticamente al Login.
  */
  useEffect(() => {
    if (!logueado || !token) {
      return undefined;
    }

    let activo = true;

    const comprobarSesion = async () => {
      try {
        const respuesta = await fetch(
          `${API_URL}/api/auth/me`,
          {
            headers: cabecerasAuth()
          }
        );

        if (!activo) return;

        if (!respuesta.ok) {
          limpiarSesionLocal();
          window.alert(
            "La sesión fue cerrada, venció o dejó de ser válida."
          );
        }
      } catch (error) {
        // Un corte breve de red no debe cerrar la sesión.
      }
    };

    const intervalo = setInterval(
      comprobarSesion,
      5000
    );

    comprobarSesion();

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, [logueado, token]);


  /* Cargas que no deben reiniciarse mientras se editan formularios. */
  useEffect(() => {
    if (!logueado) return;

    if (rol === "admin") {
      cargarUsuarios();
      cargarConfiguracion();
      cargarVentas();
    }

    if (rol === "caja") {
      cargarCuentasPendientes();
      cargarVentas();
    }

    if (rol === "cocina") {
      cargarHistorialCocina();
    }
  }, [logueado, rol, token]);


  /* ==================================================
     SINCRONIZACIÓN AUTOMÁTICA ENTRE DISPOSITIVOS

     Se consulta el servidor cada 2 segundos. Así Mesero,
     Cocina, Caja y Administrador reciben cambios sin F5.
  ================================================== */

  useEffect(() => {

    if (!logueado) {
      return undefined;
    }

    let activo = true;

    const sincronizar = async () => {
      if (!activo) return;

      await Promise.all([
        cargarMesas(),
        cargarPedidosActivos()
      ]);

      if (rol === "mesero") {
        await Promise.all([
          cargarProductos(),
          cargarMenuDia()
        ]);

        if (mesa !== null) {
          try {
            await refrescarPedidoMesa(mesa);
          } catch (error) {
            console.error("Error sincronizando mesa actual:", error);
          }
        }
      }

      if (rol === "cocina") {
        await Promise.all([
          cargarProductos(),
          cargarMenuDia(),
          cargarHistorialCocina()
        ]);
      }

      if (rol === "caja") {
        await Promise.all([
          cargarCuentasPendientes(),
          cargarVentas()
        ]);
      }

      if (rol === "admin") {
        await Promise.all([
          cargarVentas(),
          cargarProductos()
        ]);
      }
    };

    sincronizar();
    const intervalo = window.setInterval(
      sincronizar,
      2000
    );

    return () => {
      activo = false;
      window.clearInterval(intervalo);
    };

  }, [logueado, rol, mesa, token]);


  /* ==================================================
     CONTROL DE LA MESA
  ================================================== */

  const seleccionarMesa = async (
    numeroMesa
  ) => {

  let datosGuardados =
    datosMesas[numeroMesa];


  /*
    Si la mesa está ocupada consultamos directamente
    su pedido activo antes de mostrarlo.
  */
  if (
    estadoMesas[numeroMesa] === "ocupada" ||
    estadoMesas[numeroMesa] === "cuenta"
  ) {

    const mesaId =
      idsMesas[numeroMesa];

    if (mesaId) {

      try {

        const respuesta = await fetch(
          `${API_URL}/api/pedidos/mesa/${mesaId}`
        );

        const resultado =
          await respuesta.json();

        if (
          respuesta.ok &&
          resultado.ok &&
          resultado.datos
        ) {

          datosGuardados =
            convertirPedidoBackend(
              resultado.datos
            );

          setDatosMesas(
            (prev) => ({
              ...prev,
              [numeroMesa]:
                datosGuardados
            })
          );

        }

      } catch (error) {

        console.error(
          "Error consultando pedido de la mesa:",
          error
        );

      }

    }

  }

  setMesa(numeroMesa);

  /*
    Después de seleccionar una mesa,
    el Mesero entra directamente al pedido.
  */
  setVistaMesero("pedido");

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

 const guardarMesaActual = () => {

  /*
    Guarda el estado de la mesa sin cambiar de pantalla.

    Esto permite entrar a "Mesas" o "Pedidos Activos"
    sin perder observaciones, adicionales ni estados.
  */
  if (mesa === null) {
    return;
  }


  setDatosMesas((prev) => ({

    ...prev,

    [mesa]: {

      ...prev[mesa],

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

};


const cambiarMesa = () => {

  /*
    Botón "Cambiar mesa" del pedido.
    Guarda la mesa actual y regresa al salón.
  */
  guardarMesaActual();

  setPantallaCocina(false);

  setPantallaCaja(false);

  setMesa(null);

  setPedido([]);

  setPedidoAdicional([]);

  setPedidoEnviado(false);

  setEstadoPedido("nuevo");

  setEstadoProductos({});

  setVistaMesero("mesas");

};


/* ==================================================
   NAVEGACIÓN DEL MENÚ LATERAL DEL MESERO
================================================== */

const cambiarVistaMesero = (
  nuevaVista
) => {

  /*
    Antes de salir del pedido actual,
    conservamos todo lo que tenga la mesa.
  */
  if (
    nuevaVista === "mesas" ||
    nuevaVista === "activos"
  ) {
    guardarMesaActual();
  }


  /*
    Nuevo Pedido:
    si ya tenemos una mesa seleccionada,
    regresamos a ella.

    Si no existe una mesa actual,
    primero mostramos el salón.
  */
  if (
    nuevaVista === "pedido"
  ) {

    if (mesa === null) {
      setVistaMesero("mesas");
      return;
    }

    setVistaMesero("pedido");
    return;

  }


  setVistaMesero(
    nuevaVista
  );

};


/*
  Abre una mesa desde Pedidos Activos.
*/
const abrirMesaDesdeActivos = (
  numeroMesa
) => {

  seleccionarMesa(
    numeroMesa
  );

  setVistaMesero("pedido");

};


  /* ==================================================
     CONTROL DE PRODUCTOS DEL PEDIDO
  ================================================== */

  /* AGREGA UN PRODUCTO AL PEDIDO */
  const agregarPedido = (producto) => {

  /* NO PERMITE VENDER PRODUCTOS INACTIVOS O AGOTADOS */
  if (producto.activo === false) {
    window.alert(
      `${producto.nombre} se encuentra inactivo.`
    );
    return;
  }

  if (producto.disponible === false) {
    window.alert(
      `${producto.nombre} se encuentra AGOTADO.`
    );
    return;
  }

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
/* ==================================================
   GUARDAR DETALLE DEL PEDIDO EN POSTGRESQL
================================================== */

const guardarDetallePedidoBackend = async (
  pedidoId,
  item,
  esAdicional = false,
  indice = 0
) => {

  const esAlmuerzo =
    item.nombreBase === "Almuerzos" ||
    Boolean(item.tipoAlmuerzo);


  const codigoLinea =
    `pedido-${pedidoId}-` +
    `${Date.now()}-${indice}-` +
    `${Math.random()
      .toString(36)
      .slice(2, 8)}`;


  const seleccion =
    item.seleccionMenu || {};


  const cuerpo = {

    /*
      Un almuerzo es una preparación especial del menú
      diario y puede no tener productoId.
    */
    productoId:
      esAlmuerzo
        ? null
        : item.id || item.productoId || null,

    codigoLinea,

    nombreProducto:
      item.nombre,

    icono:
      item.icono || "🍽️",

    cantidad:
      Number(item.cantidad || 1),

    precioUnitario:
      Number(item.precio || 0),

    requiereCocina:
      item.requiereCocina !== false,

    esAdicional,

    observacion:
      item.observacion || "",

    tipoAlmuerzo:
      item.tipoAlmuerzo || null,

    menuDiarioId:
      esAlmuerzo
        ? menuDia.id || null
        : null,

    sopaSeleccionada:
      esAlmuerzo
        ? seleccion.sopa || null
        : null,

    platoPrincipalSeleccionado:
      esAlmuerzo
        ? seleccion.platoPrincipal || null
        : null,

    bebidaSeleccionada:
      esAlmuerzo
        ? seleccion.bebida || null
        : null,

    postreSeleccionado:
      esAlmuerzo
        ? seleccion.postre || null
        : null

  };


  const respuesta = await fetch(
    `${API_URL}/api/pedidos/${pedidoId}/detalles`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json"
      },
      body: JSON.stringify(cuerpo)
    }
  );


  const resultado =
    await respuesta.json();


  if (!respuesta.ok || !resultado.ok) {

    throw new Error(
      resultado.mensaje ||
      `No se pudo guardar ${item.nombre}`
    );

  }


  return resultado.datos;

};


/*
  Vuelve a consultar la mesa después de cualquier cambio
  para que React utilice exactamente lo guardado en PostgreSQL.
*/
const refrescarPedidoMesa = async (
  numeroMesa
) => {

  const mesaId =
    idsMesas[numeroMesa];


  if (!mesaId) {
    return null;
  }


  const respuesta = await fetch(
    `${API_URL}/api/pedidos/mesa/${mesaId}`
  );


  const resultado =
    await respuesta.json();


  if (
    !respuesta.ok ||
    !resultado.ok
  ) {

    throw new Error(
      resultado.mensaje ||
      "No se pudo actualizar el pedido"
    );

  }


  if (!resultado.datos) {
    return null;
  }


  const datosConvertidos =
    convertirPedidoBackend(
      resultado.datos
    );


  setDatosMesas(
    (prev) => ({
      ...prev,
      [numeroMesa]:
        datosConvertidos
    })
  );


  if (mesa === numeroMesa) {

    setPedido(
      datosConvertidos.pedido
    );

    /* No borramos adicionales locales durante la sincronización. */

    setPedidoEnviado(
      datosConvertidos.pedidoEnviado
    );

    setEstadoPedido(
      datosConvertidos.estadoPedido
    );

    setEstadoProductos(
      datosConvertidos.estadoProductos
    );

  }


  return datosConvertidos;

};


/* =========================================
   ENVIAR PEDIDO ADICIONAL A DESPACHO
========================================= */
const enviarAdicional = async () => {

  if (pedidoAdicional.length === 0) {

    window.alert(
      "No hay productos adicionales."
    );

    return;

  }


  const confirmar = window.confirm(
    "¿Desea enviar los productos adicionales?"
  );

  if (!confirmar) {
    return;
  }


  try {

    const pedidoId =
      datosMesas[mesa]?.pedidoId;


    if (!pedidoId) {

      window.alert(
        "No se encontró el pedido activo de esta mesa."
      );

      return;

    }


    /*
      Guardamos cada adicional en detalle_pedido.
      PostgreSQL decide automáticamente:
      - Cocina -> pendiente
      - Directo -> listo
    */
    for (
      let index = 0;
      index < pedidoAdicional.length;
      index += 1
    ) {

      await guardarDetallePedidoBackend(
        pedidoId,
        pedidoAdicional[index],
        true,
        index
      );

    }


    /*
      El pedido vuelve a estado enviado para que Cocina
      detecte que hay nuevas líneas pendientes.
    */
    const respuestaEnviar = await fetch(
      `${API_URL}/api/pedidos/${pedidoId}/enviar`,
      {
        method: "PUT"
      }
    );


    const resultadoEnviar =
      await respuestaEnviar.json();


    if (
      !respuestaEnviar.ok ||
      !resultadoEnviar.ok
    ) {

      throw new Error(
        resultadoEnviar.mensaje ||
        "No se pudo enviar el adicional"
      );

    }


    setPedidoAdicional([]);

    await refrescarPedidoMesa(
      mesa
    );

    await cargarMesas();

    window.alert(
      "Productos adicionales enviados correctamente."
    );


  } catch (error) {

    console.error(
      "Error enviando adicionales:",
      error
    );

    window.alert(
      error.message ||
      "No se pudieron enviar los productos adicionales."
    );

  }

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

  const enviarPedido = async () => {

    if (pedido.length === 0) {

      window.alert(
        "No se seleccionaron productos."
      );

      return;

    }


    const confirmar = window.confirm(
      "¿Está seguro de enviar el pedido?"
    );

    if (!confirmar) {
      return;
    }


    const mesaId =
      idsMesas[mesa];


    if (!mesaId) {

      window.alert(
        "No se encontró la mesa en PostgreSQL."
      );

      return;

    }


    try {

      /*
        1. Crear pedido.
        Si la mesa ya tuviera uno activo,
        el backend devuelve ese mismo pedido.
      */
      const respuestaPedido = await fetch(
        `${API_URL}/api/pedidos`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            mesaId,
            meseroId:
              usuarioActual?.id || null,
            observacionGeneral: ""
          })
        }
      );


      const resultadoPedido =
        await respuestaPedido.json();


      if (
        !respuestaPedido.ok ||
        !resultadoPedido.ok
      ) {

        throw new Error(
          resultadoPedido.mensaje ||
          "No se pudo crear el pedido"
        );

      }


      const pedidoId =
        resultadoPedido.datos.id;


      /*
        2. Guardar todos los productos seleccionados.

        Cada producto queda almacenado como fotografía
        del momento de la venta: nombre, precio,
        observación, almuerzo seleccionado, etc.
      */
      for (
        let index = 0;
        index < pedido.length;
        index += 1
      ) {

        await guardarDetallePedidoBackend(
          pedidoId,
          pedido[index],
          false,
          index
        );

      }


      /*
        3. Marcar el pedido como enviado.
      */
      const respuestaEnviar = await fetch(
        `${API_URL}/api/pedidos/${pedidoId}/enviar`,
        {
          method: "PUT"
        }
      );


      const resultadoEnviar =
        await respuestaEnviar.json();


      if (
        !respuestaEnviar.ok ||
        !resultadoEnviar.ok
      ) {

        throw new Error(
          resultadoEnviar.mensaje ||
          "No se pudo enviar el pedido"
        );

      }


      /*
        4. Volvemos a consultar PostgreSQL.
        Ya no inventamos los estados en React.
      */
      const datosActualizados =
        await refrescarPedidoMesa(
          mesa
        );


      await cargarMesas();


      const hayProductosCocina =
        datosActualizados?.pedido?.some(
          (item) =>
            item.requiereCocina !== false
        ) || false;


      if (hayProductosCocina) {

        window.alert(
          "Pedido enviado correctamente a Cocina."
        );

      } else {

        window.alert(
          "Pedido directo listo para entregar."
        );

      }


    } catch (error) {

      console.error(
        "Error enviando pedido:",
        error
      );

      window.alert(
        error.message ||
        "No se pudo enviar el pedido."
      );

    }

  };


/* ==================================================
   EL MESERO ENTREGA UN PRODUCTO A LA MESA
================================================== */

const retirarProducto = async (
  claveProducto
) => {

  const item =
    pedido.find(
      (producto) =>
        (
          producto.estadoKey ||
          producto.nombre
        ) === claveProducto
    );


  /*
    Los pedidos nuevos que vienen de PostgreSQL
    tienen detalleId.
  */
  if (item?.detalleId) {

    try {

      const respuesta = await fetch(
        `${API_URL}/api/pedidos/detalles/${item.detalleId}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            estado: "retirado"
          })
        }
      );


      const resultado =
        await respuesta.json();


      if (
        !respuesta.ok ||
        !resultado.ok
      ) {

        throw new Error(
          resultado.mensaje ||
          "No se pudo entregar el producto"
        );

      }


      await refrescarPedidoMesa(
        mesa
      );

      return;


    } catch (error) {

      console.error(
        "Error entregando producto:",
        error
      );

      window.alert(
        error.message ||
        "No se pudo registrar la entrega."
      );

      return;

    }

  }


  /*
    Compatibilidad temporal por si quedara algún pedido
    antiguo exclusivamente en memoria.
  */
  const estadosActualizados = {

    ...estadoProductos,

    [claveProducto]: "retirado"

  };


  setEstadoProductos(
    estadosActualizados
  );


  if (mesa !== null) {

    setDatosMesas((prev) => {

      const datosMesa =
        prev[mesa];

      if (!datosMesa) {
        return prev;
      }


      return {

        ...prev,

        [mesa]: {

          ...datosMesa,

          estadoProductos: {

            ...datosMesa.estadoProductos,

            [claveProducto]:
              "retirado"

          },

          ultimaActualizacion:
            Date.now()

        }

      };

    });

  }

};


/* ==================================================
   COCINA MULTI-MESA
================================================== */

/*
  Inicia únicamente los productos pendientes
  de una mesa determinada.
*/
const iniciarPreparacionMesa = async (
  numeroMesa
) => {

  const datosMesa =
    datosMesas[numeroMesa];


  if (!datosMesa) {

    window.alert(
      "No se encontró el pedido de esta mesa."
    );

    return;

  }


  /*
    Solo iniciamos productos de Cocina que todavía
    están pendientes.

    Los productos directos no pasan por Cocina.
  */
  const productosPendientes =
    (datosMesa.pedido || [])
      .filter((item) => {

        if (
          item.requiereCocina === false
        ) {
          return false;
        }


        const clave =
          item.estadoKey ||
          item.nombre;


        const estado =
          datosMesa.estadoProductos?.[
            clave
          ] || "pendiente";


        return (
          estado === "pendiente" &&
          item.detalleId
        );

      });


  if (
    productosPendientes.length === 0
  ) {

    return;

  }


  try {

    /*
      Cada línea pendiente pasa a PREPARANDO
      directamente en PostgreSQL.
    */
    for (
      const item of productosPendientes
    ) {

      const respuesta = await fetch(
        `${API_URL}/api/pedidos/detalles/${item.detalleId}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            estado: "preparando"
          })
        }
      );


      const resultado =
        await respuesta.json();


      if (
        !respuesta.ok ||
        !resultado.ok
      ) {

        throw new Error(
          resultado.mensaje ||
          `No se pudo iniciar ${item.nombre}`
        );

      }

    }


    /*
      Volvemos a consultar PostgreSQL para que
      Cocina trabaje con el estado realmente guardado.
    */
    await cargarPedidosActivos();


    /*
      Si estamos en la vista temporal abierta
      desde el Mesero, refrescamos también esa mesa.
    */
    if (
      mesa === numeroMesa
    ) {

      await refrescarPedidoMesa(
        numeroMesa
      );

    }


  } catch (error) {

    console.error(
      "Error iniciando preparación:",
      error
    );

    window.alert(
      error.message ||
      "No se pudo iniciar la preparación."
    );

  }

};


/*
  Marca un producto específico como listo
  dentro de una mesa específica.
*/
const marcarProductoListoMesa = async (
  numeroMesa,
  claveProducto
) => {

  const datosMesa =
    datosMesas[numeroMesa];


  if (!datosMesa) {

    window.alert(
      "No se encontró el pedido de esta mesa."
    );

    return;

  }


  const item =
    (datosMesa.pedido || [])
      .find(
        (producto) =>
          (
            producto.estadoKey ||
            producto.nombre
          ) === claveProducto
      );


  if (!item?.detalleId) {

    window.alert(
      "No se encontró el detalle del producto en PostgreSQL."
    );

    return;

  }


  try {

    const respuesta = await fetch(
      `${API_URL}/api/pedidos/detalles/${item.detalleId}/estado`,
      {
        method: "PUT",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          estado: "listo"
        })
      }
    );


    const resultado =
      await respuesta.json();


    if (
      !respuesta.ok ||
      !resultado.ok
    ) {

      throw new Error(
        resultado.mensaje ||
        "No se pudo marcar el producto como listo"
      );

    }


    /*
      Recargamos todos los pedidos de Cocina.
    */
    await cargarPedidosActivos();


    /*
      Compatibilidad con la prueba temporal
      Mesero -> Cocina en la misma sesión.
    */
    if (
      mesa === numeroMesa
    ) {

      await refrescarPedidoMesa(
        numeroMesa
      );

    }


  } catch (error) {

    console.error(
      "Error marcando producto listo:",
      error
    );

    window.alert(
      error.message ||
      "No se pudo marcar el producto como listo."
    );

  }

};


  /* ==================================================
     SOLICITAR CUENTA Y COBRAR - POSTGRESQL
  ================================================== */

  const solicitarCuenta = async () => {

    const pedidoId =
      datosMesas[mesa]?.pedidoId;

    if (!pedidoId) {
      window.alert("No se encontró el pedido activo de esta mesa.");
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/api/pedidos/${pedidoId}/solicitar-cuenta`,
        { method: "PUT" }
      );
      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudo solicitar la cuenta");
      }

      await Promise.all([
        cargarMesas(),
        cargarPedidosActivos()
      ]);

      window.alert(
        `Cuenta de la Mesa ${mesa} enviada a Caja.`
      );

      setMesa(null);
      setPedido([]);
      setPedidoAdicional([]);
      setPedidoEnviado(false);
      setEstadoPedido("nuevo");
      setEstadoProductos({});
      setVistaMesero("mesas");

    } catch (error) {
      console.error("Error solicitando cuenta:", error);
      window.alert(error.message || "No se pudo solicitar la cuenta.");
    }
  };


  const cobrarPedido = async (datosPago) => {

    const pedidoId =
      datosMesas[mesa]?.pedidoId ||
      cuentasPendientes.find(
        (cuenta) => Number(cuenta.mesaNumero) === Number(mesa)
      )?.pedidoId;

    if (!pedidoId) {
      window.alert("No se encontró la cuenta pendiente.");
      return false;
    }

    try {
      const clientePago =
        datosPago.cliente?.tipo === "consumidor_final"
          ? datosPago.cliente
          : {
              ...datosPago.cliente,
              tipo: "cliente",
              tipoIdentificacion:
                String(datosPago.cliente?.identificacion || "").length === 13
                  ? "ruc"
                  : "cedula"
            };

      const respuesta = await fetch(
        `${API_URL}/api/ventas/cobrar`,
        {
          method: "POST",
          headers: cabecerasAuth(),
          body: JSON.stringify({
            pedidoId,
            cajeroId: usuarioActual?.id || null,
            cliente: clientePago,
            pago: {
              metodo: datosPago.metodoPago,
              efectivoRecibido: datosPago.efectivoRecibido,
              referencia: datosPago.referencia
            }
          })
        }
      );

      const resultado = await respuesta.json();
      if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.mensaje || "No se pudo registrar el pago");
      }

      const datos = resultado.datos;
      const ventaTicket = {
        id: datos.venta.id,
        numeroComprobante: datos.venta.numeroComprobante,
        fecha: new Date(datos.venta.fechaVenta).toLocaleDateString("es-EC"),
        hora: new Date(datos.venta.fechaVenta).toLocaleTimeString("es-EC", {
          hour: "2-digit",
          minute: "2-digit"
        }),
        mesa: datos.mesaNumero,
        cajero: datos.cajero || usuarioActual?.nombreCompleto || "Caja",
        cliente: {
          ...datos.cliente,
          tipo: datos.cliente?.tipo === "cliente" ? "datos" : datos.cliente?.tipo
        },
        productos: (datos.detalles || []).map((item) => ({
          id: item.id,
          nombre: item.nombreProducto,
          icono: item.icono || "🍽️",
          cantidad: Number(item.cantidad || 0),
          precio: Number(item.precioUnitario || 0),
          esAdicional: item.esAdicional,
          observacion: item.observacion || ""
        })),
        subtotalSinIva: Number(datos.venta.subtotalSinIva || 0),
        ivaPorcentaje: Number(datos.venta.ivaPorcentaje || 0),
        ivaValor: Number(datos.venta.ivaValor || 0),
        total: Number(datos.venta.total || 0),
        metodoPago: datos.pago.metodo,
        efectivoRecibido:
          datos.pago.efectivoRecibido === null
            ? null
            : Number(datos.pago.efectivoRecibido),
        cambio:
          datos.pago.cambio === null
            ? null
            : Number(datos.pago.cambio),
        referencia: datos.pago.referencia,
        estado: "Pagado"
      };

      setUltimaVenta(ventaTicket);

      await Promise.all([
        cargarVentas(),
        cargarCuentasPendientes(),
        cargarMesas(),
        cargarPedidosActivos()
      ]);

      return true;

    } catch (error) {
      console.error("Error cobrando pedido:", error);
      window.alert(error.message || "No se pudo registrar el pago.");
      return false;
    }
  };


  const finalizarCobro = async () => {
    setUltimaVenta(null);
    setPedido([]);
    setPedidoAdicional([]);
    setMesa(null);
    setPedidoEnviado(false);
    setEstadoPedido("nuevo");
    setEstadoProductos({});

    await Promise.all([
      cargarCuentasPendientes(),
      cargarMesas(),
      cargarPedidosActivos(),
      cargarVentas()
    ]);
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

  /* ==================================================
     ROL ADMINISTRADOR
  ================================================== */

  if (rol === "admin") {
    return (
      <Administrador
        ventas={ventas}
        estadoMesas={estadoMesas}
        productos={productos}
        datosMesas={datosMesas}
        menuDia={menuDia}
        usuarios={usuariosSistema}
        configuracion={configuracionSistema}
        agregarProducto={agregarProductoAdmin}
        actualizarProducto={actualizarProductoAdmin}
        cambiarDisponibilidadProducto={
          cambiarDisponibilidadProducto
        }
        cambiarEstadoProducto={cambiarEstadoProducto}
        guardarMenuDia={guardarMenuDia}
        cambiarDisponibilidadMenuDia={
          cambiarDisponibilidadMenuDia
        }
        agregarUsuario={agregarUsuarioAdmin}
        actualizarUsuario={actualizarUsuarioAdmin}
        cambiarEstadoUsuario={cambiarEstadoUsuarioAdmin}
        desbloquearUsuario={desbloquearUsuarioAdmin}
        cerrarSesionUsuario={cerrarSesionUsuarioAdmin}
        actualizarConfiguracion={
          actualizarConfiguracionAdmin
        }
        cerrarSesion={cerrarSesion}
        usuarioActual={usuarioActual}
      />
    );
  }

  /* ROL DESPACHO */
  if (rol === "cocina") {
    return (
      <Cocina
        datosMesas={datosMesas}
        estadoMesas={estadoMesas}
        iniciarPreparacionMesa={
          iniciarPreparacionMesa
        }
        marcarProductoListoMesa={
          marcarProductoListoMesa
        }
        productos={productos}
        menuDia={menuDia}
        historialCocina={historialCocina}
        cambiarDisponibilidadProducto={
          cambiarDisponibilidadProducto
        }
        cambiarDisponibilidadMenuDia={
          cambiarDisponibilidadMenuDia
        }
        cerrarSesion={cerrarSesion}
        usuarioActual={usuarioActual}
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
      cuentasPendientes={cuentasPendientes}
      seleccionarCuenta={seleccionarCuentaCaja}
      usuarioActual={usuarioActual}
      cobrarPedido={cobrarPedido}
      cerrarSesion={cerrarSesion}
      ultimaVenta={ultimaVenta}
      limpiarUltimaVenta={() => setUltimaVenta(null)}
      finalizarCobro={finalizarCobro}
    />
  );
}

  /* ==================================================
     MESERO - PEDIDOS ACTIVOS
  ================================================== */

  if (
    rol === "mesero" &&
    vistaMesero === "activos"
  ) {

    return (

      <AppLayout
        cerrarSesion={cerrarSesion}
        vistaMesero={vistaMesero}
        cambiarVistaMesero={
          cambiarVistaMesero
        }
        mesa={mesa}
        cantidadPedidosActivos={
          cantidadPedidosActivos
        }
        usuarioActual={usuarioActual}
      >

        <PedidosActivosMesero
          estadoMesas={estadoMesas}
          datosMesas={datosMesas}
          abrirMesa={
            abrirMesaDesdeActivos
          }
          irMesas={() =>
            cambiarVistaMesero(
              "mesas"
            )
          }
        />

      </AppLayout>

    );

  }


  /* ==================================================
     MESERO - SALÓN / SELECCIÓN DE MESA
  ================================================== */

  if (
    rol === "mesero" &&
    (
      vistaMesero === "mesas" ||
      mesa === null
    )
  ) {

    return (

      <AppLayout
        cerrarSesion={cerrarSesion}
        vistaMesero="mesas"
        cambiarVistaMesero={
          cambiarVistaMesero
        }
        mesa={mesa}
        cantidadPedidosActivos={
          cantidadPedidosActivos
        }
        usuarioActual={usuarioActual}
      >

        <SeleccionMesa
          seleccionarMesa={
            seleccionarMesa
          }
          cerrarSesion={
            cerrarSesion
          }
          estadoMesas={
            estadoMesas
          }
          usuarioActual={usuarioActual}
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
        datosMesas={datosMesas}
        estadoMesas={estadoMesas}
        iniciarPreparacionMesa={
          iniciarPreparacionMesa
        }
        marcarProductoListoMesa={
          marcarProductoListoMesa
        }
        productos={productos}
        menuDia={menuDia}
        historialCocina={historialCocina}
        cambiarDisponibilidadProducto={
          cambiarDisponibilidadProducto
        }
        cambiarDisponibilidadMenuDia={
          cambiarDisponibilidadMenuDia
        }
        cerrarSesion={cerrarSesion}
        volverMesero={() =>
          setPantallaCocina(false)
        }
        usuarioActual={usuarioActual}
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
      cuentasPendientes={cuentasPendientes}
      seleccionarCuenta={seleccionarCuentaCaja}
      usuarioActual={usuarioActual}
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
      vistaMesero="pedido"
      cambiarVistaMesero={
        cambiarVistaMesero
      }
      mesa={mesa}
      cantidadPedidosActivos={
        cantidadPedidosActivos
      }
    >
      <div className="pedido-layout">

        <Menu
          productos={productos}
          agregarPedido={agregarPedido}
          mesa={mesa}
          cambiarMesa={cambiarMesa}
          cerrarSesion={cerrarSesion}
          estadoPedido={estadoPedido}
          menuDia={menuDia}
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

  irCaja={solicitarCuenta}

/>

      </div>
    </AppLayout>
  );
}

export default App;
