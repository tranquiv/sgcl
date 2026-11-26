import { useState, useRef } from "react";
import "./Region.css";

function Region({ regiones, setRegiones, onVolver }) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");

  // Estados de Filtros
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);

  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [errores, setErrores] = useState({});

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // ============================================================
  // VALIDACIÓN DE CÓDIGO DUPLICADO
  // ============================================================
  const codigoExiste = regiones.some(
    (region, index) =>
      String(region.codigo).toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 1 && /^[A-Z0-9]$/.test(codigo) && !codigoExiste;

  const manejarCodigo = (e) => {
    let valor = e.target.value.toUpperCase();
    valor = valor.replace(/[^A-Z0-9]/g, "");
    valor = valor.slice(0, 1);

    setCodigo(valor);

    if (valor.length !== 1) {
      setNombre("");
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));
  };

  const validarCodigoParaMover = () => {
    let mensaje = "";

    if (codigo.length === 0) {
      mensaje = "El código es obligatorio.";
    } else if (codigo.length !== 1) {
      mensaje = "El código debe tener 1 carácter.";
    } else if (!/^[A-Z0-9]$/.test(codigo)) {
      mensaje = "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje = `El código de región "${codigo}" ya existe.`;
    }

    if (mensaje) {
      setErrores((prev) => ({
        ...prev,
        codigo: mensaje,
      }));

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    return true;
  };

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return;
    validarCodigoParaMover();
  };

  const validarNombreParaMover = () => {
    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre es obligatorio.",
      }));

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      nombre: "",
    }));

    return true;
  };

  const validarNombreAlSalir = () => {
    if (!formularioActivo) return;
    validarNombreParaMover();
  };

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;
    if (document.activeElement === nombreRef.current) {
      const nombreCorrecto = validarNombreParaMover();
      if (!nombreCorrecto) {
        e.preventDefault();
      }
    }
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    const codigoCorrecto = validarCodigoParaMover();
    if (!codigoCorrecto) {
      e.preventDefault();
    }
  };

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;
    const codigoCorrecto = validarCodigoParaMover();
    if (!codigoCorrecto) {
      e.preventDefault();
      return;
    }
    const nombreCorrecto = validarNombreParaMover();
    if (!nombreCorrecto) {
      e.preventDefault();
    }
  };

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName);
    if (!esControl) {
      if (document.activeElement === codigoRef.current) {
        const codigoCorrecto = validarCodigoParaMover();
        if (!codigoCorrecto) e.preventDefault();
      } else if (document.activeElement === nombreRef.current) {
        const nombreCorrecto = validarNombreParaMover();
        if (!nombreCorrecto) e.preventDefault();
      }
    }
  };

  const validarCodigo = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;
    const codigoCorrecto = validarCodigoParaMover();
    if (!codigoCorrecto) {
      e.preventDefault();
      alert(
        codigo.length === 0
          ? "Debe ingresar un código."
          : codigoExiste
          ? `El código de región "${codigo}" ya existe.`
          : "El código debe tener exactamente 1 carácter."
      );
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);
    }
  };

  const validarNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;
    if (!nombre.trim()) {
      e.preventDefault();
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre es obligatorio.",
      }));
      alert("Debe ingresar el nombre de la región.");
      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);
      return;
    }
    setErrores((prev) => ({
      ...prev,
      nombre: "",
    }));
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("estado")?.focus();
    }
  };

  // ============================================================
  // OPERACIONES CRUD
  // ============================================================
  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setEstado("Sí");
    setErrores({});
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const guardar = async () => {
    let erroresValidacion = {};
    if (!codigo || codigo.length !== 1) {
      erroresValidacion.codigo = "El código debe tener exactamente 1 carácter.";
    }
    if (!nombre.trim()) {
      erroresValidacion.nombre = "El nombre es obligatorio.";
    }
    if (codigoExiste) {
      erroresValidacion.codigo = `El código de región "${codigo}" ya existe.`;
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      if (erroresValidacion.codigo) {
        codigoRef.current?.focus();
      } else if (erroresValidacion.nombre) {
        nombreRef.current?.focus();
      }
      return;
    }

    try {
      const respuesta = await fetch("http://localhost:5000/api/regiones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, nombre, estado }),
      });

      const datos = await respuesta.json();
      if (!respuesta.ok) {
        alert(datos.mensaje || "No se pudo guardar la región.");
        return;
      }

      setRegiones((prev) => [...prev, datos.region || { codigo, nombre, estado }]);
      alert("Región guardada correctamente.");
      setModo("consulta");
      setErrores({});
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const cargarRegion = (indice) => {
    if (formularioActivo) {
        alert("Debe guardar o deshacer los cambios antes de seleccionar otro registro.");
        return;
    }
    if (indice < 0 || indice >= regiones.length) return;

    const region = regiones[indice];
    setCodigo(region.codigo);
    setNombre(region.nombre);
    setEstado(region.estado || "Sí");
    setIndiceActual(indice);
    setCodigoOriginal(region.codigo);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Debe seleccionar una región para editar.");
      return;
    }
    setCodigoOriginal(codigo);
    setModo("editar");
    setErrores({});

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async () => {
    let erroresValidacion = {};
    if (!codigo || codigo.length !== 1) {
      erroresValidacion.codigo = "El código debe tener exactamente 1 carácter.";
    }
    if (!nombre.trim()) {
      erroresValidacion.nombre = "El nombre es obligatorio.";
    }

    const codigoDuplicado = regiones.some(
      (region, index) =>
        String(region.codigo).toUpperCase() === codigo.toUpperCase() &&
        index !== indiceActual
    );

    if (codigoDuplicado) {
      erroresValidacion.codigo = `El código de región "${codigo}" ya existe.`;
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      if (erroresValidacion.codigo) {
        codigoRef.current?.focus();
      } else if (erroresValidacion.nombre) {
        nombreRef.current?.focus();
      }
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/regiones/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ codigo, nombre, estado }),
        }
      );

      const texto = await respuesta.text();
      let datos = {};
      try {
        datos = texto ? JSON.parse(texto) : {};
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(datos.mensaje || "No se pudo actualizar la región.");
        return;
      }

      const regionesActualizadas = [...regiones];
      regionesActualizadas[indiceActual] = datos.region || { codigo, nombre, estado };
      setRegiones(regionesActualizadas);
      setCodigoOriginal(codigo);
      alert("Región actualizada correctamente.");
      setModo("consulta");
      setErrores({});
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const deshacer = () => {
    if (modo === "editar" && indiceActual !== -1) {
      const region = regiones[indiceActual];
      setCodigo(region.codigo);
      setNombre(region.nombre);
      setEstado(region.estado || "Sí");
    } else {
      setCodigo("");
      setNombre("");
      setEstado("Sí");
    }
    setErrores({});
    setModo("consulta");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Debe seleccionar una región.");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";
    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/regiones/${codigo}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json();
      if (!respuesta.ok) {
        alert(datos.mensaje || "No se pudo cambiar el estado.");
        return;
      }

      const regionesActualizadas = [...regiones];
      regionesActualizadas[indiceActual] = datos.region || {
        ...regiones[indiceActual],
        estado: nuevoEstado,
      };
      setRegiones(regionesActualizadas);
      setEstado(nuevoEstado);
      alert(`Región ${nuevoEstado === "Sí" ? "activada" : "desactivada"} correctamente.`);
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const imprimir = () => window.print();
  const volver = () => { if (onVolver) onVolver(); };

  // ============================================================
  // LÓGICA DE FILTRADO Y NAVEGACIÓN
  // ============================================================
  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroEstado("TODOS");
  };

  const regionesFiltradas = regiones
    .map((region, indiceOriginal) => ({ region, indiceOriginal }))
    .filter(({ region }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(region.codigo || "").toLowerCase().includes(busqueda) ||
        String(region.nombre || "").toLowerCase().includes(busqueda);

      const coincideEstado =
        filtroEstado === "TODOS" || String(region.estado || "") === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });

  const indicesFiltrados = regionesFiltradas.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () => regionesFiltradas.length > 0 && cargarRegion(regionesFiltradas[0].indiceOriginal);
  const anterior = () => posicionActualFiltrada > 0 && cargarRegion(regionesFiltradas[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () => posicionActualFiltrada >= 0 && posicionActualFiltrada < regionesFiltradas.length - 1 && cargarRegion(regionesFiltradas[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () => regionesFiltradas.length > 0 && cargarRegion(regionesFiltradas[regionesFiltradas.length - 1].indiceOriginal);

  return (
    <div className="region-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>Datos de la Empresa</strong>
          <p>Librería Ciclo</p>
        </div>
        <div>
          <strong>Módulo</strong>
          <p>Localización</p>
        </div>
        <div>
          <strong>Fecha</strong>
          <p>{fecha}</p>
        </div>
        <div>
          <strong>Hora</strong>
          <p>{hora}</p>
        </div>
      </div>

      {/* FORMULARIO */}
      <div className="region-formulario">
        <h2>Registro de Regiones</h2>

        {/* CÓDIGO */}
        <div className="campo">
          <label htmlFor="codigo">Código:</label>
          <input
            ref={codigoRef}
            id="codigo"
            type="text"
            inputMode="text"
            value={codigo}
            onChange={manejarCodigo}
            onKeyDown={validarCodigo}
            onBlur={validarCodigoAlSalir}
            onMouseDown={manejarIntentoCodigo}
            placeholder="Ej: A"
            maxLength={1}
            disabled={!formularioActivo}
            className={errores.codigo ? "campo-error" : ""}
          />
          {formularioActivo && codigo.length === 0 && (
            <small className="mensaje">El código debe tener 1 carácter.</small>
          )}
          {formularioActivo && codigo.length === 1 && codigoExiste && (
            <small className="error">⚠ El código de región "{codigo}" ya existe.</small>
          )}
          {formularioActivo && codigo.length === 1 && !codigoExiste && /^[A-Z0-9]$/.test(codigo) && (
            <small className="mensaje">✓ Código disponible.</small>
          )}
          {errores.codigo && !(codigo.length === 1 && codigoExiste) && (
            <small className="error">⚠ {errores.codigo}</small>
          )}
          <div className="contador">{codigo.length}/1</div>
        </div>

        {/* NOMBRE */}
        <div className="campo">
          <label htmlFor="nombre">Nombre:</label>
          <input
            ref={nombreRef}
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              setErrores((prev) => ({ ...prev, nombre: "" }));
            }}
            onKeyDown={validarNombre}
            onBlur={validarNombreAlSalir}
            onMouseDown={manejarIntentoNombre}
            placeholder={codigoValido ? "Ej: Oriental" : "Primero valide el código"}
            maxLength={100}
            disabled={!formularioActivo}
            className={errores.nombre ? "campo-error" : ""}
          />
          {errores.nombre && <small className="error">⚠ {errores.nombre}</small>}
          <div className="contador">{nombre.length}/100</div>
        </div>

        {/* ESTADO */}
        <div className="campo">
          <label htmlFor="estado">Estado:</label>
          <select
            id="estado"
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

      {/* BOTONES DE OPERACIÓN CON BLOQUEOS LÓGICOS */}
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
        <button className="btn-salir" onClick={volver}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="region-listado">
        <h2>Regiones Registradas</h2>
        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {/* BARRA DE FILTROS */}
        {regiones.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Región</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código o nombre"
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

        {regiones.length === 0 ? (
          <p>No hay regiones registradas.</p>
        ) : regionesFiltradas.length === 0 ? (
          <p>No hay resultados para los filtros aplicados.</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {regionesFiltradas.map(({ region, indiceOriginal }, index) => (
                  <tr
                    key={index}
                    onClick={() => cargarRegion(indiceOriginal)}
                    className={
                      indiceOriginal === indiceActual ? "fila-seleccionada" : ""
                    }
                  >
                    <td>{region.codigo}</td>
                    <td>{region.nombre}</td>
                    <td>
                      <span
                        className={
                          region.estado === "Sí"
                            ? "estado-activo"
                            : "estado-inactivo"
                        }
                      >
                        {region.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* BOTONES DE NAVEGACIÓN INTELIGENTES (DEBAJO DE LA TABLA) */}
            <div className="navegacion-botones">
              <button onClick={primero}>
                <span className="material-symbols-outlined">first_page</span> Primero
              </button>
              <button onClick={anterior}>
                <span className="material-symbols-outlined">navigate_before</span> Anterior
              </button>
              <button onClick={siguiente}>
                Siguiente <span className="material-symbols-outlined">navigate_next</span>
              </button>
              <button onClick={ultimo}>
                Último <span className="material-symbols-outlined">last_page</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Region;