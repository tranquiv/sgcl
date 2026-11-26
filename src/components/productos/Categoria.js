import { useState, useRef, useEffect } from "react";
import "./Categoria.css";

function Categoria({
  familias = [],
  categorias = [],
  setCategorias,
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
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // Mensaje del sistema integrado
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  // =====================================================
  // REFERENCIAS
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const familiaRef = useRef(null);
  const estadoRef = useRef(null);
  const bloqueandoFocoRef = useRef(false);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // Carga inicial desde la API de Node.js
  useEffect(() => {
    const obtenerCategorias = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/categorias");
        if (res.ok) {
          const data = await res.json();
          setCategorias(data);
        }
      } catch (err) {
        console.error("Error al obtener categorías:", err);
      }
    };
    obtenerCategorias();
  }, [setCategorias]);

  // =====================================================
  // VALIDACIONES BÁSICAS Y AUXILIARES
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return categorias.some(
      (cat, index) =>
        index !== excluirIndice &&
        String(cat.codigo || "").toUpperCase().trim() === String(valor || "").toUpperCase().trim()
    );
  };

  const familiaValida = (valor) => {
    return familias.some(
      (f) =>
        String(f.codigo || "").toUpperCase() === String(valor || "").toUpperCase() &&
        f.estado === "Sí"
    );
  };

  const enfocarSinChoque = (ref) => {
    bloqueandoFocoRef.current = true;
    setTimeout(() => {
      ref.current?.focus();
      setTimeout(() => {
        bloqueandoFocoRef.current = false;
      }, 50);
    }, 0);
  };

  // =====================================================
  // MANEJADORES DE INPUT Y VALIDACIÓN PASO A PASO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El código de la categoría es obligatorio.";
    } else if (codigo.length < 1 || codigo.length > 10) {
      mensaje = "El código debe tener entre 1 y 10 caracteres alfanuméricos.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `El código de categoría "${codigo}" ya se encuentra registrado.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      enfocarSinChoque(codigoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarNombreParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarCodigoParaMover()) return false;

    if (!nombre.trim()) {
      setErrores((prev) => ({ ...prev, nombre: "El nombre de la categoría es obligatorio." }));
      enfocarSinChoque(nombreRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarFamiliaParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarNombreParaMover()) return false;

    let mensaje = "";
    if (!familia) {
      mensaje = "Debe seleccionar una familia.";
    } else if (!familiaValida(familia)) {
      mensaje = "La familia seleccionada no existe o no se encuentra activa.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, familia: mensaje }));
      enfocarSinChoque(familiaRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, familia: "" }));
    return true;
  };

  // =====================================================
  // CONTROL DE FOCO E INTERCEPCIÓN DE CLICS
  // =====================================================

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo || bloqueandoFocoRef.current) return;
    if (e.target.closest("button, input, select, textarea")) return;

    const activo = document.activeElement;
    if (activo === codigoRef.current) {
      validarCodigoParaMover();
    } else if (activo === nombreRef.current) {
      validarNombreParaMover();
    } else if (activo === familiaRef.current) {
      validarFamiliaParaMover();
    }
  };

  const manejarIntentoCambio = (e, validadorPrevio) => {
    if (!formularioActivo) return;
    if (bloqueandoFocoRef.current) {
      e.preventDefault();
      return;
    }
    if (!validadorPrevio()) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const manejarTecla = (e, validador, siguienteRef) => {
    if (e.key === "Tab" || e.key === "Enter") {
      if (!validador()) {
        e.preventDefault();
      } else if (e.key === "Enter") {
        e.preventDefault();
        setTimeout(() => siguienteRef?.current?.focus(), 0);
      }
    }
  };

  // =====================================================
  // OPERACIONES CRUD Y ACCIONES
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

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const validarTodosLosCampos = () => {
    if (!validarCodigoParaMover()) return false;
    if (!validarNombreParaMover()) return false;
    if (!validarFamiliaParaMover()) return false;
    return true;
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const nuevaCategoria = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      familia,
      estado,
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/categorias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaCategoria),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al registrar la categoría.", "error");
        return;
      }

      const categoriaGuardada = datos.categoria || nuevaCategoria;

      setCategorias((prev) => [...prev, categoriaGuardada]);
      mostrarMensaje("Categoría registrada correctamente.", "exito");

      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const cargarCategoria = (indice) => {
    if (formularioActivo) {
      mostrarMensaje("Debe guardar o deshacer los cambios antes de seleccionar otro registro.", "error");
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
  };

  const primero = () => categorias.length > 0 && cargarCategoria(0);
  const anterior = () => indiceActual > 0 && cargarCategoria(indiceActual - 1);
  const siguiente = () =>
    indiceActual >= 0 &&
    indiceActual < categorias.length - 1 &&
    cargarCategoria(indiceActual + 1);
  const ultimo = () => categorias.length > 0 && cargarCategoria(categorias.length - 1);

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione una categoría para editar.", "error");
      return;
    }

    setCodigoOriginal(categorias[indiceActual].codigo);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const categoriaActualizada = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      familia,
      estado,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/categorias/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(categoriaActualizada),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al actualizar la categoría.", "error");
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
      setErrores({});

      mostrarMensaje("Categoría actualizada correctamente.", "exito");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const deshacer = () => {
    setErrores({});

    if (modo === "editar" && indiceActual !== -1) {
      cargarCategoria(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    mostrarMensaje("No hay cambios para deshacer.", "error");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      mostrarMensaje("Debe seleccionar una categoría de la lista.", "error");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/categorias/${codigoOriginal}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al cambiar el estado de la categoría.", "error");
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
    }
  };

  const imprimir = () => {
    window.print();
  };

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );
      if (!confirmar) return;
    }

    if (onVolver) {
      onVolver();
    }
  };

  const obtenerNombreFamilia = (codigoFamilia) => {
    const famEncontrada = familias.find(
      (f) => String(f.codigo).toUpperCase() === String(codigoFamilia).toUpperCase()
    );
    return famEncontrada
      ? `${famEncontrada.codigo} - ${famEncontrada.nombre}`
      : codigoFamilia;
  };

  return (
    <div className="categoria-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Gestión de Productos / Categorías</p>
        </div>
        <div>
          <strong>FECHA</strong>
          <p>{fecha}</p>
        </div>
        <div>
          <strong>HORA</strong>
          <p>{hora}</p>
        </div>
      </div>

      {/* FORMULARIO */}
      <div className="categoria-formulario">
        <h2>Gestión de Categorías</h2>

        {/* MENSAJE DEL SISTEMA INTEGRADO */}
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
            {/* CÓDIGO */}
            <div className="campo">
              <label htmlFor="codigo-cat">Código</label>
              <input
                id="codigo-cat"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                placeholder="Ej: CAT001"
                maxLength={10}
                disabled={!formularioActivo}
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && (
                <div className="contador">{codigo.length}/10</div>
              )}
            </div>

            {/* NOMBRE */}
            <div className="campo">
              <label htmlFor="nombre-cat">Nombre</label>
              <input
                id="nombre-cat"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombreParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCodigoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, familiaRef)}
                placeholder="Ej: Cuadernos"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.nombre ? "campo-error" : ""}
              />
              {formularioActivo && errores.nombre && (
                <small className="error">⚠ {errores.nombre}</small>
              )}
              {formularioActivo && (
                <div className="contador">{nombre.length}/100</div>
              )}
            </div>

            {/* FAMILIA */}
            <div className="campo">
              <label htmlFor="familia-cat">Familia</label>
              <select
                id="familia-cat"
                ref={familiaRef}
                value={familia}
                onChange={(e) => {
                  setFamilia(e.target.value);
                  setErrores((prev) => ({ ...prev, familia: "" }));
                }}
                onBlur={validarFamiliaParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarNombreParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarFamiliaParaMover, estadoRef)}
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

            {/* ESTADO */}
            <div className="campo">
              <label htmlFor="estado-cat">Estado</label>
              <select
                id="estado-cat"
                ref={estadoRef}
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                onMouseDown={(e) => manejarIntentoCambio(e, validarFamiliaParaMover)}
                disabled={!formularioActivo}
              >
                <option value="Sí">Sí (Activo)</option>
                <option value="No">No (Inactivo)</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      {/* NAVEGACIÓN */}
      <div className="botones-navegacion">
        <button type="button" onClick={primero} disabled={categorias.length === 0 || indiceActual === 0}>
          <span className="material-symbols-outlined">first_page</span> Primero
        </button>
        <button type="button" onClick={anterior} disabled={indiceActual <= 0}>
          <span className="material-symbols-outlined">navigate_before</span> Anterior
        </button>
        <button
          type="button"
          onClick={siguiente}
          disabled={indiceActual === -1 || indiceActual >= categorias.length - 1}
        >
          Siguiente <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={categorias.length === 0 || indiceActual === categorias.length - 1}
        >
          Último <span className="material-symbols-outlined">last_page</span>
        </button>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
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
          <span className="material-symbols-outlined">toggle_on</span> Activar / Desactivar
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="categoria-listado">
        <div className="listado-header">
          <div>
            <h2>Categorías Registradas</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar sus datos.
            </p>
          </div>
        </div>

        {categorias.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay categorías registradas.</p>
            <small>Presione "Nuevo" para registrar la primera categoría.</small>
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
                {categorias.map((cat, index) => (
                  <tr
                    key={cat.codigo || index}
                    onClick={() => cargarCategoria(index)}
                    className={indiceActual === index ? "fila-seleccionada" : ""}
                  >
                    <td>{index + 1}</td>
                    <td>{cat.codigo}</td>
                    <td>{cat.nombre}</td>
                    <td>{obtenerNombreFamilia(cat.familia)}</td>
                    <td>{cat.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Categoria;