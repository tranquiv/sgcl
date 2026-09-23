import { useState } from "react";
import "./Empleado.css";

function Empleado({
  empleados,
  setEmpleados,
  roles,
  distritos,
}) {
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

  const [indiceActual, setIndiceActual] = useState(-1);

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const codigoExiste = empleados.some(
    (empleado) =>
      empleado.codigo.toUpperCase() ===
      codigo.toUpperCase()
  );

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    setCodigo(valor.slice(0, 10));
  };

  const nuevo = () => {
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
  };

  const guardar = (e) => {
    if (e) {
      e.preventDefault();
    }

    if (codigo.trim() === "") {
      alert("Ingrese el código del empleado.");
      return;
    }

    if (codigo.length !== 10) {
      alert(
        "El código de empleado debe tener exactamente 10 caracteres."
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre.");
      return;
    }

    if (apellido.trim() === "") {
      alert("Ingrese el apellido.");
      return;
    }

    if (cedula.trim() === "") {
      alert("Ingrese la cédula.");
      return;
    }

    if (telefono.trim() === "") {
      alert("Ingrese el teléfono.");
      return;
    }

    if (direccion.trim() === "") {
      alert("Ingrese la dirección.");
      return;
    }

    if (usuario.trim() === "") {
      alert("Ingrese el usuario.");
      return;
    }

    if (contrasena.trim() === "") {
      alert("Ingrese la contraseña.");
      return;
    }

    if (rol === "") {
      alert("Seleccione el rol.");
      return;
    }

    if (distrito === "") {
      alert("Seleccione el distrito.");
      return;
    }

    if (codigoExiste && indiceActual === -1) {
      alert(
        `El código de empleado "${codigo}" ya existe.`
      );
      return;
    }

    const nuevoEmpleado = {
      codigo,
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

    setEmpleados([
      ...empleados,
      nuevoEmpleado,
    ]);

    alert("Empleado registrado correctamente.");

    nuevo();
  };

  const cargarEmpleado = (indice) => {
    const empleado = empleados[indice];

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
    setIndiceActual(indice);
  };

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
    if (indiceActual < empleados.length - 1) {
      cargarEmpleado(indiceActual + 1);
    }
  };

  const ultimo = () => {
    if (empleados.length > 0) {
      cargarEmpleado(empleados.length - 1);
    }
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un empleado para editar.");
      return;
    }

    if (codigo.length !== 10) {
      alert(
        "El código de empleado debe tener exactamente 10 caracteres."
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre.");
      return;
    }

    if (apellido.trim() === "") {
      alert("Ingrese el apellido.");
      return;
    }

    if (cedula.trim() === "") {
      alert("Ingrese la cédula.");
      return;
    }

    if (telefono.trim() === "") {
      alert("Ingrese el teléfono.");
      return;
    }

    if (direccion.trim() === "") {
      alert("Ingrese la dirección.");
      return;
    }

    if (usuario.trim() === "") {
      alert("Ingrese el usuario.");
      return;
    }

    if (contrasena.trim() === "") {
      alert("Ingrese la contraseña.");
      return;
    }

    if (rol === "") {
      alert("Seleccione el rol.");
      return;
    }

    if (distrito === "") {
      alert("Seleccione el distrito.");
      return;
    }

    const codigoDuplicado = empleados.some(
      (empleado, index) =>
        index !== indiceActual &&
        empleado.codigo.toUpperCase() ===
          codigo.toUpperCase()
    );

    if (codigoDuplicado) {
      alert(
        `El código "${codigo}" ya existe.`
      );
      return;
    }

    const empleadosActualizados = [...empleados];

    empleadosActualizados[indiceActual] = {
      codigo,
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

    setEmpleados(empleadosActualizados);

    alert("Empleado actualizado correctamente.");
  };

  const deshacer = () => {
    if (indiceActual !== -1) {
      cargarEmpleado(indiceActual);
    } else {
      nuevo();
    }
  };

  const imprimir = () => {
    window.print();
  };

  const salir = () => {
    const confirmar = window.confirm(
      "¿Desea cerrar el formulario de Empleados?"
    );

    if (confirmar) {
      window.close();
    }
  };

  return (
    <div className="empleado-container">

      <div className="form-header">

        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>Roles y Empleados - Empleados</p>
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

      <div className="empleado-formulario">

        <h2>Gestión de Empleados</h2>

        <form onSubmit={guardar}>

          <div className="campo">

            <label>Código de Empleado</label>

            <input
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: EMPLEADO01"
              maxLength={10}
            />

            {codigo.length > 0 &&
              codigo.length < 10 && (
                <small className="mensaje">
                  El código debe tener 10 caracteres.
                </small>
              )}

            {codigoExiste &&
              indiceActual === -1 && (
                <small className="error">
                  ⚠ El código "{codigo}" ya existe.
                </small>
              )}

          </div>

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
            />

          </div>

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
            />

          </div>

          <div className="campo">

            <label>Cédula</label>

            <input
              type="text"
              value={cedula}
              onChange={(e) =>
                setCedula(e.target.value.slice(0, 20))
              }
              maxLength={20}
              placeholder="Número de cédula"
            />

          </div>

          <div className="campo">

            <label>Teléfono</label>

            <input
              type="text"
              value={telefono}
              onChange={(e) =>
                setTelefono(e.target.value.slice(0, 20))
              }
              maxLength={20}
              placeholder="Número telefónico"
            />

          </div>

          <div className="campo">

            <label>Usuario</label>

            <input
              type="text"
              value={usuario}
              onChange={(e) =>
                setUsuario(e.target.value.slice(0, 50))
              }
              maxLength={50}
              placeholder="Usuario del sistema"
            />

          </div>

          <div className="campo">

            <label>Contraseña</label>

            <input
              type="password"
              value={contrasena}
              onChange={(e) =>
                setContrasena(e.target.value.slice(0, 100))
              }
              maxLength={100}
              placeholder="Contraseña"
            />

          </div>

          <div className="campo">

            <label>Rol</label>

            <select
              value={rol}
              onChange={(e) =>
                setRol(e.target.value)
              }
            >

              <option value="">
                Seleccione un rol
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
            />

            <small className="contador">
              {direccion.length}/150
            </small>

          </div>

          <div className="campo">

            <label>Distrito</label>

            <select
              value={distrito}
              onChange={(e) =>
                setDistrito(e.target.value)
              }
            >

              <option value="">
                Seleccione un distrito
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

      <div className="botones-navegacion">

        <button onClick={primero}>⏮ Primero</button>

        <button onClick={anterior}>◀ Anterior</button>

        <button onClick={siguiente}>Siguiente ▶</button>

        <button onClick={ultimo}>Último ⏭</button>

      </div>

      <div className="botones-operacion">

        <button onClick={nuevo}>Nuevo</button>

        <button onClick={guardar}>Guardar</button>

        <button onClick={editar}>Editar</button>

        <button onClick={deshacer}>Deshacer</button>

        <button onClick={imprimir}>Imprimir</button>

        <button
          className="btn-salir"
          onClick={salir}
        >
          Salir / Cerrar
        </button>

      </div>

      <div className="empleado-listado">

        <h2>Empleados Registrados</h2>

        {empleados.length === 0 ? (

          <p>No hay empleados registrados.</p>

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

              {empleados.map((empleado, index) => {

                const rolEncontrado =
                  roles.find(
                    (r) =>
                      r.codigo === empleado.rol
                  );

                const distritoEncontrado =
                  distritos.find(
                    (d) =>
                      d.codigo === empleado.distrito
                  );

                return (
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

                    <td>{empleado.codigo}</td>

                    <td>{empleado.nombre}</td>

                    <td>{empleado.apellido}</td>

                    <td>{empleado.cedula}</td>

                    <td>{empleado.usuario}</td>

                    <td>
                      {rolEncontrado
                        ? rolEncontrado.nombre
                        : empleado.rol}
                    </td>

                    <td>
                      {distritoEncontrado
                        ? distritoEncontrado.nombre
                        : empleado.distrito}
                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
}

export default Empleado;