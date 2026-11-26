import { useState, useRef, useEffect } from "react";
import "./Empresa.css";

function Empresa({
  empresas = [],
  setEmpresas,
  distritos = [],
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [ruc, setRuc] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [distrito, setDistrito] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // Estados de Filtros
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroDistrito, setFiltroDistrito] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const rucRef = useRef(null);
  const telefonoRef = useRef(null);
  const direccionRef = useRef(null);
  const correoRef = useRef(null);
  const distritoRef = useRef(null);
  const estadoRef = useRef(null);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // Carga inicial desde la API de Node.js
  useEffect(() => {
    const obtenerEmpresas = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/empresas");
        if (res.ok) {
          const data = await res.json();
          setEmpresas(data);
        }
      } catch (err) {
        console.error("Error al obtener empresas:", err);
      }
    };
    obtenerEmpresas();
  }, [setEmpresas]);

  // =====================================================
  // VALIDACIONES BÁSICAS
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return empresas.some(
      (emp, index) =>
        index !== excluirIndice &&
        String(emp.codigo)?.toUpperCase() === valor.toUpperCase()
    );
  };

  const distritoExiste = (valor) => {
    return distritos.some(
      (dist) => String(dist.codigo)?.toUpperCase() === String(valor).toUpperCase()
    );
  };

  const correoValido = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  };

  // =====================================================
  // VALIDACIONES SECUENCIALES Y ESTRICTAS POR CAMPO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);

    setCodigo(valor);
    if (valor.length < 1) {
      setNombre("");
      setRuc("");
      setTelefono("");
      setDireccion("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "Ingrese el código de la empresa.";
    } else if (codigo.length < 1 || codigo.length > 6) {
      mensaje = "El código debe tener entre 1 y 6 caracteres.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `El código "${codigo}" ya existe.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      setTimeout(() => codigoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarNombreParaMover = () => {
    if (!formularioActivo) return true;

    if (!nombre.trim()) {
      setErrores((prev) => ({ ...prev, nombre: "Ingrese el nombre de la empresa." }));
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarRucParaMover = () => {
    if (!formularioActivo) return true;

    if (!ruc.trim()) {
      setErrores((prev) => ({ ...prev, ruc: "Ingrese el RUC de la empresa." }));
      setTimeout(() => rucRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, ruc: "" }));
    return true;
  };

  const validarTelefonoParaMover = () => {
    if (!formularioActivo) return true;

    if (!telefono.trim()) {
      setErrores((prev) => ({ ...prev, telefono: "Ingrese el teléfono de la empresa." }));
      setTimeout(() => telefonoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, telefono: "" }));
    return true;
  };

  const validarDireccionParaMover = () => {
    if (!formularioActivo) return true;

    if (!direccion.trim()) {
      setErrores((prev) => ({ ...prev, direccion: "Ingrese la dirección de la empresa." }));
      setTimeout(() => direccionRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, direccion: "" }));
    return true;
  };

  const validarCorreoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!correo.trim()) {
      mensaje = "Ingrese el correo electrónico.";
    } else if (!correoValido(correo)) {
      mensaje = "Ingrese un correo electrónico válido.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, correo: mensaje }));
      setTimeout(() => correoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, correo: "" }));
    return true;
  };

  const validarDistritoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!distrito) {
      mensaje = "Seleccione el distrito.";
    } else if (!distritoExiste(distrito)) {
      mensaje = "El distrito seleccionado no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, distrito: mensaje }));
      setTimeout(() => distritoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, distrito: "" }));
    return true;
  };

  // =====================================================
  // CONTROL DE CLICS E INTERCEPCIÓN (Estilo Region)
  // =====================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;
    const activo = document.activeElement;
    if (activo === nombreRef.current && !validarNombreParaMover()) e.preventDefault();
    else if (activo === rucRef.current && (!validarNombreParaMover() || !validarRucParaMover())) e.preventDefault();
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover()) e.preventDefault();
  };

  const manejarIntentoRuc = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover()) e.preventDefault();
  };

  const manejarIntentoTelefono = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarRucParaMover()) e.preventDefault();
  };

  const manejarIntentoDireccion = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarRucParaMover() || !validarTelefonoParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoCorreo = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarRucParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoDistrito = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarRucParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarCorreoParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarRucParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarCorreoParaMover() || !validarDistritoParaMover()) {
      e.preventDefault();
    }
  };

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName);

    if (!esControl) {
      const activo = document.activeElement;
      if (activo === codigoRef.current) validarCodigoParaMover();
      else if (activo === nombreRef.current) { if (validarCodigoParaMover()) validarNombreParaMover(); }
      else if (activo === rucRef.current) { if (validarCodigoParaMover() && validarNombreParaMover()) validarRucParaMover(); }
      else if (activo === telefonoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarRucParaMover()) validarTelefonoParaMover(); }
      else if (activo === direccionRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarRucParaMover() && validarTelefonoParaMover()) validarDireccionParaMover(); }
      else if (activo === correoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarRucParaMover() && validarTelefonoParaMover() && validarDireccionParaMover()) validarCorreoParaMover(); }
      else if (activo === distritoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarRucParaMover() && validarTelefonoParaMover() && validarDireccionParaMover() && validarCorreoParaMover()) validarDistritoParaMover(); }
    }
  };

  // =====================================================
  // NAVEGACIÓN TECLADO (ENTER / TAB)
  // =====================================================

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

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setRuc("");
    setDireccion("");
    setTelefono("");
    setCorreo("");
    setDistrito("");
    setEstado("Sí");

    setErrores({});
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();

    if (
      !validarCodigoParaMover() ||
      !validarNombreParaMover() ||
      !validarRucParaMover() ||
      !validarTelefonoParaMover() ||
      !validarDireccionParaMover() ||
      !validarCorreoParaMover() ||
      !validarDistritoParaMover()
    ) {
      return;
    }

    const nuevaEmpresa = {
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
      const respuesta = await fetch("http://localhost:5000/api/empresas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaEmpresa),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al guardar la empresa.");
        return;
      }

      const empresaGuardada = datos.empresa || nuevaEmpresa;

      setEmpresas((prev) => [...prev, empresaGuardada]);
      alert("Empresa registrada correctamente.");

      setCodigo("");
      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");

      setErrores({});
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const cargarEmpresa = (indice) => {
    if (formularioActivo) {
      alert("Debe guardar o deshacer los cambios antes de seleccionar otro registro.");
      return;
    }
    if (indice < 0 || indice >= empresas.length) return;

    const emp = empresas[indice];
    setCodigo(emp.codigo || "");
    setNombre(emp.nombre || "");
    setRuc(emp.ruc || "");
    setDireccion(emp.direccion || "");
    setTelefono(emp.telefono || "");
    setCorreo(emp.correo || "");
    setDistrito(emp.distrito || "");
    setEstado(emp.estado || "Sí");

    setCodigoOriginal(emp.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione una empresa para editar.");
      return;
    }

    setCodigoOriginal(empresas[indiceActual].codigo);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();

    if (
      !validarCodigoParaMover() ||
      !validarNombreParaMover() ||
      !validarRucParaMover() ||
      !validarTelefonoParaMover() ||
      !validarDireccionParaMover() ||
      !validarCorreoParaMover() ||
      !validarDistritoParaMover()
    ) {
      return;
    }

    const empresaActualizada = {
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
        `http://localhost:5000/api/empresas/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(empresaActualizada),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al modificar la empresa.");
        return;
      }

      const empModificada = datos.empresa || empresaActualizada;

      setEmpresas((prev) =>
        prev.map((emp, index) =>
          index === indiceActual ? empModificada : emp
        )
      );

      setCodigoOriginal(empModificada.codigo);
      setModo("consulta");
      setErrores({});

      alert("Datos de la empresa actualizados correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const deshacer = () => {
    if (modo === "editar" && indiceActual !== -1) {
      cargarEmpresa(indiceActual);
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

      setErrores({});
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione una empresa.");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empresas/${codigo}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al cambiar el estado.");
        return;
      }

      setEmpresas((prev) =>
        prev.map((emp, index) =>
          index === indiceActual ? { ...emp, estado: nuevoEstado } : emp
        )
      );

      setEstado(nuevoEstado);
      alert(`Empresa ${nuevoEstado === "Sí" ? "activada" : "desactivada"} correctamente.`);
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const imprimir = () => {
    window.print();
  };

  const volver = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );
      if (!confirmar) return;
    }

    if (onVolver) {
      onVolver();
    }
  };

  // =====================================================
  // FILTRADO Y NAVEGACIÓN
  // =====================================================
  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroDistrito("TODOS");
    setFiltroEstado("TODOS");
  };

  const empresasFiltradas = empresas
    .map((empresa, indiceOriginal) => ({ empresa, indiceOriginal }))
    .filter(({ empresa }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(empresa.codigo || "").toLowerCase().includes(busqueda) ||
        String(empresa.nombre || "").toLowerCase().includes(busqueda) ||
        String(empresa.ruc || "").toLowerCase().includes(busqueda);

      const coincideDistrito =
        filtroDistrito === "TODOS" ||
        String(empresa.distrito || "").toUpperCase() === filtroDistrito.toUpperCase();

      const coincideEstado =
        filtroEstado === "TODOS" || String(empresa.estado || "") === filtroEstado;

      return coincideBusqueda && coincideDistrito && coincideEstado;
    });

  const indicesFiltrados = empresasFiltradas.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () =>
    empresasFiltradas.length > 0 && cargarEmpresa(empresasFiltradas[0].indiceOriginal);
  const anterior = () =>
    posicionActualFiltrada > 0 && cargarEmpresa(empresasFiltradas[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < empresasFiltradas.length - 1 &&
    cargarEmpresa(empresasFiltradas[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () =>
    empresasFiltradas.length > 0 && cargarEmpresa(empresasFiltradas[empresasFiltradas.length - 1].indiceOriginal);

  return (
    <div className="empresa-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>Librería Ciclo</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Empresa</p>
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
      <div className="empresa-formulario">
        <h2>Registro de Empresa</h2>

        <form onSubmit={modo === "editar" ? actualizar : guardar}>
          {/* CÓDIGO */}
          <div className="campo">
            <label>Código de Empresa</label>
            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              onBlur={validarCodigoParaMover}
              onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
              onMouseDown={manejarIntentoCodigo}
              placeholder="Ej: EMP001"
              maxLength={6}
              disabled={!formularioActivo}
              className={errores.codigo ? "campo-error" : ""}
            />
            {formularioActivo && errores.codigo && (
              <small className="error">⚠ {errores.codigo}</small>
            )}
            {formularioActivo && (
              <div className="contador">{codigo.length}/6</div>
            )}
          </div>

          {/* NOMBRE */}
          <div className="campo">
            <label>Nombre de Empresa</label>
            <input
              ref={nombreRef}
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setErrores((prev) => ({ ...prev, nombre: "" }));
              }}
              onBlur={validarNombreParaMover}
              onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, rucRef)}
              onMouseDown={manejarIntentoNombre}
              placeholder="Ej: Librería Ciclo"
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

          {/* RUC */}
          <div className="campo">
            <label>RUC</label>
            <input
              ref={rucRef}
              type="text"
              value={ruc}
              onChange={(e) => {
                setRuc(e.target.value);
                setErrores((prev) => ({ ...prev, ruc: "" }));
              }}
              onBlur={validarRucParaMover}
              onKeyDown={(e) => manejarTecla(e, validarRucParaMover, telefonoRef)}
              onMouseDown={manejarIntentoRuc}
              placeholder="Ej: 80000000-0"
              maxLength={20}
              disabled={!formularioActivo}
              className={errores.ruc ? "campo-error" : ""}
            />
            {formularioActivo && errores.ruc && (
              <small className="error">⚠ {errores.ruc}</small>
            )}
            {formularioActivo && (
              <div className="contador">{ruc.length}/20</div>
            )}
          </div>

          {/* TELÉFONO */}
          <div className="campo">
            <label>Teléfono</label>
            <input
              ref={telefonoRef}
              type="text"
              value={telefono}
              onChange={(e) => {
                setTelefono(e.target.value);
                setErrores((prev) => ({ ...prev, telefono: "" }));
              }}
              onBlur={validarTelefonoParaMover}
              onKeyDown={(e) => manejarTecla(e, validarTelefonoParaMover, direccionRef)}
              onMouseDown={manejarIntentoTelefono}
              placeholder="Ej: 0981123456"
              maxLength={20}
              disabled={!formularioActivo}
              className={errores.telefono ? "campo-error" : ""}
            />
            {formularioActivo && errores.telefono && (
              <small className="error">⚠ {errores.telefono}</small>
            )}
            {formularioActivo && (
              <div className="contador">{telefono.length}/20</div>
            )}
          </div>

          {/* DIRECCIÓN */}
          <div className="campo campo-ancho">
            <label>Dirección</label>
            <input
              ref={direccionRef}
              type="text"
              value={direccion}
              onChange={(e) => {
                setDireccion(e.target.value);
                setErrores((prev) => ({ ...prev, direccion: "" }));
              }}
              onBlur={validarDireccionParaMover}
              onKeyDown={(e) => manejarTecla(e, validarDireccionParaMover, correoRef)}
              onMouseDown={manejarIntentoDireccion}
              placeholder="Dirección de la empresa"
              maxLength={150}
              disabled={!formularioActivo}
              className={errores.direccion ? "campo-error" : ""}
            />
            {formularioActivo && errores.direccion && (
              <small className="error">⚠ {errores.direccion}</small>
            )}
            {formularioActivo && (
              <div className="contador">{direccion.length}/150</div>
            )}
          </div>

          {/* CORREO */}
          <div className="campo">
            <label>Correo electrónico</label>
            <input
              ref={correoRef}
              type="email"
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value);
                setErrores((prev) => ({ ...prev, correo: "" }));
              }}
              onBlur={validarCorreoParaMover}
              onKeyDown={(e) => manejarTecla(e, validarCorreoParaMover, distritoRef)}
              onMouseDown={manejarIntentoCorreo}
              placeholder="correo@ejemplo.com"
              maxLength={100}
              disabled={!formularioActivo}
              className={errores.correo ? "campo-error" : ""}
            />
            {formularioActivo && errores.correo && (
              <small className="error">⚠ {errores.correo}</small>
            )}
            {formularioActivo && (
              <div className="contador">{correo.length}/100</div>
            )}
          </div>

          {/* DISTRITO */}
          <div className="campo">
            <label>Distrito</label>
            <select
              ref={distritoRef}
              value={distrito}
              onChange={(e) => {
                setDistrito(e.target.value);
                setErrores((prev) => ({ ...prev, distrito: "" }));
              }}
              onBlur={validarDistritoParaMover}
              onKeyDown={(e) => manejarTecla(e, validarDistritoParaMover, estadoRef)}
              onMouseDown={manejarIntentoDistrito}
              disabled={!formularioActivo}
              className={errores.distrito ? "campo-error" : ""}
            >
              <option value="">Seleccione un distrito</option>
              {distritos
                .filter((dist) => dist.estado === "Sí")
                .map((dist) => (
                  <option key={dist.codigo} value={dist.codigo}>
                    {dist.codigo} - {dist.nombre}
                  </option>
                ))}
            </select>
            {formularioActivo && errores.distrito && (
              <small className="error">⚠ {errores.distrito}</small>
            )}
          </div>

          {/* ESTADO */}
          <div className="campo">
            <label>Estado</label>
            <select
              ref={estadoRef}
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              onMouseDown={manejarIntentoEstado}
              disabled={!formularioActivo}
            >
              <option value="Sí">Sí</option>
              <option value="No">No</option>
            </select>
          </div>
        </form>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button onClick={modo === "editar" ? actualizar : guardar} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button onClick={editar} disabled={indiceActual === -1 || formularioActivo}>
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button onClick={activarDesactivar} disabled={indiceActual === -1 || formularioActivo}>
          <span className="material-symbols-outlined">toggle_on</span> Activar / Desactivar
        </button>
        <button onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button className="btn-salir" onClick={volver}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="empresa-listado">
        <h2>Empresas Registradas</h2>
        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {/* BARRA DE FILTROS */}
        {empresas.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Empresa</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código, nombre o RUC"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>
            <div className="filtro-grupo">
              <label>Distrito</label>
              <select
                value={filtroDistrito}
                onChange={(e) => setFiltroDistrito(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                {distritos.map((d) => (
                  <option key={d.codigo} value={d.codigo}>
                    {d.codigo} - {d.nombre}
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
                <option value="Sí">Sí</option>
                <option value="No">No</option>
              </select>
            </div>
            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {empresas.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay empresas registradas.</p>
            <small>Presione "Nuevo" para registrar la primera empresa.</small>
          </div>
        ) : empresasFiltradas.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
          </div>
        ) : (
          <>
            <div className="tabla-contenedor">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Código</th>
                    <th>Empresa</th>
                    <th>RUC</th>
                    <th>Teléfono</th>
                    <th>Correo</th>
                    <th>Distrito</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {empresasFiltradas.map(({ empresa, indiceOriginal }, index) => {
                    const distritoEncontrado = distritos.find(
                      (dist) =>
                        String(dist.codigo).toUpperCase() ===
                        String(empresa.distrito).toUpperCase()
                    );

                    return (
                      <tr
                        key={empresa.codigo || indiceOriginal}
                        onClick={() => cargarEmpresa(indiceOriginal)}
                        className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                      >
                        <td>{index + 1}</td>
                        <td>{empresa.codigo}</td>
                        <td>{empresa.nombre}</td>
                        <td>{empresa.ruc}</td>
                        <td>{empresa.telefono}</td>
                        <td>{empresa.correo}</td>
                        <td>
                          {distritoEncontrado
                            ? `${distritoEncontrado.codigo} - ${distritoEncontrado.nombre}`
                            : empresa.distrito}
                        </td>
                        <td>
                          <span
                            className={
                              empresa.estado === "Sí"
                                ? "estado-activo"
                                : "estado-inactivo"
                            }
                          >
                            {empresa.estado || "Sí"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* BOTONES DE NAVEGACIÓN INTELIGENTES */}
            <div className="navegacion-botones">
              <button onClick={primero} disabled={empresasFiltradas.length === 0 || posicionActualFiltrada === 0}>
                <span className="material-symbols-outlined">first_page</span> Primero
              </button>
              <button onClick={anterior} disabled={posicionActualFiltrada <= 0}>
                <span className="material-symbols-outlined">navigate_before</span> Anterior
              </button>
              <button onClick={siguiente} disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= empresasFiltradas.length - 1}>
                Siguiente <span className="material-symbols-outlined">navigate_next</span>
              </button>
              <button onClick={ultimo} disabled={empresasFiltradas.length === 0 || posicionActualFiltrada === empresasFiltradas.length - 1}>
                Último <span className="material-symbols-outlined">last_page</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Empresa;