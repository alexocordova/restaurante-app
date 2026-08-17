import Sidebar from "./Sidebar";

function AppLayout({
  children,
  cerrarSesion,
  vistaMesero,
  cambiarVistaMesero,
  mesa,
  cantidadPedidosActivos,
  usuarioActual
}) {

  return (

    <div className="app-layout">


      <Sidebar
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
      />


      <main className="app-contenido">
        {children}
      </main>


    </div>

  );

}

export default AppLayout;
