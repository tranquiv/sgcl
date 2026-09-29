import { useState, useRef } from "react";
import "./Departamento.css";

function Departamento({
  regiones,
  departamentos,
  setDepartamentos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [region, setRegion] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);

  // Código original utilizado al editar
  const [codigoOriginal, setCodigoOriginal] = useState("");

  // CONSULTA / NUEVO / EDITAR
  const [modo, setModo] = useState("consulta");

  // Referencia al campo Código
  const codigoRef = useRef(null);

  // Referencia al campo Nombre
  const nombreRef = useRef(null);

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

  const codigoExiste = departamentos.some(
    (departamento, index) =>
      departamento.codigo.toString().toUpperCase() ===
        codigo.toString().toUpperCase() &&
      index !== indiceActual
  );

  // ==========================================
  // CÓDIGO VÁLIDO
  // Departamento: exactamente 2 caracteres
  // Puede contener letras o números
  // ==========================================

  const codigoValido =
    codigo.length === 2 &&
    /^[A-Z0-9]{2}$/.test(codigo) &&
    !codigoExiste;

  // ==========================================
  // CONTROLAR CÓDIGO
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo = valor.slice(0, 2);

    setCodigo(nuevoCodigo);

    // Si cambia el código, limpiar campos dependientes
    if (nuevoCodigo.length !== 2) {
      setNombre("");
      setRegion("");
    }
  };

  // ==========================================
  // CONTROLAR TAB Y ENTER EN CÓDIGO
  // ==========================================

  const manejarTabCodigo = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    if (!formularioActivo) {
      return;
    }

    // Código incompleto
    if (codigo.length !== 2) {
      e.preventDefault();

      alert(
        "El código de departamento debe tener exactamente 2 caracteres."
      );

      codigoRef.current?.focus();

      return;
    }

    // Código con caracteres no permitidos
    if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      e.preventDefault();

      alert(
        "El código de departamento debe contener solamente letras o números."
      );

      codigoRef.current?.focus();

      return;
    }

    // Código repetido
    if (codigoExiste) {
      e.preventDefault();

      alert(
        `El código de departamento "${codigo}" ya existe.`
      );

      codigoRef.current?.focus();

      return;
    }

    // Si presiona Enter con código válido,
    // pasar directamente al campo Nombre
    if (e.key === "Enter") {
      e.preventDefault();

      nombreRef.current?.focus();
    }

    // Si presiona Tab con código válido,
    // continúa normalmente al siguiente campo.
  };

  // ==========================================
  // CONTROLAR TAB Y ENTER EN NOMBRE
  // ==========================================

  const manejarTabNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    if (!formularioActivo) {
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      e.preventDefault();

      alert(
        "El campo Nombre de Departamento no puede quedar vacío."
      );

      nombreRef.current?.focus();

      return;
    }

    // Si presiona Enter con nombre válido,
    // se permite el comportamiento normal del formulario.
  };

  // ==========================================
  // NUEVO
  // ==========================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setRegion("");
    setEstado("Sí");
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // GUARDAR
  // ==========================================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    // Solo guardar en modo nuevo
    if (modo !== "nuevo") {
      alert(
        "Presione Nuevo para registrar un nuevo departamento."
      );
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Departamento no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código válido
    if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      alert(
        "El código de departamento debe contener solamente letras o números y tener 2 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 2) {
      alert(
        "El código de departamento debe tener exactamente 2 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(
        `El código de departamento "${codigo}" ya existe.`
      );
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Departamento no puede quedar vacío."
      );
      nombreRef.current?.focus();
      return;
    }

    // Región
    if (!region || region.trim() === "") {
      alert("Debe seleccionar una región.");
      return;
    }

    // Verificar que la región exista
    const regionExiste = regiones.some(
      (reg) =>
        reg.codigo.toString().toUpperCase() ===
        region.toString().toUpperCase()
    );

    if (!regionExiste) {
      alert("La región seleccionada no es válida.");
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/departamentos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            region: region,
            estado: estado,
          }),
        }
      );

      const texto = await respuesta.text();

      let datos = {};

      try {
        datos = JSON.parse(texto);
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            datos.error ||
            "Error al guardar el departamento."
        );
        return;
      }

      const departamentoGuardado = {
        codigo:
          datos.departamento?.codigo ||
          codigo.trim(),

        nombre:
          datos.departamento?.nombre ||
          nombre.trim(),

        region:
          datos.departamento?.region ||
          region,

        estado:
          datos.departamento?.estado ||
          estado ||
          "Sí",
      };

      setDepartamentos([
        ...departamentos,
        departamentoGuardado,
      ]);

      alert("Departamento guardado correctamente.");

      // Volver a modo consulta
      setModo("consulta");
      setIndiceActual(-1);
      setCodigo("");
      setNombre("");
      setRegion("");
      setEstado("Sí");
      setCodigoOriginal("");

    } catch (error) {
      console.error(
        "Error al guardar departamento:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
  };

  // ==========================================
  // CARGAR DEPARTAMENTO
  // ==========================================

  const cargarDepartamento = (indice) => {
    const departamento = departamentos[indice];

    setCodigo(
      departamento.codigo.toString().toUpperCase()
    );

    setNombre(departamento.nombre);
    setRegion(departamento.region);
    setEstado(departamento.estado || "Sí");
    setIndiceActual(indice);

    setCodigoOriginal(
      departamento.codigo
    );

    // Siempre queda en consulta
    setModo("consulta");
  };

  // ==========================================
  // PRIMERO
  // ==========================================

  const primero = () => {
    if (departamentos.length > 0) {
      cargarDepartamento(0);
    }
  };

  // ==========================================
  // ANTERIOR
  // ==========================================

  const anterior = () => {
    if (indiceActual > 0) {
      cargarDepartamento(indiceActual - 1);
    }
  };

  // ==========================================
  // SIGUIENTE
  // ==========================================

  const siguiente = () => {
    if (indiceActual < departamentos.length - 1) {
      cargarDepartamento(indiceActual + 1);
    }
  };

  // ==========================================
  // ÚLTIMO
  // ==========================================

  const ultimo = () => {
    if (departamentos.length > 0) {
      cargarDepartamento(
        departamentos.length - 1
      );
    }
  };

  // ==========================================
  // EDITAR
  // ==========================================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un departamento para editar.");
      return;
    }

    setCodigoOriginal(
      departamentos[indiceActual].codigo
    );

    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // ACTUALIZAR DEPARTAMENTO
  // ==========================================

  const actualizar = async () => {
    if (modo !== "editar") {
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Departamento no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código válido
    if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      alert(
        "El código de departamento debe contener solamente letras o números y tener 2 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 2) {
      alert(
        "El código de departamento debe tener exactamente 2 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(
        `El código de departamento "${codigo}" ya existe.`
      );
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Departamento no puede quedar vacío."
      );
      nombreRef.current?.focus();
      return;
    }

    // Región
    if (!region || region.trim() === "") {
      alert("Debe seleccionar una región.");
      return;
    }

    // Verificar que la región exista
    const regionExiste = regiones.some(
      (reg) =>
        reg.codigo.toString().toUpperCase() ===
        region.toString().toUpperCase()
    );

    if (!regionExiste) {
      alert("La región seleccionada no es válida.");
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/departamentos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            region: region,
            estado: estado,
          }),
        }
      );

      const texto = await respuesta.text();

      let datos = {};

      try {
        datos = JSON.parse(texto);
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            datos.error ||
            "Error al modificar el departamento."
        );
        return;
      }

      const departamentoModificado = {
        codigo:
          datos.departamento?.codigo ||
          codigo.trim(),

        nombre:
          datos.departamento?.nombre ||
          nombre.trim(),

        region:
          datos.departamento?.region ||
          region,

        estado:
          datos.departamento?.estado ||
          estado ||
          "Sí",
      };

      const departamentosActualizados = [
        ...departamentos,
      ];

      departamentosActualizados[indiceActual] =
        departamentoModificado;

      setDepartamentos(
        departamentosActualizados
      );

      setCodigo(
        departamentoModificado.codigo
      );

      setNombre(
        departamentoModificado.nombre
      );

      setRegion(
        departamentoModificado.region
      );

      setEstado(
        departamentoModificado.estado
      );

      setCodigoOriginal(
        departamentoModificado.codigo
      );

      setModo("consulta");

      alert(
        "Departamento modificado correctamente."
      );

    } catch (error) {
      console.error(
        "Error al modificar departamento:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
  };

  // ==========================================
  // DESHACER
  // ==========================================

  const deshacer = () => {
    // Si estamos editando
    if (
      modo === "editar" &&
      indiceActual !== -1
    ) {
      cargarDepartamento(indiceActual);
      return;
    }

    // Si estamos creando
    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setRegion("");
      setEstado("Sí");
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
  };

  // ==========================================
  // ACTIVAR / DESACTIVAR
  // ==========================================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione un departamento.");
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/departamentos/${codigo}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            estado: nuevoEstado,
          }),
        }
      );

      const texto = await respuesta.text();

      let datos = {};

      try {
        datos = JSON.parse(texto);
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            datos.error ||
            "Error al cambiar el estado."
        );
        return;
      }

      const estadoActualizado =
        datos.estado || nuevoEstado;

      const departamentosActualizados = [
        ...departamentos,
      ];

      departamentosActualizados[indiceActual] = {
        ...departamentosActualizados[indiceActual],
        estado: estadoActualizado,
      };

      setDepartamentos(
        departamentosActualizados
      );

      setEstado(estadoActualizado);

      alert(
        estadoActualizado === "Sí"
          ? "Departamento activado correctamente."
          : "Departamento desactivado correctamente."
      );

    } catch (error) {
      console.error(
        "Error al cambiar estado:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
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
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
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
    <div className="departamento-container">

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
            Geolocalización - Departamentos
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

      <div className="departamento-formulario">

        <h2>Registro de Departamentos</h2>

        <form onSubmit={guardar}>

          {/* CÓDIGO */}

          <div className="campo">

            <label htmlFor="codigoDepartamento">
              Código de Departamento
            </label>

            <input
              ref={codigoRef}
              id="codigoDepartamento"
              type="text"
              inputMode="text"
              value={codigo}
              onChange={manejarCodigo}
              onKeyDown={manejarTabCodigo}
              placeholder="Ej: AB"
              maxLength={2}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              codigo.length > 0 &&
              codigo.length < 2 && (
                <small className="mensaje">
                  El código debe tener 2 caracteres.
                </small>
              )}

            {formularioActivo &&
              codigoExiste &&
              codigo.length === 2 && (
                <small className="error">
                  ⚠ El código "{codigo}" ya existe.
                </small>
              )}

            {formularioActivo &&
              codigoValido && (
                <small className="mensaje">
                  ✓ Código disponible.
                </small>
              )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label htmlFor="nombreDepartamento">
              Nombre de Departamento
            </label>

            <input
              ref={nombreRef}
              id="nombreDepartamento"
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              onKeyDown={manejarTabNombre}
              placeholder={
                codigoValido
                  ? "Ej: Central"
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

            {formularioActivo &&
              !codigoValido && (
                <small className="mensaje">
                  Complete un código válido de 2 caracteres para habilitar este campo.
                </small>
              )}

            {formularioActivo &&
              codigoValido &&
              nombre.length > 0 &&
              nombre.trim() === "" && (
                <small className="error">
                  ⚠ El campo Nombre de Departamento no puede estar vacío.
                </small>
              )}

            {formularioActivo &&
              codigoValido && (
                <small className="contador">
                  {nombre.length}/100 caracteres
                </small>
              )}

          </div>

          {/* REGIÓN */}

          <div className="campo">

            <label htmlFor="regionDepartamento">
              Región
            </label>

            <select
              id="regionDepartamento"
              value={region}
              onChange={(e) =>
                setRegion(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre ||
                nombre.trim() === ""
              }
            >

              <option value="">
                Seleccione una región
              </option>

              {regiones.map((reg) => (
                <option
                  key={reg.codigo}
                  value={reg.codigo}
                >
                  {reg.codigo} - {reg.nombre}
                </option>
              ))}

            </select>

            {formularioActivo &&
              codigoValido &&
              nombre.trim() !== "" &&
              region === "" && (
                <small className="mensaje">
                  Seleccione una región.
                </small>
              )}

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label htmlFor="estadoDepartamento">
              Estado
            </label>

            <select
              id="estadoDepartamento"
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre ||
                nombre.trim() === "" ||
                !region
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
          disabled={
            departamentos.length === 0
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            departamentos.length === 0 ||
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            departamentos.length === 0 ||
            indiceActual === -1 ||
            indiceActual >=
              departamentos.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            departamentos.length === 0
          }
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

      <div className="departamento-listado">

        <div className="listado-header">

          <div>
            <h2>Departamentos Registrados</h2>

            <p>
              Seleccione un registro para consultar sus datos.
            </p>
          </div>

          <button
            className="btn-imprimir"
            onClick={imprimir}
            disabled={
              departamentos.length === 0
            }
          >
            🖨 Imprimir listado
          </button>

        </div>

        {departamentos.length === 0 ? (

          <div className="lista-vacia">

            <p>
              No hay departamentos registrados.
            </p>

            <small>
              Presione "Nuevo" para registrar el primer departamento.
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
                  <th>Región</th>
                  <th>Estado</th>
                </tr>

              </thead>

              <tbody>

                {departamentos.map(
                  (departamento, index) => {

                    const regionEncontrada =
                      regiones.find(
                        (reg) =>
                          reg.codigo.toString().toUpperCase() ===
                          departamento.region.toString().toUpperCase()
                      );

                    return (
                      <tr
                        key={departamento.codigo}
                        onClick={() =>
                          cargarDepartamento(index)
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
                          {departamento.codigo}
                        </td>

                        <td>
                          {departamento.nombre}
                        </td>

                        <td>
                          {regionEncontrada
                            ? `${regionEncontrada.codigo} - ${regionEncontrada.nombre}`
                            : departamento.region}
                        </td>

                        <td>

                          <span
                            className={
                              departamento.estado ===
                              "Sí"
                                ? "estado-activo"
                                : "estado-inactivo"
                            }
                          >
                            {departamento.estado}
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

export default Departamento;