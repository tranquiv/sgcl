import { useState, useRef } from "react";
import "./Region.css";

function Region({ regiones, setRegiones, onVolver }) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);

  // CONSULTA / NUEVO / EDITAR
  const [modo, setModo] = useState("consulta");

  // Referencia al campo Código
  const codigoRef = useRef(null);

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // ==========================================
  // ESTADOS DEL FORMULARIO
  // ==========================================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ==========================================
  // VERIFICAR CÓDIGO REPETIDO
  // ==========================================

  const codigoExiste = regiones.some(
    (region, index) =>
      region.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  // Código válido
  const codigoValido =
    codigo.length === 4 && !codigoExiste;

  // ==========================================
  // CONTROLAR CÓDIGO
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo = valor.slice(0, 4);

    setCodigo(nuevoCodigo);

    // Si cambia el código, limpiar nombre
    if (nuevoCodigo.length !== 4) {
      setNombre("");
    }
  };

  // ==========================================
  // NUEVO
  // ==========================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setEstado("Sí");
    setIndiceActual(-1);
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // GUARDAR
  // ==========================================

  const guardar = (e) => {
    if (e) {
      e.preventDefault();
    }

    // Solo guardar en modo nuevo
    if (modo !== "nuevo") {
      alert("Presione Nuevo para registrar una nueva región.");
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Región no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 4) {
      alert(
        "El código de región debe tener exactamente 4 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(`El código de región "${codigo}" ya existe.`);
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Región no puede quedar vacío."
      );
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    const nuevaRegion = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      estado: estado,
    };

    setRegiones([...regiones, nuevaRegion]);

    alert("Región guardada correctamente.");

    // Volver a modo consulta
    setModo("consulta");
    setIndiceActual(-1);
    setCodigo("");
    setNombre("");
    setEstado("Sí");
  };

  // ==========================================
  // CARGAR REGIÓN
  // ==========================================

  const cargarRegion = (indice) => {
    const region = regiones[indice];

    setCodigo(region.codigo);
    setNombre(region.nombre);
    setEstado(region.estado);
    setIndiceActual(indice);

    // Siempre queda en consulta
    setModo("consulta");
  };

  // ==========================================
  // PRIMERO
  // ==========================================

  const primero = () => {
    if (regiones.length > 0) {
      cargarRegion(0);
    }
  };

  // ==========================================
  // ANTERIOR
  // ==========================================

  const anterior = () => {
    if (indiceActual > 0) {
      cargarRegion(indiceActual - 1);
    }
  };

  // ==========================================
  // SIGUIENTE
  // ==========================================

  const siguiente = () => {
    if (indiceActual < regiones.length - 1) {
      cargarRegion(indiceActual + 1);
    }
  };

  // ==========================================
  // ÚLTIMO
  // ==========================================

  const ultimo = () => {
    if (regiones.length > 0) {
      cargarRegion(regiones.length - 1);
    }
  };

  // ==========================================
  // EDITAR
  // ==========================================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione una región para editar.");
      return;
    }

    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // ACTUALIZAR REGIÓN
  // ==========================================

  const actualizar = () => {
    if (modo !== "editar") {
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Región no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 4) {
      alert(
        "El código de región debe tener exactamente 4 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(`El código de región "${codigo}" ya existe.`);
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Región no puede quedar vacío."
      );
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    const regionesActualizadas = [...regiones];

    regionesActualizadas[indiceActual] = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      estado: estado,
    };

    setRegiones(regionesActualizadas);

    alert("Región modificada correctamente.");

    setModo("consulta");
  };

  // ==========================================
  // DESHACER
  // ==========================================

  const deshacer = () => {
    // Si estamos editando
    if (modo === "editar" && indiceActual !== -1) {
      cargarRegion(indiceActual);
      return;
    }

    // Si estamos creando
    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setEstado("Sí");
      setIndiceActual(-1);
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
  };

  // ==========================================
  // ACTIVAR / DESACTIVAR
  // ==========================================

  const activarDesactivar = () => {
    if (indiceActual === -1) {
      alert("Seleccione una región.");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    const regionesActualizadas = [...regiones];

    regionesActualizadas[indiceActual] = {
      ...regionesActualizadas[indiceActual],
      estado: nuevoEstado,
    };

    setRegiones(regionesActualizadas);
    setEstado(nuevoEstado);

    alert(
      nuevoEstado === "Sí"
        ? "Región activada correctamente."
        : "Región desactivada correctamente."
    );
  };

  // ==========================================
  // IMPRIMIR
  // ==========================================

  const imprimir = () => {
    window.print();
  };

  // ==========================================
  // VOLVER
  // ==========================================

  const volver = () => {
    if (modo === "nuevo" || modo === "editar") {
      const confirmar = window.confirm(
        "Hay cambios sin finalizar. ¿Desea volver sin guardar?"
      );

      if (!confirmar) {
        return;
      }
    }

    if (onVolver) {
      onVolver();
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="region-container">

      {/* ======================================
          ENCABEZADO
      ====================================== */}

      <div className="form-header">

        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>Geolocalización - Regiones</p>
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

      {/* ======================================
          FORMULARIO
      ====================================== */}

      <div className="region-formulario">

        <h2>Registro de Regiones</h2>

        <form onSubmit={guardar}>

          {/* CÓDIGO */}

          <div className="campo">

            <label htmlFor="codigo">
              Código de Región
            </label>

            <input
              ref={codigoRef}
              id="codigo"
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: REG1"
              maxLength={4}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              codigo.length > 0 &&
              codigo.length < 4 && (
                <small className="mensaje">
                  El código debe tener 4 caracteres.
                </small>
              )}

            {formularioActivo &&
              codigoExiste &&
              codigo.length === 4 && (
                <small className="error">
                  ⚠ El código "{codigo}" ya existe.
                </small>
              )}

            {formularioActivo && codigoValido && (
              <small className="mensaje">
                ✓ Código disponible.
              </small>
            )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label htmlFor="nombre">
              Nombre de Región
            </label>

            <input
              id="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={
                codigoValido
                  ? "Ej: Oriental"
                  : "Primero valide el código"
              }
              maxLength={100}
              disabled={!formularioActivo || !codigoValido}
            />

            {!formularioActivo && (
              <small className="mensaje">
                Presione "Nuevo" o "Editar" para modificar los datos.
              </small>
            )}

            {formularioActivo && !codigoValido && (
              <small className="mensaje">
                Complete un código válido de 4 caracteres para habilitar este campo.
              </small>
            )}

            {formularioActivo &&
              codigoValido &&
              nombre.length > 0 &&
              nombre.trim() === "" && (
                <small className="error">
                  ⚠ El campo Nombre de Región no puede estar vacío.
                </small>
              )}

            {formularioActivo && codigoValido && (
              <small className="contador">
                {nombre.length}/100 caracteres
              </small>
            )}

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label htmlFor="estado">
              Estado
            </label>

            <select
              id="estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              disabled={!formularioActivo || !codigoValido}
            >
              <option value="Sí">Sí</option>
              <option value="No">No</option>
            </select>

          </div>

        </form>

      </div>

      {/* ======================================
          NAVEGACIÓN DE REGISTROS
      ====================================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={regiones.length === 0}
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            regiones.length === 0 ||
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            regiones.length === 0 ||
            indiceActual === -1 ||
            indiceActual >= regiones.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={regiones.length === 0}
        >
          Último ⏭
        </button>

      </div>

      {/* ======================================
          OPERACIONES
      ====================================== */}

      <div className="botones-operacion">

        <button onClick={nuevo}>
          Nuevo
        </button>

        <button
          onClick={
            modo === "editar"
              ? actualizar
              : guardar
          }
          disabled={
            modo !== "nuevo" &&
            modo !== "editar"
          }
        >
          Guardar
        </button>

        <button
          onClick={editar}
          disabled={
            indiceActual === -1 ||
            modo === "nuevo" ||
            modo === "editar"
          }
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={
            modo !== "nuevo" &&
            modo !== "editar"
          }
        >
          Deshacer
        </button>

        <button
          onClick={activarDesactivar}
          disabled={indiceActual === -1}
        >
          {estado === "Sí"
            ? "Desactivar"
            : "Activar"}
        </button>

      </div>

      {/* ======================================
          LISTADO
      ====================================== */}

      <div className="region-listado">

        <div className="listado-header">

          <div>
            <h2>Regiones Registradas</h2>

            <p>
              Seleccione un registro para consultar sus datos.
            </p>
          </div>

          <button
            className="btn-imprimir"
            onClick={imprimir}
            disabled={regiones.length === 0}
          >
            🖨 Imprimir listado
          </button>

        </div>

        {regiones.length === 0 ? (

          <div className="lista-vacia">
            <p>No hay regiones registradas.</p>
            <small>
              Presione "Nuevo" para registrar la primera región.
            </small>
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

                {regiones.map((region, index) => (

                  <tr
                    key={region.codigo}
                    onClick={() => cargarRegion(index)}
                    className={
                      indiceActual === index
                        ? "fila-seleccionada"
                        : ""
                    }
                  >

                    <td>{index + 1}</td>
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

          </div>

        )}

      </div>

      {/* ======================================
          VOLVER
      ====================================== */}

      <div className="boton-volver">

        <button
          className="btn-volver"
          onClick={volver}
        >
          ← Volver
        </button>

      </div>

    </div>
  );
}

export default Region;