import { useState, useRef, useEffect } from "react";
import "./Producto.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Producto({
  categorias = [],
  productos = [],
  setProductos,
  onVolver,
}) {
  // =====================================================
  // ESTADOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precioCompra, setPrecioCompra] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [stockMinimo, setStockMinimo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  // FILTROS EN TIEMPO REAL
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  // =====================================================
  // REFERENCIAS
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const descripcionRef = useRef(null);
  const precioCompraRef = useRef(null);
  const precioRef = useRef(null);
  const stockRef = useRef(null);
  const stockMinimoRef = useRef(null);
  const categoriaRef = useRef(null);
  const estadoRef = useRef(null);

  const formularioActivo = modo === "nuevo" || modo === "editar";

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        const res = await fetch(`${API_URL}/api/productos`);
        if (res.ok) {
          const data = await res.json();
          setProductos(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error al obtener productos:", err);
      }
    };
    obtenerProductos();
  }, [setProductos]);

  // =====================================================
  // VALIDACIONES
  // =====================================================
  const codigoExiste = (valor, excluirIndice = -1) => {
    return productos.some(
      (prod, index) =>
        index !== excluirIndice &&
        String(prod.codigo || "").toUpperCase().trim() ===
          String(valor || "").toUpperCase().trim()
    );
  };

  const categoriaValida = (valor) => {
    return categorias.some(
      (c) =>
        String(c.codigo || "").toUpperCase() ===
          String(valor || "").toUpperCase() && c.estado === "Sí"
    );
  };

  const esEnteroNoNegativo = (valor) => {
    if (valor === "" || valor === null || valor === undefined) return false;
    const str = String(valor).trim();
    if (!/^\d+$/.test(str)) return false;
    const num = Number(str);
    return Number.isInteger(num) && num >= 0;
  };

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 15);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarTodosLosCampos = () => {
    const nuevosErrores = {};
    const codigoLimpio = codigo.trim().toUpperCase();

    if (!codigoLimpio) {
      nuevosErrores.codigo = "El código del producto es obligatorio.";
    } else if (codigoExiste(codigoLimpio, indiceActual)) {
      nuevosErrores.codigo = `El código "${codigoLimpio}" ya se encuentra registrado.`;
    }

    if (!nombre.trim()) {
      nuevosErrores.nombre = "El nombre del producto es obligatorio.";
    }

    if (
      precioCompra !== "" &&
      precioCompra !== null &&
      (isNaN(Number(precioCompra)) || Number(precioCompra) < 0)
    ) {
      nuevosErrores.precioCompra =
        "El precio de compra debe ser un número mayor o igual a 0.";
    }

    if (
      precio === "" ||
      precio === null ||
      isNaN(Number(precio)) ||
      Number(precio) <= 0
    ) {
      nuevosErrores.precio = "Ingrese un precio de venta mayor a 0.";
    }

    const stockValido = esEnteroNoNegativo(stock);
    const minValido = esEnteroNoNegativo(stockMinimo);
    const stockNum = Number(stock);
    const minNum = Number(stockMinimo);

    if (!stockValido) {
      nuevosErrores.stock =
        "El stock debe ser un número entero mayor o igual a 0.";
    }

    if (!minValido) {
      nuevosErrores.stockMinimo =
        "El stock mínimo debe ser un número entero mayor o igual a 0.";
    } else if (stockValido && minNum > stockNum) {
      nuevosErrores.stockMinimo =
        "El stock mínimo no puede superar al stock actual.";
    }

    if (!categoria) {
      nuevosErrores.categoria = "Debe seleccionar una categoría.";
    } else if (!categoriaValida(categoria)) {
      nuevosErrores.categoria =
        "La categoría seleccionada no existe o está inactiva.";
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.codigo) {
      setTimeout(() => codigoRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.nombre) {
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.precioCompra) {
      setTimeout(() => precioCompraRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.precio) {
      setTimeout(() => precioRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.stock) {
      setTimeout(() => stockRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.stockMinimo) {
      setTimeout(() => stockMinimoRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.categoria) {
      setTimeout(() => categoriaRef.current?.focus(), 0);
      return false;
    }

    return true;
  };

  const manejarTecla = (e, siguienteRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => siguienteRef?.current?.focus(), 0);
    }
  };

  // =====================================================
  // OPERACIONES CRUD
  // =====================================================
  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setPrecioCompra("");
    setPrecio("");
    setStock("0");
    setStockMinimo("0");
    setCategoria("");
    setEstado("Sí");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");
    setTimeout(() => codigoRef.current?.focus(), 100);
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const nuevoProducto = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || nombre.trim(),
      precioCompra:
        precioCompra !== "" && precioCompra !== null
          ? Number(precioCompra)
          : null,
      precio: Number(precio),
      stock: Number(stock),
      stockMinimo: Number(stockMinimo),
      categoria,
      estado,
    };

    try {
      const respuesta = await fetch(`${API_URL}/api/productos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoProducto),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al registrar el producto.",
          "error"
        );
        return;
      }

      setProductos((prev) => [...prev, datos.producto || nuevoProducto]);
      mostrarMensaje("Producto registrado correctamente.", "exito");

      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const cargarProducto = (indice) => {
    if (formularioActivo) {
      mostrarMensaje(
        "Debe guardar o deshacer los cambios antes de seleccionar otro registro.",
        "error"
      );
      return;
    }
    if (indice < 0 || indice >= productos.length) return;

    const prod = productos[indice];
    setCodigo(String(prod.codigo || ""));
    setNombre(prod.nombre || "");
    setDescripcion(prod.descripcion || "");
    setPrecioCompra(
      prod.precioCompra !== undefined && prod.precioCompra !== null
        ? prod.precioCompra
        : ""
    );
    setPrecio(
      prod.precio !== undefined && prod.precio !== null ? prod.precio : ""
    );
    setStock(prod.stock !== undefined && prod.stock !== null ? prod.stock : 0);
    setStockMinimo(
      prod.stockMinimo !== undefined && prod.stockMinimo !== null
        ? prod.stockMinimo
        : 0
    );
    setCategoria(prod.categoria || "");
    setEstado(prod.estado || "Sí");

    setCodigoOriginal(prod.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un producto para editar.", "error");
      return;
    }

    setCodigoOriginal(productos[indiceActual].codigo);
    setErrores({});
    setModo("editar");
    setTimeout(() => codigoRef.current?.focus(), 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const productoActualizado = {
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || nombre.trim(),
      precioCompra:
        precioCompra !== "" && precioCompra !== null
          ? Number(precioCompra)
          : null,
      precio: Number(precio),
      stock: Number(stock),
      stockMinimo: Number(stockMinimo),
      categoria,
      estado,
    };

    try {
      const respuesta = await fetch(
        `${API_URL}/api/productos/${encodeURIComponent(codigoOriginal)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productoActualizado),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al actualizar el producto.",
          "error"
        );
        return;
      }

      const productoModificado = datos.producto || productoActualizado;

      setProductos((prev) =>
        prev.map((prod, index) =>
          index === indiceActual ? productoModificado : prod
        )
      );

      setCodigoOriginal(productoModificado.codigo);
      setModo("consulta");
      setErrores({});
      mostrarMensaje("Producto actualizado correctamente.", "exito");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const deshacer = () => {
    setErrores({});

    if (modo === "editar" && indiceActual !== -1) {
      cargarProducto(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    mostrarMensaje("No hay cambios para deshacer.", "error");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      mostrarMensaje("Debe seleccionar un producto de la lista.", "error");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `${API_URL}/api/productos/${encodeURIComponent(codigoOriginal)}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje ||
            datos.error ||
            "Error al cambiar el estado del producto.",
          "error"
        );
        return;
      }

      setProductos((prev) =>
        prev.map((prod, index) =>
          index === indiceActual ? { ...prod, estado: nuevoEstado } : prod
        )
      );

      setEstado(nuevoEstado);
      mostrarMensaje(
        nuevoEstado === "Sí"
          ? "Producto activado correctamente."
          : "Producto desactivado correctamente.",
        "exito"
      );
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const imprimir = () => window.print();

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );
      if (!confirmar) return;
    }
    if (onVolver) onVolver();
  };

  // FILTRADO DINÁMICO
  const productosFiltrados = productos
    .map((prod, indiceOriginal) => ({ prod, indiceOriginal }))
    .filter(({ prod }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(prod.codigo || "").toLowerCase().includes(busqueda) ||
        String(prod.nombre || "").toLowerCase().includes(busqueda);

      const coincideCategoria =
        filtroCategoria === "TODOS" ||
        String(prod.categoria || "") === filtroCategoria;

      const coincideEstado =
        filtroEstado === "TODOS" || String(prod.estado || "") === filtroEstado;

      return coincideBusqueda && coincideCategoria && coincideEstado;
    });

  const indicesFiltrados = productosFiltrados.map(
    (item) => item.indiceOriginal
  );
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () =>
    productosFiltrados.length > 0 &&
    cargarProducto(productosFiltrados[0].indiceOriginal);
  const anterior = () =>
    posicionActualFiltrada > 0 &&
    cargarProducto(indicesFiltrados[posicionActualFiltrada - 1]);
  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < productosFiltrados.length - 1 &&
    cargarProducto(indicesFiltrados[posicionActualFiltrada + 1]);
  const ultimo = () =>
    productosFiltrados.length > 0 &&
    cargarProducto(
      productosFiltrados[productosFiltrados.length - 1].indiceOriginal
    );

  const obtenerNombreCategoria = (codigoCat) => {
    const catEncontrada = categorias.find(
      (c) =>
        String(c.codigo).toUpperCase() === String(codigoCat || "").toUpperCase()
    );
    return catEncontrada
      ? `${catEncontrada.codigo} - ${catEncontrada.nombre}`
      : codigoCat || "-";
  };

  return (
    <div className="producto-container">
      {/* FORMULARIO */}
      <div className="producto-formulario">
        <h2>Gestión de Productos</h2>

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        <form onSubmit={modo === "editar" ? actualizar : guardar}>
          <div className="campos-grid">
            {/* CÓDIGO */}
            <div className="campo">
              <label htmlFor="codigo-prod">Código *</label>
              <input
                id="codigo-prod"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onKeyDown={(e) => manejarTecla(e, nombreRef)}
                placeholder="Ej: PROD0001"
                maxLength={15}
                disabled={!formularioActivo}
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && (
                <div className="contador">{codigo.length}/15</div>
              )}
            </div>

            {/* NOMBRE */}
            <div className="campo">
              <label htmlFor="nombre-prod">Nombre *</label>
              <input
                id="nombre-prod"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onKeyDown={(e) => manejarTecla(e, descripcionRef)}
                placeholder="Ej: Cuaderno Universitario 100 Hojas"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.nombre ? "campo-error" : ""}
              />
              {formularioActivo && errores.nombre && (
                <small className="error">⚠ {errores.nombre}</small>
              )}
              {formularioActivo && (
                <div className="contador">{nombre.length}/100</div>
              )}
            </div>

            {/* DESCRIPCIÓN */}
            <div className="campo campo-descripcion">
              <label htmlFor="descripcion-prod">Descripción</label>
              <input
                id="descripcion-prod"
                ref={descripcionRef}
                type="text"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                onKeyDown={(e) => manejarTecla(e, precioCompraRef)}
                placeholder="Opcional (si queda vacío usa el nombre)"
                maxLength={255}
                disabled={!formularioActivo}
              />
              {formularioActivo && (
                <div className="contador">{descripcion.length}/255</div>
              )}
            </div>

            {/* PRECIO DE COMPRA */}
            <div className="campo">
              <label htmlFor="precio-compra-prod">Precio de Compra (Gs.)</label>
              <input
                id="precio-compra-prod"
                ref={precioCompraRef}
                type="number"
                step="0.01"
                min="0"
                value={precioCompra}
                onChange={(e) => {
                  setPrecioCompra(e.target.value);
                  setErrores((prev) => ({ ...prev, precioCompra: "" }));
                }}
                onKeyDown={(e) => manejarTecla(e, precioRef)}
                placeholder="Opcional"
                disabled={!formularioActivo}
                className={errores.precioCompra ? "campo-error" : ""}
              />
              {formularioActivo && errores.precioCompra && (
                <small className="error">⚠ {errores.precioCompra}</small>
              )}
            </div>

            {/* PRECIO DE VENTA */}
            <div className="campo">
              <label htmlFor="precio-prod">Precio de Venta (Gs.) *</label>
              <input
                id="precio-prod"
                ref={precioRef}
                type="number"
                step="0.01"
                min="0"
                value={precio}
                onChange={(e) => {
                  setPrecio(e.target.value);
                  setErrores((prev) => ({ ...prev, precio: "" }));
                }}
                onKeyDown={(e) => manejarTecla(e, stockRef)}
                placeholder="Ej: 15500"
                disabled={!formularioActivo}
                className={errores.precio ? "campo-error" : ""}
              />
              {formularioActivo && errores.precio && (
                <small className="error">⚠ {errores.precio}</small>
              )}
            </div>

            {/* STOCK INICIAL / ACTUAL */}
            <div className="campo">
              <label htmlFor="stock-prod">Stock Actual *</label>
              <input
                id="stock-prod"
                ref={stockRef}
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => {
                  setStock(e.target.value);
                  setErrores((prev) => ({ ...prev, stock: "" }));
                }}
                onKeyDown={(e) => manejarTecla(e, stockMinimoRef)}
                placeholder="Ej: 50"
                disabled={!formularioActivo}
                className={errores.stock ? "campo-error" : ""}
              />
              {formularioActivo && errores.stock && (
                <small className="error">⚠ {errores.stock}</small>
              )}
            </div>

            {/* STOCK MÍNIMO */}
            <div className="campo">
              <label htmlFor="stock-minimo-prod">Stock Mínimo *</label>
              <input
                id="stock-minimo-prod"
                ref={stockMinimoRef}
                type="number"
                min="0"
                step="1"
                value={stockMinimo}
                onChange={(e) => {
                  setStockMinimo(e.target.value);
                  setErrores((prev) => ({ ...prev, stockMinimo: "" }));
                }}
                onKeyDown={(e) => manejarTecla(e, categoriaRef)}
                placeholder="Ej: 5"
                disabled={!formularioActivo}
                className={errores.stockMinimo ? "campo-error" : ""}
              />
              {formularioActivo && errores.stockMinimo && (
                <small className="error">⚠ {errores.stockMinimo}</small>
              )}
            </div>

            {/* CATEGORÍA */}
            <div className="campo">
              <label htmlFor="categoria-prod">Categoría *</label>
              <select
                id="categoria-prod"
                ref={categoriaRef}
                value={categoria}
                onChange={(e) => {
                  setCategoria(e.target.value);
                  setErrores((prev) => ({ ...prev, categoria: "" }));
                }}
                onKeyDown={(e) => manejarTecla(e, estadoRef)}
                disabled={!formularioActivo}
                className={errores.categoria ? "campo-error" : ""}
              >
                <option value="">
                  {categorias.length === 0
                    ? "No hay categorías disponibles"
                    : "Seleccione una categoría"}
                </option>
                {categorias
                  .filter((c) => c.estado === "Sí")
                  .map((c) => (
                    <option key={c.codigo} value={c.codigo}>
                      {c.codigo} - {c.nombre}
                    </option>
                  ))}
              </select>
              {formularioActivo && errores.categoria && (
                <small className="error">⚠ {errores.categoria}</small>
              )}
            </div>

            {/* ESTADO */}
            <div className="campo">
              <label htmlFor="estado-prod">Estado</label>
              <select
                id="estado-prod"
                ref={estadoRef}
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                disabled={!formularioActivo}
              >
                <option value="Sí">Sí (Activo)</option>
                <option value="No">No (Inactivo)</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      {/* NAVEGACIÓN */}
      <div className="botones-navegacion">
        <button
          type="button"
          onClick={primero}
          disabled={
            productosFiltrados.length === 0 || posicionActualFiltrada === 0
          }
        >
          <span className="material-symbols-outlined">first_page</span> Primero
        </button>
        <button
          type="button"
          onClick={anterior}
          disabled={posicionActualFiltrada <= 0}
        >
          <span className="material-symbols-outlined">navigate_before</span>{" "}
          Anterior
        </button>
        <button
          type="button"
          onClick={siguiente}
          disabled={
            posicionActualFiltrada === -1 ||
            posicionActualFiltrada >= productosFiltrados.length - 1
          }
        >
          Siguiente{" "}
          <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={
            productosFiltrados.length === 0 ||
            posicionActualFiltrada === productosFiltrados.length - 1
          }
        >
          Último <span className="material-symbols-outlined">last_page</span>
        </button>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button
          type="button"
          onClick={modo === "editar" ? actualizar : guardar}
          disabled={!formularioActivo}
        >
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button
          type="button"
          onClick={editar}
          disabled={indiceActual === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button
          type="button"
          onClick={activarDesactivar}
          disabled={indiceActual === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">toggle_on</span> Activar /
          Desactivar
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="producto-listado">
        <div className="listado-header">
          <div>
            <h2>Productos Registrados</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar sus datos.
            </p>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        {productos.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Producto</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código o Nombre"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>

            <div className="filtro-grupo">
              <label>Categoría</label>
              <select
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
              >
                <option value="TODOS">Todas las categorías</option>
                {categorias.map((c) => (
                  <option key={c.codigo} value={c.codigo}>
                    {c.codigo} - {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Estado</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="Sí">Sí (Activos)</option>
                <option value="No">No (Inactivos)</option>
              </select>
            </div>

            <div className="filtro-acciones">
              <button
                type="button"
                onClick={() => {
                  setBusquedaTexto("");
                  setFiltroCategoria("TODOS");
                  setFiltroEstado("TODOS");
                }}
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {productos.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay productos registrados.</p>
            <small>Presione "Nuevo" para registrar el primer producto.</small>
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
          </div>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Precio Venta</th>
                  <th>Stock Actual</th>
                  <th>Stock Mínimo</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {productosFiltrados.map(({ prod, indiceOriginal }, index) => (
                  <tr
                    key={prod.codigo || index}
                    onClick={() => cargarProducto(indiceOriginal)}
                    className={
                      indiceActual === indiceOriginal ? "fila-seleccionada" : ""
                    }
                  >
                    <td>{index + 1}</td>
                    <td>{prod.codigo}</td>
                    <td>{prod.nombre}</td>
                    <td>
                      {Number(prod.precio || 0).toLocaleString("es-PY", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })}{" "}
                      Gs.
                    </td>
                    <td>
                      <strong>{prod.stock || 0}</strong>
                    </td>
                    <td>{prod.stockMinimo || 0}</td>
                    <td>{obtenerNombreCategoria(prod.categoria)}</td>
                    <td>{prod.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Producto;