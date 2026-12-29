import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import "./Familia.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Familia({
  familias = [],
  setFamilias,
  recargarFamilias,
  onVolver,
}) {
  // =====================================================
  // DATOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo" | "editar"
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [confirmarSalida, setConfirmarSalida] = useState(false);

  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });
  const mensajeTimerRef = useRef(null);

  // FILTROS EN TIEMPO REAL
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  // =====================================================
  // REFERENCIAS
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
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

  // Carga inicial solo si aún no hay familias en el padre
  useEffect(() => {
    if (Array.isArray(familias) && familias.length > 0) return;

    let cancelado = false;
    const obtenerFamilias = async () => {
      try {
        if (typeof recargarFamilias === "function") {
          await recargarFamilias();
          return;
        }
        const res = await fetch(`${API_URL}/api/familias`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelado && typeof setFamilias === "function") {
            setFamilias(Array.isArray(data) ? data : []);
          }
        }
      } catch (err) {
        console.error("Error al obtener familias:", err);
      }
    };
    obtenerFamilias();
    return () => {
      cancelado = true;
    };
  }, [familias, recargarFamilias, setFamilias]);

  useEffect(() => {
    if (!confirmarSalida) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setConfirmarSalida(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmarSalida]);

  // =====================================================
  // VALIDACIONES
  // =====================================================
  const codigoExiste = (valor, excluirIndice = -1) => {
    const objetivo = String(valor || "").toUpperCase().trim();
    return familias.some(
      (fam, index) =>
        index !== excluirIndice &&
        String(fam.codigo || "").toUpperCase().trim() === objetivo
    );
  };

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarTodosLosCampos = () => {
    const nuevosErrores = {};
    const codigoLimpio = codigo.trim().toUpperCase();

    if (!codigoLimpio) {
      nuevosErrores.codigo = "El código de la familia es obligatorio.";
    } else if (codigoExiste(codigoLimpio, indiceActual)) {
      nuevosErrores.codigo = `El código "${codigoLimpio}" ya se encuentra registrado.`;
    }

    if (!nombre.trim()) {
      nuevosErrores.nombre = "El nombre de la familia es obligatorio.";
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.codigo) {
      requestAnimationFrame(() => codigoRef.current?.focus());
      return false;
    }
    if (nuevosErrores.nombre) {
      requestAnimationFrame(() => nombreRef.current?.focus());
      return false;
    }
    return true;
  };

  const manejarTecla = (e, siguienteRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      requestAnimationFrame(() => siguienteRef?.current?.focus());
    }
  };

  // =====================================================
  // OPERACIONES CRUD
  // =====================================================
  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setEstado("Sí");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");
    setMostrarFormulario(true);
    requestAnimationFrame(() => codigoRef.current?.focus());
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const nuevaFamilia = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      estado,
    };

    try {
      setGuardando(true);
      const respuesta = await fetch(`${API_URL}/api/familias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaFamilia),
      });

      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al registrar la familia.",
          "error"
        );
        return;
      }

      setFamilias((prev) => [...prev, datos.familia || nuevaFamilia]);
      mostrarMensaje("Familia registrada correctamente.", "exito");
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      setMostrarFormulario(false);
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const cargarFamilia = (indice, abrirForm = false) => {
    if (formularioActivo) {
      mostrarMensaje(
        "Debe guardar o cancelar los cambios antes de seleccionar otro registro.",
        "error"
      );
      return;
    }
    if (indice < 0 || indice >= familias.length) return;

    const fam = familias[indice];
    setCodigo(String(fam.codigo || ""));
    setNombre(fam.nombre || "");
    setEstado(fam.estado || "Sí");

    setCodigoOriginal(fam.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
    if (abrirForm) setMostrarFormulario(true);
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione una familia para editar.", "error");
      return;
    }
    setCodigoOriginal(familias[indiceActual].codigo);
    setErrores({});
    setModo("editar");
    setMostrarFormulario(true);
    requestAnimationFrame(() => codigoRef.current?.focus());
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const familiaActualizada = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      estado,
    };

    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/familias/${encodeURIComponent(codigoOriginal)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(familiaActualizada),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al actualizar la familia.",
          "error"
        );
        return;
      }

      const familiaModificada = datos.familia || familiaActualizada;
      setFamilias((prev) =>
        prev.map((fam, index) =>
          index === indiceActual ? familiaModificada : fam
        )
      );

      setCodigoOriginal(familiaModificada.codigo);
      setModo("consulta");
      setMostrarFormulario(false);
      setErrores({});
      mostrarMensaje("Familia actualizada correctamente.", "exito");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const deshacer = () => {
    setErrores({});
    if (modo === "editar" && indiceActual !== -1) {
      cargarFamilia(indiceActual, false);
      return;
    }
    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      setMostrarFormulario(false);
    }
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      mostrarMensaje("Debe seleccionar una familia de la lista.", "error");
      return;
    }
    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/familias/${encodeURIComponent(codigoOriginal)}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al cambiar el estado.",
          "error"
        );
        return;
      }

      setFamilias((prev) =>
        prev.map((fam, index) =>
          index === indiceActual ? { ...fam, estado: nuevoEstado } : fam
        )
      );
      setEstado(nuevoEstado);
      mostrarMensaje(
        nuevoEstado === "Sí"
          ? "Familia activada correctamente."
          : "Familia desactivada correctamente.",
        "exito"
      );
    } catch (error) {
      console.error(error);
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

  // =====================================================
  // KPIs Y FILTRADO
  // =====================================================
  const kpis = useMemo(() => {
    let activos = 0;
    let inactivos = 0;
    familias.forEach((f) => {
      if (f.estado === "No") inactivos += 1;
      else activos += 1;
    });
    return { total: familias.length, activos, inactivos };
  }, [familias]);

  const familiasFiltradas = useMemo(() => {
    const q = busquedaTexto.trim().toLowerCase();

    return familias
      .map((fam, indiceOriginal) => ({ fam, indiceOriginal }))
      .filter(({ fam }) => {
        const coincideTexto =
          !q ||
          String(fam.codigo || "").toLowerCase().includes(q) ||
          String(fam.nombre || "").toLowerCase().includes(q);

        const coincideEstado =
          filtroEstado === "TODOS" || String(fam.estado || "") === filtroEstado;

        return coincideTexto && coincideEstado;
      });
  }, [familias, busquedaTexto, filtroEstado]);

  return (
    <div className="familia-container">
      {/* CABECERA + KPIs */}
      <div className="familia-formulario">
        <div className="fam-header-bar">
          <div>
            <h2>Gestión de Familias</h2>
            <p className="fam-subtitle">
              Agrupación general del catálogo de productos
            </p>
          </div>

          <div className="fam-header-actions">
            <button
              type="button"
              className="fam-btn-primary"
              onClick={nuevo}
              disabled={formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">add_circle</span>
              <span>Nueva Familia</span>
            </button>
            <button
              type="button"
              className="fam-btn-secondary"
              onClick={editar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">edit</span>
              <span>Editar</span>
            </button>
            <button
              type="button"
              className="fam-btn-secondary"
              onClick={activarDesactivar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">toggle_on</span>
              <span>{estado === "Sí" ? "Desactivar" : "Activar"}</span>
            </button>
            <button
              type="button"
              className="fam-btn-secondary"
              onClick={() => window.print()}
              disabled={formularioActivo}
            >
              <span className="material-symbols-outlined">print</span>
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              className="fam-btn-danger"
              onClick={salir}
              disabled={guardando}
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Salir</span>
            </button>
          </div>
        </div>

        <div className="fam-kpis">
          <button
            type="button"
            className={`fam-kpi ${filtroEstado === "TODOS" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("TODOS")}
          >
            <span>Total</span>
            <strong>{kpis.total}</strong>
          </button>
          <button
            type="button"
            className={`fam-kpi ok ${filtroEstado === "Sí" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("Sí")}
          >
            <span>Activas</span>
            <strong>{kpis.activos}</strong>
          </button>
          <button
            type="button"
            className={`fam-kpi off ${filtroEstado === "No" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("No")}
          >
            <span>Inactivas</span>
            <strong>{kpis.inactivos}</strong>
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

        {/* FORMULARIO COLAPSABLE */}
        {mostrarFormulario && (
          <form
            className="fam-form-card"
            onSubmit={modo === "editar" ? actualizar : guardar}
          >
            <div className="fam-form-topbar">
              <span className="fam-modo-badge">
                {modo === "nuevo"
                  ? "NUEVA FAMILIA"
                  : modo === "editar"
                  ? `EDITANDO: ${codigoOriginal}`
                  : `CONSULTA: ${codigo}`}
              </span>
              {!formularioActivo && (
                <button
                  type="button"
                  className="fam-btn-secondary"
                  onClick={() => setMostrarFormulario(false)}
                >
                  Cerrar
                </button>
              )}
            </div>

            <div className="campos-grid">
              <div className="campo">
                <label htmlFor="codigo-fam">Código *</label>
                <input
                  id="codigo-fam"
                  ref={codigoRef}
                  type="text"
                  value={codigo}
                  onChange={manejarCodigo}
                  onKeyDown={(e) => manejarTecla(e, nombreRef)}
                  placeholder="Ej: FAM001"
                  maxLength={10}
                  disabled={!formularioActivo}
                  className={errores.codigo ? "campo-error" : ""}
                />
                {formularioActivo && errores.codigo && (
                  <small className="error">⚠ {errores.codigo}</small>
                )}
              </div>

              <div className="campo">
                <label htmlFor="nombre-fam">Nombre *</label>
                <input
                  id="nombre-fam"
                  ref={nombreRef}
                  type="text"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    setErrores((prev) => ({ ...prev, nombre: "" }));
                  }}
                  onKeyDown={(e) => manejarTecla(e, estadoRef)}
                  placeholder="Ej: Útiles escolares"
                  maxLength={100}
                  disabled={!formularioActivo}
                  className={errores.nombre ? "campo-error" : ""}
                />
                {formularioActivo && errores.nombre && (
                  <small className="error">⚠ {errores.nombre}</small>
                )}
              </div>

              <div className="campo">
                <label htmlFor="estado-fam">Estado</label>
                <select
                  id="estado-fam"
                  ref={estadoRef}
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  disabled={!formularioActivo}
                >
                  <option value="Sí">Sí (Activo)</option>
                  <option value="No">No (Inactivo)</option>
                </select>
              </div>
            </div>

            {formularioActivo && (
              <div className="fam-form-actions">
                <button
                  type="button"
                  className="fam-btn-secondary"
                  onClick={deshacer}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="fam-btn-primary"
                  disabled={guardando}
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>
                    {guardando
                      ? "Guardando..."
                      : modo === "editar"
                      ? "Guardar Cambios"
                      : "Registrar Familia"}
                  </span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {/* LISTADO */}
      <div className="familia-listado">
        <div className="listado-header">
          <div>
            <h2>Familias Registradas</h2>
            <p className="descripcion-listado">
              Mostrando {familiasFiltradas.length} de {familias.length}{" "}
              familias. Clic para seleccionar; doble clic para editar.
            </p>
          </div>
        </div>

        {familias.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código o Nombre"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>

            <div className="filtro-grupo">
              <label>Estado</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="Sí">Activas</option>
                <option value="No">Inactivas</option>
              </select>
            </div>

            <div className="filtro-acciones">
              <button
                type="button"
                onClick={() => {
                  setBusquedaTexto("");
                  setFiltroEstado("TODOS");
                }}
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {familias.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay familias registradas.</p>
            <small>
              Presione "Nueva Familia" para registrar la primera.
            </small>
          </div>
        ) : familiasFiltradas.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
          </div>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {familiasFiltradas.map(({ fam, indiceOriginal }, index) => (
                  <tr
                    key={fam.codigo || index}
                    onClick={() => cargarFamilia(indiceOriginal, false)}
                    onDoubleClick={() => {
                      if (!formularioActivo) {
                        cargarFamilia(indiceOriginal, true);
                        setModo("editar");
                        setCodigoOriginal(fam.codigo);
                        requestAnimationFrame(() => codigoRef.current?.focus());
                      }
                    }}
                    className={
                      indiceActual === indiceOriginal ? "fila-seleccionada" : ""
                    }
                  >
                    <td>{index + 1}</td>
                    <td>{fam.codigo}</td>
                    <td>{fam.nombre}</td>
                    <td>
                      <span
                        className={`fam-estado-badge ${
                          fam.estado === "Sí" ? "activo" : "inactivo"
                        }`}
                      >
                        {fam.estado === "Sí" ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL CONFIRMACIÓN SALIDA */}
      {confirmarSalida && (
        <div
          className="fam-modal-backdrop"
          onClick={() => setConfirmarSalida(false)}
        >
          <div className="fam-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Salir sin guardar</h3>
            <p>
              Hay cambios en el formulario de familia. ¿Deseás salir y
              descartarlos?
            </p>
            <div className="fam-modal-footer">
              <button
                type="button"
                className="fam-btn-secondary"
                onClick={() => setConfirmarSalida(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="fam-btn-danger"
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

export default Familia;