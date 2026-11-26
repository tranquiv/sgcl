import { useState, useRef, useEffect } from "react";
import "./Area.css";

function Area({
  empresas = [],
  areas = [],
  setAreas,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // Estados de Filtros
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEmpresa, setFiltroEmpresa] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const empresaRef = useRef(null);
  const estadoRef = useRef(null);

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
    const obtenerAreas = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/areas");
        if (res.ok) {
          const data = await res.json();
          setAreas(data);
        }
      } catch (err) {
        console.error("Error al obtener áreas:", err);
      }
    };
    obtenerAreas();
  }, [setAreas]);

  // =====================================================
  // VALIDACIONES BÁSICAS
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return areas.some(
      (ar, index) =>
        index !== excluirIndice &&
        String(ar.codigo)?.toUpperCase() === valor.toUpperCase()
    );
  };

  const empresaExiste = (valor) => {
    return empresas.some(
      (emp) => String(emp.codigo)?.toUpperCase() === String(valor).toUpperCase()
    );
  };

  // =====================================================
  // VALIDACIONES SECUENCIALES Y ESTRICTAS POR CAMPO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);

    setCodigo(valor);
    if (valor.length < 1) {
      setNombre("");
      setEmpresa("");
      setEstado("Sí");
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El código de área es obligatorio.";
    } else if (codigo.length < 1 || codigo.length > 6) {
      mensaje = "El código debe tener entre 1 y 6 caracteres.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `El código de área "${codigo}" ya existe.`;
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
        nombre: "El nombre del área es obligatorio.",
      }));
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarEmpresaParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!empresa) {
      mensaje = "Debe seleccionar una empresa.";
    } else if (!empresaExiste(empresa)) {
      mensaje = "La empresa seleccionada no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, empresa: mensaje }));
      setTimeout(() => empresaRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, empresa: "" }));
    return true;
  };

  // =====================================================
  // CONTROL DE CLICS E INTERCEPCIÓN (Secuencial)
  // =====================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;
    const activo = document.activeElement;
    if (activo === nombreRef.current && !validarNombreParaMover()) e.preventDefault();
    else if (activo === empresaRef.current && (!validarNombreParaMover() || !validarEmpresaParaMover())) e.preventDefault();
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover()) e.preventDefault();
  };

  const manejarIntentoEmpresa = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover()) e.preventDefault();
  };

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarEmpresaParaMover()) e.preventDefault();
  };

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName);

    if (!esControl) {
      const activo = document.activeElement;
      if (activo === codigoRef.current) validarCodigoParaMover();
      else if (activo === nombreRef.current) { if (validarCodigoParaMover()) validarNombreParaMover(); }
      else if (activo === empresaRef.current) { if (validarCodigoParaMover() && validarNombreParaMover()) validarEmpresaParaMover(); }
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
    setEmpresa("");
    setEstado("Sí");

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
      !validarEmpresaParaMover()
    ) {
      return;
    }

    const nuevaArea = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      empresa,
      estado,
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/areas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaArea),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al registrar el área.");
        return;
      }

      const areaGuardada = datos.area || nuevaArea;

      setAreas((prev) => [...prev, areaGuardada]);
      alert("Área registrada correctamente.");

      setCodigo("");
      setNombre("");
      setEmpresa("");
      setEstado("Sí");

      setErrores({});
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const cargarArea = (indice) => {
    if (formularioActivo) {
      alert("Debe guardar o deshacer los cambios antes de seleccionar otro registro.");
      return;
    }
    if (indice < 0 || indice >= areas.length) return;

    const area = areas[indice];
    setCodigo(area.codigo || "");
    setNombre(area.nombre || "");
    setEmpresa(area.empresa || "");
    setEstado(area.estado || "Sí");

    setCodigoOriginal(area.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un área para editar.");
      return;
    }

    setCodigoOriginal(areas[indiceActual].codigo);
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
      !validarEmpresaParaMover()
    ) {
      return;
    }

    const areaActualizada = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      empresa,
      estado,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/areas/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(areaActualizada),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al modificar el área.");
        return;
      }

      const areaModificada = datos.area || areaActualizada;

      setAreas((prev) =>
        prev.map((ar, index) =>
          index === indiceActual ? areaModificada : ar
        )
      );

      setCodigoOriginal(areaModificada.codigo);
      setModo("consulta");
      setErrores({});

      alert("Datos del área actualizados correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const deshacer = () => {
    if (modo === "editar" && indiceActual !== -1) {
      cargarArea(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setEmpresa("");
      setEstado("Sí");

      setErrores({});
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione un área.");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/areas/${codigo}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al cambiar el estado.");
        return;
      }

      setAreas((prev) =>
        prev.map((ar, index) =>
          index === indiceActual ? { ...ar, estado: nuevoEstado } : ar
        )
      );

      setEstado(nuevoEstado);
      alert(`Área ${nuevoEstado === "Sí" ? "activada" : "desactivada"} correctamente.`);
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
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

  // =====================================================
  // FILTRADO Y NAVEGACIÓN
  // =====================================================
  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroEmpresa("TODOS");
    setFiltroEstado("TODOS");
  };

  const areasFiltradas = areas
    .map((area, indiceOriginal) => ({ area, indiceOriginal }))
    .filter(({ area }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(area.codigo || "").toLowerCase().includes(busqueda) ||
        String(area.nombre || "").toLowerCase().includes(busqueda);

      const coincideEmpresa =
        filtroEmpresa === "TODOS" ||
        String(area.empresa || "").toUpperCase() === filtroEmpresa.toUpperCase();

      const coincideEstado =
        filtroEstado === "TODOS" || String(area.estado || "") === filtroEstado;

      return coincideBusqueda && coincideEmpresa && coincideEstado;
    });

  const indicesFiltrados = areasFiltradas.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () =>
    areasFiltradas.length > 0 && cargarArea(areasFiltradas[0].indiceOriginal);
  const anterior = () =>
    posicionActualFiltrada > 0 && cargarArea(areasFiltradas[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < areasFiltradas.length - 1 &&
    cargarArea(areasFiltradas[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () =>
    areasFiltradas.length > 0 && cargarArea(areasFiltradas[areasFiltradas.length - 1].indiceOriginal);

  return (
    <div className="area-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Áreas</p>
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
      <div className="area-formulario">
        <h2>Gestión de Áreas</h2>

        <form onSubmit={modo === "editar" ? actualizar : guardar}>
          <div className="campos-grid">
            {/* CÓDIGO */}
            <div className="campo">
              <label htmlFor="codigo-area">Código de Área</label>
              <input
                id="codigo-area"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                onMouseDown={manejarIntentoCodigo}
                placeholder="Ej: AR01"
                maxLength={6}
                disabled={!formularioActivo}
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && (
                <div className="contador">{codigo.length}/6</div>
              )}
            </div>

            {/* NOMBRE */}
            <div className="campo">
              <label htmlFor="nombre-area">Nombre del Área</label>
              <input
                id="nombre-area"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombreParaMover}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, empresaRef)}
                onMouseDown={manejarIntentoNombre}
                placeholder="Ej: Administración"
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

            {/* EMPRESA */}
            <div className="campo">
              <label htmlFor="empresa-area">Empresa</label>
              <select
                id="empresa-area"
                ref={empresaRef}
                value={empresa}
                onChange={(e) => {
                  setEmpresa(e.target.value);
                  setErrores((prev) => ({ ...prev, empresa: "" }));
                }}
                onBlur={validarEmpresaParaMover}
                onKeyDown={(e) => manejarTecla(e, validarEmpresaParaMover, estadoRef)}
                onMouseDown={manejarIntentoEmpresa}
                disabled={!formularioActivo}
                className={errores.empresa ? "campo-error" : ""}
              >
                <option value="">Seleccione una empresa</option>
                {empresas
                  .filter((emp) => emp.estado === "Sí")
                  .map((emp) => (
                    <option key={emp.codigo} value={emp.codigo}>
                      {emp.codigo} - {emp.nombre}
                    </option>
                  ))}
              </select>
              {formularioActivo && errores.empresa && (
                <small className="error">⚠ {errores.empresa}</small>
              )}
            </div>

            {/* ESTADO */}
            <div className="campo">
              <label htmlFor="estado-area">Estado</label>
              <select
                id="estado-area"
                ref={estadoRef}
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                onMouseDown={manejarIntentoEstado}
                disabled={!formularioActivo}
              >
                <option value="Sí">Sí</option>
                <option value="No">No</option>
              </select>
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
        <button onClick={activarDesactivar} disabled={indiceActual === -1 || formularioActivo}>
          <span className="material-symbols-outlined">toggle_on</span> Activar / Desactivar
        </button>
        <button onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="area-listado">
        <div className="listado-header">
          <div>
            <h2>Áreas Registradas</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar sus datos.
            </p>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        {areas.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Área</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código o nombre"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>
            <div className="filtro-grupo">
              <label>Empresa</label>
              <select
                value={filtroEmpresa}
                onChange={(e) => setFiltroEmpresa(e.target.value)}
              >
                <option value="TODOS">Todas</option>
                {empresas.map((emp) => (
                  <option key={emp.codigo} value={emp.codigo}>
                    {emp.codigo} - {emp.nombre}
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
                <option value="Sí">Sí</option>
                <option value="No">No</option>
              </select>
            </div>
            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {areas.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay áreas registradas.</p>
            <small>Presione "Nuevo" para registrar la primera área.</small>
          </div>
        ) : areasFiltradas.length === 0 ? (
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
                    <th>Área</th>
                    <th>Empresa</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {areasFiltradas.map(({ area, indiceOriginal }, index) => {
                    const empresaEncontrada = empresas.find(
                      (emp) =>
                        String(emp.codigo).toUpperCase() ===
                        String(area.empresa).toUpperCase()
                    );

                    return (
                      <tr
                        key={area.codigo || indiceOriginal}
                        onClick={() => cargarArea(indiceOriginal)}
                        className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                      >
                        <td>{index + 1}</td>
                        <td>{area.codigo}</td>
                        <td>{area.nombre}</td>
                        <td>
                          {empresaEncontrada
                            ? `${empresaEncontrada.codigo} - ${empresaEncontrada.nombre}`
                            : area.empresa}
                        </td>
                        <td>
                          <span
                            className={
                              area.estado === "Sí"
                                ? "estado-activo"
                                : "estado-inactivo"
                            }
                          >
                            {area.estado || "Sí"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* BOTONES DE NAVEGACIÓN INTELIGENTES */}
            <div className="navegacion-botones">
              <button onClick={primero} disabled={areasFiltradas.length === 0 || posicionActualFiltrada === 0}>
                <span className="material-symbols-outlined">first_page</span> Primero
              </button>
              <button onClick={anterior} disabled={posicionActualFiltrada <= 0}>
                <span className="material-symbols-outlined">navigate_before</span> Anterior
              </button>
              <button onClick={siguiente} disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= areasFiltradas.length - 1}>
                Siguiente <span className="material-symbols-outlined">navigate_next</span>
              </button>
              <button onClick={ultimo} disabled={areasFiltradas.length === 0 || posicionActualFiltrada === areasFiltradas.length - 1}>
                Último <span className="material-symbols-outlined">last_page</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Area;