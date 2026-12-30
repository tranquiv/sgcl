const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// =====================================================
// RUTA PRINCIPAL Y PRUEBA DE CONEXIÓN
// =====================================================

app.get("/", (req, res) => {
  res.json({
    mensaje: "Backend SGCL funcionando correctamente",
  });
});

app.get("/api/prueba-db", async (req, res) => {
  try {
    const [resultado] = await db.query("SELECT 1 AS conectado");
    res.json({
      mensaje: "Conexión con MySQL exitosa",
      resultado,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al conectar con MySQL",
      error: error.message,
    });
  }
});

// =====================================================
// USUARIOS DE ACCESO (ADMIN / CAJERO)
// =====================================================
const normalizarRolUsuario = (valor) => {
  const rolLimpio = String(valor || "").trim().toLowerCase();
  if (rolLimpio === "admin" || rolLimpio === "dueno") return "admin";
  return "cajero";
};

const esAdminActivo = (fila) => {
  if (!fila) return false;
  return (
    normalizarRolUsuario(fila.rol) === "admin" &&
    String(fila.estado || "Sí") !== "No"
  );
};

const quedariaSinAdminActivo = async (idUsuarioExcluido) => {
  const [filas] = await db.query(
    `SELECT COUNT(*) AS total
     FROM usuarios_acceso
     WHERE id_usuario <> ?
       AND LOWER(TRIM(rol)) IN ('admin', 'dueno')
       AND estado <> 'No'`,
    [idUsuarioExcluido]
  );
  return Number(filas[0]?.total || 0) === 0;
};

app.get("/api/usuarios", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        id_usuario AS idUsuario,
        nombre,
        usuario,
        rol,
        estado
      FROM usuarios_acceso
      ORDER BY id_usuario
    `);
    res.json(filas);
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).json({
      mensaje: "Error al obtener los usuarios.",
      error: error.message,
    });
  }
});

app.post("/api/usuarios", async (req, res) => {
  try {
    const idUsuario = String(
      req.body.idUsuario || req.body.id_usuario || req.body.codigo || ""
    )
      .trim()
      .toUpperCase();
    const nombre = String(req.body.nombre || "").trim();
    const usuario = String(req.body.usuario || "").trim().toLowerCase();
    const password = String(
      req.body.password || req.body.password_hash || req.body.contrasena || ""
    ).trim();
    const rol = normalizarRolUsuario(req.body.rol);
    const estado = req.body.estado === "No" ? "No" : "Sí";

    if (!idUsuario || !nombre || !usuario || !password) {
      return res.status(400).json({
        mensaje:
          "ID de usuario, nombre, usuario y contraseña son obligatorios.",
      });
    }

    if (idUsuario.length > 20 || usuario.length > 50 || nombre.length > 100) {
      return res.status(400).json({
        mensaje: "Uno o más campos exceden la longitud máxima permitida.",
      });
    }

    const [idExistente] = await db.query(
      "SELECT id_usuario FROM usuarios_acceso WHERE UPPER(id_usuario) = ? LIMIT 1",
      [idUsuario]
    );
    if (idExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El ID de usuario "${idUsuario}" ya existe.`,
      });
    }

    const [userExistente] = await db.query(
      "SELECT id_usuario FROM usuarios_acceso WHERE LOWER(usuario) = ? LIMIT 1",
      [usuario]
    );
    if (userExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El nombre de usuario "${usuario}" ya está registrado.`,
      });
    }

    await db.query(
      `INSERT INTO usuarios_acceso (id_usuario, nombre, usuario, password_hash, rol, estado)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [idUsuario, nombre, usuario, password, rol, estado]
    );

    res.status(201).json({
      mensaje: "Usuario registrado correctamente.",
      usuario: {
        idUsuario,
        nombre,
        usuario,
        rol,
        estado,
      },
    });
  } catch (error) {
    console.error("Error al crear usuario:", error);
    res.status(500).json({
      mensaje: "Error al registrar el usuario.",
      error: error.message,
    });
  }
});

app.put("/api/usuarios/:id", async (req, res) => {
  try {
    const idOriginal = String(req.params.id || "").trim();
    const nuevoIdUsuario = String(
      req.body.idUsuario || req.body.id_usuario || idOriginal
    )
      .trim()
      .toUpperCase();
    const nombre = String(req.body.nombre || "").trim();
    const usuario = String(req.body.usuario || "").trim().toLowerCase();
    const password = String(
      req.body.password || req.body.password_hash || req.body.contrasena || ""
    ).trim();
    const rol = normalizarRolUsuario(req.body.rol);
    const estado = req.body.estado === "No" ? "No" : "Sí";

    if (!nuevoIdUsuario || !nombre || !usuario) {
      return res.status(400).json({
        mensaje: "ID de usuario, nombre y usuario son obligatorios.",
      });
    }

    const [actualRows] = await db.query(
      "SELECT id_usuario, rol, estado FROM usuarios_acceso WHERE id_usuario = ? LIMIT 1",
      [idOriginal]
    );
    if (actualRows.length === 0) {
      return res.status(404).json({
        mensaje: "El usuario indicado no existe.",
      });
    }

    const eraAdminActivo = esAdminActivo(actualRows[0]);
    const seguiraSiendoAdminActivo = rol === "admin" && estado !== "No";

    if (eraAdminActivo && !seguiraSiendoAdminActivo) {
      const sinOtrosAdmins = await quedariaSinAdminActivo(idOriginal);
      if (sinOtrosAdmins) {
        return res.status(400).json({
          mensaje:
            "Debe quedar al menos un usuario administrador activo en el sistema.",
        });
      }
    }

    const [duplicadosUser] = await db.query(
      "SELECT id_usuario FROM usuarios_acceso WHERE LOWER(usuario) = ? AND id_usuario <> ? LIMIT 1",
      [usuario, idOriginal]
    );
    if (duplicadosUser.length > 0) {
      return res.status(409).json({
        mensaje: `El nombre de usuario "${usuario}" ya pertenece a otro registro.`,
      });
    }

    if (nuevoIdUsuario !== idOriginal) {
      const [duplicadosId] = await db.query(
        "SELECT id_usuario FROM usuarios_acceso WHERE UPPER(id_usuario) = ? LIMIT 1",
        [nuevoIdUsuario]
      );
      if (duplicadosId.length > 0) {
        return res.status(409).json({
          mensaje: `El ID de usuario "${nuevoIdUsuario}" ya existe.`,
        });
      }
    }

    if (password) {
      await db.query(
        `UPDATE usuarios_acceso
         SET id_usuario = ?, nombre = ?, usuario = ?, password_hash = ?, rol = ?, estado = ?
         WHERE id_usuario = ?`,
        [nuevoIdUsuario, nombre, usuario, password, rol, estado, idOriginal]
      );
    } else {
      await db.query(
        `UPDATE usuarios_acceso
         SET id_usuario = ?, nombre = ?, usuario = ?, rol = ?, estado = ?
         WHERE id_usuario = ?`,
        [nuevoIdUsuario, nombre, usuario, rol, estado, idOriginal]
      );
    }

    res.json({
      mensaje: "Usuario actualizado correctamente.",
      usuario: {
        idUsuario: nuevoIdUsuario,
        nombre,
        usuario,
        rol,
        estado,
      },
    });
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    res.status(500).json({
      mensaje: "Error al actualizar el usuario.",
      error: error.message,
    });
  }
});

app.put("/api/usuarios/:id/estado", async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    const estado = req.body.estado === "No" ? "No" : "Sí";

    const [actualRows] = await db.query(
      "SELECT id_usuario, rol, estado FROM usuarios_acceso WHERE id_usuario = ? LIMIT 1",
      [id]
    );
    if (actualRows.length === 0) {
      return res.status(404).json({
        mensaje: "El usuario indicado no existe.",
      });
    }

    if (esAdminActivo(actualRows[0]) && estado === "No") {
      const sinOtrosAdmins = await quedariaSinAdminActivo(id);
      if (sinOtrosAdmins) {
        return res.status(400).json({
          mensaje:
            "Debe quedar al menos un usuario administrador activo en el sistema.",
        });
      }
    }

    await db.query(
      "UPDATE usuarios_acceso SET estado = ? WHERE id_usuario = ?",
      [estado, id]
    );

    res.json({
      mensaje:
        estado === "Sí"
          ? "Usuario activado correctamente."
          : "Usuario desactivado correctamente.",
      estado,
    });
  } catch (error) {
    console.error("Error al cambiar estado de usuario:", error);
    res.status(500).json({
      mensaje: "Error al cambiar el estado del usuario.",
      error: error.message,
    });
  }
});

// =====================================================
// LOGIN DE USUARIO DE ACCESO
// =====================================================
app.post("/api/auth/login", async (req, res) => {
  try {
    const usuarioInput = String(req.body.usuario || "").trim().toLowerCase();
    const passwordInput = String(req.body.password || "").trim();

    if (!usuarioInput || !passwordInput) {
      return res.status(400).json({
        mensaje: "Debe ingresar usuario y contraseña.",
      });
    }

    const [filas] = await db.query(
      `SELECT
        id_usuario AS idUsuario,
        nombre,
        usuario,
        password_hash,
        rol,
        estado
      FROM usuarios_acceso
      WHERE LOWER(usuario) = ?
      LIMIT 1`,
      [usuarioInput]
    );

    if (filas.length === 0) {
      return res.status(401).json({
        mensaje: "Usuario o contraseña incorrectos.",
      });
    }

    const fila = filas[0];
    if (String(fila.estado || "Sí") === "No") {
      return res.status(403).json({
        mensaje: "Este usuario se encuentra inactivo.",
      });
    }

    const claveGuardada = String(fila.password_hash || "");
    const coincide =
      claveGuardada.startsWith("$2a$") || claveGuardada.startsWith("$2b$")
        ? false
        : passwordInput === claveGuardada;

    if (!coincide) {
      return res.status(401).json({
        mensaje: "Usuario o contraseña incorrectos.",
      });
    }

    const rolNormalizado = normalizarRolUsuario(fila.rol);

    res.json({
      mensaje: "Inicio de sesión exitoso.",
      usuario: {
        idUsuario: fila.idUsuario,
        nombre: fila.nombre,
        usuario: fila.usuario,
        rol: rolNormalizado,
        estado: fila.estado,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({
      mensaje: "Error al iniciar sesión.",
      error: error.message,
    });
  }
});

// =====================================================
// CLIENTES
// =====================================================

app.get("/api/clientes", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        c.id_cliente AS codigo,
        c.nombre AS nombre,
        c.apellido AS apellido,
        c.fecha_nacimiento AS fechaNacimiento,
        c.fecha_ingreso AS fechaIngreso,
        c.telefono AS telefono,
        c.correo AS correo,
        c.direccion AS direccion,
        c.estado AS estado
      FROM cliente c
      ORDER BY c.id_cliente
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener clientes:", error);
    res.status(500).json({
      mensaje: "Error al obtener los clientes.",
    });
  }
});

app.post("/api/clientes", async (req, res) => {
  const {
    codigo,
    nombre,
    apellido,
    fechaNacimiento,
    fechaIngreso,
    telefono,
    correo,
    direccion,
    estado,
  } = req.body;

  if (!codigo || !nombre) {
    return res.status(400).json({
      mensaje: "El código/cédula/RUC y el nombre del cliente son obligatorios.",
    });
  }

  try {
    const [clienteExistente] = await db.query(
      `SELECT id_cliente FROM cliente WHERE id_cliente = ?`,
      [codigo.trim()]
    );

    if (clienteExistente.length > 0) {
      return res.status(409).json({
        mensaje: `La cédula / RUC de cliente "${codigo}" ya existe.`,
      });
    }

    const estadoFinal = estado === "No" ? "No" : "Sí";

    await db.query(
      `INSERT INTO cliente (
        id_cliente,
        nombre,
        apellido,
        fecha_nacimiento,
        fecha_ingreso,
        telefono,
        correo,
        direccion,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        codigo.trim(),
        nombre.trim(),
        apellido ? apellido.trim() : null,
        fechaNacimiento || null,
        fechaIngreso || null,
        telefono ? telefono.trim() : null,
        correo ? correo.trim() : null,
        direccion ? direccion.trim() : null,
        estadoFinal,
      ]
    );

    res.status(201).json({
      mensaje: "Cliente registrado correctamente.",
      cliente: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        apellido: apellido ? apellido.trim() : "",
        fechaNacimiento: fechaNacimiento || null,
        fechaIngreso: fechaIngreso || null,
        telefono: telefono ? telefono.trim() : "",
        correo: correo ? correo.trim() : "",
        direccion: direccion ? direccion.trim() : "",
        estado: estadoFinal,
      },
    });
  } catch (error) {
    console.error("Error al registrar cliente:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `La cédula / RUC de cliente "${codigo}" ya existe.`,
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el cliente.",
    });
  }
});

app.put("/api/clientes/:codigo/estado", async (req, res) => {
  const { codigo } = req.params;
  const { estado } = req.body;

  if (estado !== "Sí" && estado !== "No") {
    return res.status(400).json({
      mensaje: "El estado debe ser Sí o No.",
    });
  }

  try {
    const [resultado] = await db.query(
      `UPDATE cliente SET estado = ? WHERE id_cliente = ?`,
      [estado, codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "El cliente no existe.",
      });
    }

    res.json({
      mensaje: "Estado del cliente actualizado correctamente.",
      estado,
    });
  } catch (error) {
    console.error("Error al actualizar estado del cliente:", error);
    res.status(500).json({
      mensaje: "Error al actualizar el estado del cliente.",
    });
  }
});

app.put("/api/clientes/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;
  const {
    codigo,
    nombre,
    apellido,
    fechaNacimiento,
    fechaIngreso,
    telefono,
    correo,
    direccion,
    estado,
  } = req.body;

  if (!codigo || !nombre) {
    return res.status(400).json({
      mensaje: "El código/cédula/RUC y el nombre del cliente son obligatorios.",
    });
  }

  try {
    const [clienteOriginal] = await db.query(
      `SELECT id_cliente, estado FROM cliente WHERE id_cliente = ?`,
      [codigoOriginal]
    );

    if (clienteOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "El cliente que desea modificar no existe.",
      });
    }

    if (codigo.trim() !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_cliente FROM cliente WHERE id_cliente = ?`,
        [codigo.trim()]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `La cédula / RUC de cliente "${codigo}" ya existe.`,
        });
      }
    }

    const estadoFinal =
      estado === "Sí" || estado === "No"
        ? estado
        : clienteOriginal[0].estado || "Sí";

    await db.query(
      `UPDATE cliente
       SET
         id_cliente = ?,
         nombre = ?,
         apellido = ?,
         fecha_nacimiento = ?,
         fecha_ingreso = ?,
         telefono = ?,
         correo = ?,
         direccion = ?,
         estado = ?
       WHERE id_cliente = ?`,
      [
        codigo.trim(),
        nombre.trim(),
        apellido ? apellido.trim() : null,
        fechaNacimiento || null,
        fechaIngreso || null,
        telefono ? telefono.trim() : null,
        correo ? correo.trim() : null,
        direccion ? direccion.trim() : null,
        estadoFinal,
        codigoOriginal,
      ]
    );

    res.json({
      mensaje: "Cliente actualizado correctamente.",
      cliente: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        apellido: apellido ? apellido.trim() : "",
        fechaNacimiento: fechaNacimiento || null,
        fechaIngreso: fechaIngreso || null,
        telefono: telefono ? telefono.trim() : "",
        correo: correo ? correo.trim() : "",
        direccion: direccion ? direccion.trim() : "",
        estado: estadoFinal,
      },
    });
  } catch (error) {
    console.error("Error al actualizar cliente:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `La cédula / RUC de cliente "${codigo}" ya existe.`,
      });
    }

    if (
      error.code === "ER_ROW_IS_REFERENCED_2" ||
      error.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensaje:
          "No se puede modificar la cédula / RUC del cliente porque existen registros relacionados.",
      });
    }

    res.status(500).json({
      mensaje: "Error al actualizar el cliente.",
    });
  }
});

// =====================================================
// FAMILIAS
// =====================================================

app.get("/api/familias", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        f.id_familia AS codigo,
        f.nombre_familia AS nombre,
        f.estado AS estado
      FROM familia f
      ORDER BY f.id_familia
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener familias:", error);
    res.status(500).json({
      mensaje: "Error al obtener las familias.",
      error: error.message,
    });
  }
});

app.post("/api/familias", async (req, res) => {
  const { codigo, nombre, estado } = req.body;

  if (!codigo || !nombre) {
    return res.status(400).json({
      mensaje: "El código y el nombre de la familia son obligatorios.",
    });
  }

  try {
    const [familiaExistente] = await db.query(
      `SELECT id_familia FROM familia WHERE id_familia = ?`,
      [codigo.trim()]
    );

    if (familiaExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de familia "${codigo}" ya existe.`,
      });
    }

    const estadoFinal = estado === "No" ? "No" : "Sí";

    await db.query(
      `INSERT INTO familia (id_familia, nombre_familia, estado) VALUES (?, ?, ?)`,
      [codigo.trim(), nombre.trim(), estadoFinal]
    );

    res.status(201).json({
      mensaje: "Familia registrada correctamente.",
      familia: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        estado: estadoFinal,
      },
    });
  } catch (error) {
    console.error("Error al registrar familia:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de familia "${codigo}" ya existe.`,
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar la familia.",
      error: error.message,
    });
  }
});

app.put("/api/familias/:codigo/estado", async (req, res) => {
  const { codigo } = req.params;
  const { estado } = req.body;

  if (estado !== "Sí" && estado !== "No") {
    return res.status(400).json({
      mensaje: "El estado debe ser Sí o No.",
    });
  }

  try {
    const [resultado] = await db.query(
      `UPDATE familia SET estado = ? WHERE id_familia = ?`,
      [estado, codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Familia no encontrada.",
      });
    }

    res.json({
      mensaje: "Estado actualizado correctamente.",
      estado,
    });
  } catch (error) {
    console.error("Error al cambiar estado de familia:", error);
    res.status(500).json({
      mensaje: "Error al cambiar el estado de la familia.",
      error: error.message,
    });
  }
});

app.put("/api/familias/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;
  const { codigo, nombre } = req.body;

  if (!codigo || !nombre) {
    return res.status(400).json({
      mensaje: "El código y el nombre son obligatorios.",
    });
  }

  try {
    const [familiaOriginal] = await db.query(
      `SELECT id_familia, estado FROM familia WHERE id_familia = ?`,
      [codigoOriginal]
    );

    if (familiaOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "La familia que desea modificar no existe.",
      });
    }

    if (codigo.trim() !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_familia FROM familia WHERE id_familia = ?`,
        [codigo.trim()]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de familia "${codigo}" ya existe.`,
        });
      }
    }

    const estadoActual = familiaOriginal[0].estado || "Sí";

    const [resultado] = await db.query(
      `UPDATE familia
       SET id_familia = ?, nombre_familia = ?, estado = ?
       WHERE id_familia = ?`,
      [codigo.trim(), nombre.trim(), estadoActual, codigoOriginal]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Familia no encontrada para actualizar.",
      });
    }

    res.json({
      mensaje: "Familia actualizada correctamente.",
      familia: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        estado: estadoActual,
      },
    });
  } catch (error) {
    console.error("Error al modificar familia:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de familia "${codigo}" ya existe.`,
      });
    }

    if (
      error.code === "ER_ROW_IS_REFERENCED_2" ||
      error.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensaje:
          "No se puede cambiar el código porque la familia ya está relacionada con otros registros.",
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar la familia.",
      error: error.message,
    });
  }
});

// =====================================================
// CATEGORÍAS
// =====================================================

app.get("/api/categorias", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        c.id_categoria AS codigo,
        c.nombre_categoria AS nombre,
        c.descripcion AS descripcion,
        c.id_familia AS familia,
        c.estado AS estado
      FROM categoria c
      ORDER BY c.id_categoria
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    res.status(500).json({
      mensaje: "Error al obtener las categorías.",
      error: error.message,
    });
  }
});

app.post("/api/categorias", async (req, res) => {
  const { codigo, nombre, descripcion, familia, estado } = req.body;

  if (!codigo || !nombre || !familia) {
    return res.status(400).json({
      mensaje: "El código, nombre y familia son obligatorios.",
    });
  }

  try {
    const [categoriaExistente] = await db.query(
      `SELECT id_categoria FROM categoria WHERE id_categoria = ?`,
      [codigo.trim()]
    );

    if (categoriaExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de categoría "${codigo}" ya existe.`,
      });
    }

    const [familiaExistente] = await db.query(
      `SELECT id_familia FROM familia WHERE id_familia = ? AND estado = 'Sí'`,
      [familia]
    );

    if (familiaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "La familia seleccionada no existe o se encuentra inactiva.",
      });
    }

    const estadoFinal = estado === "No" ? "No" : "Sí";

    await db.query(
      `INSERT INTO categoria (
        id_categoria,
        nombre_categoria,
        descripcion,
        id_familia,
        estado
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        codigo.trim(),
        nombre.trim(),
        descripcion ? descripcion.trim() : null,
        familia,
        estadoFinal,
      ]
    );

    res.status(201).json({
      mensaje: "Categoría registrada correctamente.",
      categoria: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion ? descripcion.trim() : "",
        familia,
        estado: estadoFinal,
      },
    });
  } catch (error) {
    console.error("Error al registrar categoría:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de categoría "${codigo}" ya existe.`,
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar la categoría.",
      error: error.message,
    });
  }
});

app.put("/api/categorias/:codigo/estado", async (req, res) => {
  const { codigo } = req.params;
  const { estado } = req.body;

  if (estado !== "Sí" && estado !== "No") {
    return res.status(400).json({
      mensaje: "El estado debe ser Sí o No.",
    });
  }

  try {
    const [resultado] = await db.query(
      `UPDATE categoria SET estado = ? WHERE id_categoria = ?`,
      [estado, codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Categoría no encontrada.",
      });
    }

    res.json({
      mensaje: "Estado actualizado correctamente.",
      estado,
    });
  } catch (error) {
    console.error("Error al cambiar estado de categoría:", error);
    res.status(500).json({
      mensaje: "Error al cambiar el estado de la categoría.",
      error: error.message,
    });
  }
});

app.put("/api/categorias/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;
  const { codigo, nombre, descripcion, familia } = req.body;

  if (!codigo || !nombre || !familia) {
    return res.status(400).json({
      mensaje: "El código, nombre y familia son obligatorios.",
    });
  }

  try {
    const [categoriaOriginal] = await db.query(
      `SELECT id_categoria, estado FROM categoria WHERE id_categoria = ?`,
      [codigoOriginal]
    );

    if (categoriaOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "La categoría que desea modificar no existe.",
      });
    }

    if (codigo.trim() !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_categoria FROM categoria WHERE id_categoria = ?`,
        [codigo.trim()]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de categoría "${codigo}" ya existe.`,
        });
      }
    }

    const [familiaExistente] = await db.query(
      `SELECT id_familia FROM familia WHERE id_familia = ? AND estado = 'Sí'`,
      [familia]
    );

    if (familiaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "La familia seleccionada no existe o se encuentra inactiva.",
      });
    }

    const estadoActual = categoriaOriginal[0].estado || "Sí";

    const [resultado] = await db.query(
      `UPDATE categoria
       SET
         id_categoria = ?,
         nombre_categoria = ?,
         descripcion = ?,
         id_familia = ?,
         estado = ?
       WHERE id_categoria = ?`,
      [
        codigo.trim(),
        nombre.trim(),
        descripcion ? descripcion.trim() : null,
        familia,
        estadoActual,
        codigoOriginal,
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Categoría no encontrada para actualizar.",
      });
    }

    res.json({
      mensaje: "Categoría actualizada correctamente.",
      categoria: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion ? descripcion.trim() : "",
        familia,
        estado: estadoActual,
      },
    });
  } catch (error) {
    console.error("Error al modificar categoría:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de categoría "${codigo}" ya existe.`,
      });
    }

    if (
      error.code === "ER_ROW_IS_REFERENCED_2" ||
      error.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensaje:
          "No se puede cambiar el código porque la categoría ya está relacionada con productos.",
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar la categoría.",
      error: error.message,
    });
  }
});

// =====================================================
// HELPER: REGISTRO AUTOMÁTICO DE MOVIMIENTOS (KÁRDEX)
// =====================================================
const registrarMovimientoAuto = async (
  connection,
  { producto, tipoMovimiento, cantidad, motivo, idUsuario = null }
) => {
  const cant = Number(cantidad || 0);
  if (!producto || !Number.isInteger(cant) || cant <= 0) return;

  const prefijo =
    tipoMovimiento === "ENTRADA"
      ? "ENT"
      : tipoMovimiento === "SALIDA"
      ? "SAL"
      : "AJU";

  const random = Math.floor(Math.random() * 900 + 100);
  const idMov = `${prefijo}${Date.now().toString().slice(-7)}${random}`.slice(
    0,
    15
  );

  await connection.query(
    `INSERT INTO movimiento_inventario (
      id_movimiento_inventario,
      id_producto,
      tipo_movimiento,
      cantidad,
      motivo,
      id_usuario
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      idMov,
      String(producto).trim(),
      tipoMovimiento,
      cant,
      motivo ? String(motivo).trim().slice(0, 255) : null,
      idUsuario ? String(idUsuario).trim() : null,
    ]
  );
};

// =====================================================
// PRODUCTOS
// =====================================================

const PREFIJO_PRODUCTO = "PRODUC";
const LARGO_CORRELATIVO_PRODUCTO = 4;

function extraerCorrelativoProductoServer(valor = "") {
  const match = String(valor || "")
    .trim()
    .toUpperCase()
    .match(/^PRODUC(\d+)$/);
  return match ? Number(match[1]) : 0;
}

async function generarCodigoProductoServer(connection) {
  const [filas] = await connection.query(
    `SELECT id_producto
     FROM productos
     WHERE UPPER(id_producto) LIKE 'PRODUC%'
     FOR UPDATE`
  );

  const maxCorrelativo = filas.reduce(
    (max, fila) =>
      Math.max(max, extraerCorrelativoProductoServer(fila.id_producto)),
    0
  );

  return `${PREFIJO_PRODUCTO}${String(maxCorrelativo + 1).padStart(
    LARGO_CORRELATIVO_PRODUCTO,
    "0"
  )}`;
}

app.get("/api/productos", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        p.id_producto AS codigo,
        p.nombre_producto AS nombre,
        p.descripcion AS descripcion,
        p.precio_compra AS precioCompra,
        p.precio_venta AS precio,
        p.stock AS stock,
        p.stock_minimo AS stockMinimo,
        p.id_categoria AS categoria,
        p.estado AS estado
      FROM productos p
      ORDER BY p.id_producto
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).json({
      mensaje: "Error al obtener los productos.",
      error: error.message,
    });
  }
});

app.post("/api/productos", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const {
      codigo,
      nombre,
      descripcion,
      precioCompra,
      precio,
      stock,
      stockMinimo,
      categoria,
      estado,
    } = req.body;

    const idUsuario =
      req.body.idUsuario ?? req.body.id_usuario ?? req.body.empleado ?? null;

    if (
      !nombre ||
      precio === undefined ||
      precio === null ||
      !categoria
    ) {
      return res.status(400).json({
        mensaje:
          "El nombre, precio de venta y categoría son obligatorios.",
      });
    }

    await connection.beginTransaction();

    const codigoSolicitado = String(codigo || "").trim().toUpperCase();
    let codLimpio = codigoSolicitado;

    if (!codLimpio) {
      codLimpio = await generarCodigoProductoServer(connection);
    } else {
      const [productoExistente] = await connection.query(
        `SELECT id_producto
         FROM productos
         WHERE UPPER(id_producto) = ?
         FOR UPDATE`,
        [codLimpio]
      );

      if (productoExistente.length > 0) {
        await connection.rollback();
        return res.status(409).json({
          mensaje: `El código de producto "${codLimpio}" ya existe.`,
        });
      }
    }

    const [categoriaExiste] = await connection.query(
      `SELECT id_categoria FROM categoria WHERE id_categoria = ? AND estado = 'Sí'`,
      [categoria]
    );

    if (categoriaExiste.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: "La categoría seleccionada no existe o se encuentra inactiva.",
      });
    }

    const estadoFinal = estado === "No" ? "No" : "Sí";
    const stockInicial = Number(stock) || 0;

    await connection.query(
      `INSERT INTO productos (
        id_producto,
        nombre_producto,
        descripcion,
        precio_compra,
        precio_venta,
        stock,
        stock_minimo,
        id_categoria,
        estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        codLimpio,
        nombre.trim(),
        descripcion ? descripcion.trim() : null,
        precioCompra !== undefined && precioCompra !== null && precioCompra !== ""
          ? Number(precioCompra)
          : null,
        Number(precio),
        stockInicial,
        Number(stockMinimo) || 0,
        categoria,
        estadoFinal,
      ]
    );

    if (stockInicial > 0) {
      await registrarMovimientoAuto(connection, {
        producto: codLimpio,
        tipoMovimiento: "ENTRADA",
        cantidad: stockInicial,
        motivo: `Stock inicial al crear producto ${codLimpio}`,
        idUsuario,
      });
    }

    await connection.commit();

    res.status(201).json({
      mensaje: "Producto registrado correctamente.",
      producto: {
        codigo: codLimpio,
        nombre: nombre.trim(),
        descripcion: descripcion ? descripcion.trim() : "",
        precioCompra:
          precioCompra !== undefined && precioCompra !== null && precioCompra !== ""
            ? Number(precioCompra)
            : null,
        precio: Number(precio),
        stock: stockInicial,
        stockMinimo: Number(stockMinimo) || 0,
        categoria,
        estado: estadoFinal,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al registrar producto:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de producto "${req.body.codigo || ""}" ya existe.`,
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el producto.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

app.put("/api/productos/:codigo/estado", async (req, res) => {
  const { codigo } = req.params;
  const { estado } = req.body;

  if (estado !== "Sí" && estado !== "No") {
    return res.status(400).json({
      mensaje: "El estado debe ser Sí o No.",
    });
  }

  try {
    const [resultado] = await db.query(
      `UPDATE productos SET estado = ? WHERE id_producto = ?`,
      [estado, codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Producto no encontrado.",
      });
    }

    res.json({
      mensaje: "Estado actualizado correctamente.",
      estado,
    });
  } catch (error) {
    console.error("Error al cambiar estado del producto:", error);
    res.status(500).json({
      mensaje: "Error al cambiar el estado del producto.",
      error: error.message,
    });
  }
});

app.put("/api/productos/:codigoOriginal", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigoOriginal } = req.params;
    const {
      codigo,
      nombre,
      descripcion,
      precioCompra,
      precio,
      stock,
      stockMinimo,
      categoria,
    } = req.body;

    const idUsuario =
      req.body.idUsuario ?? req.body.id_usuario ?? req.body.empleado ?? null;

    if (
      !codigo ||
      !nombre ||
      precio === undefined ||
      precio === null ||
      !categoria
    ) {
      return res.status(400).json({
        mensaje:
          "El código, nombre, precio de venta y categoría son obligatorios.",
      });
    }

    const codNuevo = String(codigo).trim().toUpperCase();

    await connection.beginTransaction();

    const [productoOriginal] = await connection.query(
      `SELECT id_producto, stock, estado FROM productos WHERE id_producto = ? FOR UPDATE`,
      [codigoOriginal]
    );

    if (productoOriginal.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        mensaje: "El producto que desea modificar no existe.",
      });
    }

    if (codNuevo !== String(codigoOriginal).trim().toUpperCase()) {
      const [codigoExistente] = await connection.query(
        `SELECT id_producto FROM productos WHERE UPPER(id_producto) = ?`,
        [codNuevo]
      );

      if (codigoExistente.length > 0) {
        await connection.rollback();
        return res.status(409).json({
          mensaje: `El código de producto "${codNuevo}" ya existe.`,
        });
      }
    }

    const [categoriaExiste] = await connection.query(
      `SELECT id_categoria FROM categoria WHERE id_categoria = ? AND estado = 'Sí'`,
      [categoria]
    );

    if (categoriaExiste.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: "La categoría seleccionada no existe o se encuentra inactiva.",
      });
    }

    const estadoActual = productoOriginal[0].estado || "Sí";
    const stockAnterior = Number(productoOriginal[0].stock || 0);
    const stockNuevo = Number(stock) || 0;
    const diferencia = stockNuevo - stockAnterior;

    const [resultado] = await connection.query(
      `UPDATE productos
       SET
         id_producto = ?,
         nombre_producto = ?,
         descripcion = ?,
         precio_compra = ?,
         precio_venta = ?,
         stock = ?,
         stock_minimo = ?,
         id_categoria = ?,
         estado = ?
       WHERE id_producto = ?`,
      [
        codNuevo,
        nombre.trim(),
        descripcion ? descripcion.trim() : null,
        precioCompra !== undefined && precioCompra !== null && precioCompra !== ""
          ? Number(precioCompra)
          : null,
        Number(precio),
        stockNuevo,
        Number(stockMinimo) || 0,
        categoria,
        estadoActual,
        codigoOriginal,
      ]
    );

    if (resultado.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({
        mensaje: "Producto no encontrado para actualizar.",
      });
    }

    if (diferencia !== 0) {
      await registrarMovimientoAuto(connection, {
        producto: codNuevo,
        tipoMovimiento: diferencia > 0 ? "ENTRADA" : "SALIDA",
        cantidad: Math.abs(diferencia),
        motivo:
          req.body.motivoMovimiento ||
          `Ajuste/Reposición ${codNuevo} (${stockAnterior} → ${stockNuevo})`,
        idUsuario,
      });
    }

    await connection.commit();

    res.json({
      mensaje: "Producto actualizado correctamente.",
      producto: {
        codigo: codNuevo,
        nombre: nombre.trim(),
        descripcion: descripcion ? descripcion.trim() : "",
        precioCompra:
          precioCompra !== undefined && precioCompra !== null && precioCompra !== ""
            ? Number(precioCompra)
            : null,
        precio: Number(precio),
        stock: stockNuevo,
        stockMinimo: Number(stockMinimo) || 0,
        categoria,
        estado: estadoActual,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al modificar producto:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de producto "${req.body.codigo}" ya existe.`,
      });
    }

    if (
      error.code === "ER_ROW_IS_REFERENCED_2" ||
      error.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensaje:
          "No se puede modificar el código porque el producto ya está siendo utilizado en otros registros.",
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar el producto.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// =====================================================
// INVENTARIO
// =====================================================

app.get("/api/inventario", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        i.id_inventario AS codigo,
        i.id_producto AS producto,
        i.stock_actual AS stockActual,
        i.stock_minimo AS stockMinimo,
        DATE_FORMAT(i.fecha_actualizacion, '%d/%m/%Y %H:%i:%s') AS fechaActualizacion
      FROM inventario i
      ORDER BY i.id_inventario
    `);

    res.json(filas);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al obtener los registros de inventario.",
    });
  }
});

app.post("/api/inventario", async (req, res) => {
  const { codigo, producto, stockActual, stockMinimo } = req.body;

  if (
    !codigo ||
    !producto ||
    stockActual === undefined ||
    stockMinimo === undefined
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos obligatorios deben estar completos.",
    });
  }

  const stockActualNumero = Number(stockActual);
  const stockMinimoNumero = Number(stockMinimo);

  if (!Number.isInteger(stockActualNumero) || stockActualNumero < 0) {
    return res.status(400).json({
      mensaje: "El stock actual debe ser un número entero mayor o igual a 0.",
    });
  }

  if (!Number.isInteger(stockMinimoNumero) || stockMinimoNumero < 0) {
    return res.status(400).json({
      mensaje: "El stock mínimo debe ser un número entero mayor o igual a 0.",
    });
  }

  try {
    const [codigoExistente] = await db.query(
      `SELECT id_inventario FROM inventario WHERE id_inventario = ?`,
      [codigo]
    );

    if (codigoExistente.length > 0) {
      return res.status(400).json({
        mensaje: `El código ${codigo} ya existe.`,
      });
    }

    const [productoExiste] = await db.query(
      `SELECT id_producto FROM productos WHERE id_producto = ? AND estado = 'Sí'`,
      [producto]
    );

    if (productoExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El producto seleccionado no existe o está inactivo.",
      });
    }

    const [inventarioExistente] = await db.query(
      `SELECT id_inventario FROM inventario WHERE id_producto = ?`,
      [producto]
    );

    if (inventarioExistente.length > 0) {
      return res.status(400).json({
        mensaje: "El producto seleccionado ya posee un registro de inventario.",
      });
    }

    await db.query(
      `INSERT INTO inventario (id_inventario, id_producto, stock_actual, stock_minimo)
       VALUES (?, ?, ?, ?)`,
      [codigo, producto, stockActualNumero, stockMinimoNumero]
    );

    const [nuevoRegistro] = await db.query(
      `SELECT
        id_inventario AS codigo,
        id_producto AS producto,
        stock_actual AS stockActual,
        stock_minimo AS stockMinimo,
        DATE_FORMAT(fecha_actualizacion, '%d/%m/%Y %H:%i:%s') AS fechaActualizacion
       FROM inventario
       WHERE id_inventario = ?`,
      [codigo]
    );

    res.status(201).json({
      mensaje: "Inventario registrado correctamente.",
      inventario: nuevoRegistro[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al registrar el inventario.",
    });
  }
});

app.put("/api/inventario/:codigo", async (req, res) => {
  const codigoOriginal = req.params.codigo;
  const { codigo, producto, stockActual, stockMinimo } = req.body;

  if (
    !codigo ||
    !producto ||
    stockActual === undefined ||
    stockMinimo === undefined
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos obligatorios deben estar completos.",
    });
  }

  const stockActualNumero = Number(stockActual);
  const stockMinimoNumero = Number(stockMinimo);

  if (!Number.isInteger(stockActualNumero) || stockActualNumero < 0) {
    return res.status(400).json({
      mensaje: "El stock actual debe ser un número entero mayor o igual a 0.",
    });
  }

  if (!Number.isInteger(stockMinimoNumero) || stockMinimoNumero < 0) {
    return res.status(400).json({
      mensaje: "El stock mínimo debe ser un número entero mayor o igual a 0.",
    });
  }

  try {
    const [inventarioExiste] = await db.query(
      `SELECT id_inventario FROM inventario WHERE id_inventario = ?`,
      [codigoOriginal]
    );

    if (inventarioExiste.length === 0) {
      return res.status(404).json({
        mensaje: "El registro de inventario no existe.",
      });
    }

    const [codigoExiste] = await db.query(
      `SELECT id_inventario FROM inventario WHERE id_inventario = ? AND id_inventario <> ?`,
      [codigo, codigoOriginal]
    );

    if (codigoExiste.length > 0) {
      return res.status(400).json({
        mensaje: `El código ${codigo} ya existe.`,
      });
    }

    const [productoExiste] = await db.query(
      `SELECT id_producto FROM productos WHERE id_producto = ? AND estado = 'Sí'`,
      [producto]
    );

    if (productoExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El producto seleccionado no existe o está inactivo.",
      });
    }

    const [productoYaTieneInventario] = await db.query(
      `SELECT id_inventario FROM inventario WHERE id_producto = ? AND id_inventario <> ?`,
      [producto, codigoOriginal]
    );

    if (productoYaTieneInventario.length > 0) {
      return res.status(400).json({
        mensaje: "El producto seleccionado ya posee otro registro de inventario.",
      });
    }

    await db.query(
      `UPDATE inventario
       SET
         id_inventario = ?,
         id_producto = ?,
         stock_actual = ?,
         stock_minimo = ?,
         fecha_actualizacion = CURRENT_TIMESTAMP
       WHERE id_inventario = ?`,
      [codigo, producto, stockActualNumero, stockMinimoNumero, codigoOriginal]
    );

    const [inventarioActualizado] = await db.query(
      `SELECT
        id_inventario AS codigo,
        id_producto AS producto,
        stock_actual AS stockActual,
        stock_minimo AS stockMinimo,
        DATE_FORMAT(fecha_actualizacion, '%d/%m/%Y %H:%i:%s') AS fechaActualizacion
       FROM inventario
       WHERE id_inventario = ?`,
      [codigo]
    );

    res.json({
      mensaje: "Inventario actualizado correctamente.",
      inventario: inventarioActualizado[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al actualizar el inventario.",
    });
  }
});

// =====================================================
// MOVIMIENTOS DE INVENTARIO
// =====================================================

app.get("/api/movimientos-inventario", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        m.id_movimiento_inventario AS codigo,
        m.id_producto AS producto,
        m.tipo_movimiento AS tipoMovimiento,
        m.cantidad AS cantidad,
        m.motivo AS motivo,
        m.id_usuario AS idUsuario,
        u.nombre AS nombreUsuario,
        DATE_FORMAT(m.fecha_movimiento, '%d/%m/%Y %H:%i:%s') AS fechaMovimiento
      FROM movimiento_inventario m
      LEFT JOIN usuarios_acceso u ON u.id_usuario = m.id_usuario
      ORDER BY m.fecha_movimiento DESC, m.id_movimiento_inventario DESC
    `);

    res.json(filas);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al obtener los movimientos de inventario.",
    });
  }
});

app.post("/api/movimientos-inventario", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigo, producto, tipoMovimiento, cantidad, motivo } = req.body;
    const idUsuario =
      req.body.id_usuario ?? req.body.idUsuario ?? req.body.empleado ?? null;

    if (!codigo || !producto || !tipoMovimiento || cantidad === undefined) {
      return res.status(400).json({
        mensaje: "Todos los campos obligatorios deben estar completos.",
      });
    }

    const cantidadNumero = Number(cantidad);
    if (!Number.isInteger(cantidadNumero) || cantidadNumero <= 0) {
      return res.status(400).json({
        mensaje: "La cantidad debe ser un número entero mayor a 0.",
      });
    }

    if (!["ENTRADA", "SALIDA", "AJUSTE"].includes(tipoMovimiento)) {
      return res.status(400).json({
        mensaje: "El tipo de movimiento seleccionado no es válido.",
      });
    }

    await connection.beginTransaction();

    const [codigoExistente] = await connection.query(
      `SELECT id_movimiento_inventario FROM movimiento_inventario WHERE id_movimiento_inventario = ? FOR UPDATE`,
      [codigo]
    );

    if (codigoExistente.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: `El Código ${codigo} ya existe.`,
      });
    }

    const [productoRows] = await connection.query(
      `SELECT id_producto, nombre_producto, stock, estado
       FROM productos
       WHERE id_producto = ?
       FOR UPDATE`,
      [producto]
    );

    if (productoRows.length === 0 || productoRows[0].estado === "No") {
      await connection.rollback();
      return res.status(400).json({
        mensaje: "El producto seleccionado no existe o está inactivo.",
      });
    }

    const stockActual = Number(productoRows[0].stock || 0);

    if (tipoMovimiento === "SALIDA" && stockActual < cantidadNumero) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: `Stock insuficiente para "${productoRows[0].nombre_producto}" (Disponible: ${stockActual}).`,
      });
    }

    if (idUsuario) {
      const [usuarioExiste] = await connection.query(
        `SELECT id_usuario FROM usuarios_acceso WHERE id_usuario = ?`,
        [String(idUsuario).trim()]
      );

      if (usuarioExiste.length === 0) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: "El usuario seleccionado no existe.",
        });
      }
    }

    await connection.query(
      `INSERT INTO movimiento_inventario (
        id_movimiento_inventario,
        id_producto,
        tipo_movimiento,
        cantidad,
        motivo,
        id_usuario
      )
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        codigo,
        producto,
        tipoMovimiento,
        cantidadNumero,
        motivo ? motivo.trim() : null,
        idUsuario ? String(idUsuario).trim() : null,
      ]
    );

    if (tipoMovimiento === "ENTRADA") {
      await connection.query(
        `UPDATE productos SET stock = stock + ? WHERE id_producto = ?`,
        [cantidadNumero, producto]
      );
    } else if (tipoMovimiento === "SALIDA") {
      await connection.query(
        `UPDATE productos SET stock = stock - ? WHERE id_producto = ?`,
        [cantidadNumero, producto]
      );
    } else if (tipoMovimiento === "AJUSTE") {
      await connection.query(
        `UPDATE productos SET stock = ? WHERE id_producto = ?`,
        [cantidadNumero, producto]
      );
    }

    await connection.commit();

    const [nuevoMovimiento] = await db.query(
      `SELECT
        m.id_movimiento_inventario AS codigo,
        m.id_producto AS producto,
        m.tipo_movimiento AS tipoMovimiento,
        m.cantidad AS cantidad,
        m.motivo AS motivo,
        m.id_usuario AS idUsuario,
        u.nombre AS nombreUsuario,
        DATE_FORMAT(m.fecha_movimiento, '%d/%m/%Y %H:%i:%s') AS fechaMovimiento
       FROM movimiento_inventario m
       LEFT JOIN usuarios_acceso u ON u.id_usuario = m.id_usuario
       WHERE m.id_movimiento_inventario = ?`,
      [codigo]
    );

    res.status(201).json({
      mensaje: "Movimiento de inventario registrado correctamente.",
      movimiento: nuevoMovimiento[0],
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({
      mensaje: "Error al registrar el movimiento de inventario.",
    });
  } finally {
    connection.release();
  }
});

app.put("/api/movimientos-inventario/:codigo", async (req, res) => {
  const codigoOriginal = req.params.codigo;
  const { codigo, producto, tipoMovimiento, cantidad, motivo } = req.body;
  const idUsuario =
    req.body.id_usuario ?? req.body.idUsuario ?? req.body.empleado ?? null;

  if (!codigo || !producto || !tipoMovimiento || cantidad === undefined) {
    return res.status(400).json({
      mensaje: "Todos los campos obligatorios deben estar completos.",
    });
  }

  const cantidadNumero = Number(cantidad);
  if (!Number.isInteger(cantidadNumero) || cantidadNumero <= 0) {
    return res.status(400).json({
      mensaje: "La cantidad debe ser un número entero mayor a 0.",
    });
  }

  if (!["ENTRADA", "SALIDA", "AJUSTE"].includes(tipoMovimiento)) {
    return res.status(400).json({
      mensaje: "El tipo de movimiento seleccionado no es válido.",
    });
  }

  try {
    const [movimientoExiste] = await db.query(
      `SELECT id_movimiento_inventario FROM movimiento_inventario WHERE id_movimiento_inventario = ?`,
      [codigoOriginal]
    );

    if (movimientoExiste.length === 0) {
      return res.status(404).json({
        mensaje: "El movimiento de inventario no existe.",
      });
    }

    const [codigoExiste] = await db.query(
      `SELECT id_movimiento_inventario
       FROM movimiento_inventario
       WHERE id_movimiento_inventario = ? AND id_movimiento_inventario <> ?`,
      [codigo, codigoOriginal]
    );

    if (codigoExiste.length > 0) {
      return res.status(400).json({
        mensaje: `El Código ${codigo} ya existe.`,
      });
    }

    const [productoExiste] = await db.query(
      `SELECT id_producto FROM productos WHERE id_producto = ? AND estado = 'Sí'`,
      [producto]
    );

    if (productoExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El producto seleccionado no existe o está inactivo.",
      });
    }

    if (idUsuario) {
      const [usuarioExiste] = await db.query(
        `SELECT id_usuario FROM usuarios_acceso WHERE id_usuario = ?`,
        [String(idUsuario).trim()]
      );

      if (usuarioExiste.length === 0) {
        return res.status(400).json({
          mensaje: "El usuario seleccionado no existe.",
        });
      }
    }

    await db.query(
      `UPDATE movimiento_inventario
       SET
         id_movimiento_inventario = ?,
         id_producto = ?,
         tipo_movimiento = ?,
         cantidad = ?,
         motivo = ?,
         id_usuario = ?
       WHERE id_movimiento_inventario = ?`,
      [
        codigo,
        producto,
        tipoMovimiento,
        cantidadNumero,
        motivo ? motivo.trim() : null,
        idUsuario ? String(idUsuario).trim() : null,
        codigoOriginal,
      ]
    );

    const [movimientoActualizado] = await db.query(
      `SELECT
        m.id_movimiento_inventario AS codigo,
        m.id_producto AS producto,
        m.tipo_movimiento AS tipoMovimiento,
        m.cantidad AS cantidad,
        m.motivo AS motivo,
        m.id_usuario AS idUsuario,
        u.nombre AS nombreUsuario,
        DATE_FORMAT(m.fecha_movimiento, '%d/%m/%Y %H:%i:%s') AS fechaMovimiento
       FROM movimiento_inventario m
       LEFT JOIN usuarios_acceso u ON u.id_usuario = m.id_usuario
       WHERE m.id_movimiento_inventario = ?`,
      [codigo]
    );

    res.json({
      mensaje: "Movimiento de inventario actualizado correctamente.",
      movimiento: movimientoActualizado[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al actualizar el movimiento de inventario.",
    });
  }
});

// =====================================================
// COMPRAS DIRECTAS Y ACTUALIZACIÓN DE STOCK
// =====================================================

app.get("/api/compras", async (req, res) => {
  try {
    const [compras] = await db.query(`
      SELECT
        c.id_compra AS codigo,
        DATE_FORMAT(c.fecha_compra, '%d/%m/%Y %H:%i:%s') AS fechaCompra,
        c.id_usuario AS idUsuario,
        u.nombre AS nombreUsuario,
        c.total_compra AS totalCompra,
        c.estado
      FROM compras c
      LEFT JOIN usuarios_acceso u ON u.id_usuario = c.id_usuario
      ORDER BY c.fecha_compra DESC
    `);

    const comprasConDetalles = [];

    for (const compra of compras) {
      const [detalles] = await db.query(
        `SELECT
          dc.id_detalle_compra AS idDetalle,
          dc.id_compra AS codigoCompra,
          dc.id_producto AS producto,
          p.nombre_producto AS nombreProducto,
          dc.cantidad AS cantidadRecibida,
          dc.precio_unitario AS precioUnitario,
          dc.subtotal AS subtotal
         FROM detalle_compra dc
         INNER JOIN productos p ON p.id_producto = dc.id_producto
         WHERE dc.id_compra = ?
         ORDER BY dc.id_detalle_compra`,
        [compra.codigo]
      );

      comprasConDetalles.push({
        ...compra,
        totalCompra: Number(compra.totalCompra || 0),
        detalles: detalles.map((d) => ({
          ...d,
          cantidadRecibida: Number(d.cantidadRecibida || 0),
          precioUnitario: Number(d.precioUnitario || 0),
          subtotal: Number(d.subtotal || 0),
        })),
      });
    }

    res.json(comprasConDetalles);
  } catch (error) {
    console.error("Error al obtener compras:", error);
    res.status(500).json({
      mensaje: "Error al obtener las compras.",
      error: error.message,
    });
  }
});

app.post("/api/compras", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigo, estado, detalles } = req.body;
    const idUsuario =
      req.body.id_usuario ?? req.body.idUsuario ?? req.body.empleado ?? null;

    if (!codigo) {
      return res.status(400).json({
        mensaje: "El código de la compra es obligatorio.",
      });
    }

    if (!Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({
        mensaje: "La compra debe contener al menos un detalle de producto.",
      });
    }

    const [compraExistente] = await connection.query(
      `SELECT id_compra FROM compras WHERE id_compra = ?`,
      [codigo.trim()]
    );

    if (compraExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de compra "${codigo}" ya está registrado.`,
      });
    }

    if (idUsuario) {
      const [usuarioRows] = await connection.query(
        `SELECT id_usuario FROM usuarios_acceso WHERE id_usuario = ?`,
        [String(idUsuario).trim()]
      );
      if (usuarioRows.length === 0) {
        return res.status(400).json({
          mensaje: "El usuario seleccionado no existe.",
        });
      }
    }

    let totalCalculado = 0;
    const detallesProcesados = [];

    for (const d of detalles) {
      const cantRecibida = Number(d.cantidadRecibida ?? d.cantidad ?? 0);
      const precioUnit = Number(d.precioUnitario ?? 0);

      if (cantRecibida <= 0 || precioUnit <= 0) {
        return res.status(400).json({
          mensaje: `Revisar producto ${d.producto}: la cantidad recibida y el precio costo deben ser mayores a 0.`,
        });
      }

      const subtotal = cantRecibida * precioUnit;
      totalCalculado += subtotal;

      detallesProcesados.push({
        producto: d.producto,
        cantidadRecibida: cantRecibida,
        precioUnitario: precioUnit,
        subtotal,
      });
    }

    const estadoFinalCompra = estado || "REGISTRADA";
    const codCompra = codigo.trim().toUpperCase();

    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO compras (
        id_compra,
        id_usuario,
        total_compra,
        estado
      ) VALUES (?, ?, ?, ?)`,
      [
        codCompra,
        idUsuario ? String(idUsuario).trim() : null,
        totalCalculado,
        estadoFinalCompra,
      ]
    );

    let contadorDetalle = 1;
    for (const det of detallesProcesados) {
      const idDetalle = `${codCompra}${String(contadorDetalle).padStart(
        5,
        "0"
      )}`.slice(0, 15);

      await connection.query(
        `INSERT INTO detalle_compra (
          id_detalle_compra,
          id_compra,
          id_producto,
          cantidad,
          precio_unitario,
          subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          idDetalle,
          codCompra,
          det.producto,
          det.cantidadRecibida,
          det.precioUnitario,
          det.subtotal,
        ]
      );

      if (estadoFinalCompra !== "CANCELADA" && estadoFinalCompra !== "ANULADA") {
        await connection.query(
          `UPDATE productos SET stock = stock + ? WHERE id_producto = ?`,
          [det.cantidadRecibida, det.producto]
        );

        await registrarMovimientoAuto(connection, {
          producto: det.producto,
          tipoMovimiento: "ENTRADA",
          cantidad: det.cantidadRecibida,
          motivo: `Compra ${codCompra}`,
          idUsuario,
        });
      }

      contadorDetalle++;
    }

    await connection.commit();

    res.status(201).json({
      mensaje: "Compra registrada correctamente y stock actualizado.",
      compra: {
        codigo: codCompra,
        idUsuario: idUsuario ? String(idUsuario).trim() : null,
        totalCompra: Number(totalCalculado),
        estado: estadoFinalCompra,
        detalles: detallesProcesados,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al registrar la compra:", error);
    res.status(500).json({
      mensaje: "Error al registrar la compra.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

app.put("/api/compras/:codigoOriginal", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigoOriginal } = req.params;
    const { codigo, estado, detalles } = req.body;
    const idUsuario =
      req.body.id_usuario ?? req.body.idUsuario ?? req.body.empleado ?? null;

    if (!codigo || !Array.isArray(detalles)) {
      return res.status(400).json({
        mensaje: "Faltan datos obligatorios.",
      });
    }

    const [compraAnterior] = await connection.query(
      `SELECT id_compra, estado FROM compras WHERE id_compra = ?`,
      [codigoOriginal]
    );

    if (compraAnterior.length === 0) {
      return res.status(404).json({
        mensaje: "La compra a modificar no existe.",
      });
    }

    const [detallesAnteriores] = await connection.query(
      `SELECT id_producto, cantidad FROM detalle_compra WHERE id_compra = ?`,
      [codigoOriginal]
    );

    const estadoAnterior = compraAnterior[0].estado;
    const estadoNuevo = estado || "REGISTRADA";
    const codCompra = codigo.trim().toUpperCase();

    await connection.beginTransaction();

    if (estadoAnterior !== "CANCELADA" && estadoAnterior !== "ANULADA") {
      for (const detAnt of detallesAnteriores) {
        await connection.query(
          `UPDATE productos SET stock = GREATEST(0, stock - ?) WHERE id_producto = ?`,
          [detAnt.cantidad, detAnt.id_producto]
        );

        await registrarMovimientoAuto(connection, {
          producto: detAnt.id_producto,
          tipoMovimiento: "SALIDA",
          cantidad: Number(detAnt.cantidad || 0),
          motivo: `Reversa compra ${codigoOriginal}`,
          idUsuario,
        });
      }
    }

    await connection.query(`DELETE FROM detalle_compra WHERE id_compra = ?`, [
      codigoOriginal,
    ]);

    let totalCalculado = 0;
    const nuevosDetalles = [];

    for (const d of detalles) {
      const cantRecibida = Number(d.cantidadRecibida ?? d.cantidad ?? 0);
      const precioUnit = Number(d.precioUnitario ?? 0);
      const subtotal = cantRecibida * precioUnit;
      totalCalculado += subtotal;

      nuevosDetalles.push({
        producto: d.producto,
        cantidadRecibida: cantRecibida,
        precioUnitario: precioUnit,
        subtotal,
      });
    }

    await connection.query(
      `UPDATE compras
       SET id_compra = ?, id_usuario = ?, total_compra = ?, estado = ?
       WHERE id_compra = ?`,
      [
        codCompra,
        idUsuario ? String(idUsuario).trim() : null,
        totalCalculado,
        estadoNuevo,
        codigoOriginal,
      ]
    );

    let contadorDetalle = 1;
    for (const det of nuevosDetalles) {
      const idDetalle = `${codCompra}${String(contadorDetalle).padStart(
        5,
        "0"
      )}`.slice(0, 15);

      await connection.query(
        `INSERT INTO detalle_compra (
          id_detalle_compra, id_compra, id_producto, cantidad, precio_unitario, subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          idDetalle,
          codCompra,
          det.producto,
          det.cantidadRecibida,
          det.precioUnitario,
          det.subtotal,
        ]
      );

      if (estadoNuevo !== "CANCELADA" && estadoNuevo !== "ANULADA") {
        await connection.query(
          `UPDATE productos SET stock = stock + ? WHERE id_producto = ?`,
          [det.cantidadRecibida, det.producto]
        );

        await registrarMovimientoAuto(connection, {
          producto: det.producto,
          tipoMovimiento: "ENTRADA",
          cantidad: det.cantidadRecibida,
          motivo: `Compra ${codCompra} (actualizada)`,
          idUsuario,
        });
      }

      contadorDetalle++;
    }

    await connection.commit();

    res.json({
      mensaje: "Compra actualizada correctamente y stock reajustado.",
      compra: {
        codigo: codCompra,
        idUsuario: idUsuario ? String(idUsuario).trim() : null,
        totalCompra: Number(totalCalculado),
        estado: estadoNuevo,
        detalles: nuevosDetalles,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al modificar la compra:", error);
    res.status(500).json({
      mensaje: "Error al actualizar la compra.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

app.put("/api/compras/:codigo/estado", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigo } = req.params;
    const { estado } = req.body;
    const idUsuario =
      req.body.id_usuario ?? req.body.idUsuario ?? req.body.empleado ?? null;

    const [compra] = await connection.query(
      `SELECT id_compra, estado FROM compras WHERE id_compra = ?`,
      [codigo]
    );

    if (compra.length === 0) {
      return res.status(404).json({ mensaje: "La compra no existe." });
    }

    const estadoAnterior = compra[0].estado;
    const nuevoEstado =
      estado || (estadoAnterior === "CANCELADA" ? "REGISTRADA" : "CANCELADA");

    const [detalles] = await connection.query(
      `SELECT id_producto, cantidad FROM detalle_compra WHERE id_compra = ?`,
      [codigo]
    );

    await connection.beginTransaction();

    if (nuevoEstado === "CANCELADA" && estadoAnterior !== "CANCELADA") {
      for (const d of detalles) {
        await connection.query(
          `UPDATE productos SET stock = GREATEST(0, stock - ?) WHERE id_producto = ?`,
          [d.cantidad, d.id_producto]
        );

        await registrarMovimientoAuto(connection, {
          producto: d.id_producto,
          tipoMovimiento: "SALIDA",
          cantidad: Number(d.cantidad || 0),
          motivo: `Cancelación compra ${codigo}`,
          idUsuario,
        });
      }
    } else if (nuevoEstado !== "CANCELADA" && estadoAnterior === "CANCELADA") {
      for (const d of detalles) {
        await connection.query(
          `UPDATE productos SET stock = stock + ? WHERE id_producto = ?`,
          [d.cantidad, d.id_producto]
        );

        await registrarMovimientoAuto(connection, {
          producto: d.id_producto,
          tipoMovimiento: "ENTRADA",
          cantidad: Number(d.cantidad || 0),
          motivo: `Reactivación compra ${codigo}`,
          idUsuario,
        });
      }
    }

    await connection.query(
      `UPDATE compras SET estado = ? WHERE id_compra = ?`,
      [nuevoEstado, codigo]
    );

    await connection.commit();

    res.json({
      mensaje: `El estado de la compra cambió a ${nuevoEstado}.`,
      estado: nuevoEstado,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al cambiar estado de la compra:", error);
    res.status(500).json({
      mensaje: "Error al actualizar el estado de la compra.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// =====================================================
// VENTAS DIRECTAS EN CAJA Y COMPROBANTES
// =====================================================

const extraerCorrelativoComprobante = (valor = "") => {
  const match = String(valor || "").match(/(\d+)\s*$/);
  return match ? Number(match[1]) : 0;
};

const extraerCorrelativoVenta = (valor = "") => {
  const match = String(valor || "").match(/(\d+)\s*$/);
  return match ? Number(match[1]) : 0;
};

const generarCodigoVentaServer = async (connection) => {
  const [filas] = await connection.query(
    `SELECT id_venta
     FROM ventas
     WHERE id_venta LIKE 'VTA%'
     FOR UPDATE`
  );

  const maxCorr = filas.reduce(
    (max, fila) => Math.max(max, extraerCorrelativoVenta(fila.id_venta)),
    0
  );
  return `VTA${String(maxCorr + 1).padStart(7, "0")}`; // VTA0000001 (10 chars)
};

const generarNumeroComprobanteServer = async (connection, tipoComp) => {
  const esFactura = String(tipoComp || "").toUpperCase() === "FACTURA";
  const [filas] = await connection.query(
    `SELECT numero_comprobante
     FROM comprobante
     WHERE UPPER(COALESCE(tipo_comprobante, 'TICKET')) = ?
     FOR UPDATE`,
    [esFactura ? "FACTURA" : "TICKET"]
  );

  const maxCorr = filas.reduce(
    (max, fila) =>
      Math.max(max, extraerCorrelativoComprobante(fila.numero_comprobante)),
    250
  );
  const siguiente = String(maxCorr + 1).padStart(7, "0");
  return esFactura ? `001-001-${siguiente}` : `TKT-${siguiente}`;
};

app.get("/api/ventas", async (req, res) => {
  try {
    const [ventas] = await db.query(`
      SELECT
        v.id_venta AS codigo,
        DATE_FORMAT(v.fecha_venta, '%d/%m/%Y %H:%i:%s') AS fechaVenta,
        v.id_cliente AS cliente,
        v.id_cliente AS rucCliente,
        CONCAT(cl.nombre, ' ', COALESCE(cl.apellido, '')) AS nombreCliente,
        COALESCE(cl.direccion, '') AS direccionCliente,
        v.id_usuario AS idUsuario,
        u.nombre AS nombreUsuario,
        COALESCE(v.forma_pago, 'EFECTIVO') AS formaPago,
        COALESCE(v.condicion_venta, 'CONTADO') AS condicionVenta,
        COALESCE(v.saldo_pendiente, 0) AS saldoPendiente,
        v.total_venta AS totalVenta,
        v.estado,
        cp.id_comprobante AS idComprobante,
        cp.tipo_comprobante AS tipoComprobante,
        cp.numero_comprobante AS numeroComprobante,
        DATE_FORMAT(cp.fecha_emision, '%d/%m/%Y %H:%i:%s') AS fechaEmision
      FROM ventas v
      INNER JOIN cliente cl ON cl.id_cliente = v.id_cliente
      LEFT JOIN usuarios_acceso u ON u.id_usuario = v.id_usuario
      LEFT JOIN comprobante cp ON cp.id_venta = v.id_venta
      ORDER BY v.fecha_venta DESC, v.id_venta DESC
    `);

    const ventasCompletas = [];

    for (const v of ventas) {
      const [detalles] = await db.query(
        `SELECT
          dv.id_detalle_venta AS idDetalle,
          dv.id_venta AS codigoVenta,
          dv.id_producto AS producto,
          p.nombre_producto AS nombreProducto,
          dv.cantidad AS cantidad,
          dv.precio_unitario AS precioUnitario,
          dv.subtotal AS subtotal
         FROM detalle_venta dv
         INNER JOIN productos p ON p.id_producto = dv.id_producto
         WHERE dv.id_venta = ?
         ORDER BY dv.id_detalle_venta`,
        [v.codigo]
      );

      ventasCompletas.push({
        ...v,
        totalVenta: Number(v.totalVenta || 0),
        saldoPendiente: Number(v.saldoPendiente || 0),
        detalles: detalles.map((d) => ({
          ...d,
          cantidad: Number(d.cantidad || 0),
          precioUnitario: Number(d.precioUnitario || 0),
          subtotal: Number(d.subtotal || 0),
        })),
      });
    }

    res.json(ventasCompletas);
  } catch (error) {
    console.error("Error al obtener ventas:", error);
    res.status(500).json({
      mensaje: "Error al obtener las ventas.",
      error: error.message,
    });
  }
});

app.post("/api/ventas", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const {
      codigo,
      cliente,
      tipoComprobante,
      numeroComprobante,
      formaPago,
      condicionVenta,
      detalles,
      nombreUsuario,
    } = req.body;
    const idUsuario =
      req.body.id_usuario ?? req.body.idUsuario ?? req.body.empleado ?? null;

    if (!cliente) {
      return res.status(400).json({
        mensaje: "El cliente es obligatorio.",
      });
    }

    const codigoSolicitado = codigo
      ? String(codigo).trim().toUpperCase()
      : "";

    if (codigoSolicitado && codigoSolicitado.length > 10) {
      return res.status(400).json({
        mensaje: "El código de venta debe tener como máximo 10 caracteres.",
      });
    }

    if (!Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({
        mensaje: "La venta debe tener al menos un producto.",
      });
    }

    const formaPagoLimpia = ["EFECTIVO", "TRANSFERENCIA", "TARJETA"].includes(
      String(formaPago || "EFECTIVO")
        .trim()
        .toUpperCase()
    )
      ? String(formaPago || "EFECTIVO")
          .trim()
          .toUpperCase()
      : "EFECTIVO";

    const condicionLimpia = ["CREDITO", "DEUDA"].includes(
      String(condicionVenta || "CONTADO")
        .trim()
        .toUpperCase()
    )
      ? "CREDITO"
      : "CONTADO";

    await connection.beginTransaction();

    const idClienteLimpio = String(cliente).trim();
    const [clienteRows] = await connection.query(
      `SELECT id_cliente FROM cliente WHERE id_cliente = ? LIMIT 1`,
      [idClienteLimpio]
    );
    if (clienteRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        mensaje: `El cliente "${idClienteLimpio}" no existe.`,
      });
    }

    let nombreUsuarioResuelto = nombreUsuario
      ? String(nombreUsuario).trim()
      : null;
    if (idUsuario) {
      const [usuarioRows] = await connection.query(
        `SELECT id_usuario, nombre FROM usuarios_acceso WHERE id_usuario = ? LIMIT 1`,
        [String(idUsuario).trim()]
      );
      if (usuarioRows.length === 0) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: "El usuario seleccionado no existe.",
        });
      }
      nombreUsuarioResuelto = usuarioRows[0].nombre || nombreUsuarioResuelto;
    }

    let totalCalculado = 0;
    const detallesValidados = [];

    for (const item of detalles) {
      const idProd = String(item.producto || "").trim();
      const cant = Number(item.cantidad || 0);

      if (!idProd || !Number.isInteger(cant) || cant <= 0) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `Cantidad inválida para el producto ${
            idProd || "desconocido"
          }.`,
        });
      }

      const [prodRows] = await connection.query(
        `SELECT id_producto, nombre_producto, precio_venta, stock, estado
         FROM productos
         WHERE id_producto = ?
         FOR UPDATE`,
        [idProd]
      );

      if (prodRows.length === 0) {
        await connection.rollback();
        return res
          .status(404)
          .json({ mensaje: `El producto "${idProd}" no existe.` });
      }

      const prod = prodRows[0];
      if (prod.estado === "No") {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `El producto "${prod.nombre_producto}" está inactivo.`,
        });
      }

      const stockActual = Number(prod.stock || 0);
      if (stockActual < cant) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${prod.nombre_producto}" (Disponible: ${stockActual}, Solicitado: ${cant}).`,
        });
      }

      const precioUnit =
        item.precioUnitario !== undefined && Number(item.precioUnitario) > 0
          ? Number(item.precioUnitario)
          : Number(prod.precio_venta || 0);

      if (precioUnit <= 0) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `El producto "${prod.nombre_producto}" no tiene un precio unitario válido.`,
        });
      }

      const subtotal = Number((cant * precioUnit).toFixed(2));
      totalCalculado = Number((totalCalculado + subtotal).toFixed(2));

      detallesValidados.push({
        producto: idProd,
        nombreProducto: prod.nombre_producto,
        cantidad: cant,
        precioUnitario: precioUnit,
        subtotal,
      });
    }

    // Asignar código de venta único dentro de la transacción
    let codVenta = codigoSolicitado || (await generarCodigoVentaServer(connection));
    const [ventaExistente] = await connection.query(
      `SELECT id_venta FROM ventas WHERE id_venta = ? FOR UPDATE`,
      [codVenta]
    );
    if (ventaExistente.length > 0) {
      codVenta = await generarCodigoVentaServer(connection);
      const [ventaReintento] = await connection.query(
        `SELECT id_venta FROM ventas WHERE id_venta = ? FOR UPDATE`,
        [codVenta]
      );
      if (ventaReintento.length > 0) {
        await connection.rollback();
        return res.status(409).json({
          mensaje: "No se pudo asignar un código de venta único.",
        });
      }
    }

    const estadoInicial =
      condicionLimpia === "CREDITO" ? "PENDIENTE" : "COMPLETADA";
    const saldoInicial = condicionLimpia === "CREDITO" ? totalCalculado : 0;

    await connection.query(
      `INSERT INTO ventas (
        id_venta,
        fecha_venta,
        id_cliente,
        id_usuario,
        forma_pago,
        condicion_venta,
        saldo_pendiente,
        total_venta,
        estado
      ) VALUES (?, NOW(), ?, ?, ?, ?, ?, ?, ?)`,
      [
        codVenta,
        idClienteLimpio,
        idUsuario ? String(idUsuario).trim() : null,
        formaPagoLimpia,
        condicionLimpia,
        saldoInicial,
        totalCalculado,
        estadoInicial,
      ]
    );

    let idxDet = 1;
    for (const det of detallesValidados) {
      const idDet = `${codVenta}${String(idxDet).padStart(4, "0")}`.slice(
        0,
        15
      );

      await connection.query(
        `INSERT INTO detalle_venta (
          id_detalle_venta,
          id_venta,
          id_producto,
          cantidad,
          precio_unitario,
          subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          idDet,
          codVenta,
          det.producto,
          det.cantidad,
          det.precioUnitario,
          det.subtotal,
        ]
      );

      await connection.query(
        `UPDATE productos SET stock = stock - ? WHERE id_producto = ?`,
        [det.cantidad, det.producto]
      );

      await registrarMovimientoAuto(connection, {
        producto: det.producto,
        tipoMovimiento: "SALIDA",
        cantidad: det.cantidad,
        motivo: `Venta ${codVenta}`,
        idUsuario,
      });

      idxDet++;
    }

    const tipoComp = String(tipoComprobante || "TICKET")
      .trim()
      .toUpperCase()
      .slice(0, 50);

    let numComp = String(numeroComprobante || "")
      .trim()
      .toUpperCase()
      .slice(0, 50);

    if (!numComp) {
      numComp = await generarNumeroComprobanteServer(connection, tipoComp);
    } else {
      const [compDup] = await connection.query(
        `SELECT id_comprobante
         FROM comprobante
         WHERE UPPER(numero_comprobante) = ?
         FOR UPDATE`,
        [numComp]
      );
      if (compDup.length > 0) {
        numComp = await generarNumeroComprobanteServer(connection, tipoComp);
      }
    }

    const idComp = `CMP${codVenta}`.slice(0, 15);

    await connection.query(
      `INSERT INTO comprobante (
        id_comprobante,
        id_venta,
        tipo_comprobante,
        numero_comprobante,
        fecha_emision,
        total
      ) VALUES (?, ?, ?, ?, NOW(), ?)`,
      [idComp, codVenta, tipoComp, numComp, totalCalculado]
    );

    await connection.commit();

    res.status(201).json({
      mensaje:
        condicionLimpia === "CREDITO"
          ? "Venta a crédito registrada, comprobante emitido y saldo pendiente asignado."
          : "Venta registrada, comprobante emitido y stock descontado.",
      venta: {
        codigo: codVenta,
        cliente: idClienteLimpio,
        idUsuario: idUsuario ? String(idUsuario).trim() : null,
        nombreUsuario: nombreUsuarioResuelto,
        formaPago: formaPagoLimpia,
        condicionVenta: condicionLimpia,
        saldoPendiente: saldoInicial,
        totalVenta: totalCalculado,
        estado: estadoInicial,
        idComprobante: idComp,
        tipoComprobante: tipoComp,
        numeroComprobante: numComp,
        detalles: detallesValidados,
      },
    });
  } catch (error) {
    await connection.rollback();
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje:
          "Ya existe un registro duplicado para la venta o el comprobante.",
      });
    }
    console.error("Error al registrar venta:", error);
    res.status(500).json({
      mensaje: "Error al registrar la venta.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

app.put("/api/ventas/:codigo/anular", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const codVenta = String(req.params.codigo).trim().toUpperCase();
    const idUsuario =
      req.body?.idUsuario ?? req.body?.id_usuario ?? req.body?.empleado ?? null;

    await connection.beginTransaction();

    const [ventas] = await connection.query(
      `SELECT id_venta, total_venta, estado
       FROM ventas
       WHERE id_venta = ?
       FOR UPDATE`,
      [codVenta]
    );

    if (ventas.length === 0) {
      await connection.rollback();
      return res.status(404).json({ mensaje: "La venta no existe." });
    }

    if (ventas[0].estado === "ANULADA") {
      await connection.rollback();
      return res
        .status(400)
        .json({ mensaje: "La venta ya se encuentra ANULADA." });
    }

    const [pagosRows] = await connection.query(
      `SELECT COUNT(*) AS totalPagos
       FROM pagos_cuenta_cliente
       WHERE id_venta = ?`,
      [codVenta]
    );

    if (Number(pagosRows[0]?.totalPagos || 0) > 0) {
      await connection.rollback();
      return res.status(400).json({
        mensaje:
          "No se puede anular una venta que ya tiene abonos registrados.",
      });
    }

    const [detalles] = await connection.query(
      `SELECT id_producto, cantidad FROM detalle_venta WHERE id_venta = ?`,
      [codVenta]
    );

    for (const det of detalles) {
      await connection.query(
        `UPDATE productos SET stock = stock + ? WHERE id_producto = ?`,
        [Number(det.cantidad || 0), det.id_producto]
      );

      await registrarMovimientoAuto(connection, {
        producto: det.id_producto,
        tipoMovimiento: "ENTRADA",
        cantidad: Number(det.cantidad || 0),
        motivo: `Anulación venta ${codVenta}`,
        idUsuario,
      });
    }

    await connection.query(
      `UPDATE ventas SET estado = 'ANULADA', saldo_pendiente = 0 WHERE id_venta = ?`,
      [codVenta]
    );

    await connection.commit();

    res.json({
      mensaje: "Venta anulada correctamente y stock reintegrado.",
      estado: "ANULADA",
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al anular venta:", error);
    res.status(500).json({
      mensaje: "Error al anular la venta.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// =====================================================
// CUENTAS POR COBRAR (DEUDAS Y ABONOS PARCIALES)
// =====================================================
app.get("/api/cuentas-cobrar", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        v.id_venta AS idVenta,
        DATE_FORMAT(v.fecha_venta, '%d/%m/%Y %H:%i') AS fechaVenta,
        v.id_cliente AS idCliente,
        CONCAT(cl.nombre, ' ', COALESCE(cl.apellido, '')) AS nombreCliente,
        COALESCE(cl.telefono, '') AS telefonoCliente,
        v.total_venta AS totalVenta,
        COALESCE(v.saldo_pendiente, 0) AS saldoPendiente,
        (v.total_venta - COALESCE(v.saldo_pendiente, 0)) AS totalAbonado,
        COALESCE(v.condicion_venta, 'CONTADO') AS condicionVenta,
        v.estado,
        cp.tipo_comprobante AS tipoComprobante,
        cp.numero_comprobante AS numeroComprobante
      FROM ventas v
      INNER JOIN cliente cl ON cl.id_cliente = v.id_cliente
      LEFT JOIN comprobante cp ON cp.id_venta = v.id_venta
      WHERE v.condicion_venta = 'CREDITO'
        AND v.estado <> 'ANULADA'
      ORDER BY v.saldo_pendiente DESC, v.fecha_venta DESC
    `);

    const [pagos] = await db.query(`
      SELECT
        id_pago AS idPago,
        id_venta AS idVenta,
        id_cliente AS idCliente,
        monto,
        forma_pago AS formaPago,
        DATE_FORMAT(fecha_pago, '%d/%m/%Y %H:%i') AS fechaPago,
        COALESCE(nombre_usuario, id_usuario, 'Sistema') AS cobradoPor,
        COALESCE(observacion, '') AS observacion
      FROM pagos_cuenta_cliente
      ORDER BY fecha_pago DESC
    `);

    const pagosPorVenta = pagos.reduce((acc, p) => {
      if (!acc[p.idVenta]) acc[p.idVenta] = [];
      acc[p.idVenta].push({ ...p, monto: Number(p.monto || 0) });
      return acc;
    }, {});

    res.json(
      filas.map((f) => ({
        ...f,
        totalVenta: Number(f.totalVenta || 0),
        saldoPendiente: Number(f.saldoPendiente || 0),
        totalAbonado: Number(f.totalAbonado || 0),
        pagos: pagosPorVenta[f.idVenta] || [],
      }))
    );
  } catch (error) {
    console.error("Error al obtener cuentas por cobrar:", error);
    res.status(500).json({ mensaje: "Error al obtener cuentas por cobrar." });
  }
});

app.post("/api/cuentas-cobrar/:idVenta/pagos", async (req, res) => {
  const connection = await db.getConnection();
  try {
    const idVenta = String(req.params.idVenta || "").trim().toUpperCase();
    const monto = Number(req.body.monto || 0);
    const formaPago = ["EFECTIVO", "TRANSFERENCIA", "TARJETA"].includes(
      String(req.body.formaPago || "EFECTIVO").toUpperCase()
    )
      ? String(req.body.formaPago || "EFECTIVO").toUpperCase()
      : "EFECTIVO";
    const idUsuario = req.body.idUsuario
      ? String(req.body.idUsuario).trim()
      : null;
    const nombreUsuario = req.body.nombreUsuario
      ? String(req.body.nombreUsuario).trim()
      : null;
    const observacion = req.body.observacion
      ? String(req.body.observacion).trim().slice(0, 255)
      : null;

    if (!Number.isFinite(monto) || monto <= 0) {
      return res
        .status(400)
        .json({ mensaje: "El monto del abono debe ser mayor a 0." });
    }

    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT id_venta, id_cliente, saldo_pendiente, estado
       FROM ventas
       WHERE id_venta = ?
       FOR UPDATE`,
      [idVenta]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ mensaje: "La venta no existe." });
    }

    const venta = rows[0];
    if (venta.estado === "ANULADA") {
      await connection.rollback();
      return res
        .status(400)
        .json({ mensaje: "No se puede cobrar una venta anulada." });
    }

    const saldoActual = Number(venta.saldo_pendiente || 0);
    if (saldoActual <= 0) {
      await connection.rollback();
      return res
        .status(400)
        .json({ mensaje: "Esta venta ya no tiene saldo pendiente." });
    }

    if (monto > saldoActual) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: `El abono (${monto}) supera el saldo pendiente (${saldoActual}).`,
      });
    }

    const nuevoSaldo = Number((saldoActual - monto).toFixed(2));
    const nuevoEstado = nuevoSaldo === 0 ? "COMPLETADA" : "PARCIAL";
    const idPago = `PAG${Date.now().toString().slice(-12)}`.slice(0, 25);

    await connection.query(
      `INSERT INTO pagos_cuenta_cliente
        (id_pago, id_venta, id_cliente, monto, forma_pago, fecha_pago, id_usuario, nombre_usuario, observacion)
       VALUES (?, ?, ?, ?, ?, NOW(), ?, ?, ?)`,
      [
        idPago,
        idVenta,
        venta.id_cliente,
        monto,
        formaPago,
        idUsuario,
        nombreUsuario,
        observacion,
      ]
    );

    await connection.query(
      `UPDATE ventas
       SET saldo_pendiente = ?, estado = ?
       WHERE id_venta = ?`,
      [nuevoSaldo, nuevoEstado, idVenta]
    );

    await connection.commit();
    res.status(201).json({
      mensaje:
        nuevoSaldo === 0
          ? "Deuda cancelada por completo."
          : "Abono parcial registrado correctamente.",
      saldoPendiente: nuevoSaldo,
      estado: nuevoEstado,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al registrar abono:", error);
    res.status(500).json({ mensaje: "Error al registrar el abono." });
  } finally {
    connection.release();
  }
});

// =====================================================
// INICIO DEL SERVIDOR
// =====================================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`oikoma tu servidor bro, en http://localhost:${PORT}`);
});