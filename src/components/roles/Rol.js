import { useState, useRef, useEffect } from "react";
import "./Rol.css";

function Rol({
  roles = [],
  setRoles,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // Estados de Filtros
  const [busquedaTexto, setBusquedaTexto] = useState("");

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const descripcionRef = useRef(null);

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
    const obtenerRoles = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/roles");
        if (res.ok) {
          const data = await res.json();
          setRoles(data);
        }
      } catch (err) {
        console.error("Error al obtener roles:", err);
      }
    };
    obtenerRoles();
  }, [setRoles]);

  // =====================================================
  // VALIDACIONES BÁSICAS
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return roles.some(
      (rol, index) =>
        index !== excluirIndice &&
        String(rol.codigo || "").toUpperCase() === valor.toUpperCase()
    );
  };

  // =====================================================
  // VALIDACIONES SECUENCIALES Y ESTRICTAS POR CAMPO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);

    setCodigo(valor);
    if (valor.length < 1) {
      setNombre("");
      setDescripcion("");
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El código de rol es obligatorio.";
    } else if (codigo.length < 1 || codigo.length > 10) {
      mensaje = "El código debe tener entre 1 y 10 caracteres.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `El código de rol "${codigo}" ya existe.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      setTimeout(() => codigoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarNombreParaMover = () => {
    if (!formularioActivo) return true;

    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre del rol es obligatorio.",
      }));
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarDescripcionParaMover = () => {
    if (!formularioActivo) return true;

    if (descripcion.length > 150) {
      setErrores((prev) => ({
        ...prev,
        descripcion: "La descripción no puede superar los 150 caracteres.",
      }));
      setTimeout(() => descripcionRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, descripcion: "" }));
    return true;
  };

  // =====================================================
  // CONTROL DE CLICS E INTERCEPCIÓN (Secuencial)
  // =====================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;
    const activo = document.activeElement;
    if (activo === nombreRef.current && !validarNombreParaMover()) e.preventDefault();
    else if (activo === descripcionRef.current && (!validarNombreParaMover() || !validarDescripcionParaMover())) e.preventDefault();
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover()) e.preventDefault();
  };

  const manejarIntentoDescripcion = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover()) e.preventDefault();
  };

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(e.target.tagName);

    if (!esControl) {
      const activo = document.activeElement;
      if (activo === codigoRef.current) validarCodigoParaMover();
      else if (activo === nombreRef.current) { if (validarCodigoParaMover()) validarNombreParaMover(); }
      else if (activo === descripcionRef.current) { if (validarCodigoParaMover() && validarNombreParaMover()) validarDescripcionParaMover(); }
    }
  };

  // =====================================================
  // NAVEGACIÓN TECLADO (ENTER / TAB)
  // =====================================================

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
  // OPERACIONES CRUD
  // =====================================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");

    setErrores({});
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();

    if (
      !validarCodigoParaMover() ||
      !validarNombreParaMover() ||
      !validarDescripcionParaMover()
    ) {
      return;
    }

    const nuevoRol = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoRol),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al registrar el rol.");
        return;
      }

      const rolGuardado = datos.rol || nuevoRol;

      setRoles((prev) => [...prev, rolGuardado]);
      alert("Rol registrado correctamente.");

      setCodigo("");
      setNombre("");
      setDescripcion("");

      setErrores({});
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const cargarRol = (indice) => {
    if (formularioActivo) {
      alert("Debe guardar o deshacer los cambios antes de seleccionar otro registro.");
      return;
    }
    if (indice < 0 || indice >= roles.length) return;

    const rol = roles[indice];
    setCodigo(rol.codigo || "");
    setNombre(rol.nombre || "");
    setDescripcion(rol.descripcion || "");

    setCodigoOriginal(rol.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un rol para editar.");
      return;
    }

    setCodigoOriginal(roles[indiceActual].codigo);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();

    if (
      !validarCodigoParaMover() ||
      !validarNombreParaMover() ||
      !validarDescripcionParaMover()
    ) {
      return;
    }

    const rolActualizado = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/roles/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rolActualizado),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al modificar el rol.");
        return;
      }

      const rolModificado = datos.rol || rolActualizado;

      setRoles((prev) =>
        prev.map((rolItem, index) =>
          index === indiceActual ? rolModificado : rolItem
        )
      );

      setCodigoOriginal(rolModificado.codigo);
      setModo("consulta");
      setErrores({});

      alert("Datos del rol actualizados correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const deshacer = () => {
    if (modo === "editar" && indiceActual !== -1) {
      cargarRol(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setDescripcion("");

      setErrores({});
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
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

  // =====================================================
  // FILTRADO Y NAVEGACIÓN
  // =====================================================
  const limpiarFiltros = () => {
    setBusquedaTexto("");
  };

  const rolesFiltrados = roles
    .map((rol, indiceOriginal) => ({ rol, indiceOriginal }))
    .filter(({ rol }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(rol.codigo || "").toLowerCase().includes(busqueda) ||
        String(rol.nombre || "").toLowerCase().includes(busqueda);

      return coincideBusqueda;
    });

  const indicesFiltrados = rolesFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () =>
    rolesFiltrados.length > 0 && cargarRol(rolesFiltrados[0].indiceOriginal);
  const anterior = () =>
    posicionActualFiltrada > 0 && cargarRol(rolesFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < rolesFiltrados.length - 1 &&
    cargarRol(rolesFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () =>
    rolesFiltrados.length > 0 && cargarRol(rolesFiltrados[rolesFiltrados.length - 1].indiceOriginal);

  return (
    <div className="rol-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Roles y Empleados - Roles</p>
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
      <div className="rol-formulario">
        <h2>Gestión de Roles del Sistema</h2>

        <form onSubmit={modo === "editar" ? actualizar : guardar}>
          <div className="campos-grid">
            {/* CÓDIGO */}
            <div className="campo">
              <label htmlFor="codigoRol">Código de Rol</label>
              <input
                ref={codigoRef}
                id="codigoRol"
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                onMouseDown={manejarIntentoCodigo}
                placeholder="Ej: ADM1"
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
              <label htmlFor="nombreRol">Nombre del Rol</label>
              <input
                ref={nombreRef}
                id="nombreRol"
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombreParaMover}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, descripcionRef)}
                onMouseDown={manejarIntentoNombre}
                placeholder="Ej: Administrador"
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

            {/* DESCRIPCIÓN */}
            <div className="campo campo-ancho">
              <label htmlFor="descripcionRol">Descripción</label>
              <textarea
                ref={descripcionRef}
                id="descripcionRol"
                value={descripcion}
                onChange={(e) => {
                  setDescripcion(e.target.value);
                  setErrores((prev) => ({ ...prev, descripcion: "" }));
                }}
                onBlur={validarDescripcionParaMover}
                onMouseDown={manejarIntentoDescripcion}
                placeholder="Descripción de las funciones del rol"
                maxLength={150}
                rows={3}
                disabled={!formularioActivo}
                className={errores.descripcion ? "campo-error" : ""}
              />
              {formularioActivo && errores.descripcion && (
                <small className="error">⚠ {errores.descripcion}</small>
              )}
              {formularioActivo && (
                <div className="contador">{descripcion.length}/150</div>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button onClick={modo === "editar" ? actualizar : guardar} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button onClick={editar} disabled={indiceActual === -1 || formularioActivo}>
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="rol-listado">
        <div className="listado-header">
          <div>
            <h2>Roles Registrados</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar sus datos.
            </p>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        {roles.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Rol</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código o nombre"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>
            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {roles.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay roles registrados.</p>
            <small>Presione "Nuevo" para registrar el primer rol.</small>
          </div>
        ) : rolesFiltrados.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
          </div>
        ) : (
          <>
            <div className="tabla-contenedor">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {rolesFiltrados.map(({ rol, indiceOriginal }, index) => (
                    <tr
                      key={rol.codigo || indiceOriginal}
                      onClick={() => cargarRol(indiceOriginal)}
                      className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                    >
                      <td>{index + 1}</td>
                      <td>{rol.codigo}</td>
                      <td>{rol.nombre}</td>
                      <td>{rol.descripcion || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* BOTONES DE NAVEGACIÓN INTELIGENTES */}
            <div className="navegacion-botones">
              <button onClick={primero} disabled={rolesFiltrados.length === 0 || posicionActualFiltrada === 0}>
                <span className="material-symbols-outlined">first_page</span> Primero
              </button>
              <button onClick={anterior} disabled={posicionActualFiltrada <= 0}>
                <span className="material-symbols-outlined">navigate_before</span> Anterior
              </button>
              <button onClick={siguiente} disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= rolesFiltrados.length - 1}>
                Siguiente <span className="material-symbols-outlined">navigate_next</span>
              </button>
              <button onClick={ultimo} disabled={rolesFiltrados.length === 0 || posicionActualFiltrada === rolesFiltrados.length - 1}>
                Último <span className="material-symbols-outlined">last_page</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Rol;