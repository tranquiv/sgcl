import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import "./Producto.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const PREFIJO_CODIGO = "PRODUC";
const LARGO_CORRELATIVO = 4;

function formatoGs(valor) {
  return Number(valor || 0).toLocaleString("es-PY", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function extraerCorrelativoProducto(valor = "") {
  const match = String(valor || "")
    .trim()
    .toUpperCase()
    .match(/^PRODUC(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function generarSiguienteCodigoProducto(productos = []) {
  const existentes = new Set(
    (Array.isArray(productos) ? productos : []).map((p) =>
      String(p?.codigo || "").trim().toUpperCase()
    )
  );

  let correlativo = (Array.isArray(productos) ? productos : []).reduce(
    (max, p) => Math.max(max, extraerCorrelativoProducto(p?.codigo)),
    0
  );

  let candidato = "";
  do {
    correlativo += 1;
    candidato = `${PREFIJO_CODIGO}${String(correlativo).padStart(
      LARGO_CORRELATIVO,
      "0"
    )}`;
  } while (existentes.has(candidato));

  return candidato;
}

function Producto({
  categorias = [],
  productos = [],
  setProductos,
  recargarProductos,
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
  const [stock, setStock] = useState("0");
  const [stockMinimo, setStockMinimo] = useState("0");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo" | "editar"
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  // Modal de confirmación unificado
  // tipos: "crear" | "editar" | "estado" | "salir"
  const [confirmModal, setConfirmModal] = useState(null);

  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });
  const mensajeTimerRef = useRef(null);

  // FILTROS EN TIEMPO REAL
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS"); // TODOS | Sí | No | STOCK_BAJO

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

  const mostrarMensaje = useCallback((texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    mensajeTimerRef.current = setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    };
  }, []);

  // Carga inicial solo si aún no hay productos en el padre
  useEffect(() => {
    if (Array.isArray(productos) && productos.length > 0) return;

    let cancelado = false;
    const obtenerProductos = async () => {
      try {
        if (typeof recargarProductos === "function") {
          await recargarProductos();
          return;
        }
        const res = await fetch(`${API_URL}/api/productos`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelado && typeof setProductos === "function") {
            setProductos(Array.isArray(data) ? data : []);
          }
        }
      } catch (err) {
        console.error("Error al obtener productos:", err);
      }
    };
    obtenerProductos();
    return () => {
      cancelado = true;
    };
  }, [productos, recargarProductos, setProductos]);

  // ESC para cerrar modal de confirmación
  useEffect(() => {
    if (!confirmModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !guardando) setConfirmModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmModal, guardando]);

  // =====================================================
  // VALIDACIONES
  // =====================================================
  const codigoExiste = (valor, excluirIndice = -1) => {
    const objetivo = String(valor || "").toUpperCase().trim();
    return productos.some(
      (prod, index) =>
        index !== excluirIndice &&
        String(prod.codigo || "").toUpperCase().trim() === objetivo
    );
  };

  const categoriaValida = (valor) => {
    const objetivo = String(valor || "").toUpperCase().trim();
    return categorias.some(
      (c) =>
        String(c.codigo || "").toUpperCase().trim() === objetivo &&
        c.estado === "Sí"
    );
  };

  const normalizarNumero = (valor) =>
    String(valor ?? "").replace(",", ".").trim();

  const esEnteroNoNegativo = (valor) => {
    if (valor === "" || valor === null || valor === undefined) return false;
    const str = normalizarNumero(valor);
    if (!/^\d+$/.test(str)) return false;
    return Number.isInteger(Number(str)) && Number(str) >= 0;
  };

  const esNumeroNoNegativo = (valor) => {
    if (valor === "" || valor === null || valor === undefined) return false;
    const str = normalizarNumero(valor);
    if (!/^\d+(\.\d+)?$/.test(str)) return false;
    const num = Number(str);
    return Number.isFinite(num) && num >= 0;
  };

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 15);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const regenerarCodigoAutomatico = () => {
    const siguiente = generarSiguienteCodigoProducto(productos);
    setCodigo(siguiente);
    setErrores((prev) => ({ ...prev, codigo: "" }));
    mostrarMensaje(`Código sugerido: ${siguiente}`, "exito");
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

    if (precioCompra !== "" && precioCompra !== null) {
      if (!esNumeroNoNegativo(precioCompra)) {
        nuevosErrores.precioCompra =
          "El precio de compra debe ser un número mayor o igual a 0.";
      }
    }

    const precioNum = Number(normalizarNumero(precio));
    if (!esNumeroNoNegativo(precio) || precioNum <= 0) {
      nuevosErrores.precio = "Ingrese un precio de venta mayor a 0.";
    }

    const stockValido = esEnteroNoNegativo(stock);
    const minValido = esEnteroNoNegativo(stockMinimo);
    const stockNum = Number(normalizarNumero(stock));
    const minNum = Number(normalizarNumero(stockMinimo));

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

    const ordenRefs = [
      ["codigo", codigoRef],
      ["nombre", nombreRef],
      ["precioCompra", precioCompraRef],
      ["precio", precioRef],
      ["stock", stockRef],
      ["stockMinimo", stockMinimoRef],
      ["categoria", categoriaRef],
    ];
    for (const [campo, ref] of ordenRefs) {
      if (nuevosErrores[campo]) {
        setTimeout(() => ref.current?.focus(), 0);
        return false;
      }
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
  // MARGEN ESTIMADO EN VIVO
  // =====================================================
  const margenInfo = useMemo(() => {
    const pVenta = Number(normalizarNumero(precio) || 0);
    const pCompra = Number(normalizarNumero(precioCompra) || 0);
    if (!pVenta || precioCompra === "") return null;
    const ganancia = pVenta - pCompra;
    const pct = pCompra > 0 ? ((ganancia / pCompra) * 100).toFixed(1) : null;
    return { ganancia, pct };
  }, [precio, precioCompra]);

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
    setCodigo(generarSiguienteCodigoProducto(productos));
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");
    setMostrarFormulario(true);
    setTimeout(() => nombreRef.current?.focus(), 80);
  };

  const construirPayload = () => ({
    codigo: codigo.trim().toUpperCase(),
    nombre: nombre.trim(),
    descripcion: descripcion.trim() || nombre.trim(),
    precioCompra:
      precioCompra !== "" && precioCompra !== null
        ? Number(normalizarNumero(precioCompra))
        : null,
    precio: Number(normalizarNumero(precio)),
    stock: Number(normalizarNumero(stock)),
    stockMinimo: Number(normalizarNumero(stockMinimo)),
    categoria,
    estado,
  });

  const prepararGuardar = (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;
    const payload = construirPayload();
    setConfirmModal({ tipo: "crear", payload });
  };

  const enviarProducto = async (payload) => {
    const respuesta = await fetch(`${API_URL}/api/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const datos = await respuesta.json().catch(() => ({}));
    return { respuesta, datos };
  };

  const ejecutarGuardar = async (nuevoProducto) => {
    try {
      setGuardando(true);
      let { respuesta, datos } = await enviarProducto(nuevoProducto);

      // Si hubo colisión en el servidor (409), detectar siguiente código y reintentar una vez
      if (respuesta.status === 409) {
        let baseLista = productos;
        try {
          const resLista = await fetch(`${API_URL}/api/productos`);
          if (resLista.ok) {
            const listaRemota = await resLista.json();
            if (Array.isArray(listaRemota)) baseLista = listaRemota;
          }
        } catch {
          // Si falla la consulta auxiliar, usa la lista local
        }

        const payloadReintento = {
          ...nuevoProducto,
          codigo: generarSiguienteCodigoProducto([
            ...baseLista,
            { codigo: nuevoProducto.codigo },
          ]),
        };
        ({ respuesta, datos } = await enviarProducto(payloadReintento));
        if (respuesta.ok) {
          nuevoProducto = payloadReintento;
        }
      }

      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al registrar el producto.",
          "error"
        );
        return;
      }

      const creado = {
        ...nuevoProducto,
        ...(datos.producto || {}),
        codigo: String(
          datos.producto?.codigo || nuevoProducto.codigo || ""
        ).toUpperCase(),
      };

      if (typeof setProductos === "function") {
        setProductos((prev) => [...prev, creado]);
      }
      mostrarMensaje(
        `Producto ${creado.codigo} registrado correctamente.`,
        "exito"
      );
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      setMostrarFormulario(false);
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const cargarProducto = (indice, abrirForm = false) => {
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
    if (abrirForm) setMostrarFormulario(true);
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un producto para editar.", "error");
      return;
    }
    setCodigoOriginal(productos[indiceActual].codigo);
    setErrores({});
    setModo("editar");
    setMostrarFormulario(true);
    setTimeout(() => nombreRef.current?.focus(), 80);
  };

  const prepararActualizar = (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;
    const payload = construirPayload();
    setConfirmModal({
      tipo: "editar",
      codigoRef: codigoOriginal,
      payload,
    });
  };

  const ejecutarActualizar = async (codigoRefActual, productoActualizado) => {
    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/productos/${encodeURIComponent(codigoRefActual)}`,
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
      if (typeof setProductos === "function") {
        setProductos((prev) =>
          prev.map((prod, index) => {
            const coincideCod =
              String(prod.codigo || "").toUpperCase() ===
              String(codigoRefActual || "").toUpperCase();
            return coincideCod || index === indiceActual
              ? productoModificado
              : prod;
          })
        );
      }

      setCodigoOriginal(productoModificado.codigo);
      setModo("consulta");
      setMostrarFormulario(false);
      setErrores({});
      mostrarMensaje("Producto actualizado correctamente.", "exito");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const deshacer = () => {
    setErrores({});
    if (modo === "editar" && indiceActual !== -1) {
      cargarProducto(indiceActual, false);
      return;
    }
    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      setMostrarFormulario(false);
    }
  };

  const prepararActivarDesactivar = () => {
    if (indiceActual === -1 || !codigoOriginal) {
      mostrarMensaje("Debe seleccionar un producto de la lista.", "error");
      return;
    }
    const nuevoEstado = estado === "Sí" ? "No" : "Sí";
    setConfirmModal({
      tipo: "estado",
      codigoRef: codigoOriginal,
      nombreProd: nombre || codigoOriginal,
      nuevoEstado,
    });
  };

  const ejecutarActivarDesactivar = async (codigoRefActual, nuevoEstado) => {
    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/productos/${encodeURIComponent(codigoRefActual)}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al cambiar el estado.",
          "error"
        );
        return;
      }

      if (typeof setProductos === "function") {
        setProductos((prev) =>
          prev.map((prod, index) => {
            const coincideCod =
              String(prod.codigo || "").toUpperCase() ===
              String(codigoRefActual || "").toUpperCase();
            return coincideCod || index === indiceActual
              ? { ...prod, estado: nuevoEstado }
              : prod;
          })
        );
      }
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
    } finally {
      setGuardando(false);
    }
  };

  const salir = () => {
    if (formularioActivo) {
      setConfirmModal({ tipo: "salir" });
      return;
    }
    if (onVolver) onVolver();
  };

  // =====================================================
  // KPIs Y FILTRADO DINÁMICO
  // =====================================================
  const kpis = useMemo(() => {
    let activos = 0;
    let inactivos = 0;
    let stockBajo = 0;

    productos.forEach((p) => {
      if (p.estado === "No") inactivos += 1;
      else activos += 1;

      const s = Number(p.stock ?? 0);
      const m = Number(p.stockMinimo ?? 0);
      if (p.estado !== "No" && s <= m) stockBajo += 1;
    });

    return { total: productos.length, activos, inactivos, stockBajo };
  }, [productos]);

  const productosFiltrados = useMemo(() => {
    const busqueda = busquedaTexto.trim().toLowerCase();
    const catFiltro = filtroCategoria.trim().toUpperCase();

    return productos
      .map((prod, indiceOriginal) => ({ prod, indiceOriginal }))
      .filter(({ prod }) => {
        const coincideBusqueda =
          !busqueda ||
          String(prod.codigo || "").toLowerCase().includes(busqueda) ||
          String(prod.nombre || "").toLowerCase().includes(busqueda);

        const coincideCategoria =
          catFiltro === "TODOS" ||
          String(prod.categoria || "").trim().toUpperCase() === catFiltro;

        let coincideEstado = true;
        if (filtroEstado === "STOCK_BAJO") {
          coincideEstado =
            prod.estado !== "No" &&
            Number(prod.stock ?? 0) <= Number(prod.stockMinimo ?? 0);
        } else if (filtroEstado !== "TODOS") {
          coincideEstado = String(prod.estado || "") === filtroEstado;
        }

        return coincideBusqueda && coincideCategoria && coincideEstado;
      });
  }, [productos, busquedaTexto, filtroCategoria, filtroEstado]);

  const indicesFiltrados = productosFiltrados.map((i) => i.indiceOriginal);
  const posActual = indicesFiltrados.indexOf(indiceActual);

  const obtenerNombreCategoria = (codigoCat) => {
    const cat = categorias.find(
      (c) =>
        String(c.codigo || "").toUpperCase() ===
        String(codigoCat || "").toUpperCase()
    );
    return cat ? `${cat.codigo} - ${cat.nombre}` : codigoCat || "-";
  };

  return (
    <div className="producto-container">
      {/* CABECERA + KPIs */}
      <div className="producto-formulario">
        <div className="prod-header-bar">
          <div>
            <h2>Gestión de Productos</h2>
            <p className="prod-subtitle">
              Catálogo, precios y control de stock mínimo
            </p>
          </div>

          <div className="prod-header-actions">
            <button
              type="button"
              className="prod-btn-primary"
              onClick={nuevo}
              disabled={formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">add_circle</span>
              <span>Nuevo Producto</span>
            </button>
            <button
              type="button"
              className="prod-btn-secondary"
              onClick={editar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">edit</span>
              <span>Editar</span>
            </button>
            <button
              type="button"
              className="prod-btn-secondary"
              onClick={prepararActivarDesactivar}
              disabled={indiceActual === -1 || formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">toggle_on</span>
              <span>{estado === "Sí" ? "Desactivar" : "Activar"}</span>
            </button>
            <button
              type="button"
              className="prod-btn-secondary"
              onClick={() => window.print()}
              disabled={formularioActivo || guardando}
            >
              <span className="material-symbols-outlined">print</span>
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              className="prod-btn-danger"
              onClick={salir}
              disabled={guardando}
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Salir</span>
            </button>
          </div>
        </div>

        <div className="prod-kpis">
          <button
            type="button"
            className={`prod-kpi ${filtroEstado === "TODOS" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("TODOS")}
          >
            <span>Total</span>
            <strong>{kpis.total}</strong>
          </button>
          <button
            type="button"
            className={`prod-kpi ok ${filtroEstado === "Sí" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("Sí")}
          >
            <span>Activos</span>
            <strong>{kpis.activos}</strong>
          </button>
          <button
            type="button"
            className={`prod-kpi warn ${
              filtroEstado === "STOCK_BAJO" ? "activa" : ""
            }`}
            onClick={() => setFiltroEstado("STOCK_BAJO")}
          >
            <span>Stock bajo</span>
            <strong>{kpis.stockBajo}</strong>
          </button>
          <button
            type="button"
            className={`prod-kpi off ${filtroEstado === "No" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("No")}
          >
            <span>Inactivos</span>
            <strong>{kpis.inactivos}</strong>
          </button>
        </div>

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        {/* FORMULARIO (VISIBLE AL CREAR, EDITAR O INSPECCIONAR) */}
        {mostrarFormulario && (
          <form
            className="prod-form-card"
            onSubmit={modo === "editar" ? prepararActualizar : prepararGuardar}
          >
            <div className="prod-form-topbar">
              <span className="prod-modo-badge">
                {modo === "nuevo"
                  ? "NUEVO PRODUCTO"
                  : modo === "editar"
                  ? `EDITANDO: ${codigoOriginal}`
                  : `CONSULTA: ${codigo}`}
              </span>

              {!formularioActivo && (
                <div className="prod-nav-inline">
                  <button
                    type="button"
                    disabled={posActual <= 0}
                    onClick={() =>
                      cargarProducto(indicesFiltrados[posActual - 1], true)
                    }
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={
                      posActual === -1 ||
                      posActual >= indicesFiltrados.length - 1
                    }
                    onClick={() =>
                      cargarProducto(indicesFiltrados[posActual + 1], true)
                    }
                  >
                    Siguiente
                  </button>
                  <button
                    type="button"
                    onClick={() => setMostrarFormulario(false)}
                  >
                    Cerrar
                  </button>
                </div>
              )}
            </div>

            <div className="campos-grid">
              <div className="campo">
                <label htmlFor="codigo-prod">Código *</label>
                <div style={{ display: "flex", gap: 6 }}>
                  <input
                    id="codigo-prod"
                    ref={codigoRef}
                    type="text"
                    value={codigo}
                    onChange={manejarCodigo}
                    onKeyDown={(e) => manejarTecla(e, nombreRef)}
                    placeholder="Ej: PRODUC0001"
                    maxLength={15}
                    disabled={!formularioActivo}
                    className={errores.codigo ? "campo-error" : ""}
                  />
                  {modo === "nuevo" && (
                    <button
                      type="button"
                      className="prod-btn-secondary"
                      onClick={regenerarCodigoAutomatico}
                      title="Detectar siguiente código PRODUC automático"
                      style={{ height: 38, padding: "0 10px" }}
                    >
                      Auto
                    </button>
                  )}
                </div>
                {formularioActivo && errores.codigo && (
                  <small className="error">⚠ {errores.codigo}</small>
                )}
              </div>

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
              </div>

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
              </div>

              <div className="campo">
                <label htmlFor="precio-compra-prod">Precio Compra (Gs.)</label>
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

              <div className="campo">
                <label htmlFor="precio-prod">Precio Venta (Gs.) *</label>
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
                {margenInfo && (
                  <small className="prod-margen">
                    Margen: {formatoGs(margenInfo.ganancia)} Gs.
                    {margenInfo.pct !== null ? ` (${margenInfo.pct}%)` : ""}
                  </small>
                )}
              </div>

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
                  disabled={!formularioActivo}
                  className={errores.stock ? "campo-error" : ""}
                />
                {formularioActivo && errores.stock && (
                  <small className="error">⚠ {errores.stock}</small>
                )}
              </div>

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
                  disabled={!formularioActivo}
                  className={errores.stockMinimo ? "campo-error" : ""}
                />
                {formularioActivo && errores.stockMinimo && (
                  <small className="error">⚠ {errores.stockMinimo}</small>
                )}
              </div>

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

            {formularioActivo && (
              <div className="prod-form-actions">
                <button
                  type="button"
                  className="prod-btn-secondary"
                  onClick={deshacer}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="prod-btn-primary"
                  disabled={guardando}
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>
                    {guardando
                      ? "Guardando..."
                      : modo === "editar"
                      ? "Guardar Cambios"
                      : "Registrar Producto"}
                  </span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {/* LISTADO */}
      <div className="producto-listado">
        <div className="listado-header">
          <div>
            <h2>Productos Registrados</h2>
            <p className="descripcion-listado">
              Mostrando {productosFiltrados.length} de {productos.length}{" "}
              productos. Clic para seleccionar; doble clic para editar.
            </p>
          </div>
        </div>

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
              <label>Estado / Stock</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="Sí">Activos</option>
                <option value="STOCK_BAJO">Stock bajo</option>
                <option value="No">Inactivos</option>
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
            <small>
              Presione "Nuevo Producto" para registrar el primero.
            </small>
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
                  <th>Stock</th>
                  <th>Mínimo</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {productosFiltrados.map(({ prod, indiceOriginal }, index) => {
                  const s = Number(prod.stock ?? 0);
                  const m = Number(prod.stockMinimo ?? 0);
                  const bajo = prod.estado !== "No" && s <= m;

                  return (
                    <tr
                      key={prod.codigo || index}
                      onClick={() => cargarProducto(indiceOriginal, false)}
                      onDoubleClick={() => {
                        if (!formularioActivo) {
                          cargarProducto(indiceOriginal, true);
                          setModo("editar");
                          setCodigoOriginal(prod.codigo);
                          setTimeout(() => nombreRef.current?.focus(), 80);
                        }
                      }}
                      className={
                        indiceActual === indiceOriginal ? "fila-seleccionada" : ""
                      }
                    >
                      <td>{index + 1}</td>
                      <td>{prod.codigo}</td>
                      <td>{prod.nombre}</td>
                      <td>{formatoGs(prod.precio)} Gs.</td>
                      <td>
                        <span
                          className={`prod-stock-badge ${
                            s === 0 ? "cero" : bajo ? "bajo" : "ok"
                          }`}
                        >
                          {s}
                        </span>
                      </td>
                      <td>{m}</td>
                      <td>{obtenerNombreCategoria(prod.categoria)}</td>
                      <td>
                        <span
                          className={`prod-estado-badge ${
                            prod.estado === "Sí" ? "activo" : "inactivo"
                          }`}
                        >
                          {prod.estado === "Sí" ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL CONFIRMACIÓN UNIFICADO */}
      {confirmModal && (
        <div
          className="prod-modal-backdrop"
          onClick={() => !guardando && setConfirmModal(null)}
        >
          <div className="prod-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>
              {confirmModal.tipo === "crear"
                ? "Registrar producto"
                : confirmModal.tipo === "editar"
                ? "Guardar cambios"
                : confirmModal.tipo === "estado"
                ? confirmModal.nuevoEstado === "Sí"
                  ? "Activar producto"
                  : "Desactivar producto"
                : "Salir sin guardar"}
            </h3>
            <p>
              {confirmModal.tipo === "crear"
                ? `¿Registrar ${confirmModal.payload.nombre} (${confirmModal.payload.codigo}) a ${formatoGs(confirmModal.payload.precio)} Gs.?`
                : confirmModal.tipo === "editar"
                ? `¿Guardar cambios del producto ${confirmModal.codigoRef} (${confirmModal.payload.nombre})?`
                : confirmModal.tipo === "estado"
                ? `¿${confirmModal.nuevoEstado === "Sí" ? "Activar" : "Desactivar"} el producto ${confirmModal.nombreProd}?`
                : "Hay cambios en el formulario de producto. ¿Deseás salir y descartarlos?"}
            </p>
            <div className="prod-modal-footer">
              <button
                type="button"
                className="prod-btn-secondary"
                disabled={guardando}
                onClick={() => setConfirmModal(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={
                  confirmModal.tipo === "salir"
                    ? "prod-btn-danger"
                    : "prod-btn-primary"
                }
                disabled={guardando}
                onClick={async () => {
                  const actual = confirmModal;
                  setConfirmModal(null);
                  if (actual.tipo === "crear") {
                    await ejecutarGuardar(actual.payload);
                  } else if (actual.tipo === "editar") {
                    await ejecutarActualizar(actual.codigoRef, actual.payload);
                  } else if (actual.tipo === "estado") {
                    await ejecutarActivarDesactivar(
                      actual.codigoRef,
                      actual.nuevoEstado
                    );
                  } else if (onVolver) {
                    onVolver();
                  }
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Producto;