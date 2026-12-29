import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import "./Categoria.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Categoria({
  familias = [],
  categorias = [],
  setCategorias,
  recargarCategorias,
  onVolver,
}) {
  // =====================================================
  // ESTADOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [familia, setFamilia] = useState("");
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
  const [filtroFamilia, setFiltroFamilia] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  // =====================================================
  // REFERENCIAS
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const familiaRef = useRef(null);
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

  // Carga inicial solo si aún no hay categorías en el padre
  useEffect(() => {
    if (Array.isArray(categorias) && categorias.length > 0) return;

    let cancelado = false;
    const obtenerCategorias = async () => {
      try {
        if (typeof recargarCategorias === "function") {
          await recargarCategorias();
          return;
        }
        const res = await fetch(`${API_URL}/api/categorias`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelado && typeof setCategorias === "function") {
            setCategorias(Array.isArray(data) ? data : []);
          }
        }
      } catch (err) {
        console.error("Error al obtener categorías:", err);
      }
    };
    obtenerCategorias();
    return () => {
      cancelado = true;
    };
  }, [categorias, recargarCategorias, setCategorias]);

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
    return categorias.some(
      (cat, index) =>
        index !== excluirIndice &&
        String(cat.codigo || "").toUpperCase().trim() === objetivo
    );
  };

  const familiaValida = (valor) => {
    const objetivo = String(valor || "").toUpperCase().trim();
    return familias.some(
      (f) =>
        String(f.codigo || "").toUpperCase().trim() === objetivo &&
        f.estado === "Sí"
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
      nuevosErrores.codigo = "El código de la categoría es obligatorio.";
    } else if (codigoExiste(codigoLimpio, indiceActual)) {
      nuevosErrores.codigo = `El código "${codigoLimpio}" ya se encuentra registrado.`;
    }

    if (!nombre.trim()) {
      nuevosErrores.nombre = "El nombre de la categoría es obligatorio.";
    }

    if (!familia) {
      nuevosErrores.familia = "Debe seleccionar una familia.";
    } else if (!familiaValida(familia)) {
      nuevosErrores.familia =
        "La familia seleccionada no existe o no se encuentra activa.";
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
    if (nuevosErrores.familia) {
      requestAnimationFrame(() => familiaRef.current?.focus());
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
    setFamilia("");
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

    const nuevaCategoria = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      familia,
      estado,
    };

    try {
      setGuardando(true);
      const respuesta = await fetch(`${API_URL}/api/categorias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaCategoria),
      });

      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al registrar la categoría.",
          "error"
        );
        return;
      }

      setCategorias((prev) => [...prev, datos.categoria || nuevaCategoria]);
      mostrarMensaje("Categoría registrada correctamente.", "exito");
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

  const cargarCategoria = (indice, abrirForm = false) => {
    if (formularioActivo) {
      mostrarMensaje(
        "Debe guardar o cancelar los cambios antes de seleccionar otro registro.",
        "error"
      );
      return;
    }
    if (indice < 0 || indice >= categorias.length) return;

    const cat = categorias[indice];
    setCodigo(String(cat.codigo || ""));
    setNombre(cat.nombre || "");
    setFamilia(cat.familia || "");
    setEstado(cat.estado || "Sí");

    setCodigoOriginal(cat.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
    if (abrirForm) setMostrarFormulario(true);
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione una categoría para editar.", "error");
      return;
    }
    setCodigoOriginal(categorias[indiceActual].codigo);
    setErrores({});
    setModo("editar");
    setMostrarFormulario(true);
    requestAnimationFrame(() => codigoRef.current?.focus());
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const categoriaActualizada = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      familia,
      estado,
    };

    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/categorias/${encodeURIComponent(codigoOriginal)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(categoriaActualizada),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al actualizar la categoría.",
          "error"
        );
        return;
      }

      const categoriaModificada = datos.categoria || categoriaActualizada;
      setCategorias((prev) =>
        prev.map((cat, index) =>
          index === indiceActual ? categoriaModificada : cat
        )
      );

      setCodigoOriginal(categoriaModificada.codigo);
      setModo("consulta");
      setMostrarFormulario(false);
      setErrores({});
      mostrarMensaje("Categoría actualizada correctamente.", "exito");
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
      cargarCategoria(indiceActual, false);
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
      mostrarMensaje("Debe seleccionar una categoría de la lista.", "error");
      return;
    }
    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/categorias/${encodeURIComponent(codigoOriginal)}/estado`,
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

      setCategorias((prev) =>
        prev.map((cat, index) =>
          index === indiceActual ? { ...cat, estado: nuevoEstado } : cat
        )
      );
      setEstado(nuevoEstado);
      mostrarMensaje(
        nuevoEstado === "Sí"
          ? "Categoría activada correctamente."
          : "Categoría desactivada correctamente.",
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

  const obtenerNombreFamilia = (codigoFamilia) => {
    const fam = familias.find(
      (f) =>
        String(f.codigo || "").toUpperCase() ===
        String(codigoFamilia || "").toUpperCase()
    );
    return fam ? `${fam.codigo} - ${fam.nombre}` : codigoFamilia || "-";
  };

  // =====================================================
  // KPIs Y FILTRADO
  // =====================================================
  const kpis = useMemo(() => {
    let activos = 0;
    let inactivos = 0;
    categorias.forEach((c) => {
      if (c.estado === "No") inactivos += 1;
      else activos += 1;
    });
    return { total: categorias.length, activos, inactivos };
  }, [categorias]);

  const categoriasFiltradas = useMemo(() => {
    const q = busquedaTexto.trim().toLowerCase();
    const famFiltro = filtroFamilia.trim().toUpperCase();

    return categorias
      .map((cat, indiceOriginal) => ({ cat, indiceOriginal }))
      .filter(({ cat }) => {
        const coincideTexto =
          !q ||
          String(cat.codigo || "").toLowerCase().includes(q) ||
          String(cat.nombre || "").toLowerCase().includes(q);

        const coincideFamilia =
          famFiltro === "TODOS" ||
          String(cat.familia || "").trim().toUpperCase() === famFiltro;

        const coincideEstado =
          filtroEstado === "TODOS" || String(cat.estado || "") === filtroEstado;

        return coincideTexto && coincideFamilia && coincideEstado;
      });
  }, [categorias, busquedaTexto, filtroFamilia, filtroEstado]);

  return (
    <div className="categoria-container">
      {/* CABECERA + KPIs */}
      <div className="categoria-formulario">
        <div className="cat-header-bar">
          <div>
            <h2>Gestión de Categorías</h2>
            <p className="cat-subtitle">
              Clasificación de productos vinculada a familias
            </p>
          </div>

          <div className="cat-header-actions">
            <button
              type="button"
              className="cat-btn-primary"
              onClick={nuevo}
              disabled={formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">add_circle</span>
              <span>Nueva Categoría</span>
            </button>
            <button
              type="button"
              className="cat-btn-secondary"
              onClick={editar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">edit</span>
              <span>Editar</span>
            </button>
            <button
              type="button"
              className="cat-btn-secondary"
              onClick={activarDesactivar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">toggle_on</span>
              <span>{estado === "Sí" ? "Desactivar" : "Activar"}</span>
            </button>
            <button
              type="button"
              className="cat-btn-secondary"
              onClick={() => window.print()}
              disabled={formularioActivo}
            >
              <span className="material-symbols-outlined">print</span>
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              className="cat-btn-danger"
              onClick={salir}
              disabled={guardando}
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Salir</span>
            </button>
          </div>
        </div>

        <div className="cat-kpis">
          <button
            type="button"
            className={`cat-kpi ${filtroEstado === "TODOS" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("TODOS")}
          >
            <span>Total</span>
            <strong>{kpis.total}</strong>
          </button>
          <button
            type="button"
            className={`cat-kpi ok ${filtroEstado === "Sí" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("Sí")}
          >
            <span>Activas</span>
            <strong>{kpis.activos}</strong>
          </button>
          <button
            type="button"
            className={`cat-kpi off ${filtroEstado === "No" ? "activa" : ""}`}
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
            className="cat-form-card"
            onSubmit={modo === "editar" ? actualizar : guardar}
          >
            <div className="cat-form-topbar">
              <span className="cat-modo-badge">
                {modo === "nuevo"
                  ? "NUEVA CATEGORÍA"
                  : modo === "editar"
                  ? `EDITANDO: ${codigoOriginal}`
                  : `CONSULTA: ${codigo}`}
              </span>
              {!formularioActivo && (
                <button
                  type="button"
                  className="cat-btn-secondary"
                  onClick={() => setMostrarFormulario(false)}
                >
                  Cerrar
                </button>
              )}
            </div>

            <div className="campos-grid">
              <div className="campo">
                <label htmlFor="codigo-cat">Código *</label>
                <input
                  id="codigo-cat"
                  ref={codigoRef}
                  type="text"
                  value={codigo}
                  onChange={manejarCodigo}
                  onKeyDown={(e) => manejarTecla(e, nombreRef)}
                  placeholder="Ej: CAT001"
                  maxLength={10}
                  disabled={!formularioActivo}
                  className={errores.codigo ? "campo-error" : ""}
                />
                {formularioActivo && errores.codigo && (
                  <small className="error">⚠ {errores.codigo}</small>
                )}
              </div>

              <div className="campo">
                <label htmlFor="nombre-cat">Nombre *</label>
                <input
                  id="nombre-cat"
                  ref={nombreRef}
                  type="text"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    setErrores((prev) => ({ ...prev, nombre: "" }));
                  }}
                  onKeyDown={(e) => manejarTecla(e, familiaRef)}
                  placeholder="Ej: Cuadernos"
                  maxLength={100}
                  disabled={!formularioActivo}
                  className={errores.nombre ? "campo-error" : ""}
                />
                {formularioActivo && errores.nombre && (
                  <small className="error">⚠ {errores.nombre}</small>
                )}
              </div>

              <div className="campo">
                <label htmlFor="familia-cat">Familia *</label>
                <select
                  id="familia-cat"
                  ref={familiaRef}
                  value={familia}
                  onChange={(e) => {
                    setFamilia(e.target.value);
                    setErrores((prev) => ({ ...prev, familia: "" }));
                  }}
                  onKeyDown={(e) => manejarTecla(e, estadoRef)}
                  disabled={!formularioActivo}
                  className={errores.familia ? "campo-error" : ""}
                >
                  <option value="">
                    {familias.length === 0
                      ? "No hay familias disponibles"
                      : "Seleccione una familia"}
                  </option>
                  {familias
                    .filter((f) => f.estado === "Sí")
                    .map((f) => (
                      <option key={f.codigo} value={f.codigo}>
                        {f.codigo} - {f.nombre}
                      </option>
                    ))}
                </select>
                {formularioActivo && errores.familia && (
                  <small className="error">⚠ {errores.familia}</small>
                )}
              </div>

              <div className="campo">
                <label htmlFor="estado-cat">Estado</label>
                <select
                  id="estado-cat"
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
              <div className="cat-form-actions">
                <button
                  type="button"
                  className="cat-btn-secondary"
                  onClick={deshacer}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="cat-btn-primary"
                  disabled={guardando}
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>
                    {guardando
                      ? "Guardando..."
                      : modo === "editar"
                      ? "Guardar Cambios"
                      : "Registrar Categoría"}
                  </span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {/* LISTADO */}
      <div className="categoria-listado">
        <div className="listado-header">
          <div>
            <h2>Categorías Registradas</h2>
            <p className="descripcion-listado">
              Mostrando {categoriasFiltradas.length} de {categorias.length}{" "}
              categorías. Clic para seleccionar; doble clic para editar.
            </p>
          </div>
        </div>

        {categorias.length > 0 && (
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
              <label>Familia</label>
              <select
                value={filtroFamilia}
                onChange={(e) => setFiltroFamilia(e.target.value)}
              >
                <option value="TODOS">Todas las familias</option>
                {familias.map((f) => (
                  <option key={f.codigo} value={f.codigo}>
                    {f.codigo} - {f.nombre}
                  </option>
                ))}
              </select>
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
                  setFiltroFamilia("TODOS");
                  setFiltroEstado("TODOS");
                }}
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {categorias.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay categorías registradas.</p>
            <small>
              Presione "Nueva Categoría" para registrar la primera.
            </small>
          </div>
        ) : categoriasFiltradas.length === 0 ? (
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
                  <th>Categoría</th>
                  <th>Familia</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {categoriasFiltradas.map(({ cat, indiceOriginal }, index) => (
                  <tr
                    key={cat.codigo || index}
                    onClick={() => cargarCategoria(indiceOriginal, false)}
                    onDoubleClick={() => {
                      if (!formularioActivo) {
                        cargarCategoria(indiceOriginal, true);
                        setModo("editar");
                        setCodigoOriginal(cat.codigo);
                        requestAnimationFrame(() => codigoRef.current?.focus());
                      }
                    }}
                    className={
                      indiceActual === indiceOriginal ? "fila-seleccionada" : ""
                    }
                  >
                    <td>{index + 1}</td>
                    <td>{cat.codigo}</td>
                    <td>{cat.nombre}</td>
                    <td>{obtenerNombreFamilia(cat.familia)}</td>
                    <td>
                      <span
                        className={`cat-estado-badge ${
                          cat.estado === "Sí" ? "activo" : "inactivo"
                        }`}
                      >
                        {cat.estado === "Sí" ? "Activo" : "Inactivo"}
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
          className="cat-modal-backdrop"
          onClick={() => setConfirmarSalida(false)}
        >
          <div className="cat-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Salir sin guardar</h3>
            <p>
              Hay cambios en el formulario de categoría. ¿Deseás salir y
              descartarlos?
            </p>
            <div className="cat-modal-footer">
              <button
                type="button"
                className="cat-btn-secondary"
                onClick={() => setConfirmarSalida(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="cat-btn-danger"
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

export default Categoria;