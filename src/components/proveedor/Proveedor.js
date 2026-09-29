import { useState, useRef } from "react";
import "./Proveedor.css";

function Proveedor({
  proveedores,
  setProveedores,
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

  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");

  const codigoRef = useRef(null);

  // =========================
  // FECHA Y HORA
  // =========================

  const fecha = new Date().toLocaleDateString("es-PY");
  const hora = new Date().toLocaleTimeString("es-PY");

  // =========================
  // VALIDACIÓN DEL CÓDIGO
  // =========================

  const codigoExiste = proveedores.some(
    (proveedor, index) =>
      proveedor.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 10 && !codigoExiste;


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
    setCodigoOriginal("");

    setIndiceActual(-1);
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);

  };


  // =========================
  // GUARDAR
  // =========================

  const guardar = async () => {

    if (modo !== "nuevo") {
      alert("Debe seleccionar Nuevo para registrar un proveedor.");
      return;
    }

    if (!codigo) {
      alert("Debe ingresar el código del proveedor.");
      return;
    }

    if (codigo.length !== 10) {
      alert("El código debe tener exactamente 10 caracteres.");
      return;
    }

    if (codigoExiste) {
      alert(`El Código ${codigo} ya existe.`);
      return;
    }

    if (!nombre.trim()) {
      alert("Debe ingresar el nombre del proveedor.");
      return;
    }

    if (!ruc.trim()) {
      alert("Debe ingresar el RUC del proveedor.");
      return;
    }

    if (!direccion.trim()) {
      alert("Debe ingresar la dirección del proveedor.");
      return;
    }

    if (!telefono.trim()) {
      alert("Debe ingresar el teléfono del proveedor.");
      return;
    }

    if (!correo.trim()) {
      alert("Debe ingresar el correo del proveedor.");
      return;
    }

    if (!distrito) {
      alert("Debe seleccionar un distrito.");
      return;
    }

    const distritoExiste = distritos.some(
      (item) => item.codigo === distrito
    );

    if (!distritoExiste) {
      alert("El distrito seleccionado no existe.");
      return;
    }

    if (!estado) {
      alert("Debe seleccionar el estado.");
      return;
    }

    try {

      const respuesta = await fetch(
        "http://localhost:5000/api/proveedores",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo,
            nombre: nombre.trim(),
            ruc: ruc.trim(),
            direccion: direccion.trim(),
            telefono: telefono.trim(),
            correo: correo.trim(),
            distrito,
            estado,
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
          "Error al registrar el proveedor."
        );
        return;
      }

      const nuevoProveedor = {
        codigo,
        nombre: nombre.trim(),
        ruc: ruc.trim(),
        direccion: direccion.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
        distrito,
        estado,
      };

      setProveedores([
        ...proveedores,
        nuevoProveedor,
      ]);

      alert("Proveedor registrado correctamente.");

      setCodigo("");
      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");
      setCodigoOriginal("");

      setIndiceActual(-1);
      setModo("consulta");

    } catch (error) {

      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );

    }

  };


  // =========================
  // CARGAR PROVEEDOR
  // =========================

  const cargarProveedor = (index) => {

    const proveedor = proveedores[index];

    setCodigo(proveedor.codigo);
    setNombre(proveedor.nombre);
    setRuc(proveedor.ruc);
    setDireccion(proveedor.direccion);
    setTelefono(proveedor.telefono);
    setCorreo(proveedor.correo);
    setDistrito(proveedor.distrito);
    setEstado(proveedor.estado);

    setCodigoOriginal(proveedor.codigo);

    setIndiceActual(index);
    setModo("consulta");

  };


  // =========================
  // PRIMERO
  // =========================

  const primero = () => {

    if (proveedores.length === 0) return;

    cargarProveedor(0);

  };


  // =========================
  // ANTERIOR
  // =========================

  const anterior = () => {

    if (proveedores.length === 0) return;

    if (indiceActual > 0) {
      cargarProveedor(indiceActual - 1);
    }

  };


  // =========================
  // SIGUIENTE
  // =========================

  const siguiente = () => {

    if (proveedores.length === 0) return;

    if (
      indiceActual >= 0 &&
      indiceActual < proveedores.length - 1
    ) {
      cargarProveedor(indiceActual + 1);
    }

  };


  // =========================
  // ÚLTIMO
  // =========================

  const ultimo = () => {

    if (proveedores.length === 0) return;

    cargarProveedor(proveedores.length - 1);

  };


  // =========================
  // EDITAR
  // =========================

  const editar = () => {

    if (indiceActual < 0) {
      alert("Debe seleccionar un proveedor.");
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
      alert("Debe seleccionar Editar para modificar un proveedor.");
      return;
    }

    if (!codigo) {
      alert("Debe ingresar el código del proveedor.");
      return;
    }

    if (codigo.length !== 10) {
      alert("El código debe tener exactamente 10 caracteres.");
      return;
    }

    if (codigoExiste) {
      alert(`El Código ${codigo} ya existe.`);
      return;
    }

    if (!nombre.trim()) {
      alert("Debe ingresar el nombre del proveedor.");
      return;
    }

    if (!ruc.trim()) {
      alert("Debe ingresar el RUC del proveedor.");
      return;
    }

    if (!direccion.trim()) {
      alert("Debe ingresar la dirección del proveedor.");
      return;
    }

    if (!telefono.trim()) {
      alert("Debe ingresar el teléfono del proveedor.");
      return;
    }

    if (!correo.trim()) {
      alert("Debe ingresar el correo del proveedor.");
      return;
    }

    if (!distrito) {
      alert("Debe seleccionar un distrito.");
      return;
    }

    const distritoExiste = distritos.some(
      (item) => item.codigo === distrito
    );

    if (!distritoExiste) {
      alert("El distrito seleccionado no existe.");
      return;
    }

    if (!estado) {
      alert("Debe seleccionar el estado.");
      return;
    }

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/proveedores/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo,
            nombre: nombre.trim(),
            ruc: ruc.trim(),
            direccion: direccion.trim(),
            telefono: telefono.trim(),
            correo: correo.trim(),
            distrito,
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
          "Error al modificar el proveedor."
        );
        return;
      }

      const proveedoresActualizados = [...proveedores];

      proveedoresActualizados[indiceActual] = {
        codigo,
        nombre: nombre.trim(),
        ruc: ruc.trim(),
        direccion: direccion.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
        distrito,
        estado,
      };

      setProveedores(proveedoresActualizados);

      setCodigoOriginal(codigo);

      alert("Proveedor actualizado correctamente.");

      setModo("consulta");

    } catch (error) {

      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );

    }

  };


  // =========================
  // DESHACER
  // =========================

  const deshacer = () => {

    if (modo === "editar" && indiceActual >= 0) {

      cargarProveedor(indiceActual);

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
      setCodigoOriginal("");

      setIndiceActual(-1);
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
      alert("Debe seleccionar un proveedor.");
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/proveedores/${codigo}/estado`,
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
          "Error al cambiar el estado del proveedor."
        );
        return;
      }

      const proveedoresActualizados = [...proveedores];

      proveedoresActualizados[indiceActual] = {
        ...proveedoresActualizados[indiceActual],
        estado: nuevoEstado,
      };

      setProveedores(proveedoresActualizados);
      setEstado(nuevoEstado);

      alert(
        nuevoEstado === "Sí"
          ? "Proveedor activado correctamente."
          : "Proveedor desactivado correctamente."
      );

    } catch (error) {

      console.error(error);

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

    if (modo === "nuevo" || modo === "editar") {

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
    <div className="proveedor-container">

      {/* =========================
          ENCABEZADO
      ========================= */}

      <div className="form-header">

        <div>
          <strong>DATOS DEL PROVEEDOR</strong>
          <p>
            {formularioActivo
              ? "Registro de proveedor"
              : "Consulta de proveedores"}
          </p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>Proveedores</p>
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

      <div className="proveedor-formulario">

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

      <div className="proveedor-listado">

        <h3>
          Listado de Proveedores
        </h3>

        <table>

          <thead>

            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Proveedor</th>
              <th>RUC</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Distrito</th>
              <th>Estado</th>
            </tr>

          </thead>

          <tbody>

            {proveedores.map((proveedor, index) => {

              const distritoEncontrado =
                distritos.find(
                  (item) =>
                    item.codigo === proveedor.distrito
                );

              return (

                <tr
                  key={index}
                  onClick={() =>
                    cargarProveedor(index)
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
                    {proveedor.codigo}
                  </td>

                  <td>
                    {proveedor.nombre}
                  </td>

                  <td>
                    {proveedor.ruc}
                  </td>

                  <td>
                    {proveedor.telefono}
                  </td>

                  <td>
                    {proveedor.correo}
                  </td>

                  <td>
                    {distritoEncontrado
                      ? `${distritoEncontrado.codigo} - ${distritoEncontrado.nombre}`
                      : proveedor.distrito}
                  </td>

                  <td>
                    {proveedor.estado}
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

export default Proveedor;