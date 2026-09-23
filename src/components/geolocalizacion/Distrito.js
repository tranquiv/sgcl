import { useState, useRef } from "react";
import "./Distrito.css";

function Distrito({
  departamentos,
  distritos,
  setDistritos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [departamento, setDepartamento] =
    useState("");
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

  const codigoExiste = distritos.some(
    (distrito, index) =>
      distrito.codigo.toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  // Código válido
  const codigoValido =
    codigo.length === 6 && !codigoExiste;

  // ==========================================
  // CONTROLAR CÓDIGO
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo = valor.slice(0, 6);

    setCodigo(nuevoCodigo);

    // Si cambia el código, limpiar campos dependientes
    if (nuevoCodigo.length !== 6) {
      setNombre("");
      setDepartamento("");
    }
  };

  // ==========================================
  // NUEVO
  // ==========================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setDepartamento("");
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
      alert(
        "Presione Nuevo para registrar un nuevo distrito."
      );
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Distrito no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 6) {
      alert(
        "El código de distrito debe tener exactamente 6 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(
        `El código de distrito "${codigo}" ya existe.`
      );
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Distrito no puede quedar vacío."
      );
      return;
    }

    // Departamento
    if (
      !departamento ||
      departamento.trim() === ""
    ) {
      alert("Debe seleccionar un departamento.");
      return;
    }

    // Verificar que el departamento exista
    const departamentoExiste = departamentos.some(
      (dep) => dep.codigo === departamento
    );

    if (!departamentoExiste) {
      alert(
        "El departamento seleccionado no es válido."
      );
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    const nuevoDistrito = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      departamento: departamento,
      estado: estado,
    };

    setDistritos([
      ...distritos,
      nuevoDistrito,
    ]);

    alert("Distrito guardado correctamente.");

    // Volver a modo consulta
    setModo("consulta");
    setIndiceActual(-1);
    setCodigo("");
    setNombre("");
    setDepartamento("");
    setEstado("Sí");
  };

  // ==========================================
  // CARGAR DISTRITO
  // ==========================================

  const cargarDistrito = (indice) => {
    const distrito = distritos[indice];

    setCodigo(distrito.codigo);
    setNombre(distrito.nombre);
    setDepartamento(distrito.departamento);
    setEstado(distrito.estado);
    setIndiceActual(indice);

    // Siempre queda en consulta
    setModo("consulta");
  };

  // ==========================================
  // PRIMERO
  // ==========================================

  const primero = () => {
    if (distritos.length > 0) {
      cargarDistrito(0);
    }
  };

  // ==========================================
  // ANTERIOR
  // ==========================================

  const anterior = () => {
    if (indiceActual > 0) {
      cargarDistrito(indiceActual - 1);
    }
  };

  // ==========================================
  // SIGUIENTE
  // ==========================================

  const siguiente = () => {
    if (indiceActual < distritos.length - 1) {
      cargarDistrito(indiceActual + 1);
    }
  };

  // ==========================================
  // ÚLTIMO
  // ==========================================

  const ultimo = () => {
    if (distritos.length > 0) {
      cargarDistrito(distritos.length - 1);
    }
  };

  // ==========================================
  // EDITAR
  // ==========================================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un distrito para editar.");
      return;
    }

    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // ACTUALIZAR DISTRITO
  // ==========================================

  const actualizar = () => {
    if (modo !== "editar") {
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Distrito no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 6) {
      alert(
        "El código de distrito debe tener exactamente 6 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(
        `El código de distrito "${codigo}" ya existe.`
      );
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Distrito no puede quedar vacío."
      );
      return;
    }

    // Departamento
    if (
      !departamento ||
      departamento.trim() === ""
    ) {
      alert("Debe seleccionar un departamento.");
      return;
    }

    // Verificar que el departamento exista
    const departamentoExiste = departamentos.some(
      (dep) => dep.codigo === departamento
    );

    if (!departamentoExiste) {
      alert(
        "El departamento seleccionado no es válido."
      );
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    const distritosActualizados = [
      ...distritos,
    ];

    distritosActualizados[indiceActual] = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      departamento: departamento,
      estado: estado,
    };

    setDistritos(distritosActualizados);

    alert("Distrito modificado correctamente.");

    setModo("consulta");
  };

  // ==========================================
  // DESHACER
  // ==========================================

  const deshacer = () => {
    // Si estamos editando
    if (modo === "editar" && indiceActual !== -1) {
      cargarDistrito(indiceActual);
      return;
    }

    // Si estamos creando
    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setDepartamento("");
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
      alert("Seleccione un distrito.");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    const distritosActualizados = [
      ...distritos,
    ];

    distritosActualizados[indiceActual] = {
      ...distritosActualizados[indiceActual],
      estado: nuevoEstado,
    };

    setDistritos(distritosActualizados);
    setEstado(nuevoEstado);

    alert(
      nuevoEstado === "Sí"
        ? "Distrito activado correctamente."
        : "Distrito desactivado correctamente."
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
    <div className="distrito-container">

      {/* ======================================
          ENCABEZADO
      ====================================== */}

      <div className="form-header">

        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>
            SGCL - Sistema de Gestión Ciclo Librería
          </p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>
            Geolocalización - Distritos
          </p>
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

      <div className="distrito-formulario">

        <h2>Registro de Distritos</h2>

        <form onSubmit={guardar}>

          {/* CÓDIGO */}

          <div className="campo">

            <label htmlFor="codigoDistrito">
              Código de Distrito
            </label>

            <input
              ref={codigoRef}
              id="codigoDistrito"
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: DIS001"
              maxLength={6}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              codigo.length > 0 &&
              codigo.length < 6 && (
                <small className="mensaje">
                  El código debe tener 6 caracteres.
                </small>
              )}

            {formularioActivo &&
              codigoExiste &&
              codigo.length === 6 && (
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

            <label htmlFor="nombreDistrito">
              Nombre de Distrito
            </label>

            <input
              id="nombreDistrito"
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              placeholder={
                codigoValido
                  ? "Ej: Villarrica"
                  : "Primero valide el código"
              }
              maxLength={100}
              disabled={
                !formularioActivo ||
                !codigoValido
              }
            />

            {!formularioActivo && (
              <small className="mensaje">
                Presione "Nuevo" o "Editar" para modificar los datos.
              </small>
            )}

            {formularioActivo && !codigoValido && (
              <small className="mensaje">
                Complete un código válido de 6 caracteres para habilitar este campo.
              </small>
            )}

            {formularioActivo &&
              codigoValido &&
              nombre.length > 0 &&
              nombre.trim() === "" && (
                <small className="error">
                  ⚠ El campo Nombre de Distrito no puede estar vacío.
                </small>
              )}

            {formularioActivo && codigoValido && (
              <small className="contador">
                {nombre.length}/100 caracteres
              </small>
            )}

          </div>

          {/* DEPARTAMENTO */}

          <div className="campo">

            <label htmlFor="departamentoDistrito">
              Departamento
            </label>

            <select
              id="departamentoDistrito"
              value={departamento}
              onChange={(e) =>
                setDepartamento(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre ||
                nombre.trim() === ""
              }
            >

              <option value="">
                Seleccione un departamento
              </option>

              {departamentos.map((dep) => (
                <option
                  key={dep.codigo}
                  value={dep.codigo}
                >
                  {dep.codigo} - {dep.nombre}
                </option>
              ))}

            </select>

            {formularioActivo &&
              codigoValido &&
              nombre.trim() !== "" &&
              departamento === "" && (
                <small className="mensaje">
                  Seleccione un departamento.
                </small>
              )}

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label htmlFor="estadoDistrito">
              Estado
            </label>

            <select
              id="estadoDistrito"
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre ||
                nombre.trim() === "" ||
                !departamento
              }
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
          disabled={distritos.length === 0}
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            distritos.length === 0 ||
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            distritos.length === 0 ||
            indiceActual === -1 ||
            indiceActual >= distritos.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={distritos.length === 0}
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

      <div className="distrito-listado">

        <div className="listado-header">

          <div>
            <h2>Distritos Registrados</h2>

            <p>
              Seleccione un registro para consultar sus datos.
            </p>
          </div>

          <button
            className="btn-imprimir"
            onClick={imprimir}
            disabled={distritos.length === 0}
          >
            🖨 Imprimir listado
          </button>

        </div>

        {distritos.length === 0 ? (

          <div className="lista-vacia">
            <p>
              No hay distritos registrados.
            </p>

            <small>
              Presione "Nuevo" para registrar el primer distrito.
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
                  <th>Departamento</th>
                  <th>Estado</th>
                </tr>

              </thead>

              <tbody>

                {distritos.map(
                  (distrito, index) => {

                    const departamentoEncontrado =
                      departamentos.find(
                        (dep) =>
                          dep.codigo ===
                          distrito.departamento
                      );

                    return (
                      <tr
                        key={distrito.codigo}
                        onClick={() =>
                          cargarDistrito(index)
                        }
                        className={
                          indiceActual === index
                            ? "fila-seleccionada"
                            : ""
                        }
                      >

                        <td>
                          {index + 1}
                        </td>

                        <td>
                          {distrito.codigo}
                        </td>

                        <td>
                          {distrito.nombre}
                        </td>

                        <td>
                          {departamentoEncontrado
                            ? `${departamentoEncontrado.codigo} - ${departamentoEncontrado.nombre}`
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
                  }
                )}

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

export default Distrito;