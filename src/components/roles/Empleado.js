import { useState, useRef } from "react";
import "./Empleado.css";

function Empleado({
  empleados,
  setEmpleados,
  roles,
  distritos,
  onVolver,
}) {
  // =========================
  // DATOS DEL FORMULARIO
  // =========================

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [cedula, setCedula] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [rol, setRol] = useState("");
  const [distrito, setDistrito] = useState("");

  // =========================
  // CONTROL DEL FORMULARIO
  // =========================

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const codigoRef = useRef(null);

  // =========================
  // FECHA Y HORA
  // =========================

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // =========================
  // CONTROL DE ACTIVACIÓN
  // =========================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // =========================
  // VALIDACIONES
  // =========================

  const codigoExiste = empleados.some(
    (empleado, index) =>
      empleado.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 10 &&
    /^[A-Z0-9]{10}$/.test(codigo);

  const rolExiste = roles.some(
    (r) => r.codigo === rol
  );

  const distritoExiste = distritos.some(
    (d) => d.codigo === distrito
  );

  // =========================
  // MANEJAR CÓDIGO
  // =========================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    setCodigo(valor.slice(0, 10));
  };

  // =========================
  // LIMPIAR FORMULARIO
  // =========================

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setApellido("");
    setCedula("");
    setTelefono("");
    setDireccion("");
    setUsuario("");
    setContrasena("");
    setRol("");
    setDistrito("");
    setIndiceActual(-1);
    setCodigoOriginal("");
  };

  // =========================
  // NUEVO
  // =========================

  const nuevo = () => {
    limpiarFormulario();
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // =========================
  // VALIDAR DATOS
  // =========================

  const validarDatos = () => {
    if (codigo.trim() === "") {
      alert("Ingrese el código del empleado.");
      return false;
    }

    if (!codigoValido) {
      alert(
        "El código de empleado debe tener exactamente 10 caracteres alfanuméricos."
      );
      return false;
    }

    if (codigoExiste) {
      alert(
        `El código de empleado "${codigo}" ya existe.`
      );
      return false;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre.");
      return false;
    }

    if (apellido.trim() === "") {
      alert("Ingrese el apellido.");
      return false;
    }

    if (cedula.trim() === "") {
      alert("Ingrese la cédula.");
      return false;
    }

    if (telefono.trim() === "") {
      alert("Ingrese el teléfono.");
      return false;
    }

    if (direccion.trim() === "") {
      alert("Ingrese la dirección.");
      return false;
    }

    if (usuario.trim() === "") {
      alert("Ingrese el usuario.");
      return false;
    }

    if (contrasena.trim() === "") {
      alert("Ingrese la contraseña.");
      return false;
    }

    if (rol === "") {
      alert("Seleccione el rol.");
      return false;
    }

    if (!rolExiste) {
      alert("El rol seleccionado no existe.");
      return false;
    }

    if (distrito === "") {
      alert("Seleccione el distrito.");
      return false;
    }

    if (!distritoExiste) {
      alert("El distrito seleccionado no existe.");
      return false;
    }

    return true;
  };

  // =========================
  // GUARDAR
  // =========================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "nuevo") {
      alert(
        "Para registrar un empleado presione el botón Nuevo."
      );
      return;
    }

    if (!validarDatos()) {
      return;
    }

    const nuevoEmpleado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      cedula: cedula.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      usuario: usuario.trim(),
      contrasena: contrasena.trim(),
      rol,
      distrito,
    };

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/empleados",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(nuevoEmpleado),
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
            "Error al registrar el empleado."
        );
        return;
      }

      setEmpleados([
        ...empleados,
        datos.empleado || nuevoEmpleado,
      ]);

      alert("Empleado registrado correctamente.");

      limpiarFormulario();
      setModo("consulta");

    } catch (error) {
      console.error(
        "Error al registrar empleado:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // =========================
  // CARGAR EMPLEADO
  // =========================

  const cargarEmpleado = (indice) => {
    const empleado = empleados[indice];

    if (!empleado) {
      return;
    }

    setCodigo(empleado.codigo);
    setNombre(empleado.nombre);
    setApellido(empleado.apellido);
    setCedula(empleado.cedula);
    setTelefono(empleado.telefono);
    setDireccion(empleado.direccion);
    setUsuario(empleado.usuario);
    setContrasena(empleado.contrasena);
    setRol(empleado.rol);
    setDistrito(empleado.distrito);

    setCodigoOriginal(empleado.codigo);

    setIndiceActual(indice);
    setModo("consulta");
  };

  // =========================
  // NAVEGACIÓN
  // =========================

  const primero = () => {
    if (empleados.length > 0) {
      cargarEmpleado(0);
    }
  };

  const anterior = () => {
    if (indiceActual > 0) {
      cargarEmpleado(indiceActual - 1);
    }
  };

  const siguiente = () => {
    if (
      indiceActual >= 0 &&
      indiceActual < empleados.length - 1
    ) {
      cargarEmpleado(indiceActual + 1);
    }
  };

  const ultimo = () => {
    if (empleados.length > 0) {
      cargarEmpleado(empleados.length - 1);
    }
  };

  // =========================
  // EDITAR
  // =========================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un empleado para editar.");
      return;
    }

    setCodigoOriginal(codigo);
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // =========================
  // ACTUALIZAR
  // =========================

  const actualizar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (indiceActual === -1) {
      alert("Seleccione un empleado para editar.");
      return;
    }

    if (!validarDatos()) {
      return;
    }

    const empleadoActualizado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      cedula: cedula.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      usuario: usuario.trim(),
      contrasena: contrasena.trim(),
      rol,
      distrito,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empleados/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(empleadoActualizado),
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
            "Error al actualizar el empleado."
        );
        return;
      }

      const empleadosActualizados = [
        ...empleados,
      ];

      empleadosActualizados[indiceActual] =
        datos.empleado || empleadoActualizado;

      setEmpleados(empleadosActualizados);

      setCodigoOriginal(
        datos.empleado?.codigo ||
          empleadoActualizado.codigo
      );

      alert(
        "Empleado actualizado correctamente."
      );

      setModo("consulta");

    } catch (error) {
      console.error(
        "Error al actualizar empleado:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // =========================
  // DESHACER
  // =========================

  const deshacer = () => {
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    if (
      modo === "editar" &&
      indiceActual !== -1
    ) {
      cargarEmpleado(indiceActual);
      return;
    }

    if (indiceActual !== -1) {
      cargarEmpleado(indiceActual);
    }
  };

  // =========================
  // IMPRIMIR
  // =========================

  const imprimir = () => {
    window.print();
  };

  // =========================
  // VOLVER
  // =========================

  const salir = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar = window.confirm(
        "Hay cambios sin guardar. ¿Desea volver sin guardar?"
      );

      if (!confirmar) {
        return;
      }
    }

    onVolver();
  };

  // =========================
  // OBTENER NOMBRE DEL ROL
  // =========================

  const obtenerNombreRol = (codigoRol) => {
    const rolEncontrado = roles.find(
      (r) => r.codigo === codigoRol
    );

    return rolEncontrado
      ? rolEncontrado.nombre
      : codigoRol;
  };

  // =========================
  // OBTENER NOMBRE DEL DISTRITO
  // =========================

  const obtenerNombreDistrito = (codigoDistrito) => {
    const distritoEncontrado = distritos.find(
      (d) => d.codigo === codigoDistrito
    );

    return distritoEncontrado
      ? distritoEncontrado.nombre
      : codigoDistrito;
  };

  // =========================
  // RENDERIZADO
  // =========================

  return (
    <div className="empleado-container">

      {/* =========================
          ENCABEZADO
          ========================= */}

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
            Roles y Empleados - Empleados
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

      {/* =========================
          FORMULARIO
          ========================= */}

      <div className="empleado-formulario">

        <h2>Gestión de Empleados</h2>

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          {/* CÓDIGO */}

          <div className="campo">

            <label>
              Código de Empleado
            </label>

            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: EMPLEADO01"
              maxLength={10}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              codigo.length > 0 &&
              codigo.length < 10 && (
                <small className="mensaje">
                  El código debe tener 10 caracteres.
                </small>
              )}

            {formularioActivo &&
              codigoExiste && (
                <small className="error">
                  ⚠ El código "{codigo}" ya existe.
                </small>
              )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label>Nombre</label>

            <input
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              maxLength={100}
              placeholder="Nombre del empleado"
              disabled={!formularioActivo}
            />

          </div>

          {/* APELLIDO */}

          <div className="campo">

            <label>Apellido</label>

            <input
              type="text"
              value={apellido}
              onChange={(e) =>
                setApellido(e.target.value)
              }
              maxLength={100}
              placeholder="Apellido del empleado"
              disabled={!formularioActivo}
            />

          </div>

          {/* CÉDULA */}

          <div className="campo">

            <label>Cédula</label>

            <input
              type="text"
              value={cedula}
              onChange={(e) =>
                setCedula(
                  e.target.value.slice(0, 20)
                )
              }
              maxLength={20}
              placeholder="Número de cédula"
              disabled={!formularioActivo}
            />

          </div>

          {/* TELÉFONO */}

          <div className="campo">

            <label>Teléfono</label>

            <input
              type="text"
              value={telefono}
              onChange={(e) =>
                setTelefono(
                  e.target.value.slice(0, 20)
                )
              }
              maxLength={20}
              placeholder="Número telefónico"
              disabled={!formularioActivo}
            />

          </div>

          {/* USUARIO */}

          <div className="campo">

            <label>Usuario</label>

            <input
              type="text"
              value={usuario}
              onChange={(e) =>
                setUsuario(
                  e.target.value.slice(0, 50)
                )
              }
              maxLength={50}
              placeholder="Usuario del sistema"
              disabled={!formularioActivo}
            />

          </div>

          {/* CONTRASEÑA */}

          <div className="campo">

            <label>Contraseña</label>

            <input
              type="password"
              value={contrasena}
              onChange={(e) =>
                setContrasena(
                  e.target.value.slice(0, 100)
                )
              }
              maxLength={100}
              placeholder="Contraseña"
              disabled={!formularioActivo}
            />

          </div>

          {/* ROL */}

          <div className="campo">

            <label>Rol</label>

            <select
              value={rol}
              onChange={(e) =>
                setRol(e.target.value)
              }
              disabled={
                !formularioActivo ||
                roles.length === 0
              }
            >

              <option value="">
                {roles.length === 0
                  ? "No hay roles registrados"
                  : "Seleccione un rol"}
              </option>

              {roles.map((r) => (
                <option
                  key={r.codigo}
                  value={r.codigo}
                >
                  {r.codigo} - {r.nombre}
                </option>
              ))}

            </select>

          </div>

          {/* DIRECCIÓN */}

          <div className="campo campo-ancho">

            <label>Dirección</label>

            <input
              type="text"
              value={direccion}
              onChange={(e) =>
                setDireccion(e.target.value)
              }
              maxLength={150}
              placeholder="Dirección del empleado"
              disabled={!formularioActivo}
            />

            {formularioActivo && (
              <small className="contador">
                {direccion.length}/150
              </small>
            )}

          </div>

          {/* DISTRITO */}

          <div className="campo">

            <label>Distrito</label>

            <select
              value={distrito}
              onChange={(e) =>
                setDistrito(e.target.value)
              }
              disabled={
                !formularioActivo ||
                distritos.length === 0
              }
            >

              <option value="">
                {distritos.length === 0
                  ? "No hay distritos registrados"
                  : "Seleccione un distrito"}
              </option>

              {distritos.map((dist) => (
                <option
                  key={dist.codigo}
                  value={dist.codigo}
                >
                  {dist.codigo} - {dist.nombre}
                </option>
              ))}

            </select>

          </div>

        </form>

      </div>

      {/* =========================
          NAVEGACIÓN
          ========================= */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={
            empleados.length === 0 ||
            modo !== "consulta"
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            empleados.length === 0 ||
            indiceActual <= 0 ||
            modo !== "consulta"
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            empleados.length === 0 ||
            indiceActual === -1 ||
            indiceActual >= empleados.length - 1 ||
            modo !== "consulta"
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            empleados.length === 0 ||
            modo !== "consulta"
          }
        >
          Último ⏭
        </button>

      </div>

      {/* =========================
          BOTONES DE OPERACIÓN
          ========================= */}

      <div className="botones-operacion">

        <button
          onClick={nuevo}
          disabled={modo !== "consulta"}
        >
          Nuevo
        </button>

        <button
          onClick={
            modo === "nuevo"
              ? guardar
              : modo === "editar"
              ? actualizar
              : undefined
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
            modo !== "consulta" ||
            indiceActual === -1
          }
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={
            modo === "consulta" &&
            indiceActual === -1
          }
        >
          Deshacer
        </button>

        <button
          onClick={imprimir}
          disabled={empleados.length === 0}
        >
          Imprimir
        </button>

        <button
          className="btn-salir"
          onClick={salir}
        >
          Volver
        </button>

      </div>

      {/* =========================
          LISTADO
          ========================= */}

      <div className="empleado-listado">

        <div className="listado-header">

          <h2>Empleados Registrados</h2>

          <button
            onClick={imprimir}
            disabled={empleados.length === 0}
          >
            🖨 Imprimir listado
          </button>

        </div>

        {empleados.length === 0 ? (

          <p>
            No hay empleados registrados.
          </p>

        ) : (

          <table>

            <thead>

              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Cédula</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Distrito</th>
              </tr>

            </thead>

            <tbody>

              {empleados.map(
                (empleado, index) => (

                  <tr
                    key={empleado.codigo}
                    onClick={() =>
                      cargarEmpleado(index)
                    }
                    className={
                      indiceActual === index
                        ? "fila-seleccionada"
                        : ""
                    }
                  >

                    <td>
                      {empleado.codigo}
                    </td>

                    <td>
                      {empleado.nombre}
                    </td>

                    <td>
                      {empleado.apellido}
                    </td>

                    <td>
                      {empleado.cedula}
                    </td>

                    <td>
                      {empleado.usuario}
                    </td>

                    <td>
                      {obtenerNombreRol(
                        empleado.rol
                      )}
                    </td>

                    <td>
                      {obtenerNombreDistrito(
                        empleado.distrito
                      )}
                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
}

export default Empleado;