import { useState, useRef } from "react";
import "./Empresa.css";

function Empresa({
  empresas,
  setEmpresas,
  distritos,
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

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const rucRef = useRef(null);
  const telefonoRef = useRef(null);
  const direccionRef = useRef(null);
  const correoRef = useRef(null);
  const distritoRef = useRef(null);
  const estadoRef = useRef(null);

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // =====================================================
  // CONTROL DE FOCO
  // =====================================================

  const devolverFoco = (ref) => {
    setTimeout(() => {
      ref.current?.focus();
    }, 0);
  };

  // =====================================================
  // VALIDACIONES BÁSICAS
  // =====================================================

  const codigoExiste = empresas.some(
    (empresa, index) =>
      empresa.codigo?.toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );


  const correoValido =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      correo.trim()
    );

  const distritoExiste = distritos.some(
    (dist) => dist.codigo === distrito
  );

  // =====================================================
  // MANEJAR CÓDIGO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const codigoNuevo = valor.slice(0, 4);

    setCodigo(codigoNuevo);

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    if (codigoNuevo.length !== 4) {
      setNombre("");
      setRuc("");
      setTelefono("");
      setDireccion("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");

      setErrores({});
    }
  };

  // =====================================================
  // VALIDAR CÓDIGO
  // =====================================================

  const validarCodigo = () => {
    if (codigo.trim() === "") {
      setErrores((prev) => ({
        ...prev,
        codigo: "Ingrese el código de la empresa.",
      }));
      return false;
    }

    if (codigo.length !== 4) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código debe tener 4 caracteres.",
      }));
      return false;
    }

    if (codigoExiste) {
      setErrores((prev) => ({
        ...prev,
        codigo: `El código "${codigo}" ya existe.`,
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
    return validarCodigo();
  };

  // =====================================================
  // VALIDAR NOMBRE
  // =====================================================

  const validarNombre = () => {
    if (nombre.trim() === "") {
      setErrores((prev) => ({
        ...prev,
        nombre: "Ingrese el nombre de la empresa.",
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
    return validarNombre();
  };

  // =====================================================
  // VALIDAR RUC
  // =====================================================

  const validarRuc = () => {
    if (ruc.trim() === "") {
      setErrores((prev) => ({
        ...prev,
        ruc: "Ingrese el RUC de la empresa.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      ruc: "",
    }));

    return true;
  };

  const validarRucParaMover = () => {
    return validarRuc();
  };

  // =====================================================
  // VALIDAR TELÉFONO
  // =====================================================

  const validarTelefono = () => {
    if (telefono.trim() === "") {
      setErrores((prev) => ({
        ...prev,
        telefono: "Ingrese el teléfono de la empresa.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      telefono: "",
    }));

    return true;
  };

  const validarTelefonoParaMover = () => {
    return validarTelefono();
  };

  // =====================================================
  // VALIDAR DIRECCIÓN
  // =====================================================

  const validarDireccion = () => {
    if (direccion.trim() === "") {
      setErrores((prev) => ({
        ...prev,
        direccion: "Ingrese la dirección de la empresa.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      direccion: "",
    }));

    return true;
  };

  const validarDireccionParaMover = () => {
    return validarDireccion();
  };

  // =====================================================
  // VALIDAR CORREO
  // =====================================================

  const validarCorreo = () => {
    if (correo.trim() === "") {
      setErrores((prev) => ({
        ...prev,
        correo: "Ingrese el correo electrónico.",
      }));
      return false;
    }

    if (!correoValido) {
      setErrores((prev) => ({
        ...prev,
        correo: "Ingrese un correo electrónico válido.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      correo: "",
    }));

    return true;
  };

  const validarCorreoParaMover = () => {
    return validarCorreo();
  };

  // =====================================================
  // VALIDAR DISTRITO
  // =====================================================

  const validarDistrito = () => {
    if (distrito === "") {
      setErrores((prev) => ({
        ...prev,
        distrito: "Seleccione el distrito.",
      }));
      return false;
    }

    if (!distritoExiste) {
      setErrores((prev) => ({
        ...prev,
        distrito: "El distrito seleccionado no existe.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      distrito: "",
    }));

    return true;
  };

  const validarDistritoParaMover = () => {
    return validarDistrito();
  };

  // =====================================================
  // VALIDAR ESTADO
  // =====================================================

  const validarEstado = () => {
    if (estado !== "Sí" && estado !== "No") {
      setErrores((prev) => ({
        ...prev,
        estado: "Seleccione un estado válido.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      estado: "",
    }));

    return true;
  };

  // =====================================================
  // MOVIMIENTO HACIA CÓDIGO
  // =====================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) {
      return;
    }

    const activo = document.activeElement;

    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
        devolverFoco(nombreRef);
        return;
      }
    }

    if (activo === rucRef.current) {
      if (!validarRucParaMover()) {
        e.preventDefault();
        devolverFoco(rucRef);
        return;
      }
    }

    if (activo === telefonoRef.current) {
      if (!validarTelefonoParaMover()) {
        e.preventDefault();
        devolverFoco(telefonoRef);
        return;
      }
    }

    if (activo === direccionRef.current) {
      if (!validarDireccionParaMover()) {
        e.preventDefault();
        devolverFoco(direccionRef);
        return;
      }
    }

    if (activo === correoRef.current) {
      if (!validarCorreoParaMover()) {
        e.preventDefault();
        devolverFoco(correoRef);
        return;
      }
    }

    if (activo === distritoRef.current) {
      if (!validarDistritoParaMover()) {
        e.preventDefault();
        devolverFoco(distritoRef);
        return;
      }
    }

    if (activo === estadoRef.current) {
      if (!validarEstado()) {
        e.preventDefault();
        devolverFoco(estadoRef);
        return;
      }
    }
  };

  // =====================================================
  // MOVIMIENTO HACIA NOMBRE
  // =====================================================

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) {
      return;
    }

    if (!validarCodigoParaMover()) {
      e.preventDefault();
      devolverFoco(codigoRef);
      return;
    }
  };

  // =====================================================
  // MOVIMIENTO HACIA RUC
  // =====================================================

  const manejarIntentoRuc = (e) => {
    if (!formularioActivo) {
      return;
    }

    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      if (!validarCodigoParaMover()) {
        e.preventDefault();
        devolverFoco(codigoRef);
        return;
      }
    }

    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
        devolverFoco(nombreRef);
        return;
      }
    }
  };

  // =====================================================
  // MOVIMIENTO HACIA TELÉFONO
  // =====================================================

  const manejarIntentoTelefono = (e) => {
    if (!formularioActivo) {
      return;
    }

    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      if (!validarCodigoParaMover()) {
        e.preventDefault();
        devolverFoco(codigoRef);
        return;
      }
    }

    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
        devolverFoco(nombreRef);
        return;
      }
    }

    if (activo === rucRef.current) {
      if (!validarRucParaMover()) {
        e.preventDefault();
        devolverFoco(rucRef);
        return;
      }
    }
  };

  // =====================================================
  // MOVIMIENTO HACIA DIRECCIÓN
  // =====================================================

  const manejarIntentoDireccion = (e) => {
    if (!formularioActivo) {
      return;
    }

    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      if (!validarCodigoParaMover()) {
        e.preventDefault();
        devolverFoco(codigoRef);
        return;
      }
    }

    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
        devolverFoco(nombreRef);
        return;
      }
    }

    if (activo === rucRef.current) {
      if (!validarRucParaMover()) {
        e.preventDefault();
        devolverFoco(rucRef);
        return;
      }
    }

    if (activo === telefonoRef.current) {
      if (!validarTelefonoParaMover()) {
        e.preventDefault();
        devolverFoco(telefonoRef);
        return;
      }
    }
  };

  // =====================================================
  // MOVIMIENTO HACIA CORREO
  // =====================================================

  const manejarIntentoCorreo = (e) => {
    if (!formularioActivo) {
      return;
    }

    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      if (!validarCodigoParaMover()) {
        e.preventDefault();
        devolverFoco(codigoRef);
        return;
      }
    }

    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
        devolverFoco(nombreRef);
        return;
      }
    }

    if (activo === rucRef.current) {
      if (!validarRucParaMover()) {
        e.preventDefault();
        devolverFoco(rucRef);
        return;
      }
    }

    if (activo === telefonoRef.current) {
      if (!validarTelefonoParaMover()) {
        e.preventDefault();
        devolverFoco(telefonoRef);
        return;
      }
    }

    if (activo === direccionRef.current) {
      if (!validarDireccionParaMover()) {
        e.preventDefault();
        devolverFoco(direccionRef);
        return;
      }
    }
  };

  // =====================================================
  // MOVIMIENTO HACIA DISTRITO
  // =====================================================

  const manejarIntentoDistrito = (e) => {
    if (!formularioActivo) {
      return;
    }

    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      if (!validarCodigoParaMover()) {
        e.preventDefault();
        devolverFoco(codigoRef);
        return;
      }
    }

    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
        devolverFoco(nombreRef);
        return;
      }
    }

    if (activo === rucRef.current) {
      if (!validarRucParaMover()) {
        e.preventDefault();
        devolverFoco(rucRef);
        return;
      }
    }

    if (activo === telefonoRef.current) {
      if (!validarTelefonoParaMover()) {
        e.preventDefault();
        devolverFoco(telefonoRef);
        return;
      }
    }

    if (activo === direccionRef.current) {
      if (!validarDireccionParaMover()) {
        e.preventDefault();
        devolverFoco(direccionRef);
        return;
      }
    }

    if (activo === correoRef.current) {
      if (!validarCorreoParaMover()) {
        e.preventDefault();
        devolverFoco(correoRef);
        return;
      }
    }
  };

  // =====================================================
  // MOVIMIENTO HACIA ESTADO
  // =====================================================

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) {
      return;
    }

    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      if (!validarCodigoParaMover()) {
        e.preventDefault();
        devolverFoco(codigoRef);
        return;
      }
    }

    if (activo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
        devolverFoco(nombreRef);
        return;
      }
    }

    if (activo === rucRef.current) {
      if (!validarRucParaMover()) {
        e.preventDefault();
        devolverFoco(rucRef);
        return;
      }
    }

    if (activo === telefonoRef.current) {
      if (!validarTelefonoParaMover()) {
        e.preventDefault();
        devolverFoco(telefonoRef);
        return;
      }
    }

    if (activo === direccionRef.current) {
      if (!validarDireccionParaMover()) {
        e.preventDefault();
        devolverFoco(direccionRef);
        return;
      }
    }

    if (activo === correoRef.current) {
      if (!validarCorreoParaMover()) {
        e.preventDefault();
        devolverFoco(correoRef);
        return;
      }
    }

    if (activo === distritoRef.current) {
      if (!validarDistritoParaMover()) {
        e.preventDefault();
        devolverFoco(distritoRef);
        return;
      }
    }
  };

  // =====================================================
  // TAB / ENTER
  // =====================================================

  const manejarTecla = (
    e,
    validarActual,
    siguienteRef
  ) => {
    if (e.key === "Tab" || e.key === "Enter") {
      if (!validarActual()) {
        e.preventDefault();
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();

        setTimeout(() => {
          siguienteRef?.current?.focus();
        }, 0);
      }
    }
  };

  // =====================================================
  // VALIDAR FORMULARIO COMPLETO
  // =====================================================

  const validarFormularioCompleto = () => {
    if (!validarCodigo()) {
      devolverFoco(codigoRef);
      return false;
    }

    if (!validarNombre()) {
      devolverFoco(nombreRef);
      return false;
    }

    if (!validarRuc()) {
      devolverFoco(rucRef);
      return false;
    }

    if (!validarTelefono()) {
      devolverFoco(telefonoRef);
      return false;
    }

    if (!validarDireccion()) {
      devolverFoco(direccionRef);
      return false;
    }

    if (!validarCorreo()) {
      devolverFoco(correoRef);
      return false;
    }

    if (!validarDistrito()) {
      devolverFoco(distritoRef);
      return false;
    }

    if (!validarEstado()) {
      devolverFoco(estadoRef);
      return false;
    }

    return true;
  };

  // =====================================================
  // NUEVO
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
    }, 0);
  };

  // =====================================================
  // GUARDAR
  // =====================================================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "nuevo") {
      return;
    }

    if (!validarFormularioCompleto()) {
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/empresas",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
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
            "Error al guardar la empresa."
        );
        return;
      }

      const empresaGuardada =
        datos.empresa || {
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          ruc: ruc.trim(),
          direccion: direccion.trim(),
          telefono: telefono.trim(),
          correo: correo.trim(),
          distrito,
          estado,
        };

      setEmpresas([
        ...empresas,
        empresaGuardada,
      ]);

      alert(
        datos.mensaje ||
          "Empresa registrada correctamente."
      );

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

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // =====================================================
  // CARGAR EMPRESA
  // =====================================================

  const cargarEmpresa = (indice) => {
    const empresa = empresas[indice];

    setCodigo(empresa.codigo || "");
    setNombre(empresa.nombre || "");
    setRuc(empresa.ruc || "");
    setDireccion(empresa.direccion || "");
    setTelefono(empresa.telefono || "");
    setCorreo(empresa.correo || "");
    setDistrito(empresa.distrito || "");
    setEstado(empresa.estado || "Sí");

    setCodigoOriginal(empresa.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  // =====================================================
  // NAVEGACIÓN
  // =====================================================

  const primero = () => {
    if (empresas.length > 0) {
      cargarEmpresa(0);
    }
  };

  const anterior = () => {
    if (indiceActual > 0) {
      cargarEmpresa(indiceActual - 1);
    }
  };

  const siguiente = () => {
    if (
      indiceActual >= 0 &&
      indiceActual < empresas.length - 1
    ) {
      cargarEmpresa(indiceActual + 1);
    }
  };

  const ultimo = () => {
    if (empresas.length > 0) {
      cargarEmpresa(empresas.length - 1);
    }
  };

  // =====================================================
  // EDITAR
  // =====================================================

  const editar = () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione una empresa para editar."
      );
      return;
    }

    setCodigoOriginal(
      empresas[indiceActual].codigo
    );

    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // =====================================================
  // ACTUALIZAR
  // =====================================================

  const actualizar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "editar") {
      return;
    }

    if (indiceActual === -1) {
      alert(
        "Seleccione una empresa para editar."
      );
      return;
    }

    if (!validarFormularioCompleto()) {
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empresas/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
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
            "Error al modificar la empresa."
        );
        return;
      }

      const empresaAnterior =
        empresas[indiceActual];

      const empresaActualizada =
        datos.empresa || {
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          ruc: ruc.trim(),
          direccion: direccion.trim(),
          telefono: telefono.trim(),
          correo: correo.trim(),
          distrito,
          estado:
            empresaAnterior.estado || estado,
        };

      const empresasActualizadas = [
        ...empresas,
      ];

      empresasActualizadas[indiceActual] =
        empresaActualizada;

      setEmpresas(empresasActualizadas);

      setCodigoOriginal(
        empresaActualizada.codigo
      );

      setEstado(
        empresaActualizada.estado || estado
      );

      setErrores({});
      setModo("consulta");

      alert(
        datos.mensaje ||
          "Datos de la empresa actualizados correctamente."
      );
    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // =====================================================
  // DESHACER
  // =====================================================

  const deshacer = () => {
    if (modo === "editar") {
      if (indiceActual !== -1) {
        cargarEmpresa(indiceActual);
      }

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

  // =====================================================
  // ACTIVAR / DESACTIVAR
  // =====================================================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione una empresa para activar o desactivar."
      );
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empresas/${codigo}/estado`,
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
            "Error al cambiar el estado."
        );
        return;
      }

      const empresasActualizadas = [
        ...empresas,
      ];

      empresasActualizadas[indiceActual] = {
        ...empresasActualizadas[indiceActual],
        estado: nuevoEstado,
      };

      setEmpresas(empresasActualizadas);
      setEstado(nuevoEstado);

      alert(
        nuevoEstado === "Sí"
          ? "Empresa activada correctamente."
          : "Empresa desactivada correctamente."
      );
    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // =====================================================
  // IMPRIMIR
  // =====================================================

  const imprimir = () => {
    window.print();
  };

  // =====================================================
  // SALIR
  // =====================================================

  const volver = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );

      if (!confirmar) {
        return;
      }
    }

    if (onVolver) {
      onVolver();
    }
  };

  return (
    <div className="empresa-container">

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

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          {/* CÓDIGO */}

          <div className="campo">
            <label>Código de Empresa</label>

            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              onMouseDown={manejarIntentoCodigo}
              onBlur={validarCodigo}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarCodigo,
                  nombreRef
                )
              }
              placeholder="Ej: EMP1"
              maxLength={4}
              disabled={!formularioActivo}
              className={
                errores.codigo
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo &&
              errores.codigo && (
                <small className="mensaje-error">
                  {errores.codigo}
                </small>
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
                setNombre(
                  e.target.value.slice(0, 100)
                );

                setErrores((prev) => ({
                  ...prev,
                  nombre: "",
                }));
              }}
              onMouseDown={manejarIntentoNombre}
              onBlur={validarNombre}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarNombre,
                  rucRef
                )
              }
              placeholder="Ej: Librería Ciclo"
              maxLength={100}
              disabled={!formularioActivo}
              className={
                errores.nombre
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo && (
              <small className="contador">
                {nombre.length}/100
              </small>
            )}

            {formularioActivo &&
              errores.nombre && (
                <small className="mensaje-error">
                  {errores.nombre}
                </small>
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
                setRuc(
                  e.target.value.slice(0, 20)
                );

                setErrores((prev) => ({
                  ...prev,
                  ruc: "",
                }));
              }}
              onMouseDown={manejarIntentoRuc}
              onBlur={validarRuc}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarRuc,
                  telefonoRef
                )
              }
              placeholder="Ej: 80000000-0"
              maxLength={20}
              disabled={!formularioActivo}
              className={
                errores.ruc
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo &&
              errores.ruc && (
                <small className="mensaje-error">
                  {errores.ruc}
                </small>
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
                setTelefono(
                  e.target.value.slice(0, 20)
                );

                setErrores((prev) => ({
                  ...prev,
                  telefono: "",
                }));
              }}
              onMouseDown={manejarIntentoTelefono}
              onBlur={validarTelefono}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarTelefono,
                  direccionRef
                )
              }
              placeholder="Ej: 0981123456"
              maxLength={20}
              disabled={!formularioActivo}
              className={
                errores.telefono
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo &&
              errores.telefono && (
                <small className="mensaje-error">
                  {errores.telefono}
                </small>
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
                setDireccion(
                  e.target.value.slice(0, 150)
                );

                setErrores((prev) => ({
                  ...prev,
                  direccion: "",
                }));
              }}
              onMouseDown={manejarIntentoDireccion}
              onBlur={validarDireccion}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarDireccion,
                  correoRef
                )
              }
              placeholder="Dirección de la empresa"
              maxLength={150}
              disabled={!formularioActivo}
              className={
                errores.direccion
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo && (
              <small className="contador">
                {direccion.length}/150
              </small>
            )}

            {formularioActivo &&
              errores.direccion && (
                <small className="mensaje-error">
                  {errores.direccion}
                </small>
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
                setCorreo(
                  e.target.value.slice(0, 100)
                );

                setErrores((prev) => ({
                  ...prev,
                  correo: "",
                }));
              }}
              onMouseDown={manejarIntentoCorreo}
              onBlur={validarCorreo}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarCorreo,
                  distritoRef
                )
              }
              placeholder="correo@ejemplo.com"
              maxLength={100}
              disabled={!formularioActivo}
              className={
                errores.correo
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo &&
              errores.correo && (
                <small className="mensaje-error">
                  {errores.correo}
                </small>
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

                setErrores((prev) => ({
                  ...prev,
                  distrito: "",
                }));
              }}
              onMouseDown={manejarIntentoDistrito}
              onBlur={validarDistrito}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarDistrito,
                  estadoRef
                )
              }
              disabled={!formularioActivo}
              className={
                errores.distrito
                  ? "campo-error"
                  : ""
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

            {formularioActivo &&
              errores.distrito && (
                <small className="mensaje-error">
                  {errores.distrito}
                </small>
              )}
          </div>

          {/* ESTADO */}

          <div className="campo">
            <label>Estado</label>

            <select
              ref={estadoRef}
              value={estado}
              onChange={(e) => {
                setEstado(e.target.value);

                setErrores((prev) => ({
                  ...prev,
                  estado: "",
                }));
              }}
              onMouseDown={manejarIntentoEstado}
              onBlur={validarEstado}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  validarEstado,
                  null
                )
              }
              disabled={!formularioActivo}
              className={
                errores.estado
                  ? "campo-error"
                  : ""
              }
            >
              <option value="Sí">Sí</option>
              <option value="No">No</option>
            </select>

            {formularioActivo &&
              errores.estado && (
                <small className="mensaje-error">
                  {errores.estado}
                </small>
              )}
          </div>

        </form>
      </div>

      {/* NAVEGACIÓN */}

      <div className="botones-navegacion">
        <button
          onClick={primero}
          disabled={
            empresas.length === 0 ||
            indiceActual === 0
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={indiceActual <= 0}
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            indiceActual === -1 ||
            indiceActual >= empresas.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            empresas.length === 0 ||
            indiceActual === empresas.length - 1
          }
        >
          Último ⏭
        </button>
      </div>

      {/* OPERACIONES */}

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
            indiceActual === -1 ||
            modo === "nuevo" ||
            modo === "editar"
          }
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={
            modo !== "nuevo" &&
            modo !== "editar"
          }
        >
          Deshacer
        </button>

        <button
          onClick={activarDesactivar}
          disabled={indiceActual === -1}
        >
          {estado === "Sí"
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

      <div className="empresa-listado">
        <h2>Empresas Registradas</h2>

        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {empresas.length === 0 ? (
          <div className="lista-vacia">
            <p>
              No hay empresas registradas.
            </p>

            <small>
              Presione "Nuevo" para registrar la
              primera empresa.
            </small>
          </div>
        ) : (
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
                {empresas.map((empresa, index) => {
                  const distritoEncontrado =
                    distritos.find(
                      (dist) =>
                        dist.codigo ===
                        empresa.distrito
                    );

                  return (
                    <tr
                      key={empresa.codigo}
                      onClick={() =>
                        cargarEmpresa(index)
                      }
                      className={
                        indiceActual === index
                          ? "fila-seleccionada"
                          : ""
                      }
                    >
                      <td>{index + 1}</td>

                      <td>
                        {empresa.codigo}
                      </td>

                      <td>
                        {empresa.nombre}
                      </td>

                      <td>
                        {empresa.ruc}
                      </td>

                      <td>
                        {empresa.telefono}
                      </td>

                      <td>
                        {empresa.correo}
                      </td>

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
        )}
      </div>
    </div>
  );
}

export default Empresa;