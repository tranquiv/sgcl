import { useState, useRef } from "react";
import "./Distrito.css";

function Distrito({
  departamentos = [],
  distritos = [],
  setDistritos,
  onVolver
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // Estados de Filtros
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroDepartamento, setFiltroDepartamento] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const departamentoRef = useRef(null);
  const estadoRef = useRef(null);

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
  const codigoExiste = distritos.some(
    (dist, index) =>
      String(dist.codigo).toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 4 && /^[A-Z0-9]{4}$/.test(codigo) && !codigoExiste;

  const departamentoExiste = (valor) => {
    return departamentos.some(
      (d) => String(d.codigo).toUpperCase() === String(valor).toUpperCase()
    );
  };

  const manejarCodigo = (e) => {
    let valor = e.target.value.toUpperCase();
    valor = valor.replace(/[^A-Z0-9]/g, "").slice(0, 4);

    setCodigo(valor);

    if (valor.length < 4) {
      setNombre("");
      setDepartamento("");
      setEstado("Sí");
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
    } else if (codigo.length !== 4) {
      mensaje = "El código debe tener exactamente 4 caracteres.";
    } else if (!/^[A-Z0-9]{4}$/.test(codigo)) {
      mensaje = "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje = `El código de distrito "${codigo}" ya existe.`;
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

  const validarDepartamentoParaMover = () => {
    if (!departamento.trim()) {
      setErrores((prev) => ({
        ...prev,
        departamento: "Debe seleccionar un departamento.",
      }));

      setTimeout(() => {
        departamentoRef.current?.focus();
      }, 0);

      return false;
    } else if (!departamentoExiste(departamento)) {
      setErrores((prev) => ({
        ...prev,
        departamento: "El departamento seleccionado no existe.",
      }));

      setTimeout(() => {
        departamentoRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      departamento: "",
    }));

    return true;
  };

  const validarDepartamentoAlSalir = () => {
    if (!formularioActivo) return;
    validarDepartamentoParaMover();
  };

  // ============================================================
  // INTERCEPCIÓN DE FOCOS Y CLICS
  // ============================================================
  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;
    const activo = document.activeElement;
    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) e.preventDefault();
    } else if (activo === departamentoRef.current) {
      if (!validarDepartamentoParaMover()) e.preventDefault();
    }
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover()) e.preventDefault();
  };

  const manejarIntentoDepartamento = (e) => {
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
      !validarDepartamentoParaMover()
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
      } else if (document.activeElement === departamentoRef.current) {
        if (!validarDepartamentoParaMover()) e.preventDefault();
      }
    }
  };

  const validarCodigoTecla = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;
    if (!validarCodigoParaMover()) {
      e.preventDefault();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => nombreRef.current?.focus(), 0);
    }
  };

  const validarNombreTecla = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;
    if (!validarNombreParaMover()) {
      e.preventDefault();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => departamentoRef.current?.focus(), 0);
    }
  };

  const validarDepartamentoTecla = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;
    if (!validarDepartamentoParaMover()) {
      e.preventDefault();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => estadoRef.current?.focus(), 0);
    }
  };

  // ============================================================
  // OPERACIONES CRUD
  // ============================================================
  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setDepartamento("");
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
    if (!codigo || codigo.length !== 4) {
      erroresValidacion.codigo = "El código debe tener exactamente 4 caracteres.";
    }
    if (!nombre.trim()) {
      erroresValidacion.nombre = "El nombre es obligatorio.";
    }
    if (!departamento.trim()) {
      erroresValidacion.departamento = "Debe seleccionar un departamento.";
    }
    if (codigoExiste) {
      erroresValidacion.codigo = `El código de distrito "${codigo}" ya existe.`;
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      if (erroresValidacion.codigo) codigoRef.current?.focus();
      else if (erroresValidacion.nombre) nombreRef.current?.focus();
      else if (erroresValidacion.departamento) departamentoRef.current?.focus();
      return;
    }

    try {
      const respuesta = await fetch("http://localhost:5000/api/distritos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, nombre, departamento, estado }),
      });

      const datos = await respuesta.json();
      if (!respuesta.ok) {
        alert(datos.mensaje || "No se pudo guardar el distrito.");
        return;
      }

      setDistritos((prev) => [
        ...prev,
        datos.distrito || { codigo, nombre, departamento, estado },
      ]);
      alert("Distrito guardado correctamente.");
      setModo("consulta");
      setErrores({});
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const cargarDistrito = (indice) => {
    if (formularioActivo) {
      alert("Debe guardar o deshacer los cambios antes de seleccionar otro registro.");
      return;
    }
    if (indice < 0 || indice >= distritos.length) return;

    const dist = distritos[indice];
    setCodigo(dist.codigo);
    setNombre(dist.nombre);
    setDepartamento(dist.departamento);
    setEstado(dist.estado || "Sí");
    setIndiceActual(indice);
    setCodigoOriginal(dist.codigo);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Debe seleccionar un distrito para editar.");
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
    if (!codigo || codigo.length !== 4) {
      erroresValidacion.codigo = "El código debe tener exactamente 4 caracteres.";
    }
    if (!nombre.trim()) {
      erroresValidacion.nombre = "El nombre es obligatorio.";
    }
    if (!departamento.trim()) {
      erroresValidacion.departamento = "Debe seleccionar un departamento.";
    }

    const codigoDuplicado = distritos.some(
      (dist, index) =>
        String(dist.codigo).toUpperCase() === codigo.toUpperCase() &&
        index !== indiceActual
    );

    if (codigoDuplicado) {
      erroresValidacion.codigo = `El código de distrito "${codigo}" ya existe.`;
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      if (erroresValidacion.codigo) codigoRef.current?.focus();
      else if (erroresValidacion.nombre) nombreRef.current?.focus();
      else if (erroresValidacion.departamento) departamentoRef.current?.focus();
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/distritos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ codigo, nombre, departamento, estado }),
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
        alert(datos.mensaje || "No se pudo actualizar el distrito.");
        return;
      }

      const distritosActualizados = [...distritos];
      distritosActualizados[indiceActual] = datos.distrito || {
        codigo,
        nombre,
        departamento,
        estado,
      };
      setDistritos(distritosActualizados);
      setCodigoOriginal(codigo);
      alert("Distrito actualizado correctamente.");
      setModo("consulta");
      setErrores({});
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const deshacer = () => {
    if (modo === "editar" && indiceActual !== -1) {
      const dist = distritos[indiceActual];
      setCodigo(dist.codigo);
      setNombre(dist.nombre);
      setDepartamento(dist.departamento);
      setEstado(dist.estado || "Sí");
    } else {
      setCodigo("");
      setNombre("");
      setDepartamento("");
      setEstado("Sí");
    }
    setErrores({});
    setModo("consulta");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Debe seleccionar un distrito.");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";
    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/distritos/${codigo}/estado`,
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

      const distritosActualizados = [...distritos];
      distritosActualizados[indiceActual] = datos.distrito || {
        ...distritos[indiceActual],
        estado: nuevoEstado,
      };
      setDistritos(distritosActualizados);
      setEstado(nuevoEstado);
      alert(`Distrito ${nuevoEstado === "Sí" ? "activado" : "desactivado"} correctamente.`);
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const imprimir = () => window.print();
  const volver = () => {
    if (formularioActivo) {
      const confirmar = window.confirm("Hay cambios en el formulario. ¿Desea salir sin guardar?");
      if (!confirmar) return;
    }
    if (onVolver) onVolver();
  };

  // ============================================================
  // FILTRADO Y NAVEGACIÓN
  // ============================================================
  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroDepartamento("TODOS");
    setFiltroEstado("TODOS");
  };

  const distritosFiltrados = distritos
    .map((distrito, indiceOriginal) => ({ distrito, indiceOriginal }))
    .filter(({ distrito }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(distrito.codigo || "").toLowerCase().includes(busqueda) ||
        String(distrito.nombre || "").toLowerCase().includes(busqueda);

      const coincideDepartamento =
        filtroDepartamento === "TODOS" ||
        String(distrito.departamento || "").toUpperCase() === filtroDepartamento.toUpperCase();

      const coincideEstado =
        filtroEstado === "TODOS" || String(distrito.estado || "") === filtroEstado;

      return coincideBusqueda && coincideDepartamento && coincideEstado;
    });

  const indicesFiltrados = distritosFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () => distritosFiltrados.length > 0 && cargarDistrito(distritosFiltrados[0].indiceOriginal);
  const anterior = () => posicionActualFiltrada > 0 && cargarDistrito(distritosFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () => posicionActualFiltrada >= 0 && posicionActualFiltrada < distritosFiltrados.length - 1 && cargarDistrito(distritosFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () => distritosFiltrados.length > 0 && cargarDistrito(distritosFiltrados[distritosFiltrados.length - 1].indiceOriginal);

  return (
    <div className="distrito-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>Datos de la Empresa</strong>
          <p>Librería Ciclo</p>
        </div>
        <div>
          <strong>Módulo</strong>
          <p>Localización - Distritos</p>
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
      <div className="distrito-formulario">
        <h2>Registro de Distritos</h2>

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
            onKeyDown={validarCodigoTecla}
            onBlur={validarCodigoAlSalir}
            onMouseDown={manejarIntentoCodigo}
            placeholder="Ej: 0001"
            maxLength={4}
            disabled={!formularioActivo}
            className={errores.codigo ? "campo-error" : ""}
          />
          {formularioActivo && codigo.length < 4 && (
            <small className="mensaje">El código debe tener exactamente 4 caracteres.</small>
          )}
          {formularioActivo && codigo.length === 4 && codigoExiste && (
            <small className="error">⚠ El código de distrito "{codigo}" ya existe.</small>
          )}
          {formularioActivo && codigo.length === 4 && !codigoExiste && /^[A-Z0-9]{4}$/.test(codigo) && (
            <small className="mensaje">✓ Código disponible.</small>
          )}
          {errores.codigo && !(codigo.length === 4 && codigoExiste) && (
            <small className="error">⚠ {errores.codigo}</small>
          )}
          <div className="contador">{codigo.length}/4</div>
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
            onKeyDown={validarNombreTecla}
            onBlur={validarNombreAlSalir}
            onMouseDown={manejarIntentoNombre}
            placeholder={codigoValido ? "Ej: Villarrica" : "Primero valide el código"}
            maxLength={100}
            disabled={!formularioActivo}
            className={errores.nombre ? "campo-error" : ""}
          />
          {errores.nombre && <small className="error">⚠ {errores.nombre}</small>}
          <div className="contador">{nombre.length}/100</div>
        </div>

        {/* DEPARTAMENTO */}
        <div className="campo">
          <label htmlFor="departamento">Departamento:</label>
          <select
            ref={departamentoRef}
            id="departamento"
            value={departamento}
            onChange={(e) => {
              setDepartamento(e.target.value);
              setErrores((prev) => ({ ...prev, departamento: "" }));
            }}
            onKeyDown={validarDepartamentoTecla}
            onBlur={validarDepartamentoAlSalir}
            onMouseDown={manejarIntentoDepartamento}
            disabled={!formularioActivo}
            className={errores.departamento ? "campo-error" : ""}
          >
            <option value="">Seleccione un departamento</option>
            {departamentos
              .filter((d) => d.estado === "Sí")
              .map((d) => (
                <option key={d.codigo} value={d.codigo}>
                  {d.codigo} - {d.nombre}
                </option>
              ))}
          </select>
          {errores.departamento && (
            <small className="error">⚠ {errores.departamento}</small>
          )}
        </div>

        {/* ESTADO */}
        <div className="campo">
          <label htmlFor="estado">Estado:</label>
          <select
            ref={estadoRef}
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

      {/* BOTONES DE OPERACIÓN */}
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
      <div className="distrito-listado">
        <h2>Distritos Registrados</h2>
        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {/* BARRA DE FILTROS */}
        {distritos.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Distrito</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código o nombre"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>
            <div className="filtro-grupo">
              <label>Departamento</label>
              <select
                value={filtroDepartamento}
                onChange={(e) => setFiltroDepartamento(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                {departamentos.map((d) => (
                  <option key={d.codigo} value={d.codigo}>
                    {d.codigo} - {d.nombre}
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

        {distritos.length === 0 ? (
          <p>No hay distritos registrados.</p>
        ) : distritosFiltrados.length === 0 ? (
          <p>No hay resultados para los filtros aplicados.</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Departamento</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {distritosFiltrados.map(({ distrito, indiceOriginal }, index) => {
                  const deptoEncontrado = departamentos.find(
                    (d) =>
                      String(d.codigo).toUpperCase() ===
                      String(distrito.departamento).toUpperCase()
                  );

                  return (
                    <tr
                      key={indiceOriginal}
                      onClick={() => cargarDistrito(indiceOriginal)}
                      className={
                        indiceOriginal === indiceActual ? "fila-seleccionada" : ""
                      }
                    >
                      <td>{index + 1}</td>
                      <td>{distrito.codigo}</td>
                      <td>{distrito.nombre}</td>
                      <td>
                        {deptoEncontrado
                          ? `${deptoEncontrado.codigo} - ${deptoEncontrado.nombre}`
                          : distrito.departamento}
                      </td>
                      <td>
                        <span
                          className={
                            distrito.estado === "Sí"
                              ? "estado-activo"
                              : "estado-inactivo"
                          }
                        >
                          {distrito.estado}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* BOTONES DE NAVEGACIÓN INTELIGENTES */}
            <div className="navegacion-botones">
              <button onClick={primero} disabled={distritosFiltrados.length === 0 || posicionActualFiltrada === 0}>
                <span className="material-symbols-outlined">first_page</span> Primero
              </button>
              <button onClick={anterior} disabled={posicionActualFiltrada <= 0}>
                <span className="material-symbols-outlined">navigate_before</span> Anterior
              </button>
              <button onClick={siguiente} disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= distritosFiltrados.length - 1}>
                Siguiente <span className="material-symbols-outlined">navigate_next</span>
              </button>
              <button onClick={ultimo} disabled={distritosFiltrados.length === 0 || posicionActualFiltrada === distritosFiltrados.length - 1}>
                Último <span className="material-symbols-outlined">last_page</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Distrito;