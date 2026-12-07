const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());


// =====================================================
// RUTA PRINCIPAL
// =====================================================

app.get("/", (req, res) => {
    res.json({
        mensaje: "Backend SGCL funcionando correctamente"
    });
});


// =====================================================
// PRUEBA DE CONEXIÓN CON MYSQL
// =====================================================

app.get("/api/prueba-db", async (req, res) => {
    try {

        const [resultado] = await db.query(
            "SELECT 1 AS conectado"
        );

        res.json({
            mensaje: "Conexión con MySQL exitosa",
            resultado
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al conectar con MySQL",
            error: error.message
        });
    }
});


// =====================================================
// REGIONES
// =====================================================


// =====================================================
// OBTENER REGIONES
// =====================================================

app.get("/api/regiones", async (req, res) => {
    try {

        const [regiones] = await db.query(`
            SELECT
                id_region AS codigo,
                nombre_region AS nombre,
                estado
            FROM Regiones
            ORDER BY id_region
        `);

        res.status(200).json(regiones);

    } catch (error) {

        console.error(
            "Error al obtener regiones:",
            error
        );

        res.status(500).json({
            mensaje: "Error al obtener las regiones."
        });
    }
});


// =====================================================
// GUARDAR REGIÓN
// =====================================================

app.post("/api/regiones", async (req, res) => {
    try {

        const {
            codigo,
            nombre,
            estado
        } = req.body;

        if (!codigo || !nombre) {
            return res.status(400).json({
                mensaje:
                    "El código y el nombre son obligatorios."
            });
        }

        const [existe] = await db.query(
            `
            SELECT id_region
            FROM Regiones
            WHERE id_region = ?
            `,
            [codigo]
        );

        if (existe.length > 0) {
            return res.status(400).json({
                mensaje:
                    `El código de región "${codigo}" ya existe.`
            });
        }

        const estadoFinal =
            estado === "No"
                ? "No"
                : "Sí";

        await db.query(
            `
            INSERT INTO Regiones
            (
                id_region,
                nombre_region,
                estado
            )
            VALUES (?, ?, ?)
            `,
            [
                codigo,
                nombre,
                estadoFinal
            ]
        );

        res.status(201).json({
            mensaje:
                "Región guardada correctamente.",

            region: {
                codigo: codigo,
                nombre: nombre,
                estado: estadoFinal
            }
        });

    } catch (error) {

        console.error(
            "Error al guardar región:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al guardar la región."
        });
    }
});


// =====================================================
// ACTIVAR / DESACTIVAR REGIÓN
// IMPORTANTE: ESTA RUTA VA ANTES DE /:codigo
// =====================================================

app.put(
    "/api/regiones/:codigo/estado",
    async (req, res) => {

        try {

            const { codigo } = req.params;
            const { estado } = req.body;

            console.log(
                "Cambiando estado de región:",
                codigo,
                estado
            );

            if (
                estado !== "Sí" &&
                estado !== "No"
            ) {

                return res.status(400).json({
                    mensaje:
                        "El estado debe ser Sí o No."
                });
            }

            const [resultado] = await db.query(
                `
                UPDATE Regiones
                SET estado = ?
                WHERE id_region = ?
                `,
                [
                    estado,
                    codigo
                ]
            );

            if (resultado.affectedRows === 0) {

                return res.status(404).json({
                    mensaje:
                        "La región no existe."
                });
            }

            res.status(200).json({
                mensaje:
                    estado === "Sí"
                        ? "Región activada correctamente."
                        : "Región desactivada correctamente.",

                estado: estado
            });

        } catch (error) {

            console.error(
                "Error al cambiar estado de región:",
                error
            );

            res.status(500).json({
                mensaje:
                    "Error al cambiar el estado de la región."
            });
        }
    }
);


// =====================================================
// EDITAR REGIÓN
// =====================================================

app.put(
    "/api/regiones/:codigoOriginal",
    async (req, res) => {

        try {

            const {
                codigoOriginal
            } = req.params;

            const {
                codigo,
                nombre
            } = req.body;

            if (!codigo || !nombre) {

                return res.status(400).json({
                    mensaje:
                        "El código y el nombre son obligatorios."
                });
            }

            // Buscar región original
            const [regionExistente] =
                await db.query(
                    `
                    SELECT
                        id_region,
                        nombre_region,
                        estado
                    FROM Regiones
                    WHERE id_region = ?
                    `,
                    [codigoOriginal]
                );

            if (regionExistente.length === 0) {

                return res.status(404).json({
                    mensaje:
                        "La región que desea modificar no existe."
                });
            }

            // Si cambió el código,
            // verificar que el nuevo no exista
            if (codigo !== codigoOriginal) {

                const [codigoExiste] =
                    await db.query(
                        `
                        SELECT id_region
                        FROM Regiones
                        WHERE id_region = ?
                        `,
                        [codigo]
                    );

                if (codigoExiste.length > 0) {

                    return res.status(400).json({
                        mensaje:
                            `El código de región "${codigo}" ya existe.`
                    });
                }
            }

            // Guardar modificación
            await db.query(
                `
                UPDATE Regiones
                SET
                    id_region = ?,
                    nombre_region = ?
                WHERE id_region = ?
                `,
                [
                    codigo,
                    nombre,
                    codigoOriginal
                ]
            );

            // Mantener el estado actual
            const estadoActual =
                regionExistente[0].estado || "Sí";

            res.status(200).json({
                mensaje:
                    "Región modificada correctamente.",

                region: {
                    codigo: codigo,
                    nombre: nombre,
                    estado: estadoActual
                }
            });

        } catch (error) {

            console.error(
                "Error al modificar región:",
                error
            );

            res.status(500).json({
                mensaje:
                    "Error al modificar la región."
            });
        }
    }
);

// =====================================================
// DEPARTAMENTOS
// =====================================================

// OBTENER
app.get("/api/departamentos", async (req, res) => {

    try {

        const [departamentos] = await db.query(`
            SELECT
                d.id_departamento AS codigo,
                d.nombre_departamento AS nombre,
                d.id_region AS region,
                d.estado AS estado
            FROM Departamentos d
            ORDER BY d.id_departamento
        `);

        res.json(departamentos);

    } catch (error) {

        console.error(
            "Error al obtener departamentos:",
            error
        );

        res.status(500).json({
            mensaje: "Error al obtener los departamentos.",
            error: error.message
        });
    }
});


// INSERTAR
app.post("/api/departamentos", async (req, res) => {

    try {

        const {
            codigo,
            nombre,
            region,
            estado
        } = req.body;

        if (!codigo || !nombre || !region) {

            return res.status(400).json({
                mensaje:
                    "Código, nombre y región son obligatorios."
            });
        }

        const [existe] = await db.query(
            `
            SELECT id_departamento
            FROM Departamentos
            WHERE id_departamento = ?
            `,
            [codigo]
        );

        if (existe.length > 0) {

            return res.status(409).json({
                mensaje:
                    `El código de departamento "${codigo}" ya existe.`
            });
        }

        const estadoFinal =
            estado === "No"
                ? "No"
                : "Sí";

        await db.query(
            `
            INSERT INTO Departamentos
            (
                id_departamento,
                nombre_departamento,
                id_region,
                estado
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                codigo,
                nombre,
                region,
                estadoFinal
            ]
        );

        res.status(201).json({
            mensaje:
                "Departamento guardado correctamente.",

            departamento: {
                codigo,
                nombre,
                region,
                estado: estadoFinal
            }
        });

    } catch (error) {

        console.error(
            "Error al guardar departamento:",
            error
        );

        if (
            error.code ===
            "ER_NO_REFERENCED_ROW_2"
        ) {

            return res.status(400).json({
                mensaje:
                    "La región seleccionada no existe."
            });
        }

        res.status(500).json({
            mensaje:
                "Error al guardar el departamento."
        });
    }
});


// =====================================================
// ACTIVAR / DESACTIVAR DEPARTAMENTO
// IMPORTANTE: ESTA RUTA VA ANTES DE /:codigo
// =====================================================

app.put(
    "/api/departamentos/:codigo/estado",
    async (req, res) => {

        try {

            const { codigo } = req.params;
            const { estado } = req.body;

            console.log(
                "Cambiando estado de departamento:",
                codigo,
                estado
            );

            if (
                estado !== "Sí" &&
                estado !== "No"
            ) {

                return res.status(400).json({
                    mensaje:
                        "El estado debe ser Sí o No."
                });
            }

            const [resultado] = await db.query(
                `
                UPDATE Departamentos
                SET estado = ?
                WHERE id_departamento = ?
                `,
                [
                    estado,
                    codigo
                ]
            );

            if (resultado.affectedRows === 0) {

                return res.status(404).json({
                    mensaje:
                        "El departamento no existe."
                });
            }

            res.status(200).json({
                mensaje:
                    estado === "Sí"
                        ? "Departamento activado correctamente."
                        : "Departamento desactivado correctamente.",

                estado
            });

        } catch (error) {

            console.error(
                "Error al cambiar estado de departamento:",
                error
            );

            res.status(500).json({
                mensaje:
                    "Error al cambiar el estado del departamento."
            });
        }
    }
);


// =====================================================
// ACTUALIZAR
// =====================================================

app.put(
    "/api/departamentos/:codigoOriginal",
    async (req, res) => {

        try {

            const {
                codigoOriginal
            } = req.params;

            const {
                codigo,
                nombre,
                region,
                estado
            } = req.body;

            if (
                !codigo ||
                !nombre ||
                !region
            ) {

                return res.status(400).json({
                    mensaje:
                        "Código, nombre y región son obligatorios."
                });
            }

            const [departamentoExistente] =
                await db.query(
                    `
                    SELECT
                        id_departamento,
                        nombre_departamento,
                        id_region,
                        estado
                    FROM Departamentos
                    WHERE id_departamento = ?
                    `,
                    [codigoOriginal]
                );

            if (
                departamentoExistente.length === 0
            ) {

                return res.status(404).json({
                    mensaje:
                        "El departamento que desea modificar no existe."
                });
            }

            // Verificar código si cambió
            if (
                codigo !== codigoOriginal
            ) {

                const [codigoExiste] =
                    await db.query(
                        `
                        SELECT id_departamento
                        FROM Departamentos
                        WHERE id_departamento = ?
                        `,
                        [codigo]
                    );

                if (codigoExiste.length > 0) {

                    return res.status(400).json({
                        mensaje:
                            `El código de departamento "${codigo}" ya existe.`
                    });
                }
            }

            // Verificar estado
            const estadoFinal =
                estado === "No"
                    ? "No"
                    : "Sí";

            await db.query(
                `
                UPDATE Departamentos
                SET
                    id_departamento = ?,
                    nombre_departamento = ?,
                    id_region = ?,
                    estado = ?
                WHERE id_departamento = ?
                `,
                [
                    codigo,
                    nombre,
                    region,
                    estadoFinal,
                    codigoOriginal
                ]
            );

            res.status(200).json({
                mensaje:
                    "Departamento modificado correctamente.",

                departamento: {
                    codigo,
                    nombre,
                    region,
                    estado: estadoFinal
                }
            });

        } catch (error) {

            console.error(
                "Error al modificar departamento:",
                error
            );

            if (
                error.code ===
                "ER_NO_REFERENCED_ROW_2"
            ) {

                return res.status(400).json({
                    mensaje:
                        "La región seleccionada no existe."
                });
            }

            res.status(500).json({
                mensaje:
                    "Error al modificar el departamento."
            });
        }
    }
);


// ==========================================
// DISTRITOS
// ==========================================

app.get("/api/distritos", async (req, res) => {
    try {
        const [distritos] = await db.query(`
            SELECT
                d.id_distrito AS codigo,
                d.nombre_distrito AS nombre,
                d.id_departamento AS departamento,
                d.estado AS estado
            FROM Distritos d
            ORDER BY d.id_distrito
        `);

        res.json(distritos);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los distritos.",
            error: error.message
        });
    }
});


// ==========================================
// GUARDAR DISTRITO
// ==========================================

app.post("/api/distritos", async (req, res) => {
    try {
        const {
            codigo,
            nombre,
            departamento,
            estado
        } = req.body;

        if (
            !codigo ||
            !nombre ||
            !departamento ||
            !estado
        ) {
            return res.status(400).json({
                mensaje:
                    "Código, nombre, departamento y estado son obligatorios."
            });
        }

        await db.query(`
            INSERT INTO Distritos
            (
                id_distrito,
                nombre_distrito,
                id_departamento,
                estado
            )
            VALUES (?, ?, ?, ?)
        `, [
            codigo,
            nombre,
            departamento,
            estado
        ]);

        res.status(201).json({
            mensaje:
                "Distrito guardado correctamente.",
            distrito: {
                codigo,
                nombre,
                departamento,
                estado
            }
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje:
                    "El código de distrito ya existe."
            });
        }

        if (
            error.code ===
            "ER_NO_REFERENCED_ROW_2"
        ) {
            return res.status(400).json({
                mensaje:
                    "El departamento seleccionado no existe."
            });
        }

        res.status(500).json({
            mensaje:
                "Error al guardar el distrito.",
            error: error.message
        });
    }
});


// ==========================================
// ACTIVAR / DESACTIVAR DISTRITO
// IMPORTANTE: ESTA RUTA VA ANTES DEL PUT GENERAL
// ==========================================

app.put(
    "/api/distritos/:codigo/estado",
    async (req, res) => {
        try {
            const codigo = req.params.codigo;
            const { estado } = req.body;

            if (
                estado !== "Sí" &&
                estado !== "No"
            ) {
                return res.status(400).json({
                    mensaje:
                        "El estado debe ser Sí o No."
                });
            }

            const [resultado] =
                await db.query(`
                    UPDATE Distritos
                    SET estado = ?
                    WHERE id_distrito = ?
                `, [
                    estado,
                    codigo
                ]);

            if (
                resultado.affectedRows === 0
            ) {
                return res.status(404).json({
                    mensaje:
                        "Distrito no encontrado."
                });
            }

            res.json({
                mensaje:
                    estado === "Sí"
                        ? "Distrito activado correctamente."
                        : "Distrito desactivado correctamente.",
                estado
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                mensaje:
                    "Error al cambiar el estado del distrito.",
                error: error.message
            });
        }
    }
);


// ==========================================
// MODIFICAR DISTRITO
// ==========================================

app.put(
    "/api/distritos/:codigoOriginal",
    async (req, res) => {
        try {
            const codigoOriginal =
                req.params.codigoOriginal;

            const {
                codigo,
                nombre,
                departamento
            } = req.body;

            if (
                !codigo ||
                !nombre ||
                !departamento
            ) {
                return res.status(400).json({
                    mensaje:
                        "Código, nombre y departamento son obligatorios."
                });
            }

            // Buscar distrito original
            const [distritos] =
                await db.query(`
                    SELECT
                        id_distrito,
                        nombre_distrito,
                        id_departamento,
                        estado
                    FROM Distritos
                    WHERE id_distrito = ?
                `, [
                    codigoOriginal
                ]);

            if (distritos.length === 0) {
                return res.status(404).json({
                    mensaje:
                        "Distrito no encontrado."
                });
            }

            const distritoActual =
                distritos[0];

            // Si se cambió el código,
            // verificar que el nuevo no exista
            if (
                codigo !== codigoOriginal
            ) {
                const [existente] =
                    await db.query(`
                        SELECT id_distrito
                        FROM Distritos
                        WHERE id_distrito = ?
                    `, [
                        codigo
                    ]);

                if (existente.length > 0) {
                    return res.status(409).json({
                        mensaje:
                            "El nuevo código de distrito ya existe."
                    });
                }
            }

            // Verificar departamento
            const [departamentoExiste] =
                await db.query(`
                    SELECT id_departamento
                    FROM Departamentos
                    WHERE id_departamento = ?
                `, [
                    departamento
                ]);

            if (
                departamentoExiste.length === 0
            ) {
                return res.status(400).json({
                    mensaje:
                        "El departamento seleccionado no existe."
                });
            }

            // Actualizar
            const [resultado] =
                await db.query(`
                    UPDATE Distritos
                    SET
                        id_distrito = ?,
                        nombre_distrito = ?,
                        id_departamento = ?
                    WHERE id_distrito = ?
                `, [
                    codigo,
                    nombre,
                    departamento,
                    codigoOriginal
                ]);

            if (
                resultado.affectedRows === 0
            ) {
                return res.status(404).json({
                    mensaje:
                        "Distrito no encontrado."
                });
            }

            res.json({
                mensaje:
                    "Distrito modificado correctamente.",
                distrito: {
                    codigo,
                    nombre,
                    departamento,
                    estado:
                        distritoActual.estado || "Sí"
                }
            });

        } catch (error) {
            console.error(error);

            if (
                error.code ===
                "ER_ROW_IS_REFERENCED_2"
            ) {
                return res.status(409).json({
                    mensaje:
                        "No se puede cambiar el código porque el distrito está siendo utilizado por otros registros."
                });
            }

            res.status(500).json({
                mensaje:
                    "Error al modificar el distrito.",
                error: error.message
            });
        }
    }
);
// ==========================================
// OBTENER EMPRESAS
// ==========================================
app.get("/api/empresas", async (req, res) => {
    try {
        const [empresas] = await db.query(`
            SELECT
                e.id_empresa AS codigo,
                e.nombre_empresa AS nombre,
                e.ruc AS ruc,
                e.direccion AS direccion,
                e.telefono AS telefono,
                e.correo AS correo,
                e.id_distrito AS distrito,
                e.estado AS estado
            FROM Empresa e
            ORDER BY e.id_empresa
        `);

        res.json(empresas);
    } catch (error) {
        console.error("Error al obtener empresas:", error);
        res.status(500).json({
            mensaje: "Error al obtener las empresas.",
            error: error.message
        });
    }
});

// ==========================================
// GUARDAR EMPRESA
// ==========================================
app.post("/api/empresas", async (req, res) => {
    try {
        const {
            codigo,
            nombre,
            ruc,
            direccion,
            telefono,
            correo,
            distrito,
            estado
        } = req.body;

        if (
            !codigo ||
            !nombre ||
            !ruc ||
            !direccion ||
            !telefono ||
            !correo ||
            !distrito ||
            !estado
        ) {
            return res.status(400).json({
                mensaje: "Todos los campos de la empresa son obligatorios."
            });
        }

        await db.query(`
            INSERT INTO Empresa
            (
                id_empresa,
                nombre_empresa,
                ruc,
                direccion,
                telefono,
                correo,
                id_distrito,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            codigo,
            nombre,
            ruc,
            direccion,
            telefono,
            correo,
            distrito,
            estado
        ]);

        res.status(201).json({
            mensaje: "Empresa registrada correctamente.",
            empresa: {
                codigo,
                nombre,
                ruc,
                direccion,
                telefono,
                correo,
                distrito,
                estado
            }
        });

    } catch (error) {
        console.error("Error al guardar empresa:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: `El código de empresa "${req.body.codigo}" ya existe.`
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_NO_REFERENCED_ROW") {
            return res.status(400).json({
                mensaje: "El distrito seleccionado no existe en la base de datos."
            });
        }

        res.status(500).json({
            mensaje: "Error al guardar la empresa.",
            error: error.message
        });
    }
});

// ==========================================
// ACTIVAR / DESACTIVAR EMPRESA
// ==========================================
app.put("/api/empresas/:codigo/estado", async (req, res) => {
    try {
        const { codigo } = req.params;
        const { estado } = req.body;

        if (estado !== "Sí" && estado !== "No") {
            return res.status(400).json({
                mensaje: "El estado debe ser 'Sí' o 'No'."
            });
        }

        const [resultado] = await db.query(`
            UPDATE Empresa
            SET estado = ?
            WHERE id_empresa = ?
        `, [estado, codigo]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Empresa no encontrada."
            });
        }

        res.json({
            mensaje: estado === "Sí"
                ? "Empresa activada correctamente."
                : "Empresa desactivada correctamente.",
            estado
        });

    } catch (error) {
        console.error("Error al cambiar estado:", error);
        res.status(500).json({
            mensaje: "Error al cambiar el estado de la empresa.",
            error: error.message
        });
    }
});

// ==========================================
// MODIFICAR EMPRESA
// ==========================================
app.put("/api/empresas/:codigoOriginal", async (req, res) => {
    try {
        const { codigoOriginal } = req.params;
        const {
            codigo,
            nombre,
            ruc,
            direccion,
            telefono,
            correo,
            distrito
        } = req.body;

        if (
            !codigo ||
            !nombre ||
            !ruc ||
            !direccion ||
            !telefono ||
            !correo ||
            !distrito
        ) {
            return res.status(400).json({
                mensaje: "Todos los campos de la empresa son obligatorios."
            });
        }

        // Buscar empresa original
        const [empresasEncontradas] = await db.query(`
            SELECT id_empresa, estado
            FROM Empresa
            WHERE id_empresa = ?
        `, [codigoOriginal]);

        if (empresasEncontradas.length === 0) {
            return res.status(404).json({
                mensaje: "Empresa no encontrada."
            });
        }

        const empresaActual = empresasEncontradas[0];

        // Verificar si se cambia el código y si ya existe
        if (codigo !== codigoOriginal) {
            const [existente] = await db.query(`
                SELECT id_empresa
                FROM Empresa
                WHERE id_empresa = ?
            `, [codigo]);

            if (existente.length > 0) {
                return res.status(409).json({
                    mensaje: `El nuevo código "${codigo}" ya se encuentra registrado.`
                });
            }
        }

        // Verificar existencia de distrito (Usando nombre de tabla en singular: Distrito)
        const [distritoExiste] = await db.query(`
            SELECT id_distrito
            FROM Distritos
            WHERE id_distrito = ?
        `, [distrito]);

        if (distritoExiste.length === 0) {
            return res.status(400).json({
                mensaje: "El distrito seleccionado no existe."
            });
        }

        // Actualizar empresa
        const [resultado] = await db.query(`
            UPDATE Empresa
            SET
                id_empresa = ?,
                nombre_empresa = ?,
                ruc = ?,
                direccion = ?,
                telefono = ?,
                correo = ?,
                id_distrito = ?
            WHERE id_empresa = ?
        `, [
            codigo,
            nombre,
            ruc,
            direccion,
            telefono,
            correo,
            distrito,
            codigoOriginal
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Empresa no encontrada para actualizar."
            });
        }

        res.json({
            mensaje: "Datos de la empresa actualizados correctamente.",
            empresa: {
                codigo,
                nombre,
                ruc,
                direccion,
                telefono,
                correo,
                distrito,
                estado: empresaActual.estado || "Sí"
            }
        });

    } catch (error) {
        console.error("Error al actualizar empresa:", error);

        if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
            return res.status(409).json({
                mensaje: "No se puede cambiar el código de la empresa porque está en uso por otros registros."
            });
        }

        res.status(500).json({
            mensaje: "Error al actualizar la empresa.",
            error: error.message
        });
    }
});

// =====================================================
// ÁREAS
// =====================================================

// =====================================================
// ÁREAS
// =====================================================

// OBTENER TODAS LAS ÁREAS
app.get("/api/areas", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        a.id_area AS codigo,
        a.nombre_area AS nombre,
        a.id_empresa AS empresa,
        a.estado AS estado
      FROM Area a
      ORDER BY a.id_area
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener áreas:", error);
    res.status(500).json({
      mensaje: "Error al obtener las áreas.",
      error: error.message
    });
  }
});

// REGISTRAR NUEVA ÁREA
app.post("/api/areas", async (req, res) => {
  try {
    const { codigo, nombre, empresa, estado } = req.body;

    if (!codigo || !nombre || !empresa) {
      return res.status(400).json({
        mensaje: "El código, nombre y empresa son obligatorios."
      });
    }

    // Verificar código duplicado
    const [existente] = await db.query(
      `SELECT id_area FROM Area WHERE id_area = ?`,
      [codigo]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de área "${codigo}" ya existe.`
      });
    }

    // Verificar que la empresa exista
    const [empresaExiste] = await db.query(
      `SELECT id_empresa FROM Empresa WHERE id_empresa = ?`,
      [empresa]
    );

    if (empresaExiste.length === 0) {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe en la base de datos."
      });
    }

    const estadoFinal = estado || "Sí";

    await db.query(
      `INSERT INTO Area (id_area, nombre_area, id_empresa, estado)
       VALUES (?, ?, ?, ?)`,
      [codigo, nombre, empresa, estadoFinal]
    );

    res.status(201).json({
      mensaje: "Área registrada correctamente.",
      area: {
        codigo,
        nombre,
        empresa,
        estado: estadoFinal
      }
    });

  } catch (error) {
    console.error("Error al registrar área:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de área "${req.body.codigo}" ya existe.`
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_NO_REFERENCED_ROW") {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe en la base de datos."
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el área.",
      error: error.message
    });
  }
});

// ACTIVAR / DESACTIVAR ÁREA
// IMPORTANTE: esta ruta debe ir antes del PUT general
app.put("/api/areas/:codigo/estado", async (req, res) => {
  try {
    const { codigo } = req.params;
    const { estado } = req.body;

    if (estado !== "Sí" && estado !== "No") {
      return res.status(400).json({
        mensaje: "El estado debe ser 'Sí' o 'No'."
      });
    }

    const [resultado] = await db.query(
      `UPDATE Area SET estado = ? WHERE id_area = ?`,
      [estado, codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Área no encontrada."
      });
    }

    res.json({
      mensaje: estado === "Sí"
        ? "Área activada correctamente."
        : "Área desactivada correctamente.",
      estado
    });

  } catch (error) {
    console.error("Error al cambiar estado del área:", error);
    res.status(500).json({
      mensaje: "Error al cambiar el estado del área.",
      error: error.message
    });
  }
});

// MODIFICAR ÁREA
app.put("/api/areas/:codigoOriginal", async (req, res) => {
  try {
    const { codigoOriginal } = req.params;
    const { codigo, nombre, empresa } = req.body;

    if (!codigo || !nombre || !empresa) {
      return res.status(400).json({
        mensaje: "El código, nombre y empresa son obligatorios."
      });
    }

    // Verificar área original
    const [areaActual] = await db.query(
      `SELECT id_area, estado FROM Area WHERE id_area = ?`,
      [codigoOriginal]
    );

    if (areaActual.length === 0) {
      return res.status(404).json({
        mensaje: "Área no encontrada."
      });
    }

    const estadoActual = areaActual[0].estado || "Sí";

    // Verificar si se cambia el código y si el nuevo código ya existe
    if (codigo !== codigoOriginal) {
      const [existente] = await db.query(
        `SELECT id_area FROM Area WHERE id_area = ?`,
        [codigo]
      );

      if (existente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de área "${codigo}" ya existe.`
        });
      }
    }

    // Verificar que la empresa exista
    const [empresaExiste] = await db.query(
      `SELECT id_empresa FROM Empresa WHERE id_empresa = ?`,
      [empresa]
    );

    if (empresaExiste.length === 0) {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe en la base de datos."
      });
    }

    const [resultado] = await db.query(
      `UPDATE Area
       SET
         id_area = ?,
         nombre_area = ?,
         id_empresa = ?
       WHERE id_area = ?`,
      [codigo, nombre, empresa, codigoOriginal]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Área no encontrada para actualizar."
      });
    }

    res.json({
      mensaje: "Datos del área actualizados correctamente.",
      area: {
        codigo,
        nombre,
        empresa,
        estado: estadoActual
      }
    });

  } catch (error) {
    console.error("Error al modificar área:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de área "${req.body.codigo}" ya existe.`
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_NO_REFERENCED_ROW") {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe en la base de datos."
      });
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
      return res.status(409).json({
        mensaje: "No se puede cambiar el código del área porque existen registros relacionados."
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar el área.",
      error: error.message
    });
  }
});


// =====================================================
// ROLES
// =====================================================
// =====================================================
// ROLES
// =====================================================

// OBTENER TODOS LOS ROLES
app.get("/api/roles", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        r.id_rol AS codigo,
        r.nombre_rol AS nombre,
        r.descripcion AS descripcion
      FROM Roles r
      ORDER BY r.id_rol
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener roles:", error);
    res.status(500).json({
      mensaje: "Error al obtener los roles.",
      error: error.message
    });
  }
});

// REGISTRAR NUEVO ROL
app.post("/api/roles", async (req, res) => {
  try {
    const { codigo, nombre, descripcion } = req.body;

    if (!codigo || !nombre) {
      return res.status(400).json({
        mensaje: "El código y el nombre del rol son obligatorios."
      });
    }

    // Verificar si el código de rol ya existe
    const [existente] = await db.query(
      `SELECT id_rol FROM Roles WHERE id_rol = ?`,
      [codigo]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de rol "${codigo}" ya existe.`
      });
    }

    await db.query(
      `INSERT INTO Roles (id_rol, nombre_rol, descripcion)
       VALUES (?, ?, ?)`,
      [codigo, nombre, descripcion || null]
    );

    res.status(201).json({
      mensaje: "Rol registrado correctamente.",
      rol: {
        codigo,
        nombre,
        descripcion: descripcion || ""
      }
    });

  } catch (error) {
    console.error("Error al registrar rol:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de rol "${req.body.codigo}" ya existe.`
      });
    }

    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        mensaje: "El código de rol excede el tamaño máximo permitido en la base de datos."
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el rol.",
      error: error.message
    });
  }
});

// MODIFICAR ROL
app.put("/api/roles/:codigoOriginal", async (req, res) => {
  try {
    const { codigoOriginal } = req.params;
    const { codigo, nombre, descripcion } = req.body;

    if (!codigo || !nombre) {
      return res.status(400).json({
        mensaje: "El código y el nombre del rol son obligatorios."
      });
    }

    // Verificar que el rol original exista
    const [rolExiste] = await db.query(
      `SELECT id_rol FROM Roles WHERE id_rol = ?`,
      [codigoOriginal]
    );

    if (rolExiste.length === 0) {
      return res.status(404).json({
        mensaje: "Rol no encontrado."
      });
    }

    // Si cambió el código, verificar que no esté ocupado
    if (codigo !== codigoOriginal) {
      const [existente] = await db.query(
        `SELECT id_rol FROM Roles WHERE id_rol = ?`,
        [codigo]
      );

      if (existente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de rol "${codigo}" ya existe.`
        });
      }
    }

    const [resultado] = await db.query(
      `UPDATE Roles
       SET
         id_rol = ?,
         nombre_rol = ?,
         descripcion = ?
       WHERE id_rol = ?`,
      [codigo, nombre, descripcion || null, codigoOriginal]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Rol no encontrado para actualizar."
      });
    }

    res.json({
      mensaje: "Datos del rol actualizados correctamente.",
      rol: {
        codigo,
        nombre,
        descripcion: descripcion || ""
      }
    });

  } catch (error) {
    console.error("Error al modificar rol:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de rol "${req.body.codigo}" ya existe.`
      });
    }

    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        mensaje: "El código excede la longitud permitida en la base de datos."
      });
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
      return res.status(409).json({
        mensaje: "No se puede cambiar el código del rol porque existen registros relacionados."
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar el rol.",
      error: error.message
    });
  }
});

// =====================================================
// EMPLEADOS
// =====================================================

// OBTENER TODOS LOS EMPLEADOS
app.get("/api/empleados", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        e.id_empleado AS codigo,
        e.nombre AS nombre,
        e.apellido AS apellido,
        e.telefono AS telefono,
        e.direccion AS direccion,
        e.fecha_nacimiento AS fechaNacimiento,
        e.fecha_contratacion AS fechaContratacion,
        e.id_empresa AS empresa,
        e.id_rol AS rol,
        e.id_area AS area,
        e.id_distrito AS distrito,
        e.es_usuario AS esUsuario,
        e.usuario AS usuario,
        e.contrasena AS contrasena
      FROM Empleados e
      ORDER BY e.id_empleado
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener empleados:", error);
    res.status(500).json({
      mensaje: "Error al obtener los empleados.",
      error: error.message
    });
  }
});

// REGISTRAR NUEVO EMPLEADO
app.post("/api/empleados", async (req, res) => {
  const {
    codigo,
    nombre,
    apellido,
    telefono,
    direccion,
    distrito,
    fechaNacimiento,
    fechaContratacion,
    empresa,
    rol,
    area,
    esUsuario,
    usuario,
    contrasena
  } = req.body;

  // Validaciones básicas de campos obligatorios (incluyendo empresa)
  if (
    !codigo ||
    !nombre ||
    !apellido ||
    !telefono ||
    !direccion ||
    !distrito ||
    !fechaNacimiento ||
    !fechaContratacion ||
    !empresa ||
    !rol ||
    !area ||
    !esUsuario
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos obligatorios del empleado deben estar completos."
    });
  }

  // Validar que las fechas no sean futuras
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const fNac = new Date(fechaNacimiento);
  const fCont = new Date(fechaContratacion);

  if (fNac > hoy || fCont > hoy) {
    return res.status(400).json({
      mensaje: "Las fechas no pueden ser posteriores a la fecha actual."
    });
  }

  if (fCont < fNac) {
    return res.status(400).json({
      mensaje: "La fecha de contratación no puede ser anterior a la de nacimiento."
    });
  }

  // Validar mayoría de edad (mínimo 18 años)
  const limite18 = new Date();
  limite18.setFullYear(limite18.getFullYear() - 18);
  if (fNac > limite18) {
    return res.status(400).json({
      mensaje: "El empleado debe ser mayor de 18 años."
    });
  }

  // Usuario y contraseña obligatorios si es usuario del sistema
  if (esUsuario === "Sí") {
    if (!usuario || !usuario.trim()) {
      return res.status(400).json({
        mensaje: "El usuario es obligatorio para un empleado que accede al sistema."
      });
    }

    if (!contrasena || !contrasena.trim()) {
      return res.status(400).json({
        mensaje: "La contraseña es obligatoria para un empleado que accede al sistema."
      });
    }
  }

  try {
    // 1. Verificar si la cédula / código ya existe
    const [empleadoExistente] = await db.query(
      `SELECT id_empleado FROM Empleados WHERE id_empleado = ?`,
      [codigo]
    );

    if (empleadoExistente.length > 0) {
      return res.status(409).json({
        mensaje: `La cédula "${codigo}" ya está registrada.`
      });
    }

    // 2. Verificar que la empresa exista
    const [empresaExistente] = await db.query(
      `SELECT id_empresa FROM Empresa WHERE id_empresa = ?`,
      [empresa]
    );

    if (empresaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe."
      });
    }

    // 3. Verificar que el rol exista
    const [rolExistente] = await db.query(
      `SELECT id_rol FROM Roles WHERE id_rol = ?`,
      [rol]
    );

    if (rolExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El rol seleccionado no existe."
      });
    }

    // 4. Verificar que el área exista
    const [areaExistente] = await db.query(
      `SELECT id_area FROM Area WHERE id_area = ?`,
      [area]
    );

    if (areaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El área seleccionada no existe."
      });
    }

    // 5. Verificar que el distrito exista
    const [distritoExistente] = await db.query(
      `SELECT id_distrito FROM Distritos WHERE id_distrito = ?`,
      [distrito]
    );

    if (distritoExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El distrito seleccionado no existe."
      });
    }

    // Preparar valores condicionales de usuario y contraseña
    const usuarioGuardar = esUsuario === "Sí" ? usuario.trim() : null;
    const contrasenaGuardar = esUsuario === "Sí" ? contrasena.trim() : null;

    // Insertar empleado
    await db.query(
      `INSERT INTO Empleados (
        id_empleado,
        nombre,
        apellido,
        telefono,
        direccion,
        id_distrito,
        fecha_nacimiento,
        fecha_contratacion,
        id_empresa,
        id_rol,
        id_area,
        es_usuario,
        usuario,
        contrasena
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        codigo.trim(),
        nombre.trim(),
        apellido.trim(),
        telefono.trim(),
        direccion.trim(),
        distrito,
        fechaNacimiento,
        fechaContratacion,
        empresa,
        rol,
        area,
        esUsuario,
        usuarioGuardar,
        contrasenaGuardar
      ]
    );

    res.status(201).json({
      mensaje: "Empleado registrado correctamente.",
      empleado: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        distrito,
        fechaNacimiento,
        fechaContratacion,
        empresa,
        rol,
        area,
        esUsuario,
        usuario: usuarioGuardar,
        contrasena: contrasenaGuardar
      }
    });

  } catch (error) {
    console.error("Error al registrar empleado:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `La cédula "${req.body.codigo}" o usuario ya está registrado.`
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_NO_REFERENCED_ROW") {
      return res.status(400).json({
        mensaje: "La empresa, rol, área o distrito seleccionado no existe en la base de datos."
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el empleado.",
      error: error.message
    });
  }
});

// MODIFICAR EMPLEADO
app.put("/api/empleados/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;
  const {
    codigo,
    nombre,
    apellido,
    telefono,
    direccion,
    distrito,
    fechaNacimiento,
    fechaContratacion,
    empresa,
    rol,
    area,
    esUsuario,
    usuario,
    contrasena
  } = req.body;

  // Validaciones básicas de campos obligatorios
  if (
    !codigo ||
    !nombre ||
    !apellido ||
    !telefono ||
    !direccion ||
    !distrito ||
    !fechaNacimiento ||
    !fechaContratacion ||
    !empresa ||
    !rol ||
    !area ||
    !esUsuario
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos obligatorios del empleado deben estar completos."
    });
  }

  // Validar fechas lógicas y que no sean futuras
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const fNac = new Date(fechaNacimiento);
  const fCont = new Date(fechaContratacion);

  if (fNac > hoy || fCont > hoy) {
    return res.status(400).json({
      mensaje: "Las fechas no pueden ser posteriores a la fecha actual."
    });
  }

  if (fCont < fNac) {
    return res.status(400).json({
      mensaje: "La fecha de contratación no puede ser anterior a la de nacimiento."
    });
  }

  const limite18 = new Date();
  limite18.setFullYear(limite18.getFullYear() - 18);
  if (fNac > limite18) {
    return res.status(400).json({
      mensaje: "El empleado debe ser mayor de 18 años."
    });
  }

  // Usuario y contraseña obligatorios si es usuario
  if (esUsuario === "Sí") {
    if (!usuario || !usuario.trim()) {
      return res.status(400).json({
        mensaje: "El usuario es obligatorio para un empleado que accede al sistema."
      });
    }

    if (!contrasena || !contrasena.trim()) {
      return res.status(400).json({
        mensaje: "La contraseña es obligatoria para un empleado que accede al sistema."
      });
    }
  }

  try {
    // 1. Verificar si el empleado original existe
    const [empleadoOriginal] = await db.query(
      `SELECT id_empleado FROM Empleados WHERE id_empleado = ?`,
      [codigoOriginal]
    );

    if (empleadoOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "El empleado que desea modificar no existe."
      });
    }

    // 2. Si cambió la cédula, verificar que no esté repetida
    if (codigo !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_empleado FROM Empleados WHERE id_empleado = ?`,
        [codigo]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `La cédula "${codigo}" ya está registrada.`
        });
      }
    }

    // 3. Verificar que la empresa exista
    const [empresaExistente] = await db.query(
      `SELECT id_empresa FROM Empresa WHERE id_empresa = ?`,
      [empresa]
    );

    if (empresaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe."
      });
    }

    // 4. Verificar que el rol exista
    const [rolExistente] = await db.query(
      `SELECT id_rol FROM Roles WHERE id_rol = ?`,
      [rol]
    );

    if (rolExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El rol seleccionado no existe."
      });
    }

    // 5. Verificar que el área exista
    const [areaExistente] = await db.query(
      `SELECT id_area FROM Area WHERE id_area = ?`,
      [area]
    );

    if (areaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El área seleccionada no existe."
      });
    }

    // 6. Verificar que el distrito exista
    const [distritoExistente] = await db.query(
      `SELECT id_distrito FROM Distritos WHERE id_distrito = ?`,
      [distrito]
    );

    if (distritoExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El distrito seleccionado no existe."
      });
    }

    // Preparar valores condicionales
    const usuarioGuardar = esUsuario === "Sí" ? usuario.trim() : null;
    const contrasenaGuardar = esUsuario === "Sí" ? contrasena.trim() : null;

    // Actualizar empleado
    const [resultado] = await db.query(
      `UPDATE Empleados
       SET
          id_empleado = ?,
          nombre = ?,
          apellido = ?,
          telefono = ?,
          direccion = ?,
          id_distrito = ?,
          fecha_nacimiento = ?,
          fecha_contratacion = ?,
          id_empresa = ?,
          id_rol = ?,
          id_area = ?,
          es_usuario = ?,
          usuario = ?,
          contrasena = ?
       WHERE id_empleado = ?`,
      [
        codigo.trim(),
        nombre.trim(),
        apellido.trim(),
        telefono.trim(),
        direccion.trim(),
        distrito,
        fechaNacimiento,
        fechaContratacion,
        empresa,
        rol,
        area,
        esUsuario,
        usuarioGuardar,
        contrasenaGuardar,
        codigoOriginal
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Empleado no encontrado para actualizar."
      });
    }

    res.json({
      mensaje: "Empleado actualizado correctamente.",
      empleado: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        distrito,
        fechaNacimiento,
        fechaContratacion,
        empresa,
        rol,
        area,
        esUsuario,
        usuario: usuarioGuardar,
        contrasena: contrasenaGuardar
      }
    });

  } catch (error) {
    console.error("Error al actualizar empleado:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `La cédula "${codigo}" ya está registrada.`
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_NO_REFERENCED_ROW") {
      return res.status(400).json({
        mensaje: "La empresa, rol, área o distrito seleccionado no existe."
      });
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
      return res.status(409).json({
        mensaje: "No se puede modificar la cédula del empleado porque existen registros relacionados."
      });
    }

    res.status(500).json({
      mensaje: "Error al actualizar el empleado.",
      error: error.message
    });
  }
});

// =====================================================
// CLIENTES
// =====================================================

// GET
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
        c.id_distrito AS distrito,
        c.estado AS estado
      FROM Cliente c
      ORDER BY c.id_cliente
    `);

    res.json(filas);

  } catch (error) {
    console.error("Error al obtener clientes:", error);
    res.status(500).json({
      mensaje: "Error al obtener los clientes."
    });
  }
});

// POST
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
    distrito,
    estado
  } = req.body;

  if (
    !codigo ||
    !nombre ||
    !apellido ||
    !fechaNacimiento ||
    !fechaIngreso ||
    !telefono ||
    !correo ||
    !direccion ||
    !distrito ||
    !estado
  ) {
    return res.status(400).json({
      mensaje:
        "Todos los campos del cliente son obligatorios."
    });
  }

  try {

    // Verificar código (Cédula / RUC)
    const [clienteExistente] = await db.query(
      `
      SELECT id_cliente
      FROM Cliente
      WHERE id_cliente = ?
      `,
      [codigo]
    );

    if (clienteExistente.length > 0) {
      return res.status(409).json({
        mensaje:
          `La cédula / RUC de cliente "${codigo}" ya existe.`
      });
    }


    // Verificar distrito
    const [distritoExistente] = await db.query(
      `
      SELECT id_distrito
      FROM Distritos
      WHERE id_distrito = ?
      `,
      [distrito]
    );

    if (distritoExistente.length === 0) {
      return res.status(400).json({
        mensaje:
          "El distrito seleccionado no existe."
      });
    }


    // Insertar cliente
    await db.query(
      `
      INSERT INTO Cliente (
        id_cliente,
        nombre,
        apellido,
        fecha_nacimiento,
        fecha_ingreso,
        telefono,
        correo,
        direccion,
        id_distrito,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        codigo,
        nombre,
        apellido,
        fechaNacimiento,
        fechaIngreso,
        telefono,
        correo,
        direccion,
        distrito,
        estado
      ]
    );


    res.status(201).json({
      mensaje:
        "Cliente registrado correctamente.",

      cliente: {
        codigo,
        nombre,
        apellido,
        fechaNacimiento,
        fechaIngreso,
        telefono,
        correo,
        direccion,
        distrito,
        estado
      }
    });

  } catch (error) {

    console.error(
      "Error al registrar cliente:",
      error
    );

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje:
          `La cédula / RUC de cliente "${codigo}" ya existe.`
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensaje:
          "El distrito seleccionado no existe."
      });
    }

    res.status(500).json({
      mensaje:
        "Error al registrar el cliente."
    });

  }

});


// PUT ESTADO
app.put(
  "/api/clientes/:codigo/estado",
  async (req, res) => {

    const { codigo } = req.params;
    const { estado } = req.body;

    if (!estado) {
      return res.status(400).json({
        mensaje:
          "Debe indicar el estado del cliente."
      });
    }

    if (
      estado !== "Sí" &&
      estado !== "No"
    ) {
      return res.status(400).json({
        mensaje:
          "El estado debe ser Sí o No."
      });
    }

    try {

      const [resultado] = await db.query(
        `
        UPDATE Cliente
        SET estado = ?
        WHERE id_cliente = ?
        `,
        [
          estado,
          codigo
        ]
      );


      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          mensaje:
            "El cliente no existe."
        });
      }


      res.json({
        mensaje:
          "Estado del cliente actualizado correctamente.",
        estado
      });

    } catch (error) {

      console.error(
        "Error al actualizar estado del cliente:",
        error
      );

      res.status(500).json({
        mensaje:
          "Error al actualizar el estado del cliente."
      });

    }

  }
);


// PUT EDITAR
app.put(
  "/api/clientes/:codigoOriginal",
  async (req, res) => {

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
      distrito,
      estado
    } = req.body;


    if (
      !codigo ||
      !nombre ||
      !apellido ||
      !fechaNacimiento ||
      !fechaIngreso ||
      !telefono ||
      !correo ||
      !direccion ||
      !distrito ||
      !estado
    ) {
      return res.status(400).json({
        mensaje:
          "Todos los campos del cliente son obligatorios."
      });
    }


    try {

      // Verificar cliente original
      const [clienteOriginal] = await db.query(
        `
        SELECT id_cliente
        FROM Cliente
        WHERE id_cliente = ?
        `,
        [codigoOriginal]
      );


      if (clienteOriginal.length === 0) {
        return res.status(404).json({
          mensaje:
            "El cliente que desea modificar no existe."
        });
      }


      // Verificar nuevo código si cambió
      if (codigo !== codigoOriginal) {

        const [codigoExistente] = await db.query(
          `
          SELECT id_cliente
          FROM Cliente
          WHERE id_cliente = ?
          `,
          [codigo]
        );


        if (codigoExistente.length > 0) {
          return res.status(409).json({
            mensaje:
              `La cédula / RUC de cliente "${codigo}" ya existe.`
          });
        }

      }


      // Verificar distrito
      const [distritoExistente] = await db.query(
        `
        SELECT id_distrito
        FROM Distritos
        WHERE id_distrito = ?
        `,
        [distrito]
      );


      if (distritoExistente.length === 0) {
        return res.status(400).json({
          mensaje:
            "El distrito seleccionado no existe."
        });
      }


      // Actualizar cliente
      await db.query(
        `
        UPDATE Cliente
        SET
          id_cliente = ?,
          nombre = ?,
          apellido = ?,
          fecha_nacimiento = ?,
          fecha_ingreso = ?,
          telefono = ?,
          correo = ?,
          direccion = ?,
          id_distrito = ?,
          estado = ?
        WHERE id_cliente = ?
        `,
        [
          codigo,
          nombre,
          apellido,
          fechaNacimiento,
          fechaIngreso,
          telefono,
          correo,
          direccion,
          distrito,
          estado,
          codigoOriginal
        ]
      );


      res.json({
        mensaje:
          "Cliente actualizado correctamente.",

        cliente: {
          codigo,
          nombre,
          apellido,
          fechaNacimiento,
          fechaIngreso,
          telefono,
          correo,
          direccion,
          distrito,
          estado
        }
      });

    } catch (error) {

      console.error(
        "Error al actualizar cliente:",
        error
      );


      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          mensaje:
            `La cédula / RUC de cliente "${codigo}" ya existe.`
        });
      }


      if (error.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({
          mensaje:
            "El distrito seleccionado no existe."
        });
      }


      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
          mensaje:
            "No se puede modificar la cédula / RUC del cliente porque existen registros relacionados."
        });
      }


      res.status(500).json({
        mensaje:
          "Error al actualizar el cliente."
      });

    }

  }
);
// =====================================================
// PROVEEDORES
// =====================================================

// OBTENER TODOS LOS PROVEEDORES
app.get("/api/proveedores", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        p.id_proveedor AS codigo,
        p.nombre_proveedor AS nombre,
        p.telefono AS telefono,
        p.correo AS correo,
        p.direccion AS direccion,
        p.id_distrito AS distrito,
        p.fecha_ingreso AS fechaIngreso,
        p.estado AS estado
      FROM Proveedor p
      ORDER BY p.id_proveedor
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al obtener proveedores:", error);
    res.status(500).json({
      mensaje: "Error al obtener los proveedores.",
      error: error.message,
    });
  }
});

// REGISTRAR NUEVO PROVEEDOR
app.post("/api/proveedores", async (req, res) => {
  const {
    codigo, // RUC / id_proveedor
    nombre,
    telefono,
    correo,
    direccion,
    distrito,
    fechaIngreso,
    estado,
  } = req.body;

  if (
    !codigo ||
    !nombre ||
    !telefono ||
    !correo ||
    !direccion ||
    !distrito ||
    !fechaIngreso ||
    !estado
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios.",
    });
  }

  try {
    // 1. Verificar si el RUC (código) ya existe
    const [proveedorExistente] = await db.query(
      `SELECT id_proveedor FROM Proveedor WHERE id_proveedor = ?`,
      [codigo]
    );

    if (proveedorExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El RUC / Código "${codigo}" ya existe.`,
      });
    }

    // 2. Verificar que el distrito exista en la tabla Distritos
    const [distritoExistente] = await db.query(
      `SELECT id_distrito FROM Distritos WHERE id_distrito = ?`,
      [distrito]
    );

    if (distritoExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El distrito seleccionado no existe.",
      });
    }

    // 3. Insertar proveedor
    await db.query(
      `INSERT INTO Proveedor (
        id_proveedor,
        nombre_proveedor,
        telefono,
        correo,
        direccion,
        id_distrito,
        fecha_ingreso,
        estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        codigo.trim(),
        nombre.trim(),
        telefono.trim(),
        correo.trim(),
        direccion.trim(),
        distrito,
        fechaIngreso,
        estado,
      ]
    );

    res.status(201).json({
      mensaje: "Proveedor registrado correctamente.",
      proveedor: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
        direccion: direccion.trim(),
        distrito,
        fechaIngreso,
        estado,
      },
    });

  } catch (error) {
    console.error("Error al registrar proveedor:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El RUC / Código "${codigo}" ya existe.`,
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_NO_REFERENCED_ROW") {
      return res.status(400).json({
        mensaje: "El distrito seleccionado no existe.",
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el proveedor.",
      error: error.message,
    });
  }
});

// ACTIVAR / DESACTIVAR PROVEEDOR
app.put("/api/proveedores/:codigo/estado", async (req, res) => {
  const { codigo } = req.params;
  const { estado } = req.body;

  if (estado !== "Sí" && estado !== "No") {
    return res.status(400).json({
      mensaje: "El estado debe ser Sí o No.",
    });
  }

  try {
    const [resultado] = await db.query(
      `UPDATE Proveedor SET estado = ? WHERE id_proveedor = ?`,
      [estado, codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Proveedor no encontrado.",
      });
    }

    res.json({
      mensaje: "Estado actualizado correctamente.",
      estado,
    });
  } catch (error) {
    console.error("Error al cambiar estado del proveedor:", error);
    res.status(500).json({
      mensaje: "Error al cambiar el estado del proveedor.",
      error: error.message,
    });
  }
});

// MODIFICAR PROVEEDOR
app.put("/api/proveedores/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;
  const {
    codigo,
    nombre,
    telefono,
    correo,
    direccion,
    distrito,
    fechaIngreso,
  } = req.body;

  if (
    !codigo ||
    !nombre ||
    !telefono ||
    !correo ||
    !direccion ||
    !distrito ||
    !fechaIngreso
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios.",
    });
  }

  try {
    // 1. Verificar proveedor original
    const [proveedorOriginal] = await db.query(
      `SELECT id_proveedor, estado FROM Proveedor WHERE id_proveedor = ?`,
      [codigoOriginal]
    );

    if (proveedorOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "El proveedor que desea modificar no existe.",
      });
    }

    // 2. Si cambió el código, verificar que no esté en uso
    if (codigo !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_proveedor FROM Proveedor WHERE id_proveedor = ?`,
        [codigo]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `El RUC / Código "${codigo}" ya existe.`,
        });
      }
    }

    // 3. Verificar distrito
    const [distritoExistente] = await db.query(
      `SELECT id_distrito FROM Distritos WHERE id_distrito = ?`,
      [distrito]
    );

    if (distritoExistente.length === 0) {
      return res.status(400).json({
        mensaje: "El distrito seleccionado no existe.",
      });
    }

    const estadoActual = proveedorOriginal[0].estado;

    // 4. Actualizar proveedor (sin el campo ruc redundante)
    const [resultado] = await db.query(
      `UPDATE Proveedor
       SET
          id_proveedor = ?,
          nombre_proveedor = ?,
          telefono = ?,
          correo = ?,
          direccion = ?,
          id_distrito = ?,
          fecha_ingreso = ?,
          estado = ?
       WHERE id_proveedor = ?`,
      [
        codigo.trim(),
        nombre.trim(),
        telefono.trim(),
        correo.trim(),
        direccion.trim(),
        distrito,
        fechaIngreso,
        estadoActual,
        codigoOriginal,
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Proveedor no encontrado para actualizar.",
      });
    }

    res.json({
      mensaje: "Proveedor actualizado correctamente.",
      proveedor: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
        direccion: direccion.trim(),
        distrito,
        fechaIngreso,
        estado: estadoActual,
      },
    });

  } catch (error) {
    console.error("Error al modificar proveedor:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El RUC / Código "${codigo}" ya existe.`,
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_NO_REFERENCED_ROW") {
      return res.status(400).json({
        mensaje: "El distrito seleccionado no existe.",
      });
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
      return res.status(409).json({
        mensaje:
          "No se puede cambiar el código porque el proveedor ya está relacionado con otros registros.",
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar el proveedor.",
      error: error.message,
    });
  }
});

// =====================================================
// FAMILIAS
// =====================================================

// GET - Obtener todas las familias
app.get("/api/familias", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        f.id_familia AS codigo,
        f.nombre_familia AS nombre,
        f.estado AS estado
      FROM Familia f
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

// POST - Registrar nueva familia
app.post("/api/familias", async (req, res) => {
  const { codigo, nombre, estado } = req.body;

  if (!codigo || !nombre || !estado) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios.",
    });
  }

  try {
    // 1. Verificar si el código ya existe
    const [familiaExistente] = await db.query(
      `SELECT id_familia FROM Familia WHERE id_familia = ?`,
      [codigo.trim()]
    );

    if (familiaExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de familia "${codigo}" ya existe.`,
      });
    }

    // 2. Insertar nueva familia
    await db.query(
      `INSERT INTO Familia (
        id_familia,
        nombre_familia,
        estado
      ) VALUES (?, ?, ?)`,
      [codigo.trim(), nombre.trim(), estado]
    );

    res.status(201).json({
      mensaje: "Familia registrada correctamente.",
      familia: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        estado,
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

// PUT - Activar / Desactivar familia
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
      `UPDATE Familia SET estado = ? WHERE id_familia = ?`,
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

// PUT - Modificar familia
app.put("/api/familias/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;
  const { codigo, nombre } = req.body;

  if (!codigo || !nombre) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios.",
    });
  }

  try {
    // 1. Verificar si existe la familia original
    const [familiaOriginal] = await db.query(
      `SELECT id_familia, estado FROM Familia WHERE id_familia = ?`,
      [codigoOriginal]
    );

    if (familiaOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "La familia que desea modificar no existe.",
      });
    }

    // 2. Si cambió el código, verificar que el nuevo no esté registrado
    if (codigo.trim() !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_familia FROM Familia WHERE id_familia = ?`,
        [codigo.trim()]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de familia "${codigo}" ya existe.`,
        });
      }
    }

    const estadoActual = familiaOriginal[0].estado;

    // 3. Actualizar la familia
    const [resultado] = await db.query(
      `UPDATE Familia
       SET
         id_familia = ?,
         nombre_familia = ?,
         estado = ?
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
          "No se puede cambiar el código porque la familia ya está relacionada con otros registros (categorías/productos).",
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

// GET - Obtener todas las categorías
app.get("/api/categorias", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        c.id_categoria AS codigo,
        c.nombre_categoria AS nombre,
        c.descripcion AS descripcion,
        c.id_familia AS familia,
        c.estado AS estado
      FROM Categoria c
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

// POST - Registrar nueva categoría
app.post("/api/categorias", async (req, res) => {
  const { codigo, nombre, familia, estado } = req.body;

  if (!codigo || !nombre || !familia || !estado) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios.",
    });
  }

  if (codigo.trim().length < 1 || codigo.trim().length > 10) {
    return res.status(400).json({
      mensaje: "El código debe tener entre 1 y 10 caracteres.",
    });
  }

  try {
    // 1. Verificar si el código ya existe
    const [categoriaExistente] = await db.query(
      `SELECT id_categoria FROM Categoria WHERE id_categoria = ?`,
      [codigo.trim()]
    );

    if (categoriaExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de categoría "${codigo}" ya existe.`,
      });
    }

    // 2. Verificar que la familia exista y esté activa
    const [familiaExistente] = await db.query(
      `SELECT id_familia FROM Familia WHERE id_familia = ? AND estado = 'Sí'`,
      [familia]
    );

    if (familiaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "La familia seleccionada no existe o se encuentra inactiva.",
      });
    }

    // 3. Insertar categoría
    await db.query(
      `INSERT INTO Categoria (
        id_categoria,
        nombre_categoria,
        id_familia,
        estado
      ) VALUES (?, ?, ?, ?)`,
      [codigo.trim(), nombre.trim(), familia, estado]
    );

    res.status(201).json({
      mensaje: "Categoría registrada correctamente.",
      categoria: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        familia,
        estado,
      },
    });
  } catch (error) {
    console.error("Error al registrar categoría:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de categoría "${codigo}" ya existe.`,
      });
    }

    if (
      error.code === "ER_NO_REFERENCED_ROW_2" ||
      error.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensaje: "La familia seleccionada no existe.",
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar la categoría.",
      error: error.message,
    });
  }
});

// PUT - Activar / Desactivar categoría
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
      `UPDATE Categoria SET estado = ? WHERE id_categoria = ?`,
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

// PUT - Modificar categoría
app.put("/api/categorias/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;
  const { codigo, nombre, familia } = req.body;

  if (!codigo || !nombre || !familia) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios.",
    });
  }

  if (codigo.trim().length < 1 || codigo.trim().length > 10) {
    return res.status(400).json({
      mensaje: "El código debe tener entre 1 y 10 caracteres.",
    });
  }

  try {
    // 1. Verificar categoría original
    const [categoriaOriginal] = await db.query(
      `SELECT id_categoria, estado FROM Categoria WHERE id_categoria = ?`,
      [codigoOriginal]
    );

    if (categoriaOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "La categoría que desea modificar no existe.",
      });
    }

    // 2. Si cambió el código, verificar que no exista el nuevo
    if (codigo.trim() !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_categoria FROM Categoria WHERE id_categoria = ?`,
        [codigo.trim()]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de categoría "${codigo}" ya existe.`,
        });
      }
    }

    // 3. Verificar que la familia exista y esté activa
    const [familiaExistente] = await db.query(
      `SELECT id_familia FROM Familia WHERE id_familia = ? AND estado = 'Sí'`,
      [familia]
    );

    if (familiaExistente.length === 0) {
      return res.status(400).json({
        mensaje: "La familia seleccionada no existe o se encuentra inactiva.",
      });
    }

    const estadoActual = categoriaOriginal[0].estado;

    // 4. Actualizar categoría
    const [resultado] = await db.query(
      `UPDATE Categoria
       SET
         id_categoria = ?,
         nombre_categoria = ?,
         id_familia = ?,
         estado = ?
       WHERE id_categoria = ?`,
      [codigo.trim(), nombre.trim(), familia, estadoActual, codigoOriginal]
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
      error.code === "ER_NO_REFERENCED_ROW_2" ||
      error.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensaje: "La familia seleccionada no existe.",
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
// PRODUCTOS (CON STOCK ACTUAL Y STOCK MÍNIMO)
// =====================================================

// GET - Obtener todos los productos
app.get("/api/productos", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        p.id_producto AS codigo,
        p.nombre_producto AS nombre,
        p.descripcion AS descripcion,
        p.precio_venta AS precio,
        p.stock AS stock,
        p.stock_minimo AS stockMinimo,
        p.id_categoria AS categoria,
        p.id_proveedor AS proveedor,
        p.estado AS estado
      FROM Productos p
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

// POST - Registrar producto
app.post("/api/productos", async (req, res) => {
  const {
    codigo,
    nombre,
    descripcion,
    precio,
    stock,
    stockMinimo,
    categoria,
    proveedor,
    estado,
  } = req.body;

  if (
    !codigo ||
    !nombre ||
    !descripcion ||
    precio === undefined ||
    precio === null ||
    stock === undefined ||
    stock === null ||
    stockMinimo === undefined ||
    stockMinimo === null ||
    !categoria ||
    !proveedor
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos obligatorios deben estar completos.",
    });
  }

  if (codigo.trim().length < 1 || codigo.trim().length > 15) {
    return res.status(400).json({
      mensaje: "El código del producto debe tener entre 1 y 15 caracteres.",
    });
  }

  try {
    // 1. Verificar código duplicado
    const [productoExistente] = await db.query(
      `SELECT id_producto FROM Productos WHERE id_producto = ?`,
      [codigo.trim()]
    );

    if (productoExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de producto "${codigo}" ya existe.`,
      });
    }

    // 2. Verificar categoría activa
    const [categoriaExiste] = await db.query(
      `SELECT id_categoria FROM Categoria WHERE id_categoria = ? AND estado = 'Sí'`,
      [categoria]
    );

    if (categoriaExiste.length === 0) {
      return res.status(400).json({
        mensaje: "La categoría seleccionada no existe o se encuentra inactiva.",
      });
    }

    // 3. Verificar proveedor activo
    const [proveedorExiste] = await db.query(
      `SELECT id_proveedor FROM Proveedor WHERE id_proveedor = ? AND estado = 'Sí'`,
      [proveedor]
    );

    if (proveedorExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El proveedor seleccionado no existe o se encuentra inactivo.",
      });
    }

    const estadoFinal = estado === "No" ? "No" : "Sí";

    // 4. Insertar producto incluyendo stock y stock_minimo
    await db.query(
      `INSERT INTO Productos (
        id_producto,
        nombre_producto,
        descripcion,
        precio_venta,
        stock,
        stock_minimo,
        id_categoria,
        id_proveedor,
        estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        codigo.trim(),
        nombre.trim(),
        descripcion.trim(),
        precio,
        Number(stock) || 0,
        Number(stockMinimo) || 0,
        categoria,
        proveedor,
        estadoFinal,
      ]
    );

    res.status(201).json({
      mensaje: "Producto registrado correctamente.",
      producto: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        precio: Number(precio),
        stock: Number(stock) || 0,
        stockMinimo: Number(stockMinimo) || 0,
        categoria,
        proveedor,
        estado: estadoFinal,
      },
    });
  } catch (error) {
    console.error("Error al registrar producto:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de producto "${codigo}" ya existe.`,
      });
    }

    if (
      error.code === "ER_NO_REFERENCED_ROW_2" ||
      error.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensaje: "La categoría o proveedor seleccionado no existe.",
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el producto.",
      error: error.message,
    });
  }
});

// PUT - Activar / Desactivar producto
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
      `UPDATE Productos SET estado = ? WHERE id_producto = ?`,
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

// PUT - Modificar producto
app.put("/api/productos/:codigoOriginal", async (req, res) => {
  const { codigoOriginal } = req.params;

  const {
    codigo,
    nombre,
    descripcion,
    precio,
    stock,
    stockMinimo,
    categoria,
    proveedor,
  } = req.body;

  if (
    !codigo ||
    !nombre ||
    !descripcion ||
    precio === undefined ||
    precio === null ||
    stock === undefined ||
    stock === null ||
    stockMinimo === undefined ||
    stockMinimo === null ||
    !categoria ||
    !proveedor
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos obligatorios deben estar completos.",
    });
  }

  if (codigo.trim().length < 1 || codigo.trim().length > 15) {
    return res.status(400).json({
      mensaje: "El código del producto debe tener entre 1 y 15 caracteres.",
    });
  }

  try {
    // 1. Verificar que el producto original exista
    const [productoOriginal] = await db.query(
      `SELECT id_producto, estado FROM Productos WHERE id_producto = ?`,
      [codigoOriginal]
    );

    if (productoOriginal.length === 0) {
      return res.status(404).json({
        mensaje: "El producto que desea modificar no existe.",
      });
    }

    // 2. Si cambió el código, verificar que no esté ocupado
    if (codigo.trim() !== codigoOriginal) {
      const [codigoExistente] = await db.query(
        `SELECT id_producto FROM Productos WHERE id_producto = ?`,
        [codigo.trim()]
      );

      if (codigoExistente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de producto "${codigo}" ya existe.`,
        });
      }
    }

    // 3. Verificar categoría activa
    const [categoriaExiste] = await db.query(
      `SELECT id_categoria FROM Categoria WHERE id_categoria = ? AND estado = 'Sí'`,
      [categoria]
    );

    if (categoriaExiste.length === 0) {
      return res.status(400).json({
        mensaje: "La categoría seleccionada no existe o se encuentra inactiva.",
      });
    }

    // 4. Verificar proveedor activo
    const [proveedorExiste] = await db.query(
      `SELECT id_proveedor FROM Proveedor WHERE id_proveedor = ? AND estado = 'Sí'`,
      [proveedor]
    );

    if (proveedorExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El proveedor seleccionado no existe o se encuentra inactivo.",
      });
    }

    const estadoActual = productoOriginal[0].estado;

    // 5. Actualizar producto con los campos stock y stock_minimo
    const [resultado] = await db.query(
      `UPDATE Productos
       SET
         id_producto = ?,
         nombre_producto = ?,
         descripcion = ?,
         precio_venta = ?,
         stock = ?,
         stock_minimo = ?,
         id_categoria = ?,
         id_proveedor = ?,
         estado = ?
       WHERE id_producto = ?`,
      [
        codigo.trim(),
        nombre.trim(),
        descripcion.trim(),
        precio,
        Number(stock) || 0,
        Number(stockMinimo) || 0,
        categoria,
        proveedor,
        estadoActual,
        codigoOriginal,
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Producto no encontrado para actualizar.",
      });
    }

    res.json({
      mensaje: "Producto actualizado correctamente.",
      producto: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        precio: Number(precio),
        stock: Number(stock) || 0,
        stockMinimo: Number(stockMinimo) || 0,
        categoria,
        proveedor,
        estado: estadoActual,
      },
    });
  } catch (error) {
    console.error("Error al modificar producto:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: `El código de producto "${codigo}" ya existe.`,
      });
    }

    if (
      error.code === "ER_NO_REFERENCED_ROW_2" ||
      error.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensaje: "La categoría o proveedor seleccionado no existe.",
      });
    }

    if (
      error.code === "ER_ROW_IS_REFERENCED_2" ||
      error.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensaje:
          "No se puede modificar el código porque el producto ya está siendo utilizado en otros registros (ventas, compras, detalles).",
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar el producto.",
      error: error.message,
    });
  }
});
// =====================================================
// INVENTARIO
// =====================================================

// GET - Obtener inventarios
app.get("/api/inventario", async (req, res) => {
    try {
        const [filas] = await db.query(`
            SELECT
                i.id_inventario AS codigo,
                i.id_producto AS producto,
                i.stock_actual AS stockActual,
                i.stock_minimo AS stockMinimo,
                DATE_FORMAT(
                    i.fecha_actualizacion,
                    '%d/%m/%Y %H:%i:%s'
                ) AS fechaActualizacion
            FROM Inventario i
            ORDER BY i.id_inventario
        `);

        res.json(filas);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los registros de inventario."
        });
    }
});


// POST - Registrar inventario
app.post("/api/inventario", async (req, res) => {
    const {
        codigo,
        producto,
        stockActual,
        stockMinimo
    } = req.body;

    if (
        !codigo ||
        !producto ||
        stockActual === undefined ||
        stockMinimo === undefined
    ) {
        return res.status(400).json({
            mensaje: "Todos los campos obligatorios deben estar completos."
        });
    }

    const stockActualNumero = Number(stockActual);
    const stockMinimoNumero = Number(stockMinimo);

    if (
        !Number.isInteger(stockActualNumero) ||
        stockActualNumero < 0
    ) {
        return res.status(400).json({
            mensaje:
                "El stock actual debe ser un número entero mayor o igual a 0."
        });
    }

    if (
        !Number.isInteger(stockMinimoNumero) ||
        stockMinimoNumero < 0
    ) {
        return res.status(400).json({
            mensaje:
                "El stock mínimo debe ser un número entero mayor o igual a 0."
        });
    }

    if (stockMinimoNumero > stockActualNumero) {
        return res.status(400).json({
            mensaje:
                "El stock mínimo no puede ser mayor que el stock actual."
        });
    }

    try {
        // Verificar código de inventario
        const [codigoExistente] = await db.query(
            `SELECT id_inventario
             FROM Inventario
             WHERE id_inventario = ?`,
            [codigo]
        );

        if (codigoExistente.length > 0) {
            return res.status(400).json({
                mensaje: `El código ${codigo} ya existe.`
            });
        }

        // Verificar que el producto exista y esté activo
        const [productoExiste] = await db.query(
            `SELECT id_producto
             FROM Productos
             WHERE id_producto = ?
             AND estado = 'Sí'`,
            [producto]
        );

        if (productoExiste.length === 0) {
            return res.status(400).json({
                mensaje:
                    "El producto seleccionado no existe o está inactivo."
            });
        }

        // Verificar que el producto no tenga inventario
        const [inventarioExistente] = await db.query(
            `SELECT id_inventario
             FROM Inventario
             WHERE id_producto = ?`,
            [producto]
        );

        if (inventarioExistente.length > 0) {
            return res.status(400).json({
                mensaje:
                    "El producto seleccionado ya posee un registro de inventario."
            });
        }

        await db.query(
            `INSERT INTO Inventario
            (
                id_inventario,
                id_producto,
                stock_actual,
                stock_minimo
            )
            VALUES (?, ?, ?, ?)`,
            [
                codigo,
                producto,
                stockActualNumero,
                stockMinimoNumero
            ]
        );

        const [nuevoRegistro] = await db.query(
            `SELECT
                id_inventario AS codigo,
                id_producto AS producto,
                stock_actual AS stockActual,
                stock_minimo AS stockMinimo,
                DATE_FORMAT(
                    fecha_actualizacion,
                    '%d/%m/%Y %H:%i:%s'
                ) AS fechaActualizacion
             FROM Inventario
             WHERE id_inventario = ?`,
            [codigo]
        );

        res.status(201).json({
            mensaje: "Inventario registrado correctamente.",
            inventario: nuevoRegistro[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                mensaje:
                    "El código de inventario o producto ya posee un registro."
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                mensaje:
                    "El producto seleccionado no existe."
            });
        }

        res.status(500).json({
            mensaje: "Error al registrar el inventario."
        });
    }
});


// PUT - Modificar inventario
app.put("/api/inventario/:codigo", async (req, res) => {
    const codigoOriginal = req.params.codigo;

    const {
        codigo,
        producto,
        stockActual,
        stockMinimo
    } = req.body;

    if (
        !codigo ||
        !producto ||
        stockActual === undefined ||
        stockMinimo === undefined
    ) {
        return res.status(400).json({
            mensaje: "Todos los campos obligatorios deben estar completos."
        });
    }

    const stockActualNumero = Number(stockActual);
    const stockMinimoNumero = Number(stockMinimo);

    if (
        !Number.isInteger(stockActualNumero) ||
        stockActualNumero < 0
    ) {
        return res.status(400).json({
            mensaje:
                "El stock actual debe ser un número entero mayor o igual a 0."
        });
    }

    if (
        !Number.isInteger(stockMinimoNumero) ||
        stockMinimoNumero < 0
    ) {
        return res.status(400).json({
            mensaje:
                "El stock mínimo debe ser un número entero mayor o igual a 0."
        });
    }

    if (stockMinimoNumero > stockActualNumero) {
        return res.status(400).json({
            mensaje:
                "El stock mínimo no puede ser mayor que el stock actual."
        });
    }

    try {
        // Verificar que el inventario original exista
        const [inventarioExiste] = await db.query(
            `SELECT id_inventario
             FROM Inventario
             WHERE id_inventario = ?`,
            [codigoOriginal]
        );

        if (inventarioExiste.length === 0) {
            return res.status(404).json({
                mensaje: "El registro de inventario no existe."
            });
        }

        // Verificar que el nuevo código no esté ocupado
        const [codigoExiste] = await db.query(
            `SELECT id_inventario
             FROM Inventario
             WHERE id_inventario = ?
             AND id_inventario <> ?`,
            [codigo, codigoOriginal]
        );

        if (codigoExiste.length > 0) {
            return res.status(400).json({
                mensaje: `El código ${codigo} ya existe.`
            });
        }

        // Verificar producto activo
        const [productoExiste] = await db.query(
            `SELECT id_producto
             FROM Productos
             WHERE id_producto = ?
             AND estado = 'Sí'`,
            [producto]
        );

        if (productoExiste.length === 0) {
            return res.status(400).json({
                mensaje:
                    "El producto seleccionado no existe o está inactivo."
            });
        }

        // Verificar que el producto no esté asignado a otro inventario
        const [productoYaTieneInventario] = await db.query(
            `SELECT id_inventario
             FROM Inventario
             WHERE id_producto = ?
             AND id_inventario <> ?`,
            [producto, codigoOriginal]
        );

        if (productoYaTieneInventario.length > 0) {
            return res.status(400).json({
                mensaje:
                    "El producto seleccionado ya posee otro registro de inventario."
            });
        }

        await db.query(
            `UPDATE Inventario
             SET
                id_inventario = ?,
                id_producto = ?,
                stock_actual = ?,
                stock_minimo = ?,
                fecha_actualizacion = CURRENT_TIMESTAMP
             WHERE id_inventario = ?`,
            [
                codigo,
                producto,
                stockActualNumero,
                stockMinimoNumero,
                codigoOriginal
            ]
        );

        const [inventarioActualizado] = await db.query(
            `SELECT
                id_inventario AS codigo,
                id_producto AS producto,
                stock_actual AS stockActual,
                stock_minimo AS stockMinimo,
                DATE_FORMAT(
                    fecha_actualizacion,
                    '%d/%m/%Y %H:%i:%s'
                ) AS fechaActualizacion
             FROM Inventario
             WHERE id_inventario = ?`,
            [codigo]
        );

        res.json({
            mensaje: "Inventario actualizado correctamente.",
            inventario: inventarioActualizado[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                mensaje:
                    "El código de inventario o producto ya posee un registro."
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                mensaje:
                    "El producto seleccionado no existe."
            });
        }

        res.status(500).json({
            mensaje: "Error al actualizar el inventario."
        });
    }
});


// =====================================================
// MOVIMIENTOS DE INVENTARIO
// =====================================================

// GET - Obtener movimientos de inventario
app.get("/api/movimientos-inventario", async (req, res) => {
    try {
        const [filas] = await db.query(`
            SELECT
                m.id_movimiento_inventario AS codigo,
                m.id_producto AS producto,
                m.tipo_movimiento AS tipoMovimiento,
                m.cantidad AS cantidad,
                m.motivo AS motivo,
                m.id_empleado AS empleado,
                DATE_FORMAT(
                    m.fecha_movimiento,
                    '%d/%m/%Y %H:%i:%s'
                ) AS fechaMovimiento
            FROM Movimiento_Inventario m
            ORDER BY m.id_movimiento_inventario
        `);

        res.json(filas);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje:
                "Error al obtener los movimientos de inventario."
        });
    }
});


// POST - Registrar movimiento de inventario
app.post("/api/movimientos-inventario", async (req, res) => {
    const {
        codigo,
        producto,
        tipoMovimiento,
        cantidad,
        motivo,
        empleado
    } = req.body;

    if (
        !codigo ||
        !producto ||
        !tipoMovimiento ||
        cantidad === undefined ||
        !motivo ||
        !empleado
    ) {
        return res.status(400).json({
            mensaje:
                "Todos los campos obligatorios deben estar completos."
        });
    }

    const cantidadNumero = Number(cantidad);

    if (
        !Number.isInteger(cantidadNumero) ||
        cantidadNumero <= 0
    ) {
        return res.status(400).json({
            mensaje:
                "La cantidad debe ser un número entero mayor a 0."
        });
    }

    if (
        !["ENTRADA", "SALIDA", "AJUSTE"].includes(
            tipoMovimiento
        )
    ) {
        return res.status(400).json({
            mensaje:
                "El tipo de movimiento seleccionado no es válido."
        });
    }

    try {
        // Verificar código duplicado
        const [codigoExistente] = await db.query(
            `SELECT id_movimiento_inventario
             FROM Movimiento_Inventario
             WHERE id_movimiento_inventario = ?`,
            [codigo]
        );

        if (codigoExistente.length > 0) {
            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });
        }

        // Verificar producto activo
        const [productoExiste] = await db.query(
            `SELECT id_producto
             FROM Productos
             WHERE id_producto = ?
             AND estado = 'Sí'`,
            [producto]
        );

        if (productoExiste.length === 0) {
            return res.status(400).json({
                mensaje:
                    "El producto seleccionado no existe o está inactivo."
            });
        }

        // Verificar empleado
        const [empleadoExiste] = await db.query(
            `SELECT id_empleado
             FROM Empleados
             WHERE id_empleado = ?`,
            [empleado]
        );

        if (empleadoExiste.length === 0) {
            return res.status(400).json({
                mensaje:
                    "El empleado seleccionado no existe."
            });
        }

        await db.query(
            `INSERT INTO Movimiento_Inventario
            (
                id_movimiento_inventario,
                id_producto,
                tipo_movimiento,
                cantidad,
                motivo,
                id_empleado
            )
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                codigo,
                producto,
                tipoMovimiento,
                cantidadNumero,
                motivo.trim(),
                empleado
            ]
        );

        const [nuevoMovimiento] = await db.query(
            `SELECT
                id_movimiento_inventario AS codigo,
                id_producto AS producto,
                tipo_movimiento AS tipoMovimiento,
                cantidad AS cantidad,
                motivo AS motivo,
                id_empleado AS empleado,
                DATE_FORMAT(
                    fecha_movimiento,
                    '%d/%m/%Y %H:%i:%s'
                ) AS fechaMovimiento
             FROM Movimiento_Inventario
             WHERE id_movimiento_inventario = ?`,
            [codigo]
        );

        res.status(201).json({
            mensaje:
                "Movimiento de inventario registrado correctamente.",
            movimiento: nuevoMovimiento[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                mensaje:
                    "El código del movimiento ya existe."
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                mensaje:
                    "El producto o empleado seleccionado no existe."
            });
        }

        res.status(500).json({
            mensaje:
                "Error al registrar el movimiento de inventario."
        });
    }
});


// PUT - Modificar movimiento de inventario
app.put(
    "/api/movimientos-inventario/:codigo",
    async (req, res) => {
        const codigoOriginal = req.params.codigo;

        const {
            codigo,
            producto,
            tipoMovimiento,
            cantidad,
            motivo,
            empleado
        } = req.body;

        if (
            !codigo ||
            !producto ||
            !tipoMovimiento ||
            cantidad === undefined ||
            !motivo ||
            !empleado
        ) {
            return res.status(400).json({
                mensaje:
                    "Todos los campos obligatorios deben estar completos."
            });
        }

        const cantidadNumero = Number(cantidad);

        if (
            !Number.isInteger(cantidadNumero) ||
            cantidadNumero <= 0
        ) {
            return res.status(400).json({
                mensaje:
                    "La cantidad debe ser un número entero mayor a 0."
            });
        }

        if (
            !["ENTRADA", "SALIDA", "AJUSTE"].includes(
                tipoMovimiento
            )
        ) {
            return res.status(400).json({
                mensaje:
                    "El tipo de movimiento seleccionado no es válido."
            });
        }

        try {
            // Verificar movimiento original
            const [movimientoExiste] = await db.query(
                `SELECT id_movimiento_inventario
                 FROM Movimiento_Inventario
                 WHERE id_movimiento_inventario = ?`,
                [codigoOriginal]
            );

            if (movimientoExiste.length === 0) {
                return res.status(404).json({
                    mensaje:
                        "El movimiento de inventario no existe."
                });
            }

            // Verificar nuevo código
            const [codigoExiste] = await db.query(
                `SELECT id_movimiento_inventario
                 FROM Movimiento_Inventario
                 WHERE id_movimiento_inventario = ?
                 AND id_movimiento_inventario <> ?`,
                [codigo, codigoOriginal]
            );

            if (codigoExiste.length > 0) {
                return res.status(400).json({
                    mensaje:
                        `El Código ${codigo} ya existe.`
                });
            }

            // Verificar producto activo
            const [productoExiste] = await db.query(
                `SELECT id_producto
                 FROM Productos
                 WHERE id_producto = ?
                 AND estado = 'Sí'`,
                [producto]
            );

            if (productoExiste.length === 0) {
                return res.status(400).json({
                    mensaje:
                        "El producto seleccionado no existe o está inactivo."
                });
            }

            // Verificar empleado
            const [empleadoExiste] = await db.query(
                `SELECT id_empleado
                 FROM Empleados
                 WHERE id_empleado = ?`,
                [empleado]
            );

            if (empleadoExiste.length === 0) {
                return res.status(400).json({
                    mensaje:
                        "El empleado seleccionado no existe."
                });
            }

            await db.query(
                `UPDATE Movimiento_Inventario
                 SET
                    id_movimiento_inventario = ?,
                    id_producto = ?,
                    tipo_movimiento = ?,
                    cantidad = ?,
                    motivo = ?,
                    id_empleado = ?
                 WHERE id_movimiento_inventario = ?`,
                [
                    codigo,
                    producto,
                    tipoMovimiento,
                    cantidadNumero,
                    motivo.trim(),
                    empleado,
                    codigoOriginal
                ]
            );

            const [movimientoActualizado] =
                await db.query(
                    `SELECT
                        id_movimiento_inventario AS codigo,
                        id_producto AS producto,
                        tipo_movimiento AS tipoMovimiento,
                        cantidad AS cantidad,
                        motivo AS motivo,
                        id_empleado AS empleado,
                        DATE_FORMAT(
                            fecha_movimiento,
                            '%d/%m/%Y %H:%i:%s'
                        ) AS fechaMovimiento
                     FROM Movimiento_Inventario
                     WHERE id_movimiento_inventario = ?`,
                    [codigo]
                );

            res.json({
                mensaje:
                    "Movimiento de inventario actualizado correctamente.",
                movimiento:
                    movimientoActualizado[0]
            });

        } catch (error) {
            console.error(error);

            if (error.code === "ER_DUP_ENTRY") {
                return res.status(400).json({
                    mensaje:
                        "El código del movimiento ya existe."
                });
            }

            if (error.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(400).json({
                    mensaje:
                        "El producto o empleado seleccionado no existe."
                });
            }

            res.status(500).json({
                mensaje:
                    "Error al actualizar el movimiento de inventario."
            });
        }
    }
);


// =========================================================
// PEDIDOS A PROVEEDORES
// =========================================================

// GET: Obtener todos los pedidos con sus detalles
app.get("/api/pedidos-proveedor", async (req, res) => {
  try {
    const [pedidos] = await db.query(`
      SELECT
        p.id_pedido_proveedor AS codigo,
        p.fecha_pedido AS fechaPedido,
        p.id_proveedor AS proveedor,
        pr.nombre_proveedor AS nombreProveedor,
        p.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        p.estado AS estado,
        p.observacion AS observacion
      FROM Pedido_Proveedor p
      INNER JOIN Proveedor pr ON p.id_proveedor = pr.id_proveedor
      INNER JOIN Empleados e ON p.id_empleado = e.id_empleado
      ORDER BY p.id_pedido_proveedor
    `);

    const [detalles] = await db.query(`
      SELECT
        d.id_detalle_pedido_proveedor AS idDetalle,
        d.id_pedido_proveedor AS codigoPedido,
        d.id_producto AS producto,
        pr.nombre_producto AS nombreProducto,
        d.cantidad AS cantidad
      FROM Detalle_Pedido_Proveedor d
      INNER JOIN Productos pr ON d.id_producto = pr.id_producto
      ORDER BY d.id_detalle_pedido_proveedor
    `);

    const pedidosConDetalles = pedidos.map((pedido) => ({
      ...pedido,
      fechaPedido: pedido.fechaPedido
        ? new Date(pedido.fechaPedido).toLocaleString("es-PY")
        : "",
      detalles: detalles
        .filter((detalle) => detalle.codigoPedido === pedido.codigo)
        .map((detalle) => ({
          idDetalle: detalle.idDetalle,
          producto: detalle.producto,
          nombreProducto: detalle.nombreProducto,
          cantidad: Number(detalle.cantidad),
        })),
    }));

    res.json(pedidosConDetalles);
  } catch (error) {
    console.error("Error al obtener pedidos a proveedores:", error);
    res.status(500).json({
      mensaje: "Error al obtener los pedidos a proveedores.",
      error: error.message,
    });
  }
});

// POST: Registrar un pedido a proveedor
app.post("/api/pedidos-proveedor", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigo, proveedor, empleado, estado, observacion, detalles } = req.body;

    if (
      !codigo ||
      !proveedor ||
      !empleado ||
      !estado ||
      !Array.isArray(detalles) ||
      detalles.length === 0
    ) {
      return res.status(400).json({
        mensaje: "Complete todos los datos obligatorios del pedido.",
      });
    }

    if (codigo.trim().length < 1 || codigo.trim().length > 15) {
      return res.status(400).json({
        mensaje: "El código del pedido debe tener entre 1 y 15 caracteres.",
      });
    }

    // 1. Verificar código duplicado
    const [pedidoExistente] = await connection.query(
      `SELECT id_pedido_proveedor FROM Pedido_Proveedor WHERE id_pedido_proveedor = ?`,
      [codigo.trim()]
    );

    if (pedidoExistente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de pedido "${codigo}" ya existe.`,
      });
    }

    // 2. Verificar proveedor activo
    const [proveedorExiste] = await connection.query(
      `SELECT id_proveedor FROM Proveedor WHERE id_proveedor = ? AND estado = 'Sí'`,
      [proveedor]
    );

    if (proveedorExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El proveedor seleccionado no existe o se encuentra inactivo.",
      });
    }

    // 3. Verificar empleado
    const [empleadoExiste] = await connection.query(
      `SELECT id_empleado FROM Empleados WHERE id_empleado = ?`,
      [empleado]
    );

    if (empleadoExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El empleado seleccionado no existe.",
      });
    }

    // 4. Verificar estado
    const estadosPermitidos = ["REGISTRADO", "ENVIADO", "RECIBIDO", "CANCELADO"];
    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        mensaje: "El estado del pedido no es válido.",
      });
    }

    // 5. Verificar productos y cantidades
    for (const detalle of detalles) {
      if (
        !detalle.producto ||
        !Number.isInteger(Number(detalle.cantidad)) ||
        Number(detalle.cantidad) <= 0
      ) {
        return res.status(400).json({
          mensaje: "Los detalles del pedido contienen datos inválidos.",
        });
      }

      const [productoExiste] = await connection.query(
        `SELECT id_producto FROM Productos WHERE id_producto = ? AND estado = 'Sí'`,
        [detalle.producto]
      );

      if (productoExiste.length === 0) {
        return res.status(400).json({
          mensaje: `El producto "${detalle.producto}" no existe o está inactivo.`,
        });
      }
    }

    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO Pedido_Proveedor (
        id_pedido_proveedor,
        id_proveedor,
        id_empleado,
        estado,
        observacion
      ) VALUES (?, ?, ?, ?, ?)`,
      [codigo.trim(), proveedor, empleado, estado, observacion ? observacion.trim() : null]
    );

    let contadorDetalle = 1;
    for (const detalle of detalles) {
      const idDetalle = `${codigo.trim()}${String(contadorDetalle).padStart(5, "0")}`.slice(0, 15);

      await connection.query(
        `INSERT INTO Detalle_Pedido_Proveedor (
          id_detalle_pedido_proveedor,
          id_pedido_proveedor,
          id_producto,
          cantidad
        ) VALUES (?, ?, ?, ?)`,
        [idDetalle, codigo.trim(), detalle.producto, Number(detalle.cantidad)]
      );

      contadorDetalle++;
    }

    await connection.commit();

    // Consultar el registro insertado
    const [pedidoCreado] = await connection.query(
      `SELECT
        p.id_pedido_proveedor AS codigo,
        DATE_FORMAT(p.fecha_pedido, '%d/%m/%Y %H:%i:%s') AS fechaPedido,
        p.id_proveedor AS proveedor,
        pr.nombre_proveedor AS nombreProveedor,
        p.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        p.estado AS estado,
        p.observacion AS observacion
      FROM Pedido_Proveedor p
      INNER JOIN Proveedor pr ON p.id_proveedor = pr.id_proveedor
      INNER JOIN Empleados e ON p.id_empleado = e.id_empleado
      WHERE p.id_pedido_proveedor = ?`,
      [codigo.trim()]
    );

    const [detallesCreados] = await connection.query(
      `SELECT
        d.id_detalle_pedido_proveedor AS idDetalle,
        d.id_producto AS producto,
        pr.nombre_producto AS nombreProducto,
        d.cantidad AS cantidad
      FROM Detalle_Pedido_Proveedor d
      INNER JOIN Productos pr ON d.id_producto = pr.id_producto
      WHERE d.id_pedido_proveedor = ?
      ORDER BY d.id_detalle_pedido_proveedor`,
      [codigo.trim()]
    );

    res.status(201).json({
      mensaje: "Pedido a proveedor registrado correctamente.",
      pedido: {
        ...pedidoCreado[0],
        detalles: detallesCreados.map(d => ({ ...d, cantidad: Number(d.cantidad) })),
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al registrar pedido a proveedor:", error);
    res.status(500).json({
      mensaje: "Error al registrar el pedido a proveedor.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// PUT: Modificar un pedido a proveedor
app.put("/api/pedidos-proveedor/:codigoOriginal", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigoOriginal } = req.params;
    const { codigo, proveedor, empleado, estado, observacion, detalles } = req.body;

    if (
      !codigo ||
      !proveedor ||
      !empleado ||
      !estado ||
      !Array.isArray(detalles) ||
      detalles.length === 0
    ) {
      return res.status(400).json({
        mensaje: "Complete todos los datos obligatorios del pedido.",
      });
    }

    if (codigo.trim().length < 1 || codigo.trim().length > 15) {
      return res.status(400).json({
        mensaje: "El código del pedido debe tener entre 1 y 15 caracteres.",
      });
    }

    // 1. Verificar pedido original
    const [pedidoExiste] = await connection.query(
      `SELECT id_pedido_proveedor FROM Pedido_Proveedor WHERE id_pedido_proveedor = ?`,
      [codigoOriginal]
    );

    if (pedidoExiste.length === 0) {
      return res.status(404).json({
        mensaje: "El pedido a proveedor no existe.",
      });
    }

    // 2. Si cambió el código, verificar que no exista el nuevo
    if (codigo.trim() !== codigoOriginal) {
      const [codigoDuplicado] = await connection.query(
        `SELECT id_pedido_proveedor FROM Pedido_Proveedor WHERE id_pedido_proveedor = ?`,
        [codigo.trim()]
      );

      if (codigoDuplicado.length > 0) {
        return res.status(409).json({
          mensaje: `El código de pedido "${codigo}" ya existe.`,
        });
      }
    }

    // 3. Verificar proveedor activo
    const [proveedorExiste] = await connection.query(
      `SELECT id_proveedor FROM Proveedor WHERE id_proveedor = ? AND estado = 'Sí'`,
      [proveedor]
    );

    if (proveedorExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El proveedor seleccionado no existe o se encuentra inactivo.",
      });
    }

    // 4. Verificar empleado
    const [empleadoExiste] = await connection.query(
      `SELECT id_empleado FROM Empleados WHERE id_empleado = ?`,
      [empleado]
    );

    if (empleadoExiste.length === 0) {
      return res.status(400).json({
        mensaje: "El empleado seleccionado no existe.",
      });
    }

    // 5. Verificar productos y cantidades
    for (const detalle of detalles) {
      if (
        !detalle.producto ||
        !Number.isInteger(Number(detalle.cantidad)) ||
        Number(detalle.cantidad) <= 0
      ) {
        return res.status(400).json({
          mensaje: "Los detalles del pedido contienen datos inválidos.",
        });
      }

      const [productoExiste] = await connection.query(
        `SELECT id_producto FROM Productos WHERE id_producto = ? AND estado = 'Sí'`,
        [detalle.producto]
      );

      if (productoExiste.length === 0) {
        return res.status(400).json({
          mensaje: `El producto "${detalle.producto}" no existe o está inactivo.`,
        });
      }
    }

    await connection.beginTransaction();

    // Eliminar detalles anteriores
    await connection.query(
      `DELETE FROM Detalle_Pedido_Proveedor WHERE id_pedido_proveedor = ?`,
      [codigoOriginal]
    );

    // Actualizar datos del pedido
    await connection.query(
      `UPDATE Pedido_Proveedor
       SET
         id_pedido_proveedor = ?,
         id_proveedor = ?,
         id_empleado = ?,
         estado = ?,
         observacion = ?
       WHERE id_pedido_proveedor = ?`,
      [
        codigo.trim(),
        proveedor,
        empleado,
        estado,
        observacion ? observacion.trim() : null,
        codigoOriginal,
      ]
    );

    // Reinsertar nuevos detalles
    let contadorDetalle = 1;
    for (const detalle of detalles) {
      const idDetalle = `${codigo.trim()}${String(contadorDetalle).padStart(5, "0")}`.slice(0, 15);

      await connection.query(
        `INSERT INTO Detalle_Pedido_Proveedor (
          id_detalle_pedido_proveedor,
          id_pedido_proveedor,
          id_producto,
          cantidad
        ) VALUES (?, ?, ?, ?)`,
        [idDetalle, codigo.trim(), detalle.producto, Number(detalle.cantidad)]
      );

      contadorDetalle++;
    }

    await connection.commit();

    // Consultar los datos actualizados
    const [pedidoActualizado] = await connection.query(
      `SELECT
        p.id_pedido_proveedor AS codigo,
        DATE_FORMAT(p.fecha_pedido, '%d/%m/%Y %H:%i:%s') AS fechaPedido,
        p.id_proveedor AS proveedor,
        pr.nombre_proveedor AS nombreProveedor,
        p.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        p.estado AS estado,
        p.observacion AS observacion
      FROM Pedido_Proveedor p
      INNER JOIN Proveedor pr ON p.id_proveedor = pr.id_proveedor
      INNER JOIN Empleados e ON p.id_empleado = e.id_empleado
      WHERE p.id_pedido_proveedor = ?`,
      [codigo.trim()]
    );

    const [detallesActualizados] = await connection.query(
      `SELECT
        d.id_detalle_pedido_proveedor AS idDetalle,
        d.id_producto AS producto,
        pr.nombre_producto AS nombreProducto,
        d.cantidad AS cantidad
      FROM Detalle_Pedido_Proveedor d
      INNER JOIN Productos pr ON d.id_producto = pr.id_producto
      WHERE d.id_pedido_proveedor = ?
      ORDER BY d.id_detalle_pedido_proveedor`,
      [codigo.trim()]
    );

    res.json({
      mensaje: "Pedido a proveedor actualizado correctamente.",
      pedido: {
        ...pedidoActualizado[0],
        detalles: detallesActualizados.map(d => ({ ...d, cantidad: Number(d.cantidad) })),
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al actualizar pedido a proveedor:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
      return res.status(409).json({
        mensaje: "No se puede modificar el código porque el pedido ya está siendo utilizado en compras u otros registros.",
      });
    }

    res.status(500).json({
      mensaje: "Error al actualizar el pedido a proveedor.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// ======================================================
// COMPRAS
// ======================================================

// ======================================================
// COMPRAS Y ACTUALIZACIÓN AUTOMÁTICA DE INVENTARIO
// ======================================================

// GET: Obtener compras con sus detalles
app.get("/api/compras", async (req, res) => {
  try {
    const [compras] = await db.query(`
      SELECT
        c.id_compra AS codigo,
        DATE_FORMAT(c.fecha_compra, '%d/%m/%Y %H:%i:%s') AS fechaCompra,
        c.id_proveedor AS proveedor,
        pr.nombre_proveedor AS nombreProveedor,
        c.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        c.id_pedido_proveedor AS pedidoProveedor,
        c.total_compra AS totalCompra,
        c.estado
      FROM Compras c
      INNER JOIN Proveedor pr ON c.id_proveedor = pr.id_proveedor
      INNER JOIN Empleados e ON c.id_empleado = e.id_empleado
      ORDER BY c.fecha_compra DESC
    `);

    const comprasConDetalles = [];

    for (const compra of compras) {
      const [detalles] = await db.query(
        `
        SELECT
          dc.id_detalle_compra AS idDetalle,
          dc.id_compra AS codigoCompra,
          dc.id_producto AS producto,
          p.nombre_producto AS nombreProducto,
          COALESCE(dpp.cantidad, dc.cantidad) AS cantidadSolicitada,
          dc.cantidad AS cantidadRecibida,
          dc.precio_unitario AS precioUnitario,
          dc.subtotal AS subtotal
        FROM Detalle_Compra dc
        INNER JOIN Productos p ON p.id_producto = dc.id_producto
        LEFT JOIN Detalle_Pedido_Proveedor dpp 
          ON dpp.id_pedido_proveedor = ? AND dpp.id_producto = dc.id_producto
        WHERE dc.id_compra = ?
        ORDER BY dc.id_detalle_compra
        `,
        [compra.pedidoProveedor, compra.codigo]
      );

      comprasConDetalles.push({
        ...compra,
        totalCompra: Number(compra.totalCompra || 0),
        detalles: detalles.map((d) => ({
          ...d,
          cantidadSolicitada: Number(d.cantidadSolicitada || 0),
          cantidadRecibida: Number(d.cantidadRecibida || 0),
          precioUnitario: Number(d.precioUnitario || 0),
          subtotal: Number(d.subtotal || 0),
        })),
      });
    }

    res.json(comprasConDetalles);
  } catch (error) {
    console.error("Error al obtener compras:", error);
    res.status(500).json({ mensaje: "Error al obtener las compras.", error: error.message });
  }
});

// POST: Registrar una compra e incrementar el stock en Productos
app.post("/api/compras", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigo, pedidoProveedor, proveedor, empleado, estado, detalles } = req.body;

    if (!codigo || !pedidoProveedor || !proveedor || !empleado) {
      return res.status(400).json({ mensaje: "Faltan datos obligatorios de la compra." });
    }

    if (codigo.trim().length < 1 || codigo.trim().length > 15) {
      return res.status(400).json({ mensaje: "El código de compra debe tener entre 1 y 15 caracteres." });
    }

    if (!Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({ mensaje: "La compra debe contener al menos un detalle de producto." });
    }

    // 1. Verificar si la compra ya existe
    const [compraExistente] = await connection.query(
      `SELECT id_compra FROM Compras WHERE id_compra = ?`,
      [codigo.trim()]
    );

    if (compraExistente.length > 0) {
      return res.status(409).json({ mensaje: `El código de compra "${codigo}" ya está registrado.` });
    }

    // 2. Verificar existencia del pedido a proveedor
    const [pedidoRows] = await connection.query(
      `SELECT id_pedido_proveedor, id_proveedor, id_empleado FROM Pedido_Proveedor WHERE id_pedido_proveedor = ?`,
      [pedidoProveedor]
    );

    if (pedidoRows.length === 0) {
      return res.status(404).json({ mensaje: "El pedido a proveedor seleccionado no existe." });
    }

    let totalCalculado = 0;
    const detallesProcesados = [];

    for (const d of detalles) {
      const cantRecibida = Number(d.cantidadRecibida || 0);
      const precioUnit = Number(d.precioUnitario || 0);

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

    const estadoFinalCompra = estado || "RECIBIDA";

    await connection.beginTransaction();

    // 3. Insertar Cabecera de Compra
    await connection.query(
      `INSERT INTO Compras (
        id_compra,
        id_proveedor,
        id_empleado,
        id_pedido_proveedor,
        total_compra,
        estado
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [codigo.trim(), proveedor, empleado, pedidoProveedor, totalCalculado, estadoFinalCompra]
    );

    // 4. Insertar Detalle e Incrementar Stock
    let contadorDetalle = 1;
    for (const det of detallesProcesados) {
      const idDetalle = `${codigo.trim()}${String(contadorDetalle).padStart(5, "0")}`.slice(0, 15);

      await connection.query(
        `INSERT INTO Detalle_Compra (
          id_detalle_compra,
          id_compra,
          id_producto,
          cantidad,
          precio_unitario,
          subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [idDetalle, codigo.trim(), det.producto, det.cantidadRecibida, det.precioUnitario, det.subtotal]
      );

      // INCREMENTAR EL STOCK EN PRODUCTOS SI LA COMPRA NO ESTÁ CANCELADA
      if (estadoFinalCompra !== "CANCELADA") {
        await connection.query(
          `UPDATE Productos SET stock = stock + ? WHERE id_producto = ?`,
          [det.cantidadRecibida, det.producto]
        );
      }

      contadorDetalle++;
    }

    // 5. Actualizar el estado del Pedido a Proveedor
    await connection.query(
      `UPDATE Pedido_Proveedor SET estado = ? WHERE id_pedido_proveedor = ?`,
      [estadoFinalCompra === "PARCIAL" ? "PARCIAL" : "RECIBIDO", pedidoProveedor]
    );

    await connection.commit();

    // Consultar registro resultante
    const [compraCreada] = await connection.query(
      `SELECT
        c.id_compra AS codigo,
        DATE_FORMAT(c.fecha_compra, '%d/%m/%Y %H:%i:%s') AS fechaCompra,
        c.id_proveedor AS proveedor,
        c.id_empleado AS empleado,
        c.id_pedido_proveedor AS pedidoProveedor,
        c.total_compra AS totalCompra,
        c.estado
      FROM Compras c
      WHERE c.id_compra = ?`,
      [codigo.trim()]
    );

    const [detallesCreados] = await connection.query(
      `SELECT
        dc.id_detalle_compra AS idDetalle,
        dc.id_compra AS codigoCompra,
        dc.id_producto AS producto,
        p.nombre_producto AS nombreProducto,
        dc.cantidad AS cantidadRecibida,
        dc.precio_unitario AS precioUnitario,
        dc.subtotal AS subtotal
      FROM Detalle_Compra dc
      INNER JOIN Productos p ON p.id_producto = dc.id_producto
      WHERE dc.id_compra = ?`,
      [codigo.trim()]
    );

    res.status(201).json({
      mensaje: "Compra registrada correctamente y stock actualizado.",
      compra: {
        ...compraCreada[0],
        totalCompra: Number(compraCreada[0].totalCompra || 0),
        detalles: detallesCreados.map(d => ({
          ...d,
          cantidadRecibida: Number(d.cantidadRecibida),
          precioUnitario: Number(d.precioUnitario),
          subtotal: Number(d.subtotal),
        })),
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al registrar la compra:", error);
    res.status(500).json({ mensaje: "Error al registrar la compra.", error: error.message });
  } finally {
    connection.release();
  }
});

// PUT: Modificar Compra y Reajustar Inventario (Stock)
app.put("/api/compras/:codigoOriginal", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigoOriginal } = req.params;
    const { codigo, proveedor, empleado, estado, detalles } = req.body;

    if (!codigo || !proveedor || !empleado) {
      return res.status(400).json({ mensaje: "Faltan datos obligatorios." });
    }

    // 1. Obtener detalles antiguos para revertir su stock antes del ajuste
    const [compraAnterior] = await connection.query(
      `SELECT id_compra, id_pedido_proveedor, estado FROM Compras WHERE id_compra = ?`,
      [codigoOriginal]
    );

    if (compraAnterior.length === 0) {
      return res.status(404).json({ mensaje: "La compra a modificar no existe." });
    }

    const [detallesAnteriores] = await connection.query(
      `SELECT id_producto, cantidad FROM Detalle_Compra WHERE id_compra = ?`,
      [codigoOriginal]
    );

    await connection.beginTransaction();

    // 2. Revertir el stock previo si la compra estaba activa
    if (compraAnterior[0].estado !== "CANCELADA") {
      for (const detAnt of detallesAnteriores) {
        await connection.query(
          `UPDATE Productos SET stock = GREATEST(0, stock - ?) WHERE id_producto = ?`,
          [detAnt.cantidad, detAnt.id_producto]
        );
      }
    }

    // 3. Eliminar detalles viejos de compra
    await connection.query(`DELETE FROM Detalle_Compra WHERE id_compra = ?`, [codigoOriginal]);

    let totalCalculado = 0;
    const nuevosDetalles = [];

    for (const d of detalles) {
      const cantRecibida = Number(d.cantidadRecibida || 0);
      const precioUnit = Number(d.precioUnitario || 0);
      const subtotal = cantRecibida * precioUnit;
      totalCalculado += subtotal;

      nuevosDetalles.push({
        producto: d.producto,
        cantidadRecibida: cantRecibida,
        precioUnitario: precioUnit,
        subtotal,
      });
    }

    // 4. Actualizar la cabecera de la compra
    await connection.query(
      `UPDATE Compras
       SET id_compra = ?, id_proveedor = ?, id_empleado = ?, total_compra = ?, estado = ?
       WHERE id_compra = ?`,
      [codigo.trim(), proveedor, empleado, totalCalculado, estado || "RECIBIDA", codigoOriginal]
    );

    // 5. Reinsertar los nuevos detalles y aplicar el nuevo stock
    let contadorDetalle = 1;
    for (const det of nuevosDetalles) {
      const idDetalle = `${codigo.trim()}${String(contadorDetalle).padStart(5, "0")}`.slice(0, 15);

      await connection.query(
        `INSERT INTO Detalle_Compra (
          id_detalle_compra, id_compra, id_producto, cantidad, precio_unitario, subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [idDetalle, codigo.trim(), det.producto, det.cantidadRecibida, det.precioUnitario, det.subtotal]
      );

      if (estado !== "CANCELADA") {
        await connection.query(
          `UPDATE Productos SET stock = stock + ? WHERE id_producto = ?`,
          [det.cantidadRecibida, det.producto]
        );
      }

      contadorDetalle++;
    }

    await connection.commit();

    // Consultar datos actualizados
    const [compraActualizada] = await connection.query(
      `SELECT
        c.id_compra AS codigo,
        DATE_FORMAT(c.fecha_compra, '%d/%m/%Y %H:%i:%s') AS fechaCompra,
        c.id_proveedor AS proveedor,
        c.id_empleado AS empleado,
        c.id_pedido_proveedor AS pedidoProveedor,
        c.total_compra AS totalCompra,
        c.estado
      FROM Compras c
      WHERE c.id_compra = ?`,
      [codigo.trim()]
    );

    const [detallesActualizados] = await connection.query(
      `SELECT
        dc.id_detalle_compra AS idDetalle,
        dc.id_compra AS codigoCompra,
        dc.id_producto AS producto,
        p.nombre_producto AS nombreProducto,
        dc.cantidad AS cantidadRecibida,
        dc.precio_unitario AS precioUnitario,
        dc.subtotal AS subtotal
      FROM Detalle_Compra dc
      INNER JOIN Productos p ON p.id_producto = dc.id_producto
      WHERE dc.id_compra = ?`,
      [codigo.trim()]
    );

    res.json({
      mensaje: "Compra actualizada correctamente y stock reajustado.",
      compra: {
        ...compraActualizada[0],
        totalCompra: Number(compraActualizada[0].totalCompra || 0),
        detalles: detallesActualizados.map(d => ({
          ...d,
          cantidadRecibida: Number(d.cantidadRecibida),
          precioUnitario: Number(d.precioUnitario),
          subtotal: Number(d.subtotal),
        })),
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al modificar la compra:", error);
    res.status(500).json({ mensaje: "Error al actualizar la compra.", error: error.message });
  } finally {
    connection.release();
  }
});

// PUT: Activar / Desactivar (Cancelar) Compra con reajuste de inventario
app.put("/api/compras/:codigo/estado", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigo } = req.params;
    const { estado } = req.body;

    const [compra] = await connection.query(
      `SELECT id_compra, estado FROM Compras WHERE id_compra = ?`,
      [codigo]
    );

    if (compra.length === 0) {
      return res.status(404).json({ mensaje: "La compra no existe." });
    }

    const estadoAnterior = compra[0].estado;
    const nuevoEstado = estado || (estadoAnterior === "CANCELADA" ? "REGISTRADA" : "CANCELADA");

    const [detalles] = await connection.query(
      `SELECT id_producto, cantidad FROM Detalle_Compra WHERE id_compra = ?`,
      [codigo]
    );

    await connection.beginTransaction();

    // Si pasa a CANCELADA, se resta la cantidad del stock
    if (nuevoEstado === "CANCELADA" && estadoAnterior !== "CANCELADA") {
      for (const d of detalles) {
        await connection.query(
          `UPDATE Productos SET stock = GREATEST(0, stock - ?) WHERE id_producto = ?`,
          [d.cantidad, d.id_producto]
        );
      }
    } 
    // Si se reactiva desde CANCELADA, se vuelve a sumar al stock
    else if (nuevoEstado !== "CANCELADA" && estadoAnterior === "CANCELADA") {
      for (const d of detalles) {
        await connection.query(
          `UPDATE Productos SET stock = stock + ? WHERE id_producto = ?`,
          [d.cantidad, d.id_producto]
        );
      }
    }

    await connection.query(`UPDATE Compras SET estado = ? WHERE id_compra = ?`, [nuevoEstado, codigo]);

    await connection.commit();

    res.json({ mensaje: `El estado de la compra cambió a ${nuevoEstado}.`, estado: nuevoEstado });
  } catch (error) {
    await connection.rollback();
    console.error("Error al cambiar estado de la compra:", error);
    res.status(500).json({ mensaje: "Error al actualizar el estado de la compra.", error: error.message });
  } finally {
    connection.release();
  }
});

// ======================================================
// PEDIDOS DE CLIENTE Y DETALLE DE PEDIDO DE CLIENTE
// ======================================================

function obtenerHoyLocalISO() {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, "0");
  const d = String(ahora.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function esFechaCalendarioValida(anio, mes, dia) {
  const y = Number(anio);
  const m = Number(mes);
  const d = Number(dia);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) {
    return false;
  }
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const fecha = new Date(y, m - 1, d);
  return (
    fecha.getFullYear() === y &&
    fecha.getMonth() === m - 1 &&
    fecha.getDate() === d
  );
}

function resolverFechaPedidoSQL(fechaInput) {
  if (fechaInput === undefined || fechaInput === null || String(fechaInput).trim() === "") {
    return { fechaSQL: null };
  }

  const texto = String(fechaInput).trim();
  let anio, mes, dia;

  const isoMatch = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const latMatch = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);

  if (isoMatch) {
    anio = isoMatch[1];
    mes = isoMatch[2];
    dia = isoMatch[3];
  } else if (latMatch) {
    dia = latMatch[1];
    mes = latMatch[2];
    anio = latMatch[3];
  } else {
    return {
      error: "La fecha del pedido no tiene un formato válido (use YYYY-MM-DD).",
    };
  }

  if (!esFechaCalendarioValida(anio, mes, dia)) {
    return { error: "La fecha del pedido ingresada no existe en el calendario." };
  }

  const fechaISO = `${anio}-${mes}-${dia}`;
  const hoyISO = obtenerHoyLocalISO();

  if (fechaISO > hoyISO) {
    return {
      error: `La fecha del pedido (${fechaISO}) no puede ser una fecha futura (máximo hoy: ${hoyISO}).`,
    };
  }

  return { fechaSQL: `${fechaISO} 00:00:00` };
}

// GET: Obtener todos los pedidos de clientes con sus detalles
app.get("/api/pedidos-cliente", async (req, res) => {
  try {
    const [pedidos] = await db.query(`
      SELECT
        pc.id_pedido_cliente AS codigo,
        DATE_FORMAT(pc.fecha_pedido, '%Y-%m-%d') AS fechaPedidoISO,
        DATE_FORMAT(pc.fecha_pedido, '%d/%m/%Y %H:%i:%s') AS fechaPedido,
        pc.id_cliente AS cliente,
        CONCAT(cl.nombre, ' ', COALESCE(cl.apellido, '')) AS nombreCliente,
        pc.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        pc.estado AS estado,
        COALESCE(pc.observacion, '') AS observacion
      FROM pedido_cliente pc
      INNER JOIN cliente cl ON cl.id_cliente = pc.id_cliente
      INNER JOIN empleados e ON e.id_empleado = pc.id_empleado
      ORDER BY pc.fecha_pedido DESC, pc.id_pedido_cliente DESC
    `);

    const pedidosCompletos = [];

    for (const pc of pedidos) {
      const [detalles] = await db.query(
        `
        SELECT
          dpc.id_detalle_pedido_cliente AS idDetalle,
          dpc.id_pedido_cliente AS codigoPedido,
          dpc.id_producto AS producto,
          p.nombre_producto AS nombreProducto,
          dpc.cantidad AS cantidad,
          COALESCE(p.precio_venta, 0) AS precioUnitario,
          (dpc.cantidad * COALESCE(p.precio_venta, 0)) AS subtotal
        FROM detalle_pedido_cliente dpc
        INNER JOIN productos p ON p.id_producto = dpc.id_producto
        WHERE dpc.id_pedido_cliente = ?
        ORDER BY dpc.id_detalle_pedido_cliente
        `,
        [pc.codigo]
      );

      const detallesFormateados = detalles.map((d) => ({
        ...d,
        cantidad: Number(d.cantidad || 0),
        precioUnitario: Number(d.precioUnitario || 0),
        subtotal: Number(d.subtotal || 0),
      }));

      pedidosCompletos.push({
        ...pc,
        totalPedido: detallesFormateados.reduce(
          (acc, d) => acc + Number(d.subtotal || 0),
          0
        ),
        detalles: detallesFormateados,
      });
    }

    res.json(pedidosCompletos);
  } catch (error) {
    console.error("Error al obtener pedidos de cliente:", error);
    res.status(500).json({
      mensaje: "Error al obtener los pedidos de clientes.",
      error: error.message,
    });
  }
});

// POST: Registrar pedido de cliente + detalle
app.post("/api/pedidos-cliente", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const {
      codigo,
      cliente,
      empleado,
      estado,
      observacion,
      fechaPedido,
      detalles,
    } = req.body;

    if (!codigo || !cliente || !empleado) {
      return res.status(400).json({
        mensaje: "Código de pedido, cliente y empleado son obligatorios.",
      });
    }

    const codPedido = String(codigo).trim().toUpperCase();
    if (codPedido.length < 1 || codPedido.length > 10) {
      return res.status(400).json({
        mensaje: "El código del pedido debe tener entre 1 y 10 caracteres.",
      });
    }

    if (!Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({
        mensaje: "El pedido debe incluir al menos un producto.",
      });
    }

    const validacionFecha = resolverFechaPedidoSQL(fechaPedido);
    if (validacionFecha.error) {
      return res.status(400).json({ mensaje: validacionFecha.error });
    }

    await connection.beginTransaction();

    const [existe] = await connection.query(
      `SELECT id_pedido_cliente FROM pedido_cliente WHERE id_pedido_cliente = ?`,
      [codPedido]
    );
    if (existe.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        mensaje: `El código de pedido "${codPedido}" ya está registrado.`,
      });
    }

    const detallesValidados = [];
    for (const item of detalles) {
      const idProd = String(item.producto || "").trim();
      const cant = Number(item.cantidad || 0);

      if (!idProd || !Number.isInteger(cant) || cant <= 0) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `Cantidad inválida para el producto ${idProd || "desconocido"}.`,
        });
      }

      const [prodRows] = await connection.query(
        `SELECT id_producto, nombre_producto, COALESCE(precio_venta, 0) AS precio_venta
         FROM productos
         WHERE id_producto = ?`,
        [idProd]
      );
      if (prodRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          mensaje: `El producto "${idProd}" no existe.`,
        });
      }

      const precioUnit =
        item.precioUnitario !== undefined &&
        item.precioUnitario !== "" &&
        Number(item.precioUnitario) >= 0
          ? Number(item.precioUnitario)
          : Number(prodRows[0].precio_venta || 0);
      const subtotal = Number((cant * precioUnit).toFixed(2));

      detallesValidados.push({
        producto: idProd,
        nombreProducto: prodRows[0].nombre_producto,
        cantidad: cant,
        precioUnitario: precioUnit,
        subtotal,
      });
    }

    const estadoFinal = String(estado || "REGISTRADO")
      .trim()
      .toUpperCase()
      .slice(0, 30);

    const sqlInsertPedido = validacionFecha.fechaSQL
      ? `INSERT INTO pedido_cliente (
           id_pedido_cliente,
           fecha_pedido,
           id_cliente,
           id_empleado,
           estado,
           observacion
         ) VALUES (?, ?, ?, ?, ?, ?)`
      : `INSERT INTO pedido_cliente (
           id_pedido_cliente,
           fecha_pedido,
           id_cliente,
           id_empleado,
           estado,
           observacion
         ) VALUES (?, NOW(), ?, ?, ?, ?)`;

    const paramsInsertPedido = validacionFecha.fechaSQL
      ? [
          codPedido,
          validacionFecha.fechaSQL,
          String(cliente).trim(),
          String(empleado).trim(),
          estadoFinal,
          observacion ? String(observacion).trim().slice(0, 150) : null,
        ]
      : [
          codPedido,
          String(cliente).trim(),
          String(empleado).trim(),
          estadoFinal,
          observacion ? String(observacion).trim().slice(0, 150) : null,
        ];

    await connection.query(sqlInsertPedido, paramsInsertPedido);

    let idxDet = 1;
    for (const det of detallesValidados) {
      const idDet = `${codPedido}${String(idxDet).padStart(5, "0")}`.slice(0, 15);
      await connection.query(
        `INSERT INTO detalle_pedido_cliente (
          id_detalle_pedido_cliente,
          id_pedido_cliente,
          id_producto,
          cantidad
        ) VALUES (?, ?, ?, ?)`,
        [idDet, codPedido, det.producto, det.cantidad]
      );
      idxDet++;
    }

    await connection.commit();

    const [pedidoCreado] = await db.query(
      `
      SELECT
        pc.id_pedido_cliente AS codigo,
        DATE_FORMAT(pc.fecha_pedido, '%Y-%m-%d') AS fechaPedidoISO,
        DATE_FORMAT(pc.fecha_pedido, '%d/%m/%Y %H:%i:%s') AS fechaPedido,
        pc.id_cliente AS cliente,
        CONCAT(cl.nombre, ' ', COALESCE(cl.apellido, '')) AS nombreCliente,
        pc.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        pc.estado AS estado,
        COALESCE(pc.observacion, '') AS observacion
      FROM pedido_cliente pc
      INNER JOIN cliente cl ON cl.id_cliente = pc.id_cliente
      INNER JOIN empleados e ON e.id_empleado = pc.id_empleado
      WHERE pc.id_pedido_cliente = ?
      `,
      [codPedido]
    );

    res.status(201).json({
      mensaje: "Pedido de cliente registrado correctamente.",
      pedido: {
        ...(pedidoCreado[0] || {
          codigo: codPedido,
          cliente: String(cliente).trim(),
          empleado: String(empleado).trim(),
          estado: estadoFinal,
          observacion: observacion ? String(observacion).trim() : "",
        }),
        totalPedido: detallesValidados.reduce((acc, d) => acc + d.subtotal, 0),
        detalles: detallesValidados,
      },
    });
  } catch (error) {
    await connection.rollback();
    if (
      error.code === "ER_NO_REFERENCED_ROW_2" ||
      error.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensaje: "El cliente o empleado seleccionado no existe.",
      });
    }
    console.error("Error al registrar pedido de cliente:", error);
    res.status(500).json({
      mensaje: "Error al registrar el pedido de cliente.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// PUT: Modificar pedido de cliente + detalle
app.put("/api/pedidos-cliente/:codigo", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const codOriginal = String(req.params.codigo).trim().toUpperCase();
    const {
      codigo,
      cliente,
      empleado,
      estado,
      observacion,
      fechaPedido,
      detalles,
    } = req.body;

    if (
      !codigo ||
      !cliente ||
      !empleado ||
      !estado ||
      !Array.isArray(detalles) ||
      detalles.length === 0
    ) {
      return res.status(400).json({
        mensaje: "Complete todos los datos obligatorios del pedido.",
      });
    }

    const codNuevo = String(codigo).trim().toUpperCase();
    if (codNuevo.length < 1 || codNuevo.length > 10) {
      return res.status(400).json({
        mensaje: "El código del pedido debe tener entre 1 y 10 caracteres.",
      });
    }

    const validacionFecha = resolverFechaPedidoSQL(fechaPedido);
    if (validacionFecha.error) {
      return res.status(400).json({ mensaje: validacionFecha.error });
    }

    await connection.beginTransaction();

    const [existe] = await connection.query(
      `SELECT id_pedido_cliente FROM pedido_cliente WHERE id_pedido_cliente = ?`,
      [codOriginal]
    );
    if (existe.length === 0) {
      await connection.rollback();
      return res.status(404).json({ mensaje: "El pedido de cliente no existe." });
    }

    if (codNuevo !== codOriginal) {
      const [duplicado] = await connection.query(
        `SELECT id_pedido_cliente FROM pedido_cliente WHERE id_pedido_cliente = ?`,
        [codNuevo]
      );
      if (duplicado.length > 0) {
        await connection.rollback();
        return res.status(409).json({
          mensaje: `El código "${codNuevo}" ya está en uso.`,
        });
      }
    }

    const detallesValidados = [];
    for (const item of detalles) {
      const idProd = String(item.producto || "").trim();
      const cant = Number(item.cantidad || 0);
      if (!idProd || !Number.isInteger(cant) || cant <= 0) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `Cantidad inválida para el producto ${idProd || "desconocido"}.`,
        });
      }

      const [prodRows] = await connection.query(
        `SELECT id_producto, nombre_producto, COALESCE(precio_venta, 0) AS precio_venta
         FROM productos
         WHERE id_producto = ?`,
        [idProd]
      );
      if (prodRows.length === 0) {
        await connection.rollback();
        return res
          .status(404)
          .json({ mensaje: `El producto "${idProd}" no existe.` });
      }

      const precioUnit =
        item.precioUnitario !== undefined &&
        item.precioUnitario !== "" &&
        Number(item.precioUnitario) >= 0
          ? Number(item.precioUnitario)
          : Number(prodRows[0].precio_venta || 0);
      const subtotal = Number((cant * precioUnit).toFixed(2));

      detallesValidados.push({
        producto: idProd,
        nombreProducto: prodRows[0].nombre_producto,
        cantidad: cant,
        precioUnitario: precioUnit,
        subtotal,
      });
    }

    const estadoFinal = String(estado).trim().toUpperCase().slice(0, 30);

    const setFechaSQL = validacionFecha.fechaSQL ? ", fecha_pedido = ?" : "";
    const paramsUpdate = [
      codNuevo,
      String(cliente).trim(),
      String(empleado).trim(),
      estadoFinal,
      observacion ? String(observacion).trim().slice(0, 150) : null,
    ];
    if (validacionFecha.fechaSQL) {
      paramsUpdate.push(validacionFecha.fechaSQL);
    }
    paramsUpdate.push(codOriginal);

    await connection.query(
      `UPDATE pedido_cliente
       SET id_pedido_cliente = ?,
           id_cliente = ?,
           id_empleado = ?,
           estado = ?,
           observacion = ?${setFechaSQL}
       WHERE id_pedido_cliente = ?`,
      paramsUpdate
    );

    await connection.query(
      `DELETE FROM detalle_pedido_cliente WHERE id_pedido_cliente = ?`,
      [codNuevo]
    );

    let idxDet = 1;
    for (const det of detallesValidados) {
      const idDet = `${codNuevo}${String(idxDet).padStart(5, "0")}`.slice(0, 15);
      await connection.query(
        `INSERT INTO detalle_pedido_cliente (
          id_detalle_pedido_cliente,
          id_pedido_cliente,
          id_producto,
          cantidad
        ) VALUES (?, ?, ?, ?)`,
        [idDet, codNuevo, det.producto, det.cantidad]
      );
      idxDet++;
    }

    await connection.commit();

    const [pedidoActualizado] = await db.query(
      `
      SELECT
        pc.id_pedido_cliente AS codigo,
        DATE_FORMAT(pc.fecha_pedido, '%Y-%m-%d') AS fechaPedidoISO,
        DATE_FORMAT(pc.fecha_pedido, '%d/%m/%Y %H:%i:%s') AS fechaPedido,
        pc.id_cliente AS cliente,
        CONCAT(cl.nombre, ' ', COALESCE(cl.apellido, '')) AS nombreCliente,
        pc.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        pc.estado AS estado,
        COALESCE(pc.observacion, '') AS observacion
      FROM pedido_cliente pc
      INNER JOIN cliente cl ON cl.id_cliente = pc.id_cliente
      INNER JOIN empleados e ON e.id_empleado = pc.id_empleado
      WHERE pc.id_pedido_cliente = ?
      `,
      [codNuevo]
    );

    res.json({
      mensaje: "Pedido de cliente actualizado correctamente.",
      pedido: {
        ...(pedidoActualizado[0] || {
          codigo: codNuevo,
          cliente: String(cliente).trim(),
          empleado: String(empleado).trim(),
          estado: estadoFinal,
          observacion: observacion ? String(observacion).trim() : "",
        }),
        totalPedido: detallesValidados.reduce((acc, d) => acc + d.subtotal, 0),
        detalles: detallesValidados,
      },
    });
  } catch (error) {
    await connection.rollback();
    if (
      error.code === "ER_ROW_IS_REFERENCED_2" ||
      error.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensaje:
          "No se puede modificar el código del pedido porque ya tiene ventas asociadas.",
      });
    }
    console.error("Error al actualizar pedido de cliente:", error);
    res.status(500).json({
      mensaje: "Error al actualizar el pedido de cliente.",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// ======================================================
// VENTAS, DETALLE DE VENTA Y COMPROBANTES
// ======================================================

// Recalcula el estado de un pedido_cliente según ventas activas (no anuladas)
async function actualizarEstadoPedidoCliente(connection, idPedidoCliente) {
  const codPedido = String(idPedidoCliente || "").trim().toUpperCase();
  if (!codPedido) return null;

  const [pedidoRows] = await connection.query(
    `SELECT id_pedido_cliente, estado FROM pedido_cliente WHERE id_pedido_cliente = ? FOR UPDATE`,
    [codPedido]
  );
  if (pedidoRows.length === 0) return null;

  const [itemsPedidos] = await connection.query(
    `SELECT id_producto, SUM(cantidad) AS cantidadPedida
     FROM detalle_pedido_cliente
     WHERE id_pedido_cliente = ?
     GROUP BY id_producto`,
    [codPedido]
  );

  const [itemsVendidos] = await connection.query(
    `SELECT dv.id_producto, SUM(dv.cantidad) AS cantidadVendida
     FROM detalle_venta dv
     INNER JOIN ventas v ON v.id_venta = dv.id_venta
     WHERE v.id_pedido_cliente = ?
       AND COALESCE(v.estado, 'COMPLETADA') <> 'ANULADA'
     GROUP BY dv.id_producto`,
    [codPedido]
  );

  const mapaVendido = new Map(
    itemsVendidos.map((row) => [
      String(row.id_producto),
      Number(row.cantidadVendida || 0),
    ])
  );

  let totalCubierto = 0;
  let todoCubierto = itemsPedidos.length > 0;

  for (const item of itemsPedidos) {
    const pedida = Number(item.cantidadPedida || 0);
    const vendida = mapaVendido.get(String(item.id_producto)) || 0;
    totalCubierto += Math.min(pedida, vendida);
    if (vendida < pedida) {
      todoCubierto = false;
    }
  }

  let nuevoEstado = "REGISTRADO";
  if (totalCubierto <= 0) {
    nuevoEstado =
      pedidoRows[0].estado === "CANCELADO" ? "CANCELADO" : "REGISTRADO";
  } else if (todoCubierto) {
    nuevoEstado = "ATENDIDO";
  } else {
    nuevoEstado = "PARCIAL";
  }

  await connection.query(
    `UPDATE pedido_cliente SET estado = ? WHERE id_pedido_cliente = ?`,
    [nuevoEstado, codPedido]
  );

  return nuevoEstado;
}

// GET: Obtener ventas con sus detalles y comprobante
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
        v.id_empleado AS empleado,
        CONCAT(e.nombre, ' ', COALESCE(e.apellido, '')) AS nombreEmpleado,
        v.id_pedido_cliente AS pedidoCliente,
        COALESCE(v.forma_pago, 'EFECTIVO') AS formaPago,
        v.total_venta AS totalVenta,
        v.estado,
        cp.id_comprobante AS idComprobante,
        cp.tipo_comprobante AS tipoComprobante,
        cp.numero_comprobante AS numeroComprobante,
        DATE_FORMAT(cp.fecha_emision, '%d/%m/%Y %H:%i:%s') AS fechaEmision
      FROM ventas v
      INNER JOIN cliente cl ON cl.id_cliente = v.id_cliente
      INNER JOIN empleados e ON e.id_empleado = v.id_empleado
      LEFT JOIN comprobante cp ON cp.id_venta = v.id_venta
      ORDER BY v.fecha_venta DESC, v.id_venta DESC
    `);

    const ventasCompletas = [];

    for (const v of ventas) {
      const [detalles] = await db.query(
        `
        SELECT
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
        ORDER BY dv.id_detalle_venta
        `,
        [v.codigo]
      );

      ventasCompletas.push({
        ...v,
        totalVenta: Number(v.totalVenta || 0),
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
    res
      .status(500)
      .json({ mensaje: "Error al obtener las ventas.", error: error.message });
  }
});

// POST: Registrar venta + detalle + comprobante + descontar stock + actualizar pedido_cliente
app.post("/api/ventas", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const {
      codigo,
      cliente,
      empleado,
      pedidoCliente,
      tipoComprobante,
      numeroComprobante,
      formaPago,
      detalles,
    } = req.body;

    if (!codigo || !cliente || !empleado) {
      return res.status(400).json({
        mensaje: "Código de venta, cliente y empleado son obligatorios.",
      });
    }

    const codVenta = String(codigo).trim().toUpperCase();
    if (codVenta.length < 1 || codVenta.length > 10) {
      return res.status(400).json({
        mensaje: "El código de venta debe tener entre 1 y 10 caracteres.",
      });
    }

    if (!Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({
        mensaje: "La venta debe tener al menos un producto.",
      });
    }

    const formaPagoLimpia = ["EFECTIVO", "TRANSFERENCIA"].includes(
      String(formaPago || "EFECTIVO")
        .trim()
        .toUpperCase()
    )
      ? String(formaPago || "EFECTIVO")
          .trim()
          .toUpperCase()
      : "EFECTIVO";

    await connection.beginTransaction();

    // 1. Verificar que el código de venta no exista
    const [ventaExistente] = await connection.query(
      `SELECT id_venta FROM ventas WHERE id_venta = ?`,
      [codVenta]
    );

    if (ventaExistente.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        mensaje: `El código de venta "${codVenta}" ya está registrado.`,
      });
    }

    // 2. Si viene pedidoCliente, verificar existencia y que no esté CANCELADO
    const codPedido = pedidoCliente
      ? String(pedidoCliente).trim().toUpperCase()
      : null;

    if (codPedido) {
      const [pedRows] = await connection.query(
        `SELECT id_pedido_cliente, estado FROM pedido_cliente WHERE id_pedido_cliente = ? FOR UPDATE`,
        [codPedido]
      );
      if (pedRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          mensaje: `El pedido de cliente "${codPedido}" no existe.`,
        });
      }
      if (String(pedRows[0].estado || "").toUpperCase() === "CANCELADO") {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `El pedido de cliente "${codPedido}" está CANCELADO.`,
        });
      }
    }

    // 3. Validar productos y stock suficiente
    let totalCalculado = 0;
    const detallesValidados = [];

    for (const item of detalles) {
      const idProd = String(item.producto || "").trim();
      const cant = Number(item.cantidad || 0);

      if (!idProd || !Number.isInteger(cant) || cant <= 0) {
        await connection.rollback();
        return res.status(400).json({
          mensaje: `Cantidad inválida para el producto ${idProd || "desconocido"}.`,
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

    // 4. Insertar cabecera de venta
    await connection.query(
      `INSERT INTO ventas (
        id_venta,
        fecha_venta,
        id_cliente,
        id_empleado,
        id_pedido_cliente,
        forma_pago,
        total_venta,
        estado
      ) VALUES (?, NOW(), ?, ?, ?, ?, ?, 'COMPLETADA')`,
      [
        codVenta,
        String(cliente).trim(),
        String(empleado).trim(),
        codPedido,
        formaPagoLimpia,
        totalCalculado,
      ]
    );

    // 5. Insertar detalle_venta y descontar stock de productos
    let idxDet = 1;
    for (const det of detallesValidados) {
      const idDet = `${codVenta}${String(idxDet).padStart(4, "0")}`.slice(0, 15);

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
        `UPDATE productos
         SET stock = stock - ?
         WHERE id_producto = ?`,
        [det.cantidad, det.producto]
      );

      idxDet++;
    }

    // 6. Registrar comprobante (Ticket o Factura)
    const tipoComp = String(tipoComprobante || "TICKET")
      .trim()
      .toUpperCase()
      .slice(0, 50);
    const numComp = String(numeroComprobante || `T-${codVenta}`)
      .trim()
      .toUpperCase()
      .slice(0, 50);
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

    // 7. Actualizar estado del pedido_cliente si aplica (ATENDIDO / PARCIAL)
    let estadoPedidoActualizado = null;
    if (codPedido) {
      estadoPedidoActualizado = await actualizarEstadoPedidoCliente(
        connection,
        codPedido
      );
    }

    await connection.commit();

    res.status(201).json({
      mensaje: "Venta registrada, comprobante emitido y stock descontado.",
      estadoPedido: estadoPedidoActualizado,
      venta: {
        codigo: codVenta,
        cliente: String(cliente).trim(),
        empleado: String(empleado).trim(),
        pedidoCliente: codPedido,
        formaPago: formaPagoLimpia,
        totalVenta: totalCalculado,
        estado: "COMPLETADA",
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
    res
      .status(500)
      .json({ mensaje: "Error al registrar la venta.", error: error.message });
  } finally {
    connection.release();
  }
});

// PUT: Anular venta (reintegra stock y recalcula pedido_cliente si aplica)
app.put("/api/ventas/:codigo/anular", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const codVenta = String(req.params.codigo).trim().toUpperCase();

    await connection.beginTransaction();

    const [ventas] = await connection.query(
      `SELECT id_venta, id_pedido_cliente, total_venta, estado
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

    const codPedido = ventas[0].id_pedido_cliente;

    const [detalles] = await connection.query(
      `SELECT id_producto, cantidad FROM detalle_venta WHERE id_venta = ?`,
      [codVenta]
    );

    // 1. Devolver stock a productos
    for (const det of detalles) {
      await connection.query(
        `UPDATE productos SET stock = stock + ? WHERE id_producto = ?`,
        [Number(det.cantidad || 0), det.id_producto]
      );
    }

    // 2. Marcar venta como ANULADA
    await connection.query(
      `UPDATE ventas SET estado = 'ANULADA' WHERE id_venta = ?`,
      [codVenta]
    );

    // 3. Recalcular estado de pedido_cliente si tenía uno vinculado
    let estadoPedidoActualizado = null;
    if (codPedido) {
      estadoPedidoActualizado = await actualizarEstadoPedidoCliente(
        connection,
        codPedido
      );
    }

    await connection.commit();

    res.json({
      mensaje: "Venta anulada correctamente y stock reintegrado.",
      estado: "ANULADA",
      estadoPedido: estadoPedidoActualizado,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al anular venta:", error);
    res
      .status(500)
      .json({ mensaje: "Error al anular la venta.", error: error.message });
  } finally {
    connection.release();
  }
});



// mandarina, inicia servidor

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `oikoma tu servidor bro, en http://localhost:${PORT}`
    );

});