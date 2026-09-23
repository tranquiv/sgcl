import { useState } from "react";
import "./Rol.css";

function Rol({
  roles,
  setRoles,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [area, setArea] = useState("");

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

  const codigoExiste = roles.some(
    (rol) =>
      rol.codigo.toUpperCase() ===
      codigo.toUpperCase()
  );

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    setCodigo(valor.slice(0, 4));
  };

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setArea("");
    setIndiceActual(-1);
  };

  const guardar = (e) => {
    if (e) {
      e.preventDefault();
    }

    if (codigo.trim() === "") {
      alert("Ingrese el código del rol.");
      return;
    }

    if (codigo.length !== 4) {
      alert(
        "El código de rol debe tener exactamente 4 caracteres."
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre del rol.");
      return;
    }

    if (area.trim() === "") {
      alert("Ingrese el código del área.");
      return;
    }

    if (codigoExiste && indiceActual === -1) {
      alert(`El código de rol "${codigo}" ya existe.`);
      return;
    }

    const nuevoRol = {
      codigo,
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      area: area.trim(),
    };

    setRoles([
      ...roles,
      nuevoRol,
    ]);

    alert("Rol registrado correctamente.");

    nuevo();
  };

  const cargarRol = (indice) => {
    const rol = roles[indice];

    setCodigo(rol.codigo);
    setNombre(rol.nombre);
    setDescripcion(rol.descripcion);
    setArea(rol.area);
    setIndiceActual(indice);
  };

  const primero = () => {
    if (roles.length > 0) {
      cargarRol(0);
    }
  };

  const anterior = () => {
    if (indiceActual > 0) {
      cargarRol(indiceActual - 1);
    }
  };

  const siguiente = () => {
    if (indiceActual < roles.length - 1) {
      cargarRol(indiceActual + 1);
    }
  };

  const ultimo = () => {
    if (roles.length > 0) {
      cargarRol(roles.length - 1);
    }
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un rol para editar.");
      return;
    }

    if (codigo.length !== 4) {
      alert(
        "El código de rol debe tener exactamente 4 caracteres."
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre del rol.");
      return;
    }

    if (area.trim() === "") {
      alert("Ingrese el código del área.");
      return;
    }

    const codigoDuplicado = roles.some(
      (rol, index) =>
        index !== indiceActual &&
        rol.codigo.toUpperCase() ===
          codigo.toUpperCase()
    );

    if (codigoDuplicado) {
      alert(`El código "${codigo}" ya existe.`);
      return;
    }

    const rolesActualizados = [...roles];

    rolesActualizados[indiceActual] = {
      codigo,
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      area: area.trim(),
    };

    setRoles(rolesActualizados);

    alert("Rol actualizado correctamente.");
  };

  const deshacer = () => {
    if (indiceActual !== -1) {
      cargarRol(indiceActual);
    } else {
      nuevo();
    }
  };

  const imprimir = () => {
    window.print();
  };

  const salir = () => {
    const confirmar = window.confirm(
      "¿Desea cerrar el formulario de Roles?"
    );

    if (confirmar) {
      window.close();
    }
  };

  return (
    <div className="rol-container">

      <div className="form-header">

        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>Roles y Empleados - Roles</p>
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

      <div className="rol-formulario">

        <h2>Gestión de Roles del Sistema</h2>

        <form onSubmit={guardar}>

          <div className="campo">

            <label>Código de Rol</label>

            <input
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: ADM1"
              maxLength={4}
            />

            {codigo.length > 0 &&
              codigo.length < 4 && (
                <small className="mensaje">
                  El código debe tener 4 caracteres.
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

            <label>Nombre del Rol</label>

            <input
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              placeholder="Ej: Administrador"
              maxLength={100}
            />

            <small className="contador">
              {nombre.length}/100
            </small>

          </div>

          <div className="campo campo-ancho">

            <label>Descripción</label>

            <textarea
              value={descripcion}
              onChange={(e) =>
                setDescripcion(e.target.value)
              }
              placeholder="Descripción de las funciones del rol"
              maxLength={150}
              rows={4}
            />

            <small className="contador">
              {descripcion.length}/150
            </small>

          </div>

          <div className="campo">

            <label>Código de Área</label>

            <input
              type="text"
              value={area}
              onChange={(e) =>
                setArea(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 4)
                )
              }
              placeholder="Ej: ADM1"
              maxLength={4}
            />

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

      <div className="rol-listado">

        <h2>Roles Registrados</h2>

        {roles.length === 0 ? (

          <p>No hay roles registrados.</p>

        ) : (

          <table>

            <thead>
              <tr>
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
                  onClick={() => cargarRol(index)}
                  className={
                    indiceActual === index
                      ? "fila-seleccionada"
                      : ""
                  }
                >

                  <td>{rol.codigo}</td>
                  <td>{rol.nombre}</td>
                  <td>{rol.descripcion}</td>
                  <td>{rol.area}</td>

                </tr>

              ))}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
}

export default Rol;