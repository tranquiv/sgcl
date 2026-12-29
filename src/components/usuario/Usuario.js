import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import "./Usuario.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const normalizarRol = (valor) => {
  const r = String(valor || "").trim().toLowerCase();
  if (r === "admin" || r === "dueno") return "admin";
  return "cajero";
};

function Usuario({
  usuarios = [],
  setUsuarios,
  recargarUsuarios,
  onVolver,
}) {
  const [idUsuario, setIdUsuario] = useState("");
  const [nombre, setNombre] = useState("");
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [rol, setRol] = useState("cajero");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [idOriginal, setIdOriginal] = useState("");
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo" | "editar"
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [confirmarSalida, setConfirmarSalida] = useState(false);

  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });
  const mensajeTimerRef = useRef(null);

  // FILTROS EN TIEMPO REAL
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroRol, setFiltroRol] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const idRef = useRef(null);
  const nombreRef = useRef(null);
  const usuarioRef = useRef(null);
  const passwordRef = useRef(null);
  const rolRef = useRef(null);
  const estadoRef = useRef(null);

  const formularioActivo = modo === "nuevo" || modo === "editar";

  const mostrarMensaje = useCallback((texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    mensajeTimerRef.current = setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (Array.isArray(usuarios) && usuarios.length > 0) return;

    let cancelado = false;
    const obtenerUsuarios = async () => {
      try {
        if (typeof recargarUsuarios === "function") {
          await recargarUsuarios();
          return;
        }
        const res = await fetch(`${API_URL}/api/usuarios`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelado && typeof setUsuarios === "function") {
            setUsuarios(Array.isArray(data) ? data : []);
          }
        }
      } catch (err) {
        console.error("Error al obtener usuarios:", err);
      }
    };
    obtenerUsuarios();
    return () => {
      cancelado = true;
    };
  }, [usuarios, recargarUsuarios, setUsuarios]);

  useEffect(() => {
    if (!confirmarSalida) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setConfirmarSalida(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmarSalida]);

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
    setMostrarPassword(false);
    setRol("cajero");
    setEstado("Sí");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setIdOriginal("");
    setModo("nuevo");
    setMostrarFormulario(true);
    requestAnimationFrame(() => idRef.current?.focus());
  };

  const manejarTecla = (e, siguienteRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      requestAnimationFrame(() => siguienteRef?.current?.focus());
    }
  };

  const validarTodosLosCampos = () => {
    const nuevosErrores = {};
    const idLimpio = idUsuario.trim().toUpperCase();
    const userLimpio = usuario.trim().toLowerCase();
    const passLimpia = password.trim();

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

    if (modo === "nuevo" && !passLimpia) {
      nuevosErrores.password =
        "La contraseña es obligatoria para un usuario nuevo.";
    } else if (passLimpia && passLimpia.length < 6) {
      nuevosErrores.password =
        "La contraseña debe tener al menos 6 caracteres.";
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.idUsuario) {
      requestAnimationFrame(() => idRef.current?.focus());
      return false;
    }
    if (nuevosErrores.nombre) {
      requestAnimationFrame(() => nombreRef.current?.focus());
      return false;
    }
    if (nuevosErrores.usuario) {
      requestAnimationFrame(() => usuarioRef.current?.focus());
      return false;
    }
    if (nuevosErrores.password) {
      requestAnimationFrame(() => passwordRef.current?.focus());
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
      setGuardando(true);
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
      setMostrarFormulario(false);
    } catch (error) {
      console.error("Error al guardar usuario:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const cargarUsuario = (indice, abrirForm = false) => {
    if (formularioActivo) {
      mostrarMensaje(
        "Guarde o cancele los cambios antes de seleccionar otro usuario.",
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
    setMostrarPassword(false);
    setRol(normalizarRol(u.rol));
    setEstado(u.estado === "No" ? "No" : "Sí");
    setIdOriginal(idActual);
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
    if (abrirForm) setMostrarFormulario(true);
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un usuario de la lista para editar.", "error");
      return;
    }
    setPassword("");
    setMostrarPassword(false);
    setErrores({});
    setModo("editar");
    setMostrarFormulario(true);
    requestAnimationFrame(() => nombreRef.current?.focus());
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
      setGuardando(true);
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
      setIdOriginal(actualizado.idUsuario ?? actualizado.id_usuario ?? payload.idUsuario);
      setPassword("");
      setMostrarPassword(false);
      setModo("consulta");
      setMostrarFormulario(false);
      mostrarMensaje("Usuario actualizado correctamente.", "exito");
    } catch (error) {
      console.error("Error al actualizar usuario:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const deshacer = () => {
    setErrores({});
    if (modo === "editar" && indiceActual !== -1) {
      cargarUsuario(indiceActual, false);
      return;
    }
    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setIdOriginal("");
      setModo("consulta");
      setMostrarFormulario(false);
    }
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un usuario de la lista.", "error");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      setGuardando(true);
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
    } finally {
      setGuardando(false);
    }
  };

  const salir = () => {
    if (formularioActivo) {
      setConfirmarSalida(true);
      return;
    }
    if (onVolver) onVolver();
  };

  const kpis = useMemo(() => {
    let admins = 0;
    let cajeros = 0;
    let activos = 0;
    usuarios.forEach((u) => {
      if (normalizarRol(u.rol) === "admin") admins += 1;
      else cajeros += 1;
      if (u.estado !== "No") activos += 1;
    });
    return { total: usuarios.length, admins, cajeros, activos };
  }, [usuarios]);

  const usuariosFiltrados = useMemo(() => {
    const q = busquedaTexto.trim().toLowerCase();

    return usuarios
      .map((u, indiceOriginal) => ({ u, indiceOriginal }))
      .filter(({ u }) => {
        const idFila = String(u.idUsuario ?? u.id_usuario ?? "").toLowerCase();
        const coincideTexto =
          !q ||
          idFila.includes(q) ||
          String(u.nombre || "").toLowerCase().includes(q) ||
          String(u.usuario || "").toLowerCase().includes(q);

        const coincideRol =
          filtroRol === "TODOS" || normalizarRol(u.rol) === filtroRol;

        const est = u.estado === "No" ? "No" : "Sí";
        const coincideEstado =
          filtroEstado === "TODOS" || est === filtroEstado;

        return coincideTexto && coincideRol && coincideEstado;
      });
  }, [usuarios, busquedaTexto, filtroRol, filtroEstado]);

  return (
    <div className="usuario-container">
      <div className="usuario-formulario">
        <div className="usr-header-bar">
          <div>
            <h2>Gestión de Usuarios y Roles</h2>
            <p className="usr-subtitle">
              Administración de accesos, credenciales y permisos del SGCL
            </p>
          </div>

          <div className="usr-header-actions">
            <button
              type="button"
              className="usr-btn-primary"
              onClick={nuevo}
              disabled={formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">person_add</span>
              <span>Nuevo Usuario</span>
            </button>
            <button
              type="button"
              className="usr-btn-secondary"
              onClick={editar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">edit</span>
              <span>Editar</span>
            </button>
            <button
              type="button"
              className="usr-btn-secondary"
              onClick={activarDesactivar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">toggle_on</span>
              <span>{estado === "Sí" ? "Desactivar" : "Activar"}</span>
            </button>
            <button
              type="button"
              className="usr-btn-danger"
              onClick={salir}
              disabled={guardando}
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Salir</span>
            </button>
          </div>
        </div>

        <div className="usr-kpis">
          <button
            type="button"
            className={`usr-kpi ${
              filtroRol === "TODOS" && filtroEstado === "TODOS" ? "activa" : ""
            }`}
            onClick={() => {
              setFiltroRol("TODOS");
              setFiltroEstado("TODOS");
            }}
          >
            <span>Total</span>
            <strong>{kpis.total}</strong>
          </button>
          <button
            type="button"
            className={`usr-kpi admin ${filtroRol === "admin" ? "activa" : ""}`}
            onClick={() =>
              setFiltroRol((prev) => (prev === "admin" ? "TODOS" : "admin"))
            }
          >
            <span>Admins</span>
            <strong>{kpis.admins}</strong>
          </button>
          <button
            type="button"
            className={`usr-kpi cajero ${
              filtroRol === "cajero" ? "activa" : ""
            }`}
            onClick={() =>
              setFiltroRol((prev) => (prev === "cajero" ? "TODOS" : "cajero"))
            }
          >
            <span>Cajeros</span>
            <strong>{kpis.cajeros}</strong>
          </button>
          <button
            type="button"
            className={`usr-kpi ok ${filtroEstado === "Sí" ? "activa" : ""}`}
            onClick={() =>
              setFiltroEstado((prev) => (prev === "Sí" ? "TODOS" : "Sí"))
            }
          >
            <span>Activos</span>
            <strong>{kpis.activos}</strong>
          </button>
        </div>

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        {mostrarFormulario && (
          <form
            className="usr-form-card"
            onSubmit={modo === "editar" ? actualizar : guardar}
          >
            <div className="usr-form-topbar">
              <span className="usr-modo-badge">
                {modo === "nuevo"
                  ? "NUEVO USUARIO"
                  : modo === "editar"
                  ? `EDITANDO: ${idOriginal}`
                  : `CONSULTA: ${idUsuario}`}
              </span>
              {!formularioActivo && (
                <button
                  type="button"
                  className="usr-btn-secondary"
                  onClick={() => setMostrarFormulario(false)}
                >
                  Cerrar
                </button>
              )}
            </div>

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
                  onKeyDown={(e) => manejarTecla(e, nombreRef)}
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
                  onKeyDown={(e) => manejarTecla(e, usuarioRef)}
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
                  autoComplete="username"
                  onKeyDown={(e) => manejarTecla(e, passwordRef)}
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
                <div className="usr-pass-wrapper">
                  <input
                    id="pass-usr"
                    ref={passwordRef}
                    type={mostrarPassword ? "text" : "password"}
                    maxLength={255}
                    value={password}
                    disabled={!formularioActivo}
                    autoComplete="new-password"
                    placeholder={
                      modo === "editar"
                        ? "Dejar vacío para mantener la actual"
                        : "Mínimo 6 caracteres"
                    }
                    onKeyDown={(e) => manejarTecla(e, rolRef)}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrores((prev) => ({ ...prev, password: "" }));
                    }}
                    className={errores.password ? "campo-error" : ""}
                  />
                  <button
                    type="button"
                    className="usr-pass-toggle"
                    disabled={!formularioActivo}
                    onClick={() => setMostrarPassword((prev) => !prev)}
                    title={mostrarPassword ? "Ocultar" : "Mostrar"}
                  >
                    <span className="material-symbols-outlined">
                      {mostrarPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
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

            {formularioActivo && (
              <div className="usr-form-actions">
                <button
                  type="button"
                  className="usr-btn-secondary"
                  onClick={deshacer}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="usr-btn-primary"
                  disabled={guardando}
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>
                    {guardando
                      ? "Guardando..."
                      : modo === "editar"
                      ? "Guardar Cambios"
                      : "Registrar Usuario"}
                  </span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      <div className="usuario-listado">
        <div className="listado-header">
          <div>
            <h2>Usuarios Registrados</h2>
            <p className="descripcion-listado">
              Mostrando {usuariosFiltrados.length} de {usuarios.length}{" "}
              usuarios. Clic para seleccionar; doble clic para editar.
            </p>
          </div>
        </div>

        {usuarios.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="ID, Nombre o Login"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>

            <div className="filtro-grupo">
              <label>Rol</label>
              <select
                value={filtroRol}
                onChange={(e) => setFiltroRol(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="admin">admin</option>
                <option value="cajero">cajero</option>
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Estado</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="Sí">Activos</option>
                <option value="No">Inactivos</option>
              </select>
            </div>

            <div className="filtro-acciones">
              <button
                type="button"
                onClick={() => {
                  setBusquedaTexto("");
                  setFiltroRol("TODOS");
                  setFiltroEstado("TODOS");
                }}
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {usuarios.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay usuarios registrados.</p>
          </div>
        ) : usuariosFiltrados.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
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
                {usuariosFiltrados.map(({ u, indiceOriginal }, idx) => {
                  const idFila = u.idUsuario ?? u.id_usuario ?? indiceOriginal;
                  const rolNorm = normalizarRol(u.rol);
                  const activo = u.estado !== "No";
                  return (
                    <tr
                      key={idFila}
                      onClick={() => cargarUsuario(indiceOriginal, false)}
                      onDoubleClick={() => {
                        if (!formularioActivo) {
                          cargarUsuario(indiceOriginal, true);
                          setModo("editar");
                          setIdOriginal(String(idFila));
                          requestAnimationFrame(() => nombreRef.current?.focus());
                        }
                      }}
                      className={
                        indiceActual === indiceOriginal ? "fila-seleccionada" : ""
                      }
                    >
                      <td>{idx + 1}</td>
                      <td>{idFila}</td>
                      <td>{u.nombre}</td>
                      <td>{u.usuario}</td>
                      <td>
                        <span className={`usr-rol-badge ${rolNorm}`}>
                          {rolNorm}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`usr-estado-badge ${
                            activo ? "activo" : "inactivo"
                          }`}
                        >
                          {activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {confirmarSalida && (
        <div
          className="usr-modal-backdrop"
          onClick={() => setConfirmarSalida(false)}
        >
          <div className="usr-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Salir sin guardar</h3>
            <p>
              Hay cambios en el formulario de usuario. ¿Deseás salir y
              descartarlos?
            </p>
            <div className="usr-modal-footer">
              <button
                type="button"
                className="usr-btn-secondary"
                onClick={() => setConfirmarSalida(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="usr-btn-danger"
                onClick={() => {
                  setConfirmarSalida(false);
                  if (onVolver) onVolver();
                }}
              >
                Sí, salir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Usuario;