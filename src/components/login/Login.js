import { useState, useRef, useEffect } from "react";
import logoSgcl from "../../assets/logo-sgcl.png";
import "./Login.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const STORAGE_USER_KEY = "sgcl_ultimo_usuario";

function Login({ onLoginExitoso }) {
  const usuarioGuardado = (() => {
    try {
      return localStorage.getItem(STORAGE_USER_KEY) || "";
    } catch {
      return "";
    }
  })();

  const [usuario, setUsuario] = useState(usuarioGuardado);
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [bloqMayus, setBloqMayus] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [cargando, setCargando] = useState(false);

  const usuarioRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    if (usuarioGuardado.trim()) {
      passwordRef.current?.focus();
    } else {
      usuarioRef.current?.focus();
    }
  }, [usuarioGuardado]);

  const actualizarCapsLock = (evento) => {
    if (evento && typeof evento.getModifierState === "function") {
      setBloqMayus(Boolean(evento.getModifierState("CapsLock")));
    }
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const userLimpio = usuario.trim().toLowerCase();
    const passLimpia = password.trim();

    if (!userLimpio) {
      setErrorMsg("Ingrese su nombre de usuario.");
      usuarioRef.current?.focus();
      return;
    }

    if (!passLimpia) {
      setErrorMsg("Ingrese su contraseña.");
      passwordRef.current?.focus();
      return;
    }

    try {
      setCargando(true);
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: userLimpio,
          password: passLimpia,
        }),
      });

      const datos = await res.json().catch(() => ({}));
      if (!res.ok || !datos.usuario) {
        setErrorMsg(datos.mensaje || "Usuario o contraseña incorrectos.");
        return;
      }

      try {
        localStorage.setItem(STORAGE_USER_KEY, userLimpio);
      } catch {
        // Ignorar si localStorage no está disponible
      }

      if (typeof onLoginExitoso === "function") {
        onLoginExitoso(datos.usuario);
      }
    } catch (error) {
      console.error("Error de conexión al iniciar sesión:", error);
      setErrorMsg("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="sgcl-login-page">
      <div className="sgcl-login-card">
        <div className="sgcl-login-brand">
          <div className="sgcl-login-logo-box">
            <img
              src={logoSgcl}
              alt="Logo provisional SGCL - Ciclo Librería"
              className="sgcl-login-logo"
            />
          </div>
          <h1 className="sgcl-login-title">Iniciar Sesión</h1>
          <p className="sgcl-login-subtitle">
            Ingrese sus credenciales para acceder al sistema.
          </p>
        </div>

        {errorMsg && (
          <div className="sgcl-login-alert" role="alert">
            <span className="material-symbols-outlined">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form className="sgcl-login-form" onSubmit={manejarSubmit}>
          <div className="sgcl-login-field">
            <label htmlFor="login-usuario">Usuario *</label>
            <div className="sgcl-login-input-wrap">
              <span className="material-symbols-outlined sgcl-login-input-icon">
                person
              </span>
              <input
                id="login-usuario"
                ref={usuarioRef}
                type="text"
                autoComplete="username"
                placeholder="Ej: admin"
                value={usuario}
                disabled={cargando}
                className="sgcl-login-input"
                onChange={(e) => {
                  setUsuario(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                onKeyDown={(e) => {
                  actualizarCapsLock(e);
                  if (e.key === "Enter") {
                    e.preventDefault();
                    passwordRef.current?.focus();
                  }
                }}
                onKeyUp={actualizarCapsLock}
              />
            </div>
          </div>

          <div className="sgcl-login-field">
            <label htmlFor="login-password">Contraseña *</label>
            <div className="sgcl-login-input-wrap">
              <span className="material-symbols-outlined sgcl-login-input-icon">
                lock
              </span>
              <input
                id="login-password"
                ref={passwordRef}
                type={mostrarPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Ingrese su contraseña"
                value={password}
                disabled={cargando}
                className="sgcl-login-input sgcl-login-input--password"
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                onKeyDown={actualizarCapsLock}
                onKeyUp={actualizarCapsLock}
                onFocus={actualizarCapsLock}
              />
              <button
                type="button"
                className="sgcl-login-toggle-pass"
                disabled={cargando}
                onClick={() => setMostrarPassword((prev) => !prev)}
                aria-label={
                  mostrarPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                title={
                  mostrarPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
              >
                <span className="material-symbols-outlined">
                  {mostrarPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>

            {bloqMayus && (
              <span className="sgcl-login-capslock" role="status">
                <span className="material-symbols-outlined">
                  keyboard_capslock
                </span>
                <span>Bloq Mayús activado</span>
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="sgcl-login-submit"
          >
            <span className="material-symbols-outlined">login</span>
            <span>{cargando ? "Ingresando..." : "Entrar"}</span>
          </button>
        </form>

        <div className="sgcl-login-footer">SGCL · Ciclo Librería</div>
      </div>
    </div>
  );
}

export default Login;