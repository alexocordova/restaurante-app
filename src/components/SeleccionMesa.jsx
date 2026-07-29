function SeleccionMesa({seleccionarMesa,cerrarSesion }) {
  return (
    <div className="container">
      <div className="barra-superiorM">
  <span className="usuario">
    👤 Alex Oña </span>
  <div className="barra-botones">
     <button
     className="btn-salir"
     onClick={cerrarSesion}
    >
      🚪 Cerrar Sesión
    </button>
  </div>
</div>
      <h1>🍽️ Seleccionar Mesa</h1>
      <h3>Seleccione una mesa</h3>

      <div className="menu-grid">
        <button onClick={() => seleccionarMesa(1)}>Mesa 1</button>
        <button onClick={() => seleccionarMesa(2)}>Mesa 2</button>
        <button onClick={() => seleccionarMesa(3)}>Mesa 3</button>
        <button onClick={() => seleccionarMesa(4)}>Mesa 4</button>
        <button onClick={() => seleccionarMesa(5)}>Mesa 5</button>
        <button onClick={() => seleccionarMesa(6)}>Mesa 6</button>
        <button onClick={() => seleccionarMesa(7)}>Mesa 7</button>
        <button onClick={() => seleccionarMesa(8)}>Mesa 8</button>
        <button onClick={() => seleccionarMesa(9)}>Mesa 9</button>
      </div>
    </div>
  );
}

export default SeleccionMesa;