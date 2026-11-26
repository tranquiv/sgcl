import { useState, useRef, useEffect } from "react";
import "./Producto.css";

function Producto({
  categorias = [],
  productos = [],
  setProductos,
  proveedores = [],
  onVolver,
}) {
  // =====================================================
  // ESTADOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [stockMinimo, setStockMinimo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // Mensaje del sistema integrado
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
  const [filtroProveedor, setFiltroProveedor] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  // =====================================================
  // REFERENCIAS
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const descripcionRef = useRef(null);
  const precioRef = useRef(null);
  const stockRef = useRef(null);
  const stockMinimoRef = useRef(null);
  const categoriaRef = useRef(null);
  const proveedorRef = useRef(null);
  const estadoRef = useRef(null);
  const bloqueandoFocoRef = useRef(false);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/productos");
        if (res.ok) {
          const data = await res.json();
          setProductos(data);
        }
      } catch (err) {
        console.error("Error al obtener productos:", err);
      }
    };
    obtenerProductos();
  }, [setProductos]);

  // =====================================================
  // VALIDACIONES BÁSICAS Y AUXILIARES
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return productos.some(
      (prod, index) =>
        index !== excluirIndice &&
        String(prod.codigo || "").toUpperCase().trim() === String(valor || "").toUpperCase().trim()
    );
  };

  const categoriaValida = (valor) => {
    return categorias.some(
      (c) =>
        String(c.codigo || "").toUpperCase() === String(valor || "").toUpperCase() &&
        c.estado === "Sí"
    );
  };

  const proveedorValido = (valor) => {
    return proveedores.some(
      (p) =>
        String(p.codigo || "").toUpperCase() === String(valor || "").toUpperCase() &&
        p.estado === "Sí"
    );
  };

  const enfocarSinChoque = (ref) => {
    bloqueandoFocoRef.current = true;
    setTimeout(() => {
      ref.current?.focus();
      setTimeout(() => {
        bloqueandoFocoRef.current = false;
      }, 50);
    }, 0);
  };

  // =====================================================
  // MANEJADORES DE INPUT Y VALIDACIÓN EN CASCADA
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El código del producto es obligatorio.";
    } else if (codigo.length < 1 || codigo.length > 15) {
      mensaje = "El código debe tener entre 1 y 15 caracteres alfanuméricos.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `El código de producto "${codigo}" ya se encuentra registrado.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      enfocarSinChoque(codigoRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarNombreParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarCodigoParaMover()) return false;

    if (!nombre.trim()) {
      setErrores((prev) => ({ ...prev, nombre: "El nombre del producto es obligatorio." }));
      enfocarSinChoque(nombreRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarDescripcionParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarNombreParaMover()) return false;

    if (!descripcion.trim()) {
      setErrores((prev) => ({ ...prev, descripcion: "La descripción del producto es obligatoria." }));
      enfocarSinChoque(descripcionRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, descripcion: "" }));
    return true;
  };

  const validarPrecioParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarDescripcionParaMover()) return false;

    let mensaje = "";
    if (precio === "" || precio === null || precio === undefined) {
      mensaje = "El precio de venta es obligatorio.";
    } else if (isNaN(precio) || Number(precio) <= 0) {
      mensaje = "Ingrese un precio de venta mayor a 0.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, precio: mensaje }));
      enfocarSinChoque(precioRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, precio: "" }));
    return true;
  };

  const validarStockParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarPrecioParaMover()) return false;

    let mensaje = "";
    const num = Number(stock);
    if (stock === "" || stock === null) {
      mensaje = "El stock inicial/actual es obligatorio.";
    } else if (!Number.isInteger(num) || num < 0) {
      mensaje = "El stock debe ser un número entero mayor o igual a 0.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, stock: mensaje }));
      enfocarSinChoque(stockRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, stock: "" }));
    return true;
  };

  const validarStockMinimoParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarStockParaMover()) return false;

    let mensaje = "";
    const minNum = Number(stockMinimo);
    const stockNum = Number(stock);

    if (stockMinimo === "" || stockMinimo === null) {
      mensaje = "El stock mínimo es obligatorio.";
    } else if (!Number.isInteger(minNum) || minNum < 0) {
      mensaje = "El stock mínimo debe ser un número entero mayor o igual a 0.";
    } else if (minNum > stockNum) {
      mensaje = "El stock mínimo no puede superar al stock actual.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, stockMinimo: mensaje }));
      enfocarSinChoque(stockMinimoRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, stockMinimo: "" }));
    return true;
  };

  const validarCategoriaParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarStockMinimoParaMover()) return false;

    let mensaje = "";
    if (!categoria) {
      mensaje = "Debe seleccionar una categoría.";
    } else if (!categoriaValida(categoria)) {
      mensaje = "La categoría seleccionada no existe o está inactiva.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, categoria: mensaje }));
      enfocarSinChoque(categoriaRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, categoria: "" }));
    return true;
  };

  const validarProveedorParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarCategoriaParaMover()) return false;

    let mensaje = "";
    if (!proveedor) {
      mensaje = "Debe seleccionar un proveedor.";
    } else if (!proveedorValido(proveedor)) {
      mensaje = "El proveedor seleccionado no existe o está inactivo.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, proveedor: mensaje }));
      enfocarSinChoque(proveedorRef);
      return false;
    }
    setErrores((prev) => ({ ...prev, proveedor: "" }));
    return true;
  };

  // =====================================================
  // CONTROL INTERACTIVO DE FOCO E INTERCEPCIÓN DE CLICS
  // =====================================================

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo || bloqueandoFocoRef.current) return;
    if (e.target.closest("button, input, select, textarea")) return;

    const activo = document.activeElement;
    if (activo === codigoRef.current) validarCodigoParaMover();
    else if (activo === nombreRef.current) validarNombreParaMover();
    else if (activo === descripcionRef.current) validarDescripcionParaMover();
    else if (activo === precioRef.current) validarPrecioParaMover();
    else if (activo === stockRef.current) validarStockParaMover();
    else if (activo === stockMinimoRef.current) validarStockMinimoParaMover();
    else if (activo === categoriaRef.current) validarCategoriaParaMover();
    else if (activo === proveedorRef.current) validarProveedorParaMover();
  };

  const manejarIntentoCambio = (e, validadorPrevio) => {
    if (!formularioActivo) return;
    if (bloqueandoFocoRef.current) {
      e.preventDefault();
      return;
    }
    if (!validadorPrevio()) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const manejarTecla = (e, validador, siguienteRef) => {
    if (e.key === "Tab" || e.key === "Enter") {
      if (!validador()) {
        e.preventDefault();
      } else if (e.key === "Enter") {
        e.preventDefault();
        setTimeout(() => siguienteRef?.current?.focus(), 0);
      }
    }
  };

  // =====================================================
  // OPERACIONES CRUD
  // =====================================================

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setStock("");
    setStockMinimo("");
    setCategoria("");
    setProveedor("");
    setEstado("Sí");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const validarTodosLosCampos = () => {
    if (!validarCodigoParaMover()) return false;
    if (!validarNombreParaMover()) return false;
    if (!validarDescripcionParaMover()) return false;
    if (!validarPrecioParaMover()) return false;
    if (!validarStockParaMover()) return false;
    if (!validarStockMinimoParaMover()) return false;
    if (!validarCategoriaParaMover()) return false;
    if (!validarProveedorParaMover()) return false;
    return true;
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const nuevoProducto = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: Number(precio),
      stock: Number(stock),
      stockMinimo: Number(stockMinimo),
      categoria,
      proveedor,
      estado,
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoProducto),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al registrar el producto.", "error");
        return;
      }

      const productoGuardado = datos.producto || nuevoProducto;

      setProductos((prev) => [...prev, productoGuardado]);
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
      mostrarMensaje("Debe guardar o deshacer los cambios antes de seleccionar otro registro.", "error");
      return;
    }
    if (indice < 0 || indice >= productos.length) return;

    const prod = productos[indice];
    setCodigo(String(prod.codigo || ""));
    setNombre(prod.nombre || "");
    setDescripcion(prod.descripcion || "");
    setPrecio(prod.precio !== undefined && prod.precio !== null ? prod.precio : "");
    setStock(prod.stock !== undefined && prod.stock !== null ? prod.stock : 0);
    setStockMinimo(prod.stockMinimo !== undefined && prod.stockMinimo !== null ? prod.stockMinimo : 0);
    setCategoria(prod.categoria || "");
    setProveedor(prod.proveedor || "");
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

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const productoActualizado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: Number(precio),
      stock: Number(stock),
      stockMinimo: Number(stockMinimo),
      categoria,
      proveedor,
      estado,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/productos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productoActualizado),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al actualizar el producto.", "error");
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
        `http://localhost:5000/api/productos/${codigoOriginal}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al cambiar el estado del producto.", "error");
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
        filtroCategoria === "TODOS" || String(prod.categoria || "") === filtroCategoria;

      const coincideProveedor =
        filtroProveedor === "TODOS" || String(prod.proveedor || "") === filtroProveedor;

      const coincideEstado =
        filtroEstado === "TODOS" || String(prod.estado || "") === filtroEstado;

      return coincideBusqueda && coincideCategoria && coincideProveedor && coincideEstado;
    });

  const indicesFiltrados = productosFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () => productosFiltrados.length > 0 && cargarProducto(productosFiltrados[0].indiceOriginal);
  const anterior = () => posicionActualFiltrada > 0 && cargarProducto(productosFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () => posicionActualFiltrada >= 0 && posicionActualFiltrada < productosFiltrados.length - 1 && cargarProducto(productosFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () => productosFiltrados.length > 0 && cargarProducto(productosFiltrados[productosFiltrados.length - 1].indiceOriginal);

  const obtenerNombreCategoria = (codigoCat) => {
    const catEncontrada = categorias.find((c) => String(c.codigo).toUpperCase() === String(codigoCat).toUpperCase());
    return catEncontrada ? `${catEncontrada.codigo} - ${catEncontrada.nombre}` : codigoCat;
  };

  const obtenerNombreProveedor = (codigoProv) => {
    const provEncontrado = proveedores.find((p) => String(p.codigo).toUpperCase() === String(codigoProv).toUpperCase());
    return provEncontrado ? `${provEncontrado.codigo} - ${provEncontrado.nombre}` : codigoProv;
  };

  return (
    <div className="producto-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Gestión de Productos / Artículos</p>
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

      {/* FORMULARIO */}
      <div className="producto-formulario">
        <h2>Gestión de Productos</h2>

        {/* MENSAJE DEL SISTEMA INTEGRADO */}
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
              <label htmlFor="codigo-prod">Código</label>
              <input
                id="codigo-prod"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                placeholder="Ej: PROD00000000001"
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
              <label htmlFor="nombre-prod">Nombre</label>
              <input
                id="nombre-prod"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombreParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCodigoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, descripcionRef)}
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
                onChange={(e) => {
                  setDescripcion(e.target.value);
                  setErrores((prev) => ({ ...prev, descripcion: "" }));
                }}
                onBlur={validarDescripcionParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarNombreParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarDescripcionParaMover, precioRef)}
                placeholder="Ej: Tapa dura, espiral metálico, tapa color azul"
                maxLength={255}
                disabled={!formularioActivo}
                className={errores.descripcion ? "campo-error" : ""}
              />
              {formularioActivo && errores.descripcion && (
                <small className="error">⚠ {errores.descripcion}</small>
              )}
              {formularioActivo && (
                <div className="contador">{descripcion.length}/255</div>
              )}
            </div>

            {/* PRECIO DE VENTA */}
            <div className="campo">
              <label htmlFor="precio-prod">Precio de Venta (Gs.)</label>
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
                onBlur={validarPrecioParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarDescripcionParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarPrecioParaMover, stockRef)}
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
              <label htmlFor="stock-prod">Stock Actual</label>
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
                onBlur={validarStockParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarPrecioParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarStockParaMover, stockMinimoRef)}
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
              <label htmlFor="stock-minimo-prod">Stock Mínimo</label>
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
                onBlur={validarStockMinimoParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarStockParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarStockMinimoParaMover, categoriaRef)}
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
              <label htmlFor="categoria-prod">Categoría</label>
              <select
                id="categoria-prod"
                ref={categoriaRef}
                value={categoria}
                onChange={(e) => {
                  setCategoria(e.target.value);
                  setErrores((prev) => ({ ...prev, categoria: "" }));
                }}
                onBlur={validarCategoriaParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarStockMinimoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarCategoriaParaMover, proveedorRef)}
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

            {/* PROVEEDOR */}
            <div className="campo">
              <label htmlFor="proveedor-prod">Proveedor</label>
              <select
                id="proveedor-prod"
                ref={proveedorRef}
                value={proveedor}
                onChange={(e) => {
                  setProveedor(e.target.value);
                  setErrores((prev) => ({ ...prev, proveedor: "" }));
                }}
                onBlur={validarProveedorParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCategoriaParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarProveedorParaMover, estadoRef)}
                disabled={!formularioActivo}
                className={errores.proveedor ? "campo-error" : ""}
              >
                <option value="">
                  {proveedores.length === 0
                    ? "No hay proveedores disponibles"
                    : "Seleccione un proveedor"}
                </option>
                {proveedores
                  .filter((p) => p.estado === "Sí")
                  .map((p) => (
                    <option key={p.codigo} value={p.codigo}>
                      {p.codigo} - {p.nombre}
                    </option>
                  ))}
              </select>
              {formularioActivo && errores.proveedor && (
                <small className="error">⚠ {errores.proveedor}</small>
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
                onMouseDown={(e) => manejarIntentoCambio(e, validarProveedorParaMover)}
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
        <button type="button" onClick={primero} disabled={productosFiltrados.length === 0 || posicionActualFiltrada === 0}>
          <span className="material-symbols-outlined">first_page</span> Primero
        </button>
        <button type="button" onClick={anterior} disabled={posicionActualFiltrada <= 0}>
          <span className="material-symbols-outlined">navigate_before</span> Anterior
        </button>
        <button
          type="button"
          onClick={siguiente}
          disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= productosFiltrados.length - 1}
        >
          Siguiente <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={productosFiltrados.length === 0 || posicionActualFiltrada === productosFiltrados.length - 1}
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
          <span className="material-symbols-outlined">toggle_on</span> Activar / Desactivar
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
              <select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}>
                <option value="TODOS">Todas las categorías</option>
                {categorias.map((c) => (
                  <option key={c.codigo} value={c.codigo}>
                    {c.codigo} - {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Proveedor</label>
              <select value={filtroProveedor} onChange={(e) => setFiltroProveedor(e.target.value)}>
                <option value="TODOS">Todos los proveedores</option>
                {proveedores.map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.codigo} - {p.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Estado</label>
              <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
                <option value="TODOS">Todos</option>
                <option value="Sí">Sí (Activos)</option>
                <option value="No">No (Inactivos)</option>
              </select>
            </div>

            <div className="filtro-acciones">
              <button type="button" onClick={() => {
                setBusquedaTexto("");
                setFiltroCategoria("TODOS");
                setFiltroProveedor("TODOS");
                setFiltroEstado("TODOS");
              }}>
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
                  <th>Proveedor</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {productosFiltrados.map(({ prod, indiceOriginal }, index) => (
                  <tr
                    key={prod.codigo || index}
                    onClick={() => cargarProducto(indiceOriginal)}
                    className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                  >
                    <td>{index + 1}</td>
                    <td>{prod.codigo}</td>
                    <td>{prod.nombre}</td>
                    <td>
                      {Number(prod.precio || 0).toLocaleString("es-PY", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })} Gs.
                    </td>
                    <td><strong>{prod.stock || 0}</strong></td>
                    <td>{prod.stockMinimo || 0}</td>
                    <td>{obtenerNombreCategoria(prod.categoria)}</td>
                    <td>{obtenerNombreProveedor(prod.proveedor)}</td>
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