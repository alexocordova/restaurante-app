import { useState } from "react";

function Login({ iniciarSesion }) {

  // ==========================================================
  // CONFIGURACIÓN DEL BACKEND
  // ==========================================================

  // Si después creamos VITE_API_URL en el frontend,
  // se utilizará automáticamente.
  // Por ahora apunta al servidor La Santa de la red local.
  const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://192.168.1.8:3000";


  // ==========================================================
  // ESTADOS DEL FORMULARIO
  // ==========================================================

  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [cargando, setCargando] = useState(false);


  // ==========================================================
  // INICIAR SESIÓN
  // ==========================================================

  const ingresar = async (e) => {

    e.preventDefault();

    if (usuario.trim() === "") {
      alert("Ingrese su usuario");
      return;
    }

    if (contrasena === "") {
      alert("Ingrese su contraseña");
      return;
    }

    try {

      setCargando(true);

      const respuesta = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            usuario: usuario.trim(),
            password: contrasena,
          }),
        }
      );


      const resultado = await respuesta.json();


      if (!respuesta.ok || !resultado.ok) {

        alert(
          resultado.mensaje ||
          "No se pudo iniciar sesión"
        );

        return;
      }


      // ======================================================
      // GUARDAR SESIÓN REAL
      // ======================================================

      localStorage.setItem(
        "lasanta_token",
        resultado.token
      );

      localStorage.setItem(
        "lasanta_usuario",
        JSON.stringify(resultado.usuario)
      );


      // ======================================================
      // COMPATIBILIDAD CON EL APP.JSX ACTUAL
      // ======================================================
      //
      // Nuestro backend usa:
      // administrador
      //
      // El frontend actual usa:
      // admin
      //
      // Mientras actualizamos App.jsx conservamos esa
      // compatibilidad para no romper el módulo Administrador.

      const rolFrontend =
        resultado.usuario.rol === "administrador"
          ? "admin"
          : resultado.usuario.rol;


      // Los argumentos extra no dañan el App.jsx actual.
      // Más adelante App.jsx podrá recibir también
      // usuario y token directamente.

      iniciarSesion(
        rolFrontend,
        resultado.usuario,
        resultado.token
      );

    } catch (error) {

      console.error(
        "Error conectando con el servidor:",
        error
      );

      alert(
        "No se pudo conectar con el servidor La Santa"
      );

    } finally {

      setCargando(false);

    }

  };


  // ==========================================================
  // INTERFAZ
  // ==========================================================

  return (

    <div className="login-page">

      <form
        className="login-card"
        onSubmit={ingresar}
      >

        <img
          src="/logot.png"
          className="login-logo"
          alt="Restaurante La Santa"
        />


        <label>Usuario</label>

        <input
          type="text"
          placeholder="Ingrese su usuario"
          value={usuario}
          onChange={(e) =>
            setUsuario(e.target.value)
          }
          autoComplete="username"
          disabled={cargando}
        />


        <label>Contraseña</label>

        <input
          type="password"
          placeholder="Ingrese su contraseña"
          value={contrasena}
          onChange={(e) =>
            setContrasena(e.target.value)
          }
          autoComplete="current-password"
          disabled={cargando}
        />


        {/*
          Ya no pedimos seleccionar el rol.

          El rol viene directamente desde PostgreSQL
          después de validar usuario y contraseña.
        */}


        <button
          className="btn-login"
          type="submit"
          disabled={cargando}
        >

          {
            cargando
              ? "Ingresando..."
              : "Ingresar"
          }

        </button>


        <span>Sistema de pedidos</span>

      </form>

    </div>

  );

}

export default Login;
