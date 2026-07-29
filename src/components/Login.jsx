import { useState } from "react";

function Login({ iniciarSesion }) {
  const [rol, setRol] = useState("");

  const ingresar = () => {
    if (rol === "") {
      alert("Seleccione un rol");
      return;
    }

    iniciarSesion(rol);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <img src="/logot.png" className="login-logo" />

        <label>Usuario</label>
        <input type="text" placeholder="Ingrese su usuario" />

        <label>Contraseña</label>
        <input type="password" placeholder="Ingrese su contraseña" />

        <label>Rol</label>
        <select
          className="login-select"
          value={rol}
          onChange={(e) => setRol(e.target.value)}
        >
          <option value="">Seleccione rol</option>
          <option value="mesero">Mesero</option>
          <option value="cocina">Cocina</option>
          <option value="caja">Caja</option>
          <option value="admin">Administrador</option>
        </select>

        <button className="btn-login" onClick={ingresar}>
          Ingresar
        </button>

        <span>Sistema de pedidos</span>
      </div>
    </div>
  );
}

export default Login;