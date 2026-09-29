import { useState, useRef } from "react";
import "./Cliente.css";

function Cliente({
  clientes,
  setClientes,
  distritos,
  onVolver,
}) {

  // =========================
  // ESTADOS
  // =========================

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [ruc, setRuc] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [distrito, setDistrito] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const codigoRef = useRef(null);

  // =========================
  // FECHA Y HORA
  // =========================

  const fecha = new Date().toLocaleDateString("es-PY");

  const hora = new Date().toLocaleTimeString("es-PY", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // =========================
  // VALIDACIÓN DEL CÓDIGO
  // =========================

  const codigoExiste = clientes.some(
    (cliente, index) =>
      cliente.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 10 &&
    /^[A-Z0-9]{10}$/.test(codigo) &&
    !codigoExiste;

  // =========================
  // MANEJAR CÓDIGO
  // =========================

  const manejarCodigo = (e) => {

    let valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);

    setCodigo(valor);

    if (valor.length !== 10) {

      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");

    }

  };

  // =========================
  // NUEVO
  // =========================

  const nuevo = () => {

    setCodigo("");
    setNombre("");
    setRuc("");
    setDireccion("");
    setTelefono("");
    setCorreo("");
    setDistrito("");
    setEstado("Sí");

    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);

  };

  // =========================
  // VALIDAR DATOS
  // =========================

  const validarDatos = () => {

    if (!codigo) {
      alert("Debe ingresar el código del cliente.");
      return false;
    }

    if (codigo.length !== 10) {
      alert(
        "El código debe tener exactamente 10 caracteres."
      );
      return false;
    }

    if (!/^[A-Z0-9]{10}$/.test(codigo)) {
      alert(
        "El código solo puede contener letras y números."
      );
      return false;
    }

    if (codigoExiste) {
      alert(`El Código ${codigo} ya existe.`);
      return false;
    }

    if (!nombre.trim()) {
      alert("Debe ingresar el nombre del cliente.");
      return false;
    }

    if (!ruc.trim()) {
      alert("Debe ingresar el RUC del cliente.");
      return false;
    }

    if (!direccion.trim()) {
      alert("Debe ingresar la dirección del cliente.");
      return false;
    }

    if (!telefono.trim()) {
      alert("Debe ingresar el teléfono del cliente.");
      return false;
    }

    if (!correo.trim()) {
      alert("Debe ingresar el correo del cliente.");
      return false;
    }

    if (!distrito) {
      alert("Debe seleccionar un distrito.");
      return false;
    }

    const distritoExiste = distritos.some(
      (item) => item.codigo === distrito
    );

    if (!distritoExiste) {
      alert("El distrito seleccionado no existe.");
      return false;
    }

    if (!estado) {
      alert("Debe seleccionar el estado.");
      return false;
    }

    return true;
  };

  // =========================
  // GUARDAR
  // =========================

  const guardar = async () => {

    if (modo !== "nuevo") {
      alert(
        "Debe seleccionar Nuevo para registrar un cliente."
      );
      return;
    }

    if (!validarDatos()) {
      return;
    }

    const nuevoCliente = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      ruc: ruc.trim(),
      direccion: direccion.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      distrito,
      estado,
    };

    try {

      const respuesta = await fetch(
        "http://localhost:5000/api/clientes",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(nuevoCliente),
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
            "Error al registrar el cliente."
        );
        return;
      }

      setClientes([
        ...clientes,
        datos.cliente || nuevoCliente,
      ]);

      alert("Cliente registrado correctamente.");

      setCodigo("");
      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");

      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");

    } catch (error) {

      console.error(
        "Error al registrar cliente:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );

    }

  };

  // =========================
  // CARGAR CLIENTE
  // =========================

  const cargarCliente = (index) => {

    const cliente = clientes[index];

    if (!cliente) {
      return;
    }

    setCodigo(cliente.codigo);
    setNombre(cliente.nombre);
    setRuc(cliente.ruc);
    setDireccion(cliente.direccion);
    setTelefono(cliente.telefono);
    setCorreo(cliente.correo);
    setDistrito(cliente.distrito);
    setEstado(cliente.estado);

    setCodigoOriginal(cliente.codigo);

    setIndiceActual(index);
    setModo("consulta");

  };

  // =========================
  // PRIMERO
  // =========================

  const primero = () => {

    if (clientes.length === 0) {
      return;
    }

    cargarCliente(0);

  };

  // =========================
  // ANTERIOR
  // =========================

  const anterior = () => {

    if (clientes.length === 0) {
      return;
    }

    if (indiceActual > 0) {
      cargarCliente(indiceActual - 1);
    }

  };

  // =========================
  // SIGUIENTE
  // =========================

  const siguiente = () => {

    if (clientes.length === 0) {
      return;
    }

    if (
      indiceActual >= 0 &&
      indiceActual < clientes.length - 1
    ) {
      cargarCliente(indiceActual + 1);
    }

  };

  // =========================
  // ÚLTIMO
  // =========================

  const ultimo = () => {

    if (clientes.length === 0) {
      return;
    }

    cargarCliente(clientes.length - 1);

  };

  // =========================
  // EDITAR
  // =========================

  const editar = () => {

    if (indiceActual < 0) {
      alert("Debe seleccionar un cliente.");
      return;
    }

    setCodigoOriginal(codigo);
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);

  };

  // =========================
  // ACTUALIZAR
  // =========================

  const actualizar = async () => {

    if (modo !== "editar") {
      alert(
        "Debe seleccionar Editar para modificar un cliente."
      );
      return;
    }

    if (indiceActual < 0) {
      alert("Debe seleccionar un cliente.");
      return;
    }

    if (!validarDatos()) {
      return;
    }

    const clienteActualizado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      ruc: ruc.trim(),
      direccion: direccion.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      distrito,
      estado,
    };

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/clientes/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(clienteActualizado),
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
            "Error al actualizar el cliente."
        );
        return;
      }

      const clientesActualizados = [
        ...clientes,
      ];

      clientesActualizados[indiceActual] =
        datos.cliente || clienteActualizado;

      setClientes(clientesActualizados);

      setCodigoOriginal(
        datos.cliente?.codigo ||
          clienteActualizado.codigo
      );

      alert(
        "Cliente actualizado correctamente."
      );

      setModo("consulta");

    } catch (error) {

      console.error(
        "Error al actualizar cliente:",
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

    if (
      modo === "editar" &&
      indiceActual >= 0
    ) {

      cargarCliente(indiceActual);

      alert("Cambios deshechos.");

      return;

    }

    if (modo === "nuevo") {

      setCodigo("");
      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");

      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");

      alert("Registro nuevo cancelado.");

      return;

    }

    alert("No hay cambios para deshacer.");

  };

  // =========================
  // ACTIVAR / DESACTIVAR
  // =========================

  const activarDesactivar = async () => {

    if (indiceActual < 0) {
      alert("Debe seleccionar un cliente.");
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/clientes/${codigo}/estado`,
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
            "Error al cambiar el estado del cliente."
        );
        return;
      }

      const clientesActualizados = [
        ...clientes,
      ];

      clientesActualizados[indiceActual] = {
        ...clientesActualizados[indiceActual],
        estado: nuevoEstado,
      };

      setClientes(clientesActualizados);
      setEstado(nuevoEstado);

      alert(
        nuevoEstado === "Sí"
          ? "Cliente activado correctamente."
          : "Cliente desactivado correctamente."
      );

    } catch (error) {

      console.error(
        "Error al cambiar estado:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );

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

  const volver = () => {

    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {

      const confirmar = window.confirm(
        "Hay cambios sin guardar. ¿Desea salir?"
      );

      if (!confirmar) {
        return;
      }

    }

    onVolver();

  };

  // =========================
  // FORMULARIO ACTIVO
  // =========================

  const formularioActivo =
    modo === "nuevo" ||
    modo === "editar";

  // =========================
  // RENDER
  // =========================

  return (
    <div className="cliente-container">

      {/* =========================
          ENCABEZADO
      ========================= */}

      <div className="form-header">

        <div>
          <strong>DATOS DEL CLIENTE</strong>

          <p>
            {formularioActivo
              ? "Registro de cliente"
              : "Consulta de clientes"}
          </p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>Clientes</p>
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

      <div className="cliente-formulario">

        <form>

          {/* CÓDIGO */}

          <div className="campo">

            <label>
              Código
            </label>

            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              maxLength={10}
              disabled={!formularioActivo}
            />

            <div className="contador">
              {codigo.length}/10
            </div>

            {codigoExiste && (
              <div className="error">
                El Código {codigo} ya existe.
              </div>
            )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label>
              Nombre
            </label>

            <input
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              maxLength={100}
              disabled={
                !formularioActivo ||
                !codigoValido
              }
            />

          </div>

          {/* RUC */}

          <div className="campo">

            <label>
              RUC
            </label>

            <input
              type="text"
              value={ruc}
              onChange={(e) =>
                setRuc(e.target.value)
              }
              maxLength={20}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre.trim()
              }
            />

          </div>

          {/* TELÉFONO */}

          <div className="campo">

            <label>
              Teléfono
            </label>

            <input
              type="text"
              value={telefono}
              onChange={(e) =>
                setTelefono(e.target.value)
              }
              maxLength={20}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre.trim() ||
                !ruc.trim()
              }
            />

          </div>

          {/* DIRECCIÓN */}

          <div className="campo campo-ancho">

            <label>
              Dirección
            </label>

            <input
              type="text"
              value={direccion}
              onChange={(e) =>
                setDireccion(e.target.value)
              }
              maxLength={150}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre.trim() ||
                !ruc.trim() ||
                !telefono.trim()
              }
            />

          </div>

          {/* CORREO */}

          <div className="campo">

            <label>
              Correo
            </label>

            <input
              type="email"
              value={correo}
              onChange={(e) =>
                setCorreo(e.target.value)
              }
              maxLength={100}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre.trim() ||
                !ruc.trim() ||
                !telefono.trim() ||
                !direccion.trim()
              }
            />

          </div>

          {/* DISTRITO */}

          <div className="campo">

            <label>
              Distrito
            </label>

            <select
              value={distrito}
              onChange={(e) =>
                setDistrito(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre.trim() ||
                !ruc.trim() ||
                !telefono.trim() ||
                !direccion.trim() ||
                !correo.trim()
              }
            >

              <option value="">
                Seleccione un distrito
              </option>

              {distritos.map((item) => (

                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} - {item.nombre}
                </option>

              ))}

            </select>

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label>
              Estado
            </label>

            <select
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !distrito
              }
            >

              <option value="Sí">
                Sí
              </option>

              <option value="No">
                No
              </option>

            </select>

          </div>

        </form>

        {/* =========================
            NAVEGACIÓN
        ========================= */}

        <div className="botones-navegacion">

          <button onClick={primero}>
            ⏮ Primero
          </button>

          <button onClick={anterior}>
            ◀ Anterior
          </button>

          <button onClick={siguiente}>
            Siguiente ▶
          </button>

          <button onClick={ultimo}>
            Último ⏭
          </button>

        </div>

        {/* =========================
            OPERACIONES
        ========================= */}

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
          >
            Guardar
          </button>

          <button onClick={editar}>
            Editar
          </button>

          <button onClick={deshacer}>
            Deshacer
          </button>

          <button onClick={activarDesactivar}>
            Activar / Desactivar
          </button>

          <button onClick={imprimir}>
            Imprimir
          </button>

        </div>

      </div>

      {/* =========================
          LISTADO
      ========================= */}

      <div className="cliente-listado">

        <h3>
          Listado de Clientes
        </h3>

        <table>

          <thead>

            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Cliente</th>
              <th>RUC</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Distrito</th>
              <th>Estado</th>
            </tr>

          </thead>

          <tbody>

            {clientes.map((cliente, index) => {

              const distritoEncontrado =
                distritos.find(
                  (item) =>
                    item.codigo === cliente.distrito
                );

              return (

                <tr
                  key={cliente.codigo}
                  onClick={() =>
                    cargarCliente(index)
                  }
                  className={
                    index === indiceActual
                      ? "fila-seleccionada"
                      : ""
                  }
                >

                  <td>
                    {index + 1}
                  </td>

                  <td>
                    {cliente.codigo}
                  </td>

                  <td>
                    {cliente.nombre}
                  </td>

                  <td>
                    {cliente.ruc}
                  </td>

                  <td>
                    {cliente.telefono}
                  </td>

                  <td>
                    {cliente.correo}
                  </td>

                  <td>
                    {distritoEncontrado
                      ? `${distritoEncontrado.codigo} - ${distritoEncontrado.nombre}`
                      : cliente.distrito}
                  </td>

                  <td>
                    {cliente.estado}
                  </td>

                </tr>

              );

            })}

          </tbody>

        </table>

      </div>

      {/* =========================
          VOLVER
      ========================= */}

      <div className="botones-operacion">

        <button
          className="btn-salir"
          onClick={volver}
        >
          ← Volver
        </button>

      </div>

    </div>
  );
}

export default Cliente;