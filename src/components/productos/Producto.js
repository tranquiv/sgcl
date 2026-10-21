import { useRef, useState } from "react";
import "./Producto.css";

function Producto({
  categorias,
  productos,
  setProductos,
  proveedores,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [categoria, setCategoria] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [errores, setErrores] = useState({});

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const descripcionRef = useRef(null);
  const precioRef = useRef(null);
  const categoriaRef = useRef(null);
  const proveedorRef = useRef(null);
  const estadoRef = useRef(null);

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ============================================================
  // VALIDACIONES
  // ============================================================

  const codigoExiste = productos.some(
    (producto, index) =>
      String(producto.codigo).toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 10 &&
    /^[A-Z0-9]{10}$/.test(codigo) &&
    !codigoExiste;

  const nombreValido = nombre.trim().length > 0;

  const descripcionValida =
    descripcion.trim().length > 0;

  const precioValido =
    precio !== "" && Number(precio) > 0;

  const categoriaValida = categorias.some(
    (item) =>
      item.codigo === categoria &&
      item.estado === "Sí"
  );

  const proveedorValido = proveedores.some(
    (item) =>
      item.codigo === proveedor &&
      item.estado === "Sí"
  );

  // ============================================================
  // LIMPIAR ERROR
  // ============================================================

  const limpiarError = (campo) => {
    setErrores((prev) => ({
      ...prev,
      [campo]: "",
    }));
  };

  // ============================================================
  // CÓDIGO
  // ============================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);

    setCodigo(valor);

    limpiarError("codigo");
  };

  const validarCodigoAlSalir = () => {
    if (codigo.length === 0 || codigo.length !== 10) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código debe tener 10 caracteres.",
      }));

      return false;
    }

    if (codigoExiste) {
      setErrores((prev) => ({
        ...prev,
        codigo: `⚠ El código de producto "${codigo.toUpperCase()}" ya existe.`,
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    return true;
  };

  const validarCodigoParaMover = () => {
    if (!validarCodigoAlSalir()) {
      codigoRef.current?.focus();
      return false;
    }

    return true;
  };

  const validarCodigo = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    e.preventDefault();

    if (!validarCodigoParaMover()) {
      alert(
        codigoExiste
          ? `El código de producto "${codigo.toUpperCase()}" ya existe.`
          : "El código debe tener 10 caracteres."
      );

      return;
    }

    nombreRef.current?.focus();
  };

  // ============================================================
  // NOMBRE
  // ============================================================

  const validarNombreAlSalir = () => {
    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "Ingrese el nombre del producto.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      nombre: "",
    }));

    return true;
  };

  const validarNombreParaMover = () => {
    if (!validarNombreAlSalir()) {
      nombreRef.current?.focus();
      return false;
    }

    return true;
  };

  const validarNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    e.preventDefault();

    if (!validarNombreParaMover()) {
      alert("Ingrese el nombre del producto.");
      return;
    }

    descripcionRef.current?.focus();
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) {
      return;
    }

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoAlSalir();

      alert(
        codigoExiste
          ? `El código de producto "${codigo.toUpperCase()}" ya existe.`
          : "Primero debe ingresar un código válido de 10 caracteres."
      );

      codigoRef.current?.focus();
    }
  };

  // ============================================================
  // DESCRIPCIÓN
  // ============================================================

  const validarDescripcionAlSalir = () => {
    if (!descripcion.trim()) {
      setErrores((prev) => ({
        ...prev,
        descripcion:
          "Ingrese la descripción del producto.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      descripcion: "",
    }));

    return true;
  };

  const validarDescripcionParaMover = () => {
    if (!validarDescripcionAlSalir()) {
      descripcionRef.current?.focus();
      return false;
    }

    return true;
  };

  const validarDescripcion = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    e.preventDefault();

    if (!validarDescripcionParaMover()) {
      alert("Ingrese la descripción del producto.");
      return;
    }

    precioRef.current?.focus();
  };

  const manejarIntentoDescripcion = (e) => {
    if (!formularioActivo) {
      return;
    }

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoAlSalir();
      alert("Primero debe ingresar un código válido.");
      codigoRef.current?.focus();

      return;
    }

    if (!nombreValido) {
      e.preventDefault();

      validarNombreAlSalir();
      alert("Primero debe ingresar el nombre del producto.");
      nombreRef.current?.focus();
    }
  };

  // ============================================================
  // PRECIO
  // ============================================================

  const validarPrecioAlSalir = () => {
    if (precio === "" || Number(precio) <= 0) {
      setErrores((prev) => ({
        ...prev,
        precio: "Ingrese un precio de venta válido.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      precio: "",
    }));

    return true;
  };

  const validarPrecioParaMover = () => {
    if (!validarPrecioAlSalir()) {
      precioRef.current?.focus();
      return false;
    }

    return true;
  };

  const validarPrecio = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    e.preventDefault();

    if (!validarPrecioParaMover()) {
      alert("Ingrese un precio de venta válido.");
      return;
    }

    categoriaRef.current?.focus();
  };

  const manejarIntentoPrecio = (e) => {
    if (!formularioActivo) {
      return;
    }

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoAlSalir();
      alert("Primero debe ingresar un código válido.");
      codigoRef.current?.focus();

      return;
    }

    if (!nombreValido) {
      e.preventDefault();

      validarNombreAlSalir();
      alert("Primero debe ingresar el nombre del producto.");
      nombreRef.current?.focus();

      return;
    }

    if (!descripcionValida) {
      e.preventDefault();

      validarDescripcionAlSalir();
      alert(
        "Primero debe ingresar la descripción del producto."
      );
      descripcionRef.current?.focus();
    }
  };

  // ============================================================
  // CATEGORÍA
  // ============================================================

  const validarCategoriaAlSalir = () => {
    if (!categoriaValida) {
      setErrores((prev) => ({
        ...prev,
        categoria:
          "Seleccione una categoría válida y activa.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      categoria: "",
    }));

    return true;
  };

  const validarCategoriaParaMover = () => {
    if (!validarCategoriaAlSalir()) {
      categoriaRef.current?.focus();
      return false;
    }

    return true;
  };

  const validarCategoria = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    e.preventDefault();

    if (!validarCategoriaParaMover()) {
      alert(
        "Seleccione una categoría válida y activa."
      );
      return;
    }

    proveedorRef.current?.focus();
  };

  const manejarIntentoCategoria = (e) => {
    if (!formularioActivo) {
      return;
    }

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoAlSalir();
      alert("Primero debe ingresar un código válido.");
      codigoRef.current?.focus();

      return;
    }

    if (!nombreValido) {
      e.preventDefault();

      validarNombreAlSalir();
      alert("Primero debe ingresar el nombre del producto.");
      nombreRef.current?.focus();

      return;
    }

    if (!descripcionValida) {
      e.preventDefault();

      validarDescripcionAlSalir();
      alert(
        "Primero debe ingresar la descripción del producto."
      );
      descripcionRef.current?.focus();

      return;
    }

    if (!precioValido) {
      e.preventDefault();

      validarPrecioAlSalir();
      alert(
        "Primero debe ingresar un precio de venta válido."
      );
      precioRef.current?.focus();
    }
  };

  // ============================================================
  // PROVEEDOR
  // ============================================================

  const validarProveedorAlSalir = () => {
    if (!proveedorValido) {
      setErrores((prev) => ({
        ...prev,
        proveedor:
          "Seleccione un proveedor válido y activo.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      proveedor: "",
    }));

    return true;
  };

  const validarProveedorParaMover = () => {
    if (!validarProveedorAlSalir()) {
      proveedorRef.current?.focus();
      return false;
    }

    return true;
  };

  const validarProveedor = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    e.preventDefault();

    if (!validarProveedorParaMover()) {
      alert(
        "Seleccione un proveedor válido y activo."
      );
      return;
    }

    estadoRef.current?.focus();
  };

  const manejarIntentoProveedor = (e) => {
    if (!formularioActivo) {
      return;
    }

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoAlSalir();
      alert("Primero debe ingresar un código válido.");
      codigoRef.current?.focus();

      return;
    }

    if (!nombreValido) {
      e.preventDefault();

      validarNombreAlSalir();
      alert("Primero debe ingresar el nombre del producto.");
      nombreRef.current?.focus();

      return;
    }

    if (!descripcionValida) {
      e.preventDefault();

      validarDescripcionAlSalir();
      alert(
        "Primero debe ingresar la descripción del producto."
      );
      descripcionRef.current?.focus();

      return;
    }

    if (!precioValido) {
      e.preventDefault();

      validarPrecioAlSalir();
      alert(
        "Primero debe ingresar un precio de venta válido."
      );
      precioRef.current?.focus();

      return;
    }

    if (!categoriaValida) {
      e.preventDefault();

      validarCategoriaAlSalir();
      alert(
        "Primero debe seleccionar una categoría válida y activa."
      );
      categoriaRef.current?.focus();
    }
  };

  // ============================================================
  // ESTADO
  // ============================================================

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) {
      return;
    }

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoAlSalir();
      alert("Primero debe ingresar un código válido.");
      codigoRef.current?.focus();

      return;
    }

    if (!nombreValido) {
      e.preventDefault();

      validarNombreAlSalir();
      alert("Primero debe ingresar el nombre del producto.");
      nombreRef.current?.focus();

      return;
    }

    if (!descripcionValida) {
      e.preventDefault();

      validarDescripcionAlSalir();
      alert(
        "Primero debe ingresar la descripción del producto."
      );
      descripcionRef.current?.focus();

      return;
    }

    if (!precioValido) {
      e.preventDefault();

      validarPrecioAlSalir();
      alert(
        "Primero debe ingresar un precio de venta válido."
      );
      precioRef.current?.focus();

      return;
    }

    if (!categoriaValida) {
      e.preventDefault();

      validarCategoriaAlSalir();
      alert(
        "Primero debe seleccionar una categoría válida y activa."
      );
      categoriaRef.current?.focus();

      return;
    }

    if (!proveedorValido) {
      e.preventDefault();

      validarProveedorAlSalir();
      alert(
        "Primero debe seleccionar un proveedor válido y activo."
      );
      proveedorRef.current?.focus();
    }
  };

  // ============================================================
  // NUEVO
  // ============================================================

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setCategoria("");
    setProveedor("");
    setEstado("Sí");

    setIndiceActual(-1);
    setCodigoOriginal("");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ============================================================
  // VALIDAR FORMULARIO
  // ============================================================

  const validarFormulario = () => {
    if (!validarCodigoAlSalir()) {
      alert(
        codigoExiste
          ? `El código de producto "${codigo.toUpperCase()}" ya existe.`
          : "El código debe tener 10 caracteres."
      );

      codigoRef.current?.focus();
      return false;
    }

    if (!validarNombreAlSalir()) {
      alert("Ingrese el nombre del producto.");
      nombreRef.current?.focus();
      return false;
    }

    if (!validarDescripcionAlSalir()) {
      alert("Ingrese la descripción del producto.");
      descripcionRef.current?.focus();
      return false;
    }

    if (!validarPrecioAlSalir()) {
      alert("Ingrese un precio de venta válido.");
      precioRef.current?.focus();
      return false;
    }

    if (!validarCategoriaAlSalir()) {
      alert("Seleccione una categoría válida y activa.");
      categoriaRef.current?.focus();
      return false;
    }

    if (!validarProveedorAlSalir()) {
      alert("Seleccione un proveedor válido y activo.");
      proveedorRef.current?.focus();
      return false;
    }

    return true;
  };

  // ============================================================
  // GUARDAR
  // ============================================================

  const guardar = async () => {
    if (!validarFormulario()) {
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/productos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            precio: Number(precio),
            categoria,
            proveedor,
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
            "Error al guardar el producto."
        );
        return;
      }

      const productoGuardado = {
        codigo: datos.producto.codigo,
        nombre: datos.producto.nombre,
        descripcion: datos.producto.descripcion,
        precio: Number(datos.producto.precio),
        categoria: datos.producto.categoria,
        proveedor: datos.producto.proveedor,
        estado: datos.producto.estado,
      };

      setProductos([
        ...productos,
        productoGuardado,
      ]);

      setIndiceActual(productos.length);
      setCodigoOriginal(productoGuardado.codigo);
      setModo("consulta");
      setErrores({});

      alert("Producto guardado correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  // ============================================================
  // EDITAR
  // ============================================================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un producto para editar.");
      return;
    }

    setCodigoOriginal(
      productos[indiceActual].codigo
    );

    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ============================================================
  // ACTUALIZAR
  // ============================================================

  const actualizar = async () => {
    if (!validarFormulario()) {
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/productos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            precio: Number(precio),
            categoria,
            proveedor,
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
            "Error al modificar el producto."
        );
        return;
      }

      const productosActualizados = [
        ...productos,
      ];

      productosActualizados[indiceActual] = {
        ...productosActualizados[indiceActual],
        codigo: datos.producto.codigo,
        nombre: datos.producto.nombre,
        descripcion: datos.producto.descripcion,
        precio: Number(datos.producto.precio),
        categoria: datos.producto.categoria,
        proveedor: datos.producto.proveedor,
        estado: datos.producto.estado,
      };

      setProductos(productosActualizados);
      setCodigoOriginal(datos.producto.codigo);
      setModo("consulta");
      setErrores({});

      alert("Producto actualizado correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  // ============================================================
  // ACTIVAR / DESACTIVAR
  // ============================================================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione un producto.");
      return;
    }

    const productoActual =
      productos[indiceActual];

    const nuevoEstado =
      productoActual.estado === "Sí"
        ? "No"
        : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/productos/${productoActual.codigo}/estado`,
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
            "Error al actualizar el estado."
        );
        return;
      }

      const productosActualizados = [
        ...productos,
      ];

      productosActualizados[indiceActual] = {
        ...productosActualizados[indiceActual],
        estado: nuevoEstado,
      };

      setProductos(productosActualizados);
      setEstado(nuevoEstado);

      alert("Estado actualizado correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  // ============================================================
  // CARGAR PRODUCTO
  // ============================================================

  const cargarProducto = (indice) => {
    if (
      indice < 0 ||
      indice >= productos.length
    ) {
      return;
    }

    const producto = productos[indice];

    setCodigo(producto.codigo);
    setNombre(producto.nombre);
    setDescripcion(producto.descripcion);
    setPrecio(producto.precio);
    setCategoria(producto.categoria);
    setProveedor(producto.proveedor);
    setEstado(producto.estado);

    setIndiceActual(indice);
    setCodigoOriginal(producto.codigo);
    setErrores({});
    setModo("consulta");
  };

  // ============================================================
  // DESHACER
  // ============================================================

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
      cargarProducto(indiceActual);
      setModo("consulta");
      setErrores({});
    }
  };

  // ============================================================
  // NAVEGACIÓN
  // ============================================================

  const primero = () => {
    if (productos.length > 0) {
      cargarProducto(0);
    }
  };

  const anterior = () => {
    if (productos.length === 0) {
      return;
    }

    const indice =
      indiceActual <= 0
        ? 0
        : indiceActual - 1;

    cargarProducto(indice);
  };

  const siguiente = () => {
    if (productos.length === 0) {
      return;
    }

    const indice =
      indiceActual < 0
        ? 0
        : indiceActual >= productos.length - 1
        ? productos.length - 1
        : indiceActual + 1;

    cargarProducto(indice);
  };

  const ultimo = () => {
    if (productos.length > 0) {
      cargarProducto(productos.length - 1);
    }
  };

  // ============================================================
  // IMPRIMIR
  // ============================================================

  const imprimir = () => {
    window.print();
  };

  // ============================================================
  // SALIR
  // ============================================================

  const volver = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea volver sin guardar?"
      );

      if (!confirmar) {
        return;
      }
    }

    onVolver();
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="producto-container">

      {/* ENCABEZADO */}

      <div className="form-header">
        <div>
          <strong>Datos de la Empresa</strong>
          <span>Librería Ciclo</span>
        </div>

        <div>
          <strong>Módulo</strong>
          <span>Productos</span>
        </div>

        <div>
          <strong>Fecha</strong>
          <span>{fecha}</span>
        </div>

        <div>
          <strong>Hora</strong>
          <span>{hora}</span>
        </div>
      </div>

      {/* FORMULARIO */}

      <div className="producto-formulario">
        <h2>Registro de Productos</h2>

        <div className="producto-grid">

          {/* CÓDIGO */}

          <div className="campo">
            <label>Código</label>

            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              onBlur={validarCodigoAlSalir}
              onKeyDown={validarCodigo}
              readOnly={!formularioActivo}
              maxLength={10}
              className={
                errores.codigo
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo && (
              <>
                {errores.codigo ? (
                  <p className="error">
                    {errores.codigo}
                  </p>
                ) : codigo.length === 0 ? (
                  <p className="mensaje">
                    El código debe tener 10 caracteres.
                  </p>
                ) : codigoExiste ? (
                  <p className="error">
                    ⚠ El código de producto "
                    {codigo.toUpperCase()}" ya existe.
                  </p>
                ) : codigoValido ? (
                  <p className="mensaje">
                    ✓ Código disponible.
                  </p>
                ) : (
                  <p className="error">
                    El código debe tener 10 caracteres.
                  </p>
                )}

                <p className="contador">
                  {codigo.length}/10
                </p>
              </>
            )}
          </div>

          {/* NOMBRE */}

          <div className="campo">
            <label>Nombre</label>

            <input
              ref={nombreRef}
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                limpiarError("nombre");
              }}
              onMouseDown={manejarIntentoNombre}
              onBlur={validarNombreAlSalir}
              onKeyDown={validarNombre}
              readOnly={!formularioActivo}
              maxLength={100}
              className={
                errores.nombre
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo && (
              <>
                {errores.nombre ? (
                  <p className="error">
                    {errores.nombre}
                  </p>
                ) : nombreValido ? (
                  <p className="mensaje">
                    ✓ Nombre válido.
                  </p>
                ) : (
                  <p className="mensaje">
                    Ingrese el nombre del producto.
                  </p>
                )}

                <p className="contador">
                  {nombre.length}/100
                </p>
              </>
            )}
          </div>

          {/* ESTADO */}

          <div className="campo">
            <label>Estado</label>

            <select
              ref={estadoRef}
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              onMouseDown={manejarIntentoEstado}
              disabled={!formularioActivo}
            >
              <option value="Sí">Sí</option>
              <option value="No">No</option>
            </select>
          </div>

          {/* DESCRIPCIÓN */}

          <div className="campo campo-descripcion">
            <label>Descripción</label>

            <input
              ref={descripcionRef}
              type="text"
              value={descripcion}
              onChange={(e) => {
                setDescripcion(e.target.value);
                limpiarError("descripcion");
              }}
              onMouseDown={manejarIntentoDescripcion}
              onBlur={validarDescripcionAlSalir}
              onKeyDown={validarDescripcion}
              readOnly={!formularioActivo}
              maxLength={255}
              className={
                errores.descripcion
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo && (
              <>
                {errores.descripcion ? (
                  <p className="error">
                    {errores.descripcion}
                  </p>
                ) : descripcionValida ? (
                  <p className="mensaje">
                    ✓ Descripción válida.
                  </p>
                ) : (
                  <p className="mensaje">
                    Ingrese la descripción del producto.
                  </p>
                )}

                <p className="contador">
                  {descripcion.length}/255
                </p>
              </>
            )}
          </div>

          {/* PRECIO */}

          <div className="campo">
            <label>Precio de venta</label>

            <input
              ref={precioRef}
              type="number"
              value={precio}
              onChange={(e) => {
                setPrecio(e.target.value);
                limpiarError("precio");
              }}
              onMouseDown={manejarIntentoPrecio}
              onBlur={validarPrecioAlSalir}
              onKeyDown={validarPrecio}
              readOnly={!formularioActivo}
              min="0"
              step="0.01"
              className={
                errores.precio
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo && (
              <>
                {errores.precio ? (
                  <p className="error">
                    {errores.precio}
                  </p>
                ) : precioValido ? (
                  <p className="mensaje">
                    ✓ Precio válido.
                  </p>
                ) : (
                  <p className="mensaje">
                    Ingrese un precio de venta válido.
                  </p>
                )}
              </>
            )}
          </div>

          {/* CATEGORÍA */}

          <div className="campo">
            <label>Categoría</label>

            <select
              ref={categoriaRef}
              value={categoria}
              onChange={(e) => {
                setCategoria(e.target.value);
                limpiarError("categoria");
              }}
              onMouseDown={manejarIntentoCategoria}
              onBlur={validarCategoriaAlSalir}
              onKeyDown={validarCategoria}
              disabled={!formularioActivo}
              className={
                errores.categoria
                  ? "campo-error"
                  : ""
              }
            >
              <option value="">
                Seleccione una categoría
              </option>

              {categorias
                .filter(
                  (item) => item.estado === "Sí"
                )
                .map((item) => (
                  <option
                    key={item.codigo}
                    value={item.codigo}
                  >
                    {item.codigo} - {item.nombre}
                  </option>
                ))}
            </select>

            {formularioActivo && (
              <>
                {errores.categoria ? (
                  <p className="error">
                    {errores.categoria}
                  </p>
                ) : categoriaValida ? (
                  <p className="mensaje">
                    ✓ Categoría válida.
                  </p>
                ) : (
                  <p className="mensaje">
                    Seleccione una categoría válida y activa.
                  </p>
                )}
              </>
            )}
          </div>

          {/* PROVEEDOR */}

          <div className="campo">
            <label>Proveedor</label>

            <select
              ref={proveedorRef}
              value={proveedor}
              onChange={(e) => {
                setProveedor(e.target.value);
                limpiarError("proveedor");
              }}
              onMouseDown={manejarIntentoProveedor}
              onBlur={validarProveedorAlSalir}
              onKeyDown={validarProveedor}
              disabled={!formularioActivo}
              className={
                errores.proveedor
                  ? "campo-error"
                  : ""
              }
            >
              <option value="">
                Seleccione un proveedor
              </option>

              {proveedores
                .filter(
                  (item) => item.estado === "Sí"
                )
                .map((item) => (
                  <option
                    key={item.codigo}
                    value={item.codigo}
                  >
                    {item.codigo} - {item.nombre}
                  </option>
                ))}
            </select>

            {formularioActivo && (
              <>
                {errores.proveedor ? (
                  <p className="error">
                    {errores.proveedor}
                  </p>
                ) : proveedorValido ? (
                  <p className="mensaje">
                    ✓ Proveedor válido.
                  </p>
                ) : (
                  <p className="mensaje">
                    Seleccione un proveedor válido y activo.
                  </p>
                )}
              </>
            )}
          </div>

        </div>
      </div>

      {/* NAVEGACIÓN */}

      <div className="botones-navegacion">
        <button onClick={primero}>
          Primero
        </button>

        <button onClick={anterior}>
          Anterior
        </button>

        <button onClick={siguiente}>
          Siguiente
        </button>

        <button onClick={ultimo}>
          Último
        </button>
      </div>

      {/* OPERACIONES */}

      <div className="botones-operacion">
        <button onClick={nuevo}>
          Nuevo
        </button>

        <button
          onClick={
            modo === "nuevo"
              ? guardar
              : modo === "editar"
              ? actualizar
              : () =>
                  alert(
                    "Seleccione Nuevo o Editar."
                  )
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
          {indiceActual !== -1 &&
          productos[indiceActual]?.estado === "Sí"
            ? "Desactivar"
            : "Activar"}
        </button>

        <button onClick={imprimir}>
          Imprimir
        </button>

        <button
          className="btn-salir"
          onClick={volver}
        >
          Salir
        </button>
      </div>

      {/* LISTADO */}

      <div className="producto-listado">
        <h3>Productos Registrados</h3>

        <p>
          Seleccione un producto para consultar,
          editar o cambiar su estado.
        </p>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Producto</th>
              <th>Precio</th>
              <th>Categoría</th>
              <th>Proveedor</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {productos.map((producto, index) => (
              <tr
                key={producto.codigo}
                className={
                  indiceActual === index
                    ? "fila-seleccionada"
                    : ""
                }
                onClick={() =>
                  cargarProducto(index)
                }
              >
                <td>{index + 1}</td>

                <td>{producto.codigo}</td>

                <td>{producto.nombre}</td>

                <td>
                  {Number(producto.precio).toFixed(2)}
                </td>

                <td>{producto.categoria}</td>

                <td>{producto.proveedor}</td>

                <td
                  className={
                    producto.estado === "Sí"
                      ? "estado-activo"
                      : "estado-inactivo"
                  }
                >
                  {producto.estado}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Producto;