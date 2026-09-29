import { useState, useRef } from "react";
import "./Rol.css";

function Rol({
  roles,
  setRoles,
  areas,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [area, setArea] = useState("");

  const [indiceActual, setIndiceActual] = useState(-1);

  // Guarda el código original al editar
  const [codigoOriginal, setCodigoOriginal] = useState("");

  // CONSULTA / NUEVO / EDITAR
  const [modo, setModo] = useState("consulta");

  // Referencia al código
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
  // FORMULARIO ACTIVO
  // ==========================================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ==========================================
  // VERIFICAR CÓDIGO REPETIDO
  // ==========================================

  const codigoExiste = roles.some(
    (rol, index) =>
      rol.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  // ==========================================
  // VERIFICAR ÁREA
  // ==========================================

  const areaExiste = areas.some(
    (item) =>
      item.codigo.toUpperCase() === area.toUpperCase()
  );

  // ==========================================
  // CÓDIGO VÁLIDO
  // ==========================================

  const codigoValido =
    codigo.length === 4 && !codigoExiste;

  // ==========================================
  // ÁREA VÁLIDA
  // ==========================================

  const areaValida =
    area !== "" && areaExiste;

  // ==========================================
  // OBTENER NOMBRE DEL ÁREA
  // ==========================================

  const obtenerNombreArea = (codigoArea) => {
    const areaEncontrada = areas.find(
      (item) =>
        item.codigo.toUpperCase() ===
        codigoArea.toUpperCase()
    );

    return areaEncontrada
      ? areaEncontrada.nombre
      : codigoArea;
  };

  // ==========================================
  // CONTROLAR CÓDIGO
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo = valor.slice(0, 4);

    setCodigo(nuevoCodigo);

    if (nuevoCodigo.length !== 4) {
      setNombre("");
      setDescripcion("");
      setArea("");
    }
  };

  // ==========================================
  // NUEVO
  // ==========================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setArea("");
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // GUARDAR NUEVO
  // ==========================================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "nuevo") {
      alert(
        "Presione Nuevo para registrar un nuevo rol."
      );
      return;
    }

    // CÓDIGO VACÍO
    if (!codigo || codigo.trim() === "") {
      alert("El campo Código de Rol no puede quedar vacío.");
      codigoRef.current?.focus();
      return;
    }

    // LONGITUD
    if (codigo.length !== 4) {
      alert(
        "El código de rol debe tener exactamente 4 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // CÓDIGO REPETIDO
    if (codigoExiste) {
      alert(`El código de rol "${codigo}" ya existe.`);
      codigoRef.current?.focus();
      return;
    }

    // NOMBRE
    if (!nombre || nombre.trim() === "") {
      alert("El campo Nombre del Rol no puede quedar vacío.");
      return;
    }

    // ÁREA
    if (!area || area.trim() === "") {
      alert("Debe seleccionar un área.");
      return;
    }

    if (!areaExiste) {
      alert(
        "El área seleccionada no existe. Seleccione un área válida."
      );
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/roles",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            area: area.trim(),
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
          "Error al registrar el rol."
        );
        return;
      }

      const nuevoRol = {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        area: area.trim(),
      };

      setRoles([
        ...roles,
        nuevoRol,
      ]);

      alert("Rol registrado correctamente.");

      setModo("consulta");
      setIndiceActual(-1);
      setCodigo("");
      setNombre("");
      setDescripcion("");
      setArea("");
      setCodigoOriginal("");

    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ==========================================
  // CARGAR ROL
  // ==========================================

  const cargarRol = (indice) => {
    const rol = roles[indice];

    setCodigo(rol.codigo);
    setNombre(rol.nombre);
    setDescripcion(rol.descripcion || "");
    setArea(rol.area);
    setIndiceActual(indice);
    setCodigoOriginal(rol.codigo);

    setModo("consulta");
  };

  // ==========================================
  // PRIMERO
  // ==========================================

  const primero = () => {
    if (roles.length > 0) {
      cargarRol(0);
    }
  };

  // ==========================================
  // ANTERIOR
  // ==========================================

  const anterior = () => {
    if (indiceActual > 0) {
      cargarRol(indiceActual - 1);
    }
  };

  // ==========================================
  // SIGUIENTE
  // ==========================================

  const siguiente = () => {
    if (
      indiceActual >= 0 &&
      indiceActual < roles.length - 1
    ) {
      cargarRol(indiceActual + 1);
    }
  };

  // ==========================================
  // ÚLTIMO
  // ==========================================

  const ultimo = () => {
    if (roles.length > 0) {
      cargarRol(roles.length - 1);
    }
  };

  // ==========================================
  // EDITAR
  // ==========================================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un rol para editar.");
      return;
    }

    setCodigoOriginal(
      roles[indiceActual].codigo
    );

    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // ACTUALIZAR ROL
  // ==========================================

  const actualizar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "editar") {
      return;
    }

    // CÓDIGO
    if (!codigo || codigo.trim() === "") {
      alert("El campo Código de Rol no puede quedar vacío.");
      codigoRef.current?.focus();
      return;
    }

    if (codigo.length !== 4) {
      alert(
        "El código de rol debe tener exactamente 4 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    if (codigoExiste) {
      alert(`El código de rol "${codigo}" ya existe.`);
      codigoRef.current?.focus();
      return;
    }

    // NOMBRE
    if (!nombre || nombre.trim() === "") {
      alert("El campo Nombre del Rol no puede quedar vacío.");
      return;
    }

    // ÁREA
    if (!area || area.trim() === "") {
      alert("Debe seleccionar un área.");
      return;
    }

    if (!areaExiste) {
      alert(
        "El área seleccionada no existe. Seleccione un área válida."
      );
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/roles/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            area: area.trim(),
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
          "Error al modificar el rol."
        );
        return;
      }

      const rolesActualizados = [
        ...roles,
      ];

      rolesActualizados[indiceActual] = {
        codigo:
          datos.codigo ||
          codigo.trim(),

        nombre:
          datos.nombre ||
          nombre.trim(),

        descripcion:
          datos.descripcion ||
          descripcion.trim(),

        area:
          datos.area ||
          area.trim(),
      };

      setRoles(rolesActualizados);

      setCodigo(
        datos.codigo ||
        codigo.trim()
      );

      setNombre(
        datos.nombre ||
        nombre.trim()
      );

      setDescripcion(
        datos.descripcion ||
        descripcion.trim()
      );

      setArea(
        datos.area ||
        area.trim()
      );

      setCodigoOriginal(
        datos.codigo ||
        codigo.trim()
      );

      alert("Rol modificado correctamente.");

      setModo("consulta");

    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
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
      cargarRol(indiceActual);
      return;
    }

    // Si estamos creando
    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setDescripcion("");
      setArea("");
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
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
    <div className="rol-container">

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
            Roles y Empleados - Roles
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

      <div className="rol-formulario">

        <h2>Gestión de Roles del Sistema</h2>

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          {/* CÓDIGO */}

          <div className="campo">

            <label htmlFor="codigoRol">
              Código de Rol
            </label>

            <input
              ref={codigoRef}
              id="codigoRol"
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: ADM1"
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

            {formularioActivo &&
              codigoValido && (
                <small className="mensaje">
                  ✓ Código disponible.
                </small>
              )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label htmlFor="nombreRol">
              Nombre del Rol
            </label>

            <input
              id="nombreRol"
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(
                  e.target.value.slice(0, 100)
                )
              }
              placeholder="Ej: Administrador"
              maxLength={100}
              disabled={!formularioActivo}
            />

            {!formularioActivo && (
              <small className="mensaje">
                Presione "Nuevo" o "Editar" para modificar los datos.
              </small>
            )}

            {formularioActivo && (
              <small className="contador">
                {nombre.length}/100 caracteres
              </small>
            )}

          </div>

          {/* DESCRIPCIÓN */}

          <div className="campo campo-ancho">

            <label htmlFor="descripcionRol">
              Descripción
            </label>

            <textarea
              id="descripcionRol"
              value={descripcion}
              onChange={(e) =>
                setDescripcion(
                  e.target.value.slice(0, 150)
                )
              }
              placeholder="Descripción de las funciones del rol"
              maxLength={150}
              rows={4}
              disabled={!formularioActivo}
            />

            {formularioActivo && (
              <small className="contador">
                {descripcion.length}/150 caracteres
              </small>
            )}

          </div>

          {/* ÁREA */}

          <div className="campo">

            <label htmlFor="areaRol">
              Área
            </label>

            <select
              id="areaRol"
              value={area}
              onChange={(e) =>
                setArea(e.target.value)
              }
              disabled={
                !formularioActivo ||
                areas.length === 0
              }
            >

              <option value="">
                {areas.length === 0
                  ? "No hay áreas registradas"
                  : "Seleccione un área"}
              </option>

              {areas.map((item) => (
                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} - {item.nombre}
                </option>
              ))}

            </select>

            {formularioActivo &&
              areas.length === 0 && (
                <small className="error">
                  ⚠ Primero debe registrar al menos un área.
                </small>
              )}

            {formularioActivo &&
              area !== "" &&
              !areaExiste && (
                <small className="error">
                  ⚠ El área seleccionada no es válida.
                </small>
              )}

          </div>

        </form>

      </div>

      {/* ======================================
          NAVEGACIÓN
      ====================================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={roles.length === 0}
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            roles.length === 0 ||
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            roles.length === 0 ||
            indiceActual === -1 ||
            indiceActual >= roles.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={roles.length === 0}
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

      </div>

      {/* ======================================
          LISTADO
      ====================================== */}

      <div className="rol-listado">

        <div className="listado-header">

          <div>
            <h2>Roles Registrados</h2>

            <p>
              Seleccione un registro para consultar sus datos.
            </p>
          </div>

          <button
            className="btn-imprimir"
            onClick={imprimir}
            disabled={roles.length === 0}
          >
            🖨 Imprimir listado
          </button>

        </div>

        {roles.length === 0 ? (

          <div className="lista-vacia">

            <p>
              No hay roles registrados.
            </p>

            <small>
              Presione "Nuevo" para registrar el primer rol.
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
                  <th>Descripción</th>
                  <th>Área</th>
                </tr>

              </thead>

              <tbody>

                {roles.map((rol, index) => (

                  <tr
                    key={rol.codigo}
                    onClick={() =>
                      cargarRol(index)
                    }
                    className={
                      indiceActual === index
                        ? "fila-seleccionada"
                        : ""
                    }
                  >

                    <td>{index + 1}</td>

                    <td>{rol.codigo}</td>

                    <td>{rol.nombre}</td>

                    <td>
                      {rol.descripcion || "-"}
                    </td>

                    <td>
                      {obtenerNombreArea(rol.area)}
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

export default Rol;