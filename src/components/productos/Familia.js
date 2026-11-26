import { useState, useRef, useEffect } from "react";
import "./Familia.css";

function Familia({ familias = [], setFamilias, onVolver }) {
  // =====================================================
  // DATOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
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
    const obtenerFamilias = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/familias");
        if (res.ok) {
          const data = await res.json();
          setFamilias(data);
        }
      } catch (err) {
        console.error("Error al obtener familias:", err);
      }
    };
    obtenerFamilias();
  }, [setFamilias]);

  // =====================================================
  // VALIDACIONES BÁSICAS Y AUXILIARES
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return familias.some(
      (fam, index) =>
        index !== excluirIndice &&
        String(fam.codigo || "").toUpperCase().trim() === String(valor || "").toUpperCase().trim()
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
      mensaje = "El código de la familia es obligatorio.";
    } else if (codigo.length < 1 || codigo.length > 10) {
      mensaje = "El código debe tener entre 1 y 10 caracteres alfanuméricos.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `El código de familia "${codigo}" ya se encuentra registrado.`;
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
      setErrores((prev) => ({ ...prev, nombre: "El nombre de la familia es obligatorio." }));
      enfocarSinChoque(nombreRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, nombre: "" }));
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
    return true;
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const nuevaFamilia = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      estado,
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/familias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaFamilia),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al registrar la familia.", "error");
        return;
      }

      const familiaGuardada = datos.familia || nuevaFamilia;

      setFamilias((prev) => [...prev, familiaGuardada]);
      mostrarMensaje("Familia registrada correctamente.", "exito");

      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const cargarFamilia = (indice) => {
    if (formularioActivo) {
      mostrarMensaje("Debe guardar o deshacer los cambios antes de seleccionar otro registro.", "error");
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
  };

  const primero = () => familias.length > 0 && cargarFamilia(0);
  const anterior = () => indiceActual > 0 && cargarFamilia(indiceActual - 1);
  const siguiente = () =>
    indiceActual >= 0 &&
    indiceActual < familias.length - 1 &&
    cargarFamilia(indiceActual + 1);
  const ultimo = () => familias.length > 0 && cargarFamilia(familias.length - 1);

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione una familia para editar.", "error");
      return;
    }

    setCodigoOriginal(familias[indiceActual].codigo);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const familiaActualizada = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      estado,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/familias/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(familiaActualizada),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al actualizar la familia.", "error");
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
      setErrores({});

      mostrarMensaje("Familia actualizada correctamente.", "exito");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const deshacer = () => {
    setErrores({});

    if (modo === "editar" && indiceActual !== -1) {
      cargarFamilia(indiceActual);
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
      mostrarMensaje("Debe seleccionar una familia de la lista.", "error");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/familias/${codigoOriginal}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al cambiar el estado de la familia.", "error");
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

  return (
    <div className="familia-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Gestión de Productos / Familias</p>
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
      <div className="familia-formulario">
        <h2>Gestión de Familias</h2>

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
              <label htmlFor="codigo-fam">Código</label>
              <input
                id="codigo-fam"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                placeholder="Ej: FAM001"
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
              <label htmlFor="nombre-fam">Nombre</label>
              <input
                id="nombre-fam"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombreParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCodigoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, estadoRef)}
                placeholder="Ej: Útiles escolares"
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

            {/* ESTADO */}
            <div className="campo">
              <label htmlFor="estado-fam">Estado</label>
              <select
                id="estado-fam"
                ref={estadoRef}
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                onMouseDown={(e) => manejarIntentoCambio(e, validarNombreParaMover)}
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
        <button type="button" onClick={primero} disabled={familias.length === 0 || indiceActual === 0}>
          <span className="material-symbols-outlined">first_page</span> Primero
        </button>
        <button type="button" onClick={anterior} disabled={indiceActual <= 0}>
          <span className="material-symbols-outlined">navigate_before</span> Anterior
        </button>
        <button
          type="button"
          onClick={siguiente}
          disabled={indiceActual === -1 || indiceActual >= familias.length - 1}
        >
          Siguiente <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={familias.length === 0 || indiceActual === familias.length - 1}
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
      <div className="familia-listado">
        <div className="listado-header">
          <div>
            <h2>Familias Registradas</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar sus datos.
            </p>
          </div>
        </div>

        {familias.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay familias registradas.</p>
            <small>Presione "Nuevo" para registrar la primera familia.</small>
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
                {familias.map((fam, index) => (
                  <tr
                    key={fam.codigo || index}
                    onClick={() => cargarFamilia(index)}
                    className={indiceActual === index ? "fila-seleccionada" : ""}
                  >
                    <td>{index + 1}</td>
                    <td>{fam.codigo}</td>
                    <td>{fam.nombre}</td>
                    <td>{fam.estado}</td>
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

export default Familia;