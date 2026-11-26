import { useState, useRef, useEffect } from "react";
import "./Departamento.css";

function Departamento({
  regiones = [],
  departamentos,
  setDepartamentos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [region, setRegion] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [errores, setErrores] = useState({});

  // Filtros
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const regionRef = useRef(null);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // Carga inicial de departamentos desde la API
  useEffect(() => {
    const obtenerDepartamentos = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/departamentos");
        if (res.ok) {
          const data = await res.json();
          setDepartamentos(data);
        }
      } catch (err) {
        console.error("Error al obtener departamentos:", err);
      }
    };
    obtenerDepartamentos();
  }, [setDepartamentos]);

  // ============================================================
  // VALIDACIONES BÁSICAS
  // ============================================================

  const codigoExiste = departamentos.some(
    (dept, index) =>
      String(dept.codigo).toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const regionExiste = regiones.some(
    (reg) => String(reg.codigo).toUpperCase() === String(region).toUpperCase()
  );

  const codigoValido =
    codigo.length === 2 && /^[A-Z0-9]{2}$/.test(codigo) && !codigoExiste;

  // ============================================================
  // CÓDIGO
  // ============================================================

  const manejarCodigo = (e) => {
    let valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 2);

    setCodigo(valor);

    if (valor.length !== 2) {
      setNombre("");
      setRegion("");
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));
  };

  const validarCodigoParaMover = () => {
    let mensaje = "";

    if (codigo.length === 0) {
      mensaje = "El código de departamento es obligatorio.";
    } else if (codigo.length !== 2) {
      mensaje = "El código de departamento debe tener 2 caracteres.";
    } else if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      mensaje = "El código de departamento solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje = `El código de departamento "${codigo}" ya existe.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      setTimeout(() => codigoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return;
    validarCodigoParaMover();
  };

  // ============================================================
  // NOMBRE
  // ============================================================

  const validarNombreParaMover = () => {
    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre de departamento es obligatorio.",
      }));
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarNombreAlSalir = () => {
    if (!formularioActivo) return;
    validarNombreParaMover();
  };

  // ============================================================
  // REGIÓN
  // ============================================================

  const validarRegionParaMover = () => {
    if (!region.trim()) {
      setErrores((prev) => ({
        ...prev,
        region: "Debe seleccionar una región.",
      }));
      setTimeout(() => regionRef.current?.focus(), 0);
      return false;
    } else if (!regionExiste) {
      setErrores((prev) => ({
        ...prev,
        region: "La región seleccionada no es válida.",
      }));
      setTimeout(() => regionRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, region: "" }));
    return true;
  };

  // ============================================================
  // INTENTOS DE FOCO E INTERCEPCIÓN DE CLICS
  // ============================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;
    if (document.activeElement === nombreRef.current) {
      if (!validarNombreParaMover()) e.preventDefault();
    }
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover()) e.preventDefault();
  };

  const manejarIntentoRegion = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;
    if (
      !validarCodigoParaMover() ||
      !validarNombreParaMover() ||
      !validarRegionParaMover()
    ) {
      e.preventDefault();
    }
  };

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName);

    if (!esControl) {
      if (document.activeElement === codigoRef.current) {
        if (!validarCodigoParaMover()) e.preventDefault();
      } else if (document.activeElement === nombreRef.current) {
        if (!validarNombreParaMover()) e.preventDefault();
      } else if (document.activeElement === regionRef.current) {
        if (!validarRegionParaMover()) e.preventDefault();
      }
    }
  };

  // ============================================================
  // NAVEGACIÓN TECLADO (ENTER / TAB)
  // ============================================================

  const validarCodigo = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;
    if (!formularioActivo) return;

    if (!validarCodigoParaMover()) {
      e.preventDefault();
      alert(
        codigo.length === 0
          ? "Debe ingresar el código de departamento."
          : codigoExiste
          ? `El código de departamento "${codigo}" ya existe.`
          : "El código de departamento debe tener exactamente 2 caracteres."
      );
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => nombreRef.current?.focus(), 0);
    }
  };

  const validarNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;
    if (!formularioActivo) return;

    if (!validarNombreParaMover()) {
      e.preventDefault();
      alert("Debe ingresar el nombre del departamento.");
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => regionRef.current?.focus(), 0);
    }
  };

  // ============================================================
  // OPERACIONES CRUD
  // ============================================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setRegion("");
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
    if (
      !validarCodigoParaMover() ||
      !validarNombreParaMover() ||
      !validarRegionParaMover()
    ) {
      return;
    }

    try {
      const respuesta = await fetch("http://localhost:5000/api/departamentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          region,
          estado,
        }),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al guardar el departamento.");
        return;
      }

      const departamentoGuardado = datos.departamento || {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        region,
        estado: estado || "Sí",
      };

      setDepartamentos((prev) => [...prev, departamentoGuardado]);

      alert("Departamento guardado correctamente.");

      setModo("consulta");
      setErrores({});
    } catch (error) {
      console.error("Error al guardar departamento:", error);
      alert("No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose.");
    }
  };

  const cargarDepartamento = (indiceOriginal) => {
    if (formularioActivo) {
        alert("Debe guardar o deshacer los cambios antes de seleccionar otro registro.");
        return;
    }
    if (indiceOriginal < 0 || indiceOriginal >= departamentos.length) return;

    const dept = departamentos[indiceOriginal];
    setCodigo(String(dept.codigo).toUpperCase());
    setNombre(dept.nombre);
    setRegion(dept.region);
    setEstado(dept.estado || "Sí");

    setIndiceActual(indiceOriginal);
    setCodigoOriginal(dept.codigo);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un departamento para editar.");
      return;
    }

    setCodigoOriginal(departamentos[indiceActual].codigo);
    setModo("editar");
    setErrores({});

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async () => {
    if (
      !validarCodigoParaMover() ||
      !validarNombreParaMover() ||
      !validarRegionParaMover()
    ) {
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/departamentos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            region,
            estado,
          }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al modificar el departamento.");
        return;
      }

      const departamentoModificado = datos.departamento || {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        region,
        estado: estado || "Sí",
      };

      const departamentosActualizados = [...departamentos];
      departamentosActualizados[indiceActual] = departamentoModificado;

      setDepartamentos(departamentosActualizados);
      setCodigoOriginal(departamentoModificado.codigo);

      setModo("consulta");
      setErrores({});

      alert("Departamento modificado correctamente.");
    } catch (error) {
      console.error("Error al modificar departamento:", error);
      alert("No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose.");
    }
  };

  const deshacer = () => {
    if (modo === "editar" && indiceActual !== -1) {
      cargarDepartamento(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setRegion("");
      setEstado("Sí");
      setErrores({});
      setModo("consulta");
      return;
    }
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione un departamento.");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/departamentos/${codigo}/estado`,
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

      const estadoActualizado = datos.estado || nuevoEstado;
      const departamentosActualizados = [...departamentos];

      departamentosActualizados[indiceActual] = {
        ...departamentosActualizados[indiceActual],
        estado: estadoActualizado,
      };

      setDepartamentos(departamentosActualizados);
      setEstado(estadoActualizado);

      alert(
        estadoActualizado === "Sí"
          ? "Departamento activado correctamente."
          : "Departamento desactivado correctamente."
      );
    } catch (error) {
      console.error("Error al cambiar estado:", error);
      alert("No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose.");
    }
  };

  const imprimir = () => window.print();

  const volver = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios sin finalizar. ¿Desea volver sin guardar?"
      );
      if (!confirmar) return;
    }
    if (onVolver) onVolver();
  };

  // ============================================================
  // LÓGICA DE FILTRADO Y NAVEGACIÓN
  // ============================================================
  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroEstado("TODOS");
  };

  const departamentosFiltrados = departamentos
    .map((dept, indiceOriginal) => ({ dept, indiceOriginal }))
    .filter(({ dept }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(dept.codigo || "").toLowerCase().includes(busqueda) ||
        String(dept.nombre || "").toLowerCase().includes(busqueda) ||
        String(dept.region || "").toLowerCase().includes(busqueda);

      const coincideEstado =
        filtroEstado === "TODOS" || String(dept.estado || "") === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });

  const indicesFiltrados = departamentosFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () => departamentosFiltrados.length > 0 && cargarDepartamento(departamentosFiltrados[0].indiceOriginal);
  const anterior = () => posicionActualFiltrada > 0 && cargarDepartamento(departamentosFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () => posicionActualFiltrada >= 0 && posicionActualFiltrada < departamentosFiltrados.length - 1 && cargarDepartamento(departamentosFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () => departamentosFiltrados.length > 0 && cargarDepartamento(departamentosFiltrados[departamentosFiltrados.length - 1].indiceOriginal);

  return (
    <div className="departamento-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>Librería Ciclo</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Localización - Departamentos</p>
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
      <div className="departamento-formulario">
        <h2>Registro de Departamentos</h2>

        <form onSubmit={(e) => e.preventDefault()}>
          {/* CÓDIGO */}
          <div className="campo">
            <label htmlFor="codigoDepartamento">Código</label>
            <input
              ref={codigoRef}
              id="codigoDepartamento"
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              onKeyDown={validarCodigo}
              onBlur={validarCodigoAlSalir}
              onMouseDown={manejarIntentoCodigo}
              placeholder="Ej: CE"
              maxLength={2}
              disabled={!formularioActivo}
              className={errores.codigo ? "campo-error" : ""}
            />

            {formularioActivo && codigo.length < 2 && (
              <small className="mensaje">El código debe tener 2 caracteres.</small>
            )}
            {formularioActivo && codigo.length === 2 && codigoExiste && (
              <small className="error">
                ⚠ El código de departamento "{codigo}" ya existe.
              </small>
            )}
            {formularioActivo && codigo.length === 2 && !codigoExiste && /^[A-Z0-9]{2}$/.test(codigo) && (
              <small className="mensaje">✓ Código disponible.</small>
            )}
            {errores.codigo && !(codigo.length === 2 && codigoExiste) && (
              <small className="error">⚠ {errores.codigo}</small>
            )}

            <div className="contador">{codigo.length}/2</div>
          </div>

          {/* NOMBRE */}
          <div className="campo">
            <label htmlFor="nombreDepartamento">Nombre</label>
            <input
              ref={nombreRef}
              id="nombreDepartamento"
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setErrores((prev) => ({ ...prev, nombre: "" }));
              }}
              onKeyDown={validarNombre}
              onBlur={validarNombreAlSalir}
              onMouseDown={manejarIntentoNombre}
              placeholder={codigoValido ? "Ej: Central" : "Primero valide el código"}
              maxLength={100}
              disabled={!formularioActivo}
              className={errores.nombre ? "campo-error" : ""}
            />
            {errores.nombre && (
              <small className="error">⚠ {errores.nombre}</small>
            )}
            {formularioActivo && (
              <div className="contador">{nombre.length}/100</div>
            )}
          </div>

          {/* REGIÓN */}
          <div className="campo">
            <label htmlFor="regionDepartamento">Región</label>
            <select
              ref={regionRef}
              id="regionDepartamento"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setErrores((prev) => ({ ...prev, region: "" }));
              }}
              onMouseDown={manejarIntentoRegion}
              disabled={!formularioActivo}
              className={errores.region ? "campo-error" : ""}
            >
              <option value="">Seleccione una región</option>
              {regiones
                .filter((r) => r.estado === "Sí")
                .map((reg) => (
                <option key={reg.codigo} value={reg.codigo}>
                  {reg.codigo} - {reg.nombre}
                </option>
              ))}
            </select>
            {formularioActivo && !region && (
              <small className="mensaje">Seleccione una región.</small>
            )}
            {errores.region && (
              <small className="error">⚠ {errores.region}</small>
            )}
          </div>

          {/* ESTADO */}
          <div className="campo">
            <label htmlFor="estadoDepartamento">Estado</label>
            <select
              id="estadoDepartamento"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              onMouseDown={manejarIntentoEstado}
              disabled={!formularioActivo}
            >
              <option value="Sí">Sí</option>
              <option value="No">No</option>
            </select>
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
        <button className="btn-salir" onClick={volver}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="departamento-listado">
        <h2>Departamentos Registrados</h2>
        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {/* BARRA DE FILTROS */}
        {departamentos.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Departamento</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código, nombre o región"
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

        {departamentos.length === 0 ? (
          <p>No hay departamentos registrados.</p>
        ) : departamentosFiltrados.length === 0 ? (
          <p>No hay resultados para los filtros aplicados.</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Región</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {departamentosFiltrados.map(({ dept, indiceOriginal }, index) => {
                  const regionEncontrada = regiones.find(
                    (reg) =>
                      String(reg.codigo).toUpperCase() ===
                      String(dept.region).toUpperCase()
                  );

                  return (
                    <tr
                      key={dept.codigo}
                      onClick={() => cargarDepartamento(indiceOriginal)}
                      className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                    >
                      <td>{dept.codigo}</td>
                      <td>{dept.nombre}</td>
                      <td>
                        {regionEncontrada
                          ? `${regionEncontrada.codigo} - ${regionEncontrada.nombre}`
                          : dept.region}
                      </td>
                      <td>
                        <span
                          className={
                            dept.estado === "Sí"
                              ? "estado-activo"
                              : "estado-inactivo"
                          }
                        >
                          {dept.estado}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* BOTONES DE NAVEGACIÓN INTELIGENTES */}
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

export default Departamento;