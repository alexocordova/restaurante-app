import Sidebar from "./Sidebar";

function AppLayout({ children, cerrarSesion }) {
  return (
    <div className="app-layout">

      <Sidebar cerrarSesion={cerrarSesion} />

      <main className="app-contenido">
        {children}
      </main>

    </div>
  );
}

export default AppLayout;