import { useState, useRef, useEffect } from "react";
import "./Usuario.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const normalizarRol = (valor) => {
  const r = String(valor || "").trim().toLowerCase();
  if (r === "admin" || r === "dueno") return "admin";
  return "cajero";
};

function Usuario({ usuarios = [], setUsuarios, onVolver }) {
  const [idUsuario, setIdUsuario] = useState("");
  const [nombre, setNombre] = useState("");
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("cajero");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [idOriginal, setIdOriginal] = useState("");
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo" | "editar"
  const [errores, setErrores] = useState({});
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const idRef = useRef(null);
  const nombreRef = useRef(null);
  const usuarioRef = useRef(null);
  const passwordRef = useRef(null);
  const rolRef = useRef(null);
  const estadoRef = useRef(null);

  const formularioActivo = modo === "nuevo" || modo === "editar";

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  useEffect(() => {
    const obtenerUsuarios = async () => {
      try {
        const res = await fetch(`${API_URL}/api/usuarios`);
        if (res.ok) {
          const data = await res.json();
          if (typeof setUsuarios === "function") {
            setUsuarios(Array.isArray(data) ? data : []);
          }
        }
      } catch (err) {
        console.error("Error al obtener usuarios:", err);
      }
    };
    obtenerUsuarios();
  }, [setUsuarios]);

  const idExiste = (valor, excluirIndice = -1) =>
    usuarios.some(
      (u, idx) =>
        idx !== excluirIndice &&
        String(u.idUsuario ?? u.id_usuario ?? "")
          .toUpperCase()
          .trim() === String(valor || "").toUpperCase().trim()
    );

  const usuarioLoginExiste = (valor, excluirIndice = -1) =>
    usuarios.some(
      (u, idx) =>
        idx !== excluirIndice &&
        String(u.usuario || "").toLowerCase().trim() ===
          String(valor || "").toLowerCase().trim()
    );

  const limpiarFormulario = () => {
    setIdUsuario("");
    setNombre("");
    setUsuario("");
    setPassword("");
    setRol("cajero");
    setEstado("Sí");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setIdOriginal("");
    setModo("nuevo");
    setTimeout(() => idRef.current?.focus(), 100);
  };

  const validarTodosLosCampos = () => {
    const nuevosErrores = {};
    const idLimpio = idUsuario.trim().toUpperCase();
    const userLimpio = usuario.trim().toLowerCase();

    if (!idLimpio) {
      nuevosErrores.idUsuario = "El ID de usuario es obligatorio.";
    } else if (idLimpio.length > 20) {
      nuevosErrores.idUsuario = "Máximo 20 caracteres.";
    } else if (idExiste(idLimpio, indiceActual)) {
      nuevosErrores.idUsuario = `El ID "${idLimpio}" ya está registrado.`;
    }

    if (!nombre.trim()) {
      nuevosErrores.nombre = "El nombre es obligatorio.";
    }

    if (!userLimpio) {
      nuevosErrores.usuario = "El nombre de usuario es obligatorio.";
    } else if (usuarioLoginExiste(userLimpio, indiceActual)) {
      nuevosErrores.usuario = `El usuario "${userLimpio}" ya está en uso.`;
    }

    if (modo === "nuevo" && !password.trim()) {
      nuevosErrores.password = "La contraseña es obligatoria para un usuario nuevo.";
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.idUsuario) {
      setTimeout(() => idRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.nombre) {
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.usuario) {
      setTimeout(() => usuarioRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.password) {
      setTimeout(() => passwordRef.current?.focus(), 0);
      return false;
    }

    return true;
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const payload = {
      idUsuario: idUsuario.trim().toUpperCase(),
      nombre: nombre.trim(),
      usuario: usuario.trim().toLowerCase(),
      password: password.trim(),
      rol: normalizarRol(rol),
      estado,
    };

    try {
      const res = await fetch(`${API_URL}/api/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(
          datos.mensaje || "No se pudo registrar el usuario.",
          "error"
        );
        return;
      }

      const creado = datos.usuario || {
        idUsuario: payload.idUsuario,
        nombre: payload.nombre,
        usuario: payload.usuario,
        rol: payload.rol,
        estado: payload.estado,
      };

      setUsuarios((prev) => [...prev, creado]);
      mostrarMensaje("Usuario registrado correctamente.", "exito");
      limpiarFormulario();
      setIndiceActual(-1);
      setIdOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error("Error al guardar usuario:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const cargarUsuario = (indice) => {
    if (formularioActivo) {
      mostrarMensaje(
        "Guarde o deshaga los cambios antes de seleccionar otro usuario.",
        "error"
      );
      return;
    }
    if (indice < 0 || indice >= usuarios.length) return;

    const u = usuarios[indice];
    const idActual = String(u.idUsuario ?? u.id_usuario ?? "");
    setIdUsuario(idActual);
    setNombre(u.nombre || "");
    setUsuario(u.usuario || "");
    setPassword("");
    setRol(normalizarRol(u.rol));
    setEstado(u.estado === "No" ? "No" : "Sí");
    setIdOriginal(idActual);
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un usuario de la lista para editar.", "error");
      return;
    }
    setPassword("");
    setErrores({});
    setModo("editar");
    setTimeout(() => nombreRef.current?.focus(), 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const payload = {
      idUsuario: idUsuario.trim().toUpperCase(),
      nombre: nombre.trim(),
      usuario: usuario.trim().toLowerCase(),
      rol: normalizarRol(rol),
      estado,
    };
    if (password.trim()) {
      payload.password = password.trim();
    }

    try {
      const res = await fetch(
        `${API_URL}/api/usuarios/${encodeURIComponent(idOriginal)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(
          datos.mensaje || "No se pudo actualizar el usuario.",
          "error"
        );
        return;
      }

      const actualizado = datos.usuario || {
        idUsuario: payload.idUsuario,
        nombre: payload.nombre,
        usuario: payload.usuario,
        rol: payload.rol,
        estado: payload.estado,
      };

      setUsuarios((prev) =>
        prev.map((u, idx) => (idx === indiceActual ? actualizado : u))
      );
      setIdOriginal(actualizado.idUsuario);
      setPassword("");
      setModo("consulta");
      mostrarMensaje("Usuario actualizado correctamente.", "exito");
    } catch (error) {
      console.error("Error al actualizar usuario:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const deshacer = () => {
    setErrores({});
    if (modo === "editar" && indiceActual !== -1) {
      cargarUsuario(indiceActual);
      return;
    }
    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setIdOriginal("");
      setModo("consulta");
      return;
    }
    mostrarMensaje("No hay cambios pendientes para deshacer.", "error");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un usuario de la lista.", "error");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const res = await fetch(
        `${API_URL}/api/usuarios/${encodeURIComponent(idOriginal)}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(
          datos.mensaje || "No se pudo cambiar el estado del usuario.",
          "error"
        );
        return;
      }

      setUsuarios((prev) =>
        prev.map((u, idx) =>
          idx === indiceActual ? { ...u, estado: nuevoEstado } : u
        )
      );
      setEstado(nuevoEstado);
      mostrarMensaje(
        nuevoEstado === "Sí"
          ? "Usuario activado correctamente."
          : "Usuario desactivado correctamente.",
        "exito"
      );
    } catch (error) {
      console.error("Error al cambiar estado:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );
      if (!confirmar) return;
    }
    if (onVolver) onVolver();
  };

  return (
    <div className="familia-container">
      <div className="familia-formulario">
        <h2>Gestión de Usuarios y Roles</h2>

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        <form onSubmit={modo === "editar" ? actualizar : guardar}>
          <div className="campos-grid">
            <div className="campo">
              <label htmlFor="id-usr">ID Usuario *</label>
              <input
                id="id-usr"
                ref={idRef}
                type="text"
                maxLength={20}
                value={idUsuario}
                disabled={!formularioActivo}
                placeholder="Ej: USR001"
                onChange={(e) => {
                  setIdUsuario(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "")
                  );
                  setErrores((prev) => ({ ...prev, idUsuario: "" }));
                }}
                className={errores.idUsuario ? "campo-error" : ""}
              />
              {formularioActivo && errores.idUsuario && (
                <small className="error">⚠ {errores.idUsuario}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="nombre-usr">Nombre *</label>
              <input
                id="nombre-usr"
                ref={nombreRef}
                type="text"
                maxLength={100}
                value={nombre}
                disabled={!formularioActivo}
                placeholder="Ej: Francisco Ocampos"
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                className={errores.nombre ? "campo-error" : ""}
              />
              {formularioActivo && errores.nombre && (
                <small className="error">⚠ {errores.nombre}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="login-usr">Usuario (Login) *</label>
              <input
                id="login-usr"
                ref={usuarioRef}
                type="text"
                maxLength={50}
                value={usuario}
                disabled={!formularioActivo}
                placeholder="Ej: focampos"
                onChange={(e) => {
                  setUsuario(e.target.value.replace(/\s+/g, "").toLowerCase());
                  setErrores((prev) => ({ ...prev, usuario: "" }));
                }}
                className={errores.usuario ? "campo-error" : ""}
              />
              {formularioActivo && errores.usuario && (
                <small className="error">⚠ {errores.usuario}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="pass-usr">
                {modo === "editar"
                  ? "Nueva Contraseña (opcional)"
                  : "Contraseña *"}
              </label>
              <input
                id="pass-usr"
                ref={passwordRef}
                type="password"
                maxLength={255}
                value={password}
                disabled={!formularioActivo}
                placeholder={
                  modo === "editar"
                    ? "Dejar vacío para mantener la actual"
                    : "Ingrese una contraseña"
                }
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrores((prev) => ({ ...prev, password: "" }));
                }}
                className={errores.password ? "campo-error" : ""}
              />
              {formularioActivo && errores.password && (
                <small className="error">⚠ {errores.password}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="rol-usr">Rol *</label>
              <select
                id="rol-usr"
                ref={rolRef}
                value={rol}
                disabled={!formularioActivo}
                onChange={(e) => setRol(e.target.value)}
              >
                <option value="cajero">cajero</option>
                <option value="admin">admin</option>
              </select>
            </div>

            <div className="campo">
              <label htmlFor="estado-usr">Estado</label>
              <select
                id="estado-usr"
                ref={estadoRef}
                value={estado}
                disabled={!formularioActivo}
                onChange={(e) => setEstado(e.target.value)}
              >
                <option value="Sí">Sí (Activo)</option>
                <option value="No">No (Inactivo)</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      <div className="botones-operacion">
        <button type="button" onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">person_add</span> Nuevo
        </button>
        <button
          type="button"
          onClick={modo === "editar" ? actualizar : guardar}
          disabled={!formularioActivo}
        >
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button
          type="button"
          onClick={editar}
          disabled={indiceActual === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button
          type="button"
          onClick={activarDesactivar}
          disabled={indiceActual === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">toggle_on</span> Activar /
          Desactivar
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      <div className="familia-listado">
        <div className="listado-header">
          <div>
            <h2>Usuarios Registrados</h2>
            <p className="descripcion-listado">
              Seleccione un usuario para consultar, editar o cambiar su estado.
            </p>
          </div>
        </div>

        {usuarios.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay usuarios registrados.</p>
          </div>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u, idx) => {
                  const idFila = u.idUsuario ?? u.id_usuario ?? idx;
                  return (
                    <tr
                      key={idFila}
                      onClick={() => cargarUsuario(idx)}
                      className={indiceActual === idx ? "fila-seleccionada" : ""}
                    >
                      <td>{idx + 1}</td>
                      <td>{idFila}</td>
                      <td>{u.nombre}</td>
                      <td>{u.usuario}</td>
                      <td>{normalizarRol(u.rol)}</td>
                      <td>{u.estado}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Usuario;