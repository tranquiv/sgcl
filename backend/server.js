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
// EMPRESAS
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
        console.error(error);

        res.status(500).json({
            mensaje:
                "Error al obtener las empresas.",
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
                mensaje:
                    "Todos los campos de la empresa son obligatorios."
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
            mensaje:
                "Empresa registrada correctamente.",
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
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje:
                    "El código de empresa ya existe."
            });
        }

        if (
            error.code ===
            "ER_NO_REFERENCED_ROW_2"
        ) {
            return res.status(400).json({
                mensaje:
                    "El distrito seleccionado no existe."
            });
        }

        res.status(500).json({
            mensaje:
                "Error al guardar la empresa.",
            error: error.message
        });
    }
});


// ==========================================
// ACTIVAR / DESACTIVAR EMPRESA
// IMPORTANTE: ESTA RUTA DEBE IR ANTES
// DEL PUT GENERAL
// ==========================================

app.put(
    "/api/empresas/:codigo/estado",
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
                    UPDATE Empresa
                    SET estado = ?
                    WHERE id_empresa = ?
                `, [
                    estado,
                    codigo
                ]);

            if (
                resultado.affectedRows === 0
            ) {
                return res.status(404).json({
                    mensaje:
                        "Empresa no encontrada."
                });
            }

            res.json({
                mensaje:
                    estado === "Sí"
                        ? "Empresa activada correctamente."
                        : "Empresa desactivada correctamente.",
                estado
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                mensaje:
                    "Error al cambiar el estado de la empresa.",
                error: error.message
            });
        }
    }
);


// ==========================================
// MODIFICAR EMPRESA
// ==========================================

app.put(
    "/api/empresas/:codigoOriginal",
    async (req, res) => {
        try {
            const codigoOriginal =
                req.params.codigoOriginal;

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
                    mensaje:
                        "Todos los campos de la empresa son obligatorios."
                });
            }

            // Buscar empresa original
            const [empresasEncontradas] =
                await db.query(`
                    SELECT
                        id_empresa,
                        nombre_empresa,
                        ruc,
                        direccion,
                        telefono,
                        correo,
                        id_distrito,
                        estado
                    FROM Empresa
                    WHERE id_empresa = ?
                `, [
                    codigoOriginal
                ]);

            if (
                empresasEncontradas.length === 0
            ) {
                return res.status(404).json({
                    mensaje:
                        "Empresa no encontrada."
                });
            }

            const empresaActual =
                empresasEncontradas[0];

            // Verificar nuevo código
            if (
                codigo !== codigoOriginal
            ) {
                const [existente] =
                    await db.query(`
                        SELECT id_empresa
                        FROM Empresa
                        WHERE id_empresa = ?
                    `, [
                        codigo
                    ]);

                if (existente.length > 0) {
                    return res.status(409).json({
                        mensaje:
                            "El nuevo código de empresa ya existe."
                    });
                }
            }

            // Verificar distrito
            const [distritoExiste] =
                await db.query(`
                    SELECT id_distrito
                    FROM Distritos
                    WHERE id_distrito = ?
                `, [
                    distrito
                ]);

            if (
                distritoExiste.length === 0
            ) {
                return res.status(400).json({
                    mensaje:
                        "El distrito seleccionado no existe."
                });
            }

            // Actualizar empresa
            const [resultado] =
                await db.query(`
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

            if (
                resultado.affectedRows === 0
            ) {
                return res.status(404).json({
                    mensaje:
                        "Empresa no encontrada."
                });
            }

            res.json({
                mensaje:
                    "Datos de la empresa actualizados correctamente.",
                empresa: {
                    codigo,
                    nombre,
                    ruc,
                    direccion,
                    telefono,
                    correo,
                    distrito,
                    estado:
                        empresaActual.estado || "Sí"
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
                        "No se puede cambiar el código de la empresa porque está siendo utilizado por otros registros."
                });
            }

            res.status(500).json({
                mensaje:
                    "Error al actualizar la empresa.",
                error: error.message
            });
        }
    }
);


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
        a.descripcion AS descripcion,
        a.id_empresa AS empresa,
        a.estado AS estado
      FROM Area a
      ORDER BY a.id_area
    `);

    res.json(filas);

  } catch (error) {
    console.error("Error al obtener áreas:", error);
    res.status(500).json({
      mensaje: "Error al obtener las áreas."
    });
  }
});


// REGISTRAR NUEVA ÁREA
app.post("/api/areas", async (req, res) => {
  try {
    const {
      codigo,
      nombre,
      empresa,
      estado
    } = req.body;

    if (!codigo || !nombre || !empresa) {
      return res.status(400).json({
        mensaje: "Código, nombre y empresa son obligatorios."
      });
    }

    // Verificar código duplicado
    const [existente] = await db.query(
      `SELECT id_area
       FROM Area
       WHERE id_area = ?`,
      [codigo]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        mensaje: `El código de área "${codigo}" ya existe.`
      });
    }

    // Verificar que la empresa exista
    const [empresaExiste] = await db.query(
      `SELECT id_empresa
       FROM Empresa
       WHERE id_empresa = ?`,
      [empresa]
    );

    if (empresaExiste.length === 0) {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe."
      });
    }

    await db.query(
      `INSERT INTO Area
       (id_area, nombre_area, id_empresa, estado)
       VALUES (?, ?, ?, ?)`,
      [
        codigo,
        nombre,
        empresa,
        estado || "Sí"
      ]
    );

    res.status(201).json({
      mensaje: "Área registrada correctamente.",
      codigo,
      nombre,
      empresa,
      estado: estado || "Sí"
    });

  } catch (error) {
    console.error("Error al registrar área:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: "El código de área ya existe."
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe."
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el área."
    });
  }
});


// ACTIVAR / DESACTIVAR ÁREA
// IMPORTANTE: esta ruta va antes del PUT general
app.put("/api/areas/:codigo/estado", async (req, res) => {
  try {
    const { codigo } = req.params;
    const { estado } = req.body;

    if (!estado) {
      return res.status(400).json({
        mensaje: "El estado es obligatorio."
      });
    }

    const [resultado] = await db.query(
      `UPDATE Area
       SET estado = ?
       WHERE id_area = ?`,
      [estado, codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Área no encontrada."
      });
    }

    res.json({
      mensaje: "Estado del área actualizado correctamente.",
      estado
    });

  } catch (error) {
    console.error(
      "Error al cambiar estado del área:",
      error
    );

    res.status(500).json({
      mensaje: "Error al cambiar el estado del área."
    });
  }
});


// MODIFICAR ÁREA
app.put("/api/areas/:codigoOriginal", async (req, res) => {
  try {
    const { codigoOriginal } = req.params;

    const {
      codigo,
      nombre,
      empresa
    } = req.body;

    if (!codigo || !nombre || !empresa) {
      return res.status(400).json({
        mensaje: "Código, nombre y empresa son obligatorios."
      });
    }

    // Verificar que el nuevo código no pertenezca
    // a otra área
    if (codigo !== codigoOriginal) {
      const [existente] = await db.query(
        `SELECT id_area
         FROM Area
         WHERE id_area = ?`,
        [codigo]
      );

      if (existente.length > 0) {
        return res.status(409).json({
          mensaje: `El código de área "${codigo}" ya existe.`
        });
      }
    }

    // Verificar empresa
    const [empresaExiste] = await db.query(
      `SELECT id_empresa
       FROM Empresa
       WHERE id_empresa = ?`,
      [empresa]
    );

    if (empresaExiste.length === 0) {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe."
      });
    }

    // Obtener estado actual
    const [areaActual] = await db.query(
      `SELECT estado
       FROM Area
       WHERE id_area = ?`,
      [codigoOriginal]
    );

    if (areaActual.length === 0) {
      return res.status(404).json({
        mensaje: "Área no encontrada."
      });
    }

    const estadoActual =
      areaActual[0].estado || "Sí";

    await db.query(
      `UPDATE Area
       SET
         id_area = ?,
         nombre_area = ?,
         id_empresa = ?
       WHERE id_area = ?`,
      [
        codigo,
        nombre,
        empresa,
        codigoOriginal
      ]
    );

    res.json({
      mensaje: "Área modificada correctamente.",
      codigo,
      nombre,
      empresa,
      estado: estadoActual
    });

  } catch (error) {
    console.error(
      "Error al modificar área:",
      error
    );

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje: "El código de área ya existe."
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensaje: "La empresa seleccionada no existe."
      });
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        mensaje:
          "No se puede cambiar el código del área porque existen registros relacionados."
      });
    }

    res.status(500).json({
      mensaje: "Error al modificar el área."
    });
  }
});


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
        r.descripcion AS descripcion,
        r.id_area AS area
      FROM Roles r
      ORDER BY r.id_rol
    `);

    res.json(filas);

  } catch (error) {
    console.error("Error al obtener roles:", error);

    res.status(500).json({
      mensaje: "Error al obtener los roles."
    });
  }
});


// REGISTRAR NUEVO ROL
app.post("/api/roles", async (req, res) => {
  try {
    const {
      codigo,
      nombre,
      descripcion,
      area
    } = req.body;

    if (!codigo || !nombre || !area) {
      return res.status(400).json({
        mensaje:
          "Código, nombre y área son obligatorios."
      });
    }

    // Verificar código duplicado
    const [existente] = await db.query(
      `SELECT id_rol
       FROM Roles
       WHERE id_rol = ?`,
      [codigo]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        mensaje:
          `El código de rol "${codigo}" ya existe.`
      });
    }

    // Verificar que el área exista
    const [areaExiste] = await db.query(
      `SELECT id_area
       FROM Area
       WHERE id_area = ?`,
      [area]
    );

    if (areaExiste.length === 0) {
      return res.status(400).json({
        mensaje:
          "El área seleccionada no existe."
      });
    }

    await db.query(
      `INSERT INTO Roles
       (
         id_rol,
         nombre_rol,
         descripcion,
         id_area
       )
       VALUES (?, ?, ?, ?)`,
      [
        codigo,
        nombre,
        descripcion || null,
        area
      ]
    );

    res.status(201).json({
      mensaje: "Rol registrado correctamente.",
      codigo,
      nombre,
      descripcion: descripcion || "",
      area
    });

  } catch (error) {
    console.error("Error al registrar rol:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje:
          "El código de rol ya existe."
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensaje:
          "El área seleccionada no existe."
      });
    }

    res.status(500).json({
      mensaje:
        "Error al registrar el rol."
    });
  }
});


// MODIFICAR ROL
app.put("/api/roles/:codigoOriginal", async (req, res) => {
  try {
    const { codigoOriginal } = req.params;

    const {
      codigo,
      nombre,
      descripcion,
      area
    } = req.body;

    if (!codigo || !nombre || !area) {
      return res.status(400).json({
        mensaje:
          "Código, nombre y área son obligatorios."
      });
    }

    // Verificar que el nuevo código
    // no pertenezca a otro rol
    if (codigo !== codigoOriginal) {

      const [existente] = await db.query(
        `SELECT id_rol
         FROM Roles
         WHERE id_rol = ?`,
        [codigo]
      );

      if (existente.length > 0) {
        return res.status(409).json({
          mensaje:
            `El código de rol "${codigo}" ya existe.`
        });
      }
    }

    // Verificar que el área exista
    const [areaExiste] = await db.query(
      `SELECT id_area
       FROM Area
       WHERE id_area = ?`,
      [area]
    );

    if (areaExiste.length === 0) {
      return res.status(400).json({
        mensaje:
          "El área seleccionada no existe."
      });
    }

    // Verificar que el rol original exista
    const [rolExiste] = await db.query(
      `SELECT id_rol
       FROM Roles
       WHERE id_rol = ?`,
      [codigoOriginal]
    );

    if (rolExiste.length === 0) {
      return res.status(404).json({
        mensaje:
          "El rol no fue encontrado."
      });
    }

    await db.query(
      `UPDATE Roles
       SET
         id_rol = ?,
         nombre_rol = ?,
         descripcion = ?,
         id_area = ?
       WHERE id_rol = ?`,
      [
        codigo,
        nombre,
        descripcion || null,
        area,
        codigoOriginal
      ]
    );

    res.json({
      mensaje: "Rol modificado correctamente.",
      codigo,
      nombre,
      descripcion: descripcion || "",
      area
    });

  } catch (error) {
    console.error("Error al modificar rol:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje:
          "El código de rol ya existe."
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensaje:
          "El área seleccionada no existe."
      });
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        mensaje:
          "No se puede cambiar el código del rol porque existen empleados relacionados con este rol."
      });
    }

    res.status(500).json({
      mensaje:
        "Error al modificar el rol."
    });
  }
});



// =====================================================
// EMPLEADOS
// =====================================================

// GET
app.get("/api/empleados", async (req, res) => {
  try {
    const [filas] = await db.query(`
      SELECT
        e.id_empleado AS codigo,
        e.nombre AS nombre,
        e.apellido AS apellido,
        e.telefono AS telefono,
        e.direccion AS direccion,
        e.usuario AS usuario,
        e.contrasena AS contrasena,
        e.es_administrador AS esAdministrador,
        e.id_rol AS rol,
        e.id_distrito AS distrito
      FROM Empleados e
      ORDER BY e.id_empleado
    `);

    res.json(filas);

  } catch (error) {
    console.error(
      "Error al obtener empleados:",
      error
    );

    res.status(500).json({
      mensaje: "Error al obtener los empleados."
    });
  }
});


// POST
app.post("/api/empleados", async (req, res) => {

  const {
    codigo,
    nombre,
    apellido,
    telefono,
    direccion,
    esAdministrador,
    usuario,
    contrasena,
    rol,
    distrito
  } = req.body;


  // =====================================================
  // VALIDACIONES BÁSICAS
  // =====================================================

  if (
    !codigo ||
    !nombre ||
    !apellido ||
    !telefono ||
    !direccion ||
    !esAdministrador ||
    !rol ||
    !distrito
  ) {
    return res.status(400).json({
      mensaje:
        "Todos los campos obligatorios del empleado deben estar completos."
    });
  }


  // Usuario y contraseña solamente son obligatorios
  // cuando el empleado es administrador.
  if (esAdministrador === "Sí") {

    if (!usuario || !usuario.trim()) {
      return res.status(400).json({
        mensaje:
          "El usuario es obligatorio para un empleado administrador."
      });
    }

    if (!contrasena || !contrasena.trim()) {
      return res.status(400).json({
        mensaje:
          "La contraseña es obligatoria para un empleado administrador."
      });
    }
  }


  try {

    // =====================================================
    // VERIFICAR CÉDULA / CÓDIGO
    // =====================================================

    const [empleadoExistente] = await db.query(
      `
      SELECT id_empleado
      FROM Empleados
      WHERE id_empleado = ?
      `,
      [codigo]
    );


    if (empleadoExistente.length > 0) {
      return res.status(409).json({
        mensaje:
          `La cédula "${codigo}" ya está registrada.`
      });
    }


    // =====================================================
    // VERIFICAR ROL
    // =====================================================

    const [rolExistente] = await db.query(
      `
      SELECT id_rol
      FROM Roles
      WHERE id_rol = ?
      `,
      [rol]
    );


    if (rolExistente.length === 0) {
      return res.status(400).json({
        mensaje:
          "El rol seleccionado no existe."
      });
    }


    // =====================================================
    // VERIFICAR DISTRITO
    // =====================================================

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


    // =====================================================
    // PREPARAR USUARIO Y CONTRASEÑA
    // =====================================================

    const usuarioGuardar =
      esAdministrador === "Sí"
        ? usuario.trim()
        : null;

    const contrasenaGuardar =
      esAdministrador === "Sí"
        ? contrasena.trim()
        : null;


    // =====================================================
    // INSERTAR EMPLEADO
    // =====================================================

    await db.query(
      `
      INSERT INTO Empleados (
        id_empleado,
        nombre,
        apellido,
        telefono,
        direccion,
        usuario,
        contrasena,
        es_administrador,
        id_rol,
        id_distrito
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        codigo.trim(),
        nombre.trim(),
        apellido.trim(),
        telefono.trim(),
        direccion.trim(),
        usuarioGuardar,
        contrasenaGuardar,
        esAdministrador,
        rol,
        distrito
      ]
    );


    // =====================================================
    // RESPUESTA
    // =====================================================

    res.status(201).json({
      mensaje:
        "Empleado registrado correctamente.",

      empleado: {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        usuario: usuarioGuardar,
        contrasena: contrasenaGuardar,
        esAdministrador,
        rol,
        distrito
      }
    });


  } catch (error) {

    console.error(
      "Error al registrar empleado:",
      error
    );


    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensaje:
          "La cédula o algún dato único del empleado ya existe."
      });
    }


    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensaje:
          "El rol o distrito seleccionado no existe."
      });
    }


    res.status(500).json({
      mensaje:
        "Error al registrar el empleado."
    });
  }
});


// =====================================================
// PUT
// =====================================================

app.put(
  "/api/empleados/:codigoOriginal",
  async (req, res) => {

    const { codigoOriginal } = req.params;


    const {
      codigo,
      nombre,
      apellido,
      telefono,
      direccion,
      esAdministrador,
      usuario,
      contrasena,
      rol,
      distrito
    } = req.body;


    // =====================================================
    // VALIDACIONES BÁSICAS
    // =====================================================

    if (
      !codigo ||
      !nombre ||
      !apellido ||
      !telefono ||
      !direccion ||
      !esAdministrador ||
      !rol ||
      !distrito
    ) {
      return res.status(400).json({
        mensaje:
          "Todos los campos obligatorios del empleado deben estar completos."
      });
    }


    // Usuario y contraseña solamente son obligatorios
    // cuando el empleado es administrador.
    if (esAdministrador === "Sí") {

      if (!usuario || !usuario.trim()) {
        return res.status(400).json({
          mensaje:
            "El usuario es obligatorio para un empleado administrador."
        });
      }

      if (!contrasena || !contrasena.trim()) {
        return res.status(400).json({
          mensaje:
            "La contraseña es obligatoria para un empleado administrador."
        });
      }
    }


    try {

      // =====================================================
      // VERIFICAR EMPLEADO ORIGINAL
      // =====================================================

      const [empleadoOriginal] = await db.query(
        `
        SELECT id_empleado
        FROM Empleados
        WHERE id_empleado = ?
        `,
        [codigoOriginal]
      );


      if (empleadoOriginal.length === 0) {
        return res.status(404).json({
          mensaje:
            "El empleado que desea modificar no existe."
        });
      }


      // =====================================================
      // VERIFICAR NUEVA CÉDULA
      // =====================================================

      if (codigo !== codigoOriginal) {

        const [codigoExistente] = await db.query(
          `
          SELECT id_empleado
          FROM Empleados
          WHERE id_empleado = ?
          `,
          [codigo]
        );


        if (codigoExistente.length > 0) {
          return res.status(409).json({
            mensaje:
              `La cédula "${codigo}" ya está registrada.`
          });
        }
      }


      // =====================================================
      // VERIFICAR ROL
      // =====================================================

      const [rolExistente] = await db.query(
        `
        SELECT id_rol
        FROM Roles
        WHERE id_rol = ?
        `,
        [rol]
      );


      if (rolExistente.length === 0) {
        return res.status(400).json({
          mensaje:
            "El rol seleccionado no existe."
        });
      }


      // =====================================================
      // VERIFICAR DISTRITO
      // =====================================================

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


      // =====================================================
      // PREPARAR USUARIO Y CONTRASEÑA
      // =====================================================

      const usuarioGuardar =
        esAdministrador === "Sí"
          ? usuario.trim()
          : null;

      const contrasenaGuardar =
        esAdministrador === "Sí"
          ? contrasena.trim()
          : null;


      // =====================================================
      // ACTUALIZAR EMPLEADO
      // =====================================================

      await db.query(
        `
        UPDATE Empleados
        SET
          id_empleado = ?,
          nombre = ?,
          apellido = ?,
          telefono = ?,
          direccion = ?,
          usuario = ?,
          contrasena = ?,
          es_administrador = ?,
          id_rol = ?,
          id_distrito = ?
        WHERE id_empleado = ?
        `,
        [
          codigo.trim(),
          nombre.trim(),
          apellido.trim(),
          telefono.trim(),
          direccion.trim(),
          usuarioGuardar,
          contrasenaGuardar,
          esAdministrador,
          rol,
          distrito,
          codigoOriginal
        ]
      );


      // =====================================================
      // RESPUESTA
      // =====================================================

      res.json({
        mensaje:
          "Empleado actualizado correctamente.",

        empleado: {
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          telefono: telefono.trim(),
          direccion: direccion.trim(),
          usuario: usuarioGuardar,
          contrasena: contrasenaGuardar,
          esAdministrador,
          rol,
          distrito
        }
      });


    } catch (error) {

      console.error(
        "Error al actualizar empleado:",
        error
      );


      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          mensaje:
            `La cédula "${codigo}" ya está registrada.`
        });
      }


      if (error.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({
          mensaje:
            "El rol o distrito seleccionado no existe."
        });
      }


      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
          mensaje:
            "No se puede modificar la cédula del empleado porque existen registros relacionados."
        });
      }


      res.status(500).json({
        mensaje:
          "Error al actualizar el empleado."
      });
    }
  }
);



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
        c.cedula_ruc AS ruc,
        c.direccion AS direccion,
        c.telefono AS telefono,
        c.correo AS correo,
        c.id_distrito AS distrito,
        c.estado AS estado
      FROM Cliente c
      ORDER BY c.id_cliente
    `);

    res.json(filas);

  } catch (error) {

    console.error(
      "Error al obtener clientes:",
      error
    );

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
      mensaje:
        "Todos los campos del cliente son obligatorios."
    });
  }

  try {

    // Verificar código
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
          `El código de cliente "${codigo}" ya existe.`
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
        cedula_ruc,
        telefono,
        direccion,
        correo,
        id_distrito,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        codigo,
        nombre,
        ruc,
        telefono,
        direccion,
        correo,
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
        ruc,
        direccion,
        telefono,
        correo,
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
          `El código de cliente "${codigo}" ya existe.`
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


      // Verificar nuevo código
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
              `El código de cliente "${codigo}" ya existe.`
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
          cedula_ruc = ?,
          telefono = ?,
          direccion = ?,
          correo = ?,
          id_distrito = ?,
          estado = ?
        WHERE id_cliente = ?
        `,
        [
          codigo,
          nombre,
          ruc,
          telefono,
          direccion,
          correo,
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
          ruc,
          direccion,
          telefono,
          correo,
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
            `El código de cliente "${codigo}" ya existe.`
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
            "No se puede modificar el código del cliente porque existen registros relacionados."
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

// GET - Obtener proveedores
app.get("/api/proveedores", async (req, res) => {

    try {

        const [filas] = await db.query(`
            SELECT
                p.id_proveedor AS codigo,
                p.nombre_proveedor AS nombre,
                p.ruc AS ruc,
                p.direccion AS direccion,
                p.telefono AS telefono,
                p.correo AS correo,
                p.id_distrito AS distrito,
                p.estado AS estado
            FROM Proveedor p
            ORDER BY p.id_proveedor
        `);

        res.json(filas);

    } catch (error) {

        console.error("Error al obtener proveedores:", error);

        res.status(500).json({
            mensaje: "Error al obtener los proveedores."
        });

    }

});


// POST - Registrar proveedor
app.post("/api/proveedores", async (req, res) => {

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

    try {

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
                mensaje: "Todos los campos son obligatorios."
            });
        }


        // Verificar código duplicado
        const [proveedorExistente] = await db.query(
            `
            SELECT id_proveedor
            FROM Proveedor
            WHERE id_proveedor = ?
            `,
            [codigo]
        );

        if (proveedorExistente.length > 0) {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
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
                mensaje: "El distrito seleccionado no existe."
            });

        }


        await db.query(
            `
            INSERT INTO Proveedor (
                id_proveedor,
                nombre_proveedor,
                ruc,
                telefono,
                direccion,
                correo,
                id_distrito,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                codigo,
                nombre,
                ruc,
                telefono,
                direccion,
                correo,
                distrito,
                estado
            ]
        );


        res.status(201).json({
            mensaje: "Proveedor registrado correctamente."
        });

    } catch (error) {

        console.error("Error al registrar proveedor:", error);

        if (error.code === "ER_DUP_ENTRY") {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {

            return res.status(400).json({
                mensaje: "El distrito seleccionado no existe."
            });

        }

        res.status(500).json({
            mensaje: "Error al registrar el proveedor."
        });

    }

});


// PUT - Activar / Desactivar proveedor
app.put("/api/proveedores/:codigo/estado", async (req, res) => {

    const { codigo } = req.params;
    const { estado } = req.body;

    try {

        if (estado !== "Sí" && estado !== "No") {

            return res.status(400).json({
                mensaje: "El estado debe ser Sí o No."
            });

        }


        const [resultado] = await db.query(
            `
            UPDATE Proveedor
            SET estado = ?
            WHERE id_proveedor = ?
            `,
            [estado, codigo]
        );


        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Proveedor no encontrado."
            });

        }


        res.json({
            mensaje: "Estado actualizado correctamente."
        });

    } catch (error) {

        console.error(
            "Error al cambiar estado del proveedor:",
            error
        );

        res.status(500).json({
            mensaje: "Error al cambiar el estado del proveedor."
        });

    }

});


// PUT - Modificar proveedor
app.put("/api/proveedores/:codigoOriginal", async (req, res) => {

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

    try {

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
                mensaje: "Todos los campos son obligatorios."
            });

        }


        // Verificar proveedor original
        const [proveedorOriginal] = await db.query(
            `
            SELECT id_proveedor, estado
            FROM Proveedor
            WHERE id_proveedor = ?
            `,
            [codigoOriginal]
        );

        if (proveedorOriginal.length === 0) {

            return res.status(404).json({
                mensaje: "El proveedor original no existe."
            });

        }


        // Verificar código nuevo si cambió
        if (codigo !== codigoOriginal) {

            const [codigoExistente] = await db.query(
                `
                SELECT id_proveedor
                FROM Proveedor
                WHERE id_proveedor = ?
                `,
                [codigo]
            );

            if (codigoExistente.length > 0) {

                return res.status(400).json({
                    mensaje: `El Código ${codigo} ya existe.`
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
                mensaje: "El distrito seleccionado no existe."
            });

        }


        // Mantener el estado actual
        const estadoActual =
            proveedorOriginal[0].estado;


        await db.query(
            `
            UPDATE Proveedor
            SET
                id_proveedor = ?,
                nombre_proveedor = ?,
                ruc = ?,
                direccion = ?,
                telefono = ?,
                correo = ?,
                id_distrito = ?,
                estado = ?
            WHERE id_proveedor = ?
            `,
            [
                codigo,
                nombre,
                ruc,
                direccion,
                telefono,
                correo,
                distrito,
                estadoActual,
                codigoOriginal
            ]
        );


        res.json({
            mensaje: "Proveedor actualizado correctamente."
        });

    } catch (error) {

        console.error(
            "Error al modificar proveedor:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }


        if (error.code === "ER_NO_REFERENCED_ROW_2") {

            return res.status(400).json({
                mensaje: "El distrito seleccionado no existe."
            });

        }


        if (error.code === "ER_ROW_IS_REFERENCED_2") {

            return res.status(400).json({
                mensaje:
                    "No se puede cambiar el código porque el proveedor ya está relacionado con otros registros."
            });

        }


        res.status(500).json({
            mensaje: "Error al modificar el proveedor."
        });

    }

});


// =====================================================
// FAMILIAS
// =====================================================

// GET - Obtener familias
app.get("/api/familias", async (req, res) => {

    try {

        const [filas] = await db.query(`
            SELECT
                f.id_familia AS codigo,
                f.nombre_familia AS nombre,
                f.descripcion AS descripcion,
                f.estado AS estado
            FROM Familia f
            ORDER BY f.id_familia
        `);

        res.json(filas);

    } catch (error) {

        console.error("Error al obtener familias:", error);

        res.status(500).json({
            mensaje: "Error al obtener las familias."
        });

    }

});


// POST - Registrar familia
app.post("/api/familias", async (req, res) => {

    const {
        codigo,
        nombre,
        estado
    } = req.body;

    try {

        if (!codigo || !nombre || !estado) {

            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios."
            });

        }


        // Verificar código duplicado
        const [familiaExistente] = await db.query(
            `
            SELECT id_familia
            FROM Familia
            WHERE id_familia = ?
            `,
            [codigo]
        );

        if (familiaExistente.length > 0) {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }


        await db.query(
            `
            INSERT INTO Familia (
                id_familia,
                nombre_familia,
                estado
            )
            VALUES (?, ?, ?)
            `,
            [
                codigo,
                nombre,
                estado
            ]
        );


        res.status(201).json({
            mensaje: "Familia registrada correctamente."
        });

    } catch (error) {

        console.error("Error al registrar familia:", error);

        if (error.code === "ER_DUP_ENTRY") {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }

        res.status(500).json({
            mensaje: "Error al registrar la familia."
        });

    }

});


// PUT - Activar / Desactivar familia
app.put("/api/familias/:codigo/estado", async (req, res) => {

    const { codigo } = req.params;
    const { estado } = req.body;

    try {

        if (
            estado !== "Sí" &&
            estado !== "No"
        ) {

            return res.status(400).json({
                mensaje: "El estado debe ser Sí o No."
            });

        }


        const [resultado] = await db.query(
            `
            UPDATE Familia
            SET estado = ?
            WHERE id_familia = ?
            `,
            [
                estado,
                codigo
            ]
        );


        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Familia no encontrada."
            });

        }


        res.json({
            mensaje: "Estado actualizado correctamente."
        });

    } catch (error) {

        console.error(
            "Error al cambiar estado de familia:",
            error
        );

        res.status(500).json({
            mensaje: "Error al cambiar el estado de la familia."
        });

    }

});


// PUT - Modificar familia
app.put("/api/familias/:codigoOriginal", async (req, res) => {

    const { codigoOriginal } = req.params;

    const {
        codigo,
        nombre
    } = req.body;

    try {

        if (!codigo || !nombre) {

            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios."
            });

        }


        // Verificar familia original
        const [familiaOriginal] = await db.query(
            `
            SELECT id_familia, estado
            FROM Familia
            WHERE id_familia = ?
            `,
            [codigoOriginal]
        );

        if (familiaOriginal.length === 0) {

            return res.status(404).json({
                mensaje: "La familia original no existe."
            });

        }


        // Verificar código nuevo
        if (codigo !== codigoOriginal) {

            const [codigoExistente] = await db.query(
                `
                SELECT id_familia
                FROM Familia
                WHERE id_familia = ?
                `,
                [codigo]
            );

            if (codigoExistente.length > 0) {

                return res.status(400).json({
                    mensaje: `El Código ${codigo} ya existe.`
                });

            }

        }


        // Mantener estado actual
        const estadoActual =
            familiaOriginal[0].estado;


        await db.query(
            `
            UPDATE Familia
            SET
                id_familia = ?,
                nombre_familia = ?,
                estado = ?
            WHERE id_familia = ?
            `,
            [
                codigo,
                nombre,
                estadoActual,
                codigoOriginal
            ]
        );


        res.json({
            mensaje: "Familia actualizada correctamente."
        });

    } catch (error) {

        console.error(
            "Error al modificar familia:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }


        if (error.code === "ER_ROW_IS_REFERENCED_2") {

            return res.status(400).json({
                mensaje:
                    "No se puede cambiar el código porque la familia ya está relacionada con categorías."
            });

        }


        res.status(500).json({
            mensaje: "Error al modificar la familia."
        });

    }

});


// =====================================================
// CATEGORÍAS
// =====================================================

// GET - Obtener categorías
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
            mensaje: "Error al obtener las categorías."
        });

    }

});


// POST - Registrar categoría
app.post("/api/categorias", async (req, res) => {

    const {
        codigo,
        nombre,
        familia,
        estado
    } = req.body;

    try {

        if (
            !codigo ||
            !nombre ||
            !familia ||
            !estado
        ) {

            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios."
            });

        }


        // Verificar código duplicado
        const [categoriaExistente] = await db.query(
            `
            SELECT id_categoria
            FROM Categoria
            WHERE id_categoria = ?
            `,
            [codigo]
        );

        if (categoriaExistente.length > 0) {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }


        // Verificar que la familia exista y esté activa
        const [familiaExistente] = await db.query(
            `
            SELECT id_familia
            FROM Familia
            WHERE id_familia = ?
            AND estado = 'Sí'
            `,
            [familia]
        );

        if (familiaExistente.length === 0) {

            return res.status(400).json({
                mensaje: "La familia seleccionada no existe o está inactiva."
            });

        }


        await db.query(
            `
            INSERT INTO Categoria (
                id_categoria,
                nombre_categoria,
                id_familia,
                estado
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                codigo,
                nombre,
                familia,
                estado
            ]
        );


        res.status(201).json({
            mensaje: "Categoría registrada correctamente."
        });

    } catch (error) {

        console.error(
            "Error al registrar categoría:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }


        if (error.code === "ER_NO_REFERENCED_ROW_2") {

            return res.status(400).json({
                mensaje: "La familia seleccionada no existe."
            });

        }


        res.status(500).json({
            mensaje: "Error al registrar la categoría."
        });

    }

});


// PUT - Activar / Desactivar categoría
app.put("/api/categorias/:codigo/estado", async (req, res) => {

    const { codigo } = req.params;
    const { estado } = req.body;

    try {

        if (
            estado !== "Sí" &&
            estado !== "No"
        ) {

            return res.status(400).json({
                mensaje: "El estado debe ser Sí o No."
            });

        }


        const [resultado] = await db.query(
            `
            UPDATE Categoria
            SET estado = ?
            WHERE id_categoria = ?
            `,
            [
                estado,
                codigo
            ]
        );


        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Categoría no encontrada."
            });

        }


        res.json({
            mensaje: "Estado actualizado correctamente."
        });

    } catch (error) {

        console.error(
            "Error al cambiar estado de categoría:",
            error
        );

        res.status(500).json({
            mensaje: "Error al cambiar el estado de la categoría."
        });

    }

});


// PUT - Modificar categoría
app.put("/api/categorias/:codigoOriginal", async (req, res) => {

    const { codigoOriginal } = req.params;

    const {
        codigo,
        nombre,
        familia
    } = req.body;

    try {

        if (
            !codigo ||
            !nombre ||
            !familia
        ) {

            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios."
            });

        }


        // Verificar categoría original
        const [categoriaOriginal] = await db.query(
            `
            SELECT
                id_categoria,
                estado
            FROM Categoria
            WHERE id_categoria = ?
            `,
            [codigoOriginal]
        );

        if (categoriaOriginal.length === 0) {

            return res.status(404).json({
                mensaje: "La categoría original no existe."
            });

        }


        // Verificar código nuevo
        if (codigo !== codigoOriginal) {

            const [codigoExistente] = await db.query(
                `
                SELECT id_categoria
                FROM Categoria
                WHERE id_categoria = ?
                `,
                [codigo]
            );

            if (codigoExistente.length > 0) {

                return res.status(400).json({
                    mensaje: `El Código ${codigo} ya existe.`
                });

            }

        }


        // Verificar familia activa
        const [familiaExistente] = await db.query(
            `
            SELECT id_familia
            FROM Familia
            WHERE id_familia = ?
            AND estado = 'Sí'
            `,
            [familia]
        );

        if (familiaExistente.length === 0) {

            return res.status(400).json({
                mensaje: "La familia seleccionada no existe o está inactiva."
            });

        }


        // Mantener estado actual
        const estadoActual =
            categoriaOriginal[0].estado;


        await db.query(
            `
            UPDATE Categoria
            SET
                id_categoria = ?,
                nombre_categoria = ?,
                id_familia = ?,
                estado = ?
            WHERE id_categoria = ?
            `,
            [
                codigo,
                nombre,
                familia,
                estadoActual,
                codigoOriginal
            ]
        );


        res.json({
            mensaje: "Categoría actualizada correctamente."
        });

    } catch (error) {

        console.error(
            "Error al modificar categoría:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });

        }


        if (error.code === "ER_NO_REFERENCED_ROW_2") {

            return res.status(400).json({
                mensaje: "La familia seleccionada no existe."
            });

        }


        if (error.code === "ER_ROW_IS_REFERENCED_2") {

            return res.status(400).json({
                mensaje:
                    "No se puede cambiar el código porque la categoría ya está relacionada con productos."
            });

        }


        res.status(500).json({
            mensaje: "Error al modificar la categoría."
        });

    }

});


// =====================================================
// PRODUCTOS
// =====================================================

// GET - Obtener productos
app.get("/api/productos", async (req, res) => {
    try {
        const [filas] = await db.query(`
            SELECT
                p.id_producto AS codigo,
                p.nombre_producto AS nombre,
                p.descripcion AS descripcion,
                p.precio_venta AS precio,
                p.id_categoria AS categoria,
                p.id_proveedor AS proveedor,
                p.estado AS estado
            FROM Productos p
            ORDER BY p.id_producto
        `);

        res.json(filas);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al obtener los productos."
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
        categoria,
        proveedor,
        estado
    } = req.body;

    if (
        !codigo ||
        !nombre ||
        !descripcion ||
        precio === undefined ||
        precio === null ||
        !categoria ||
        !proveedor
    ) {
        return res.status(400).json({
            mensaje: "Todos los campos obligatorios deben estar completos."
        });
    }

    try {
        // Verificar código duplicado
        const [productoExistente] = await db.query(
            `SELECT id_producto
             FROM Productos
             WHERE id_producto = ?`,
            [codigo]
        );

        if (productoExistente.length > 0) {
            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });
        }

        // Verificar categoría activa
        const [categoriaExiste] = await db.query(
            `SELECT id_categoria
             FROM Categoria
             WHERE id_categoria = ?
             AND estado = 'Sí'`,
            [categoria]
        );

        if (categoriaExiste.length === 0) {
            return res.status(400).json({
                mensaje: "La categoría seleccionada no existe o está inactiva."
            });
        }

        // Verificar proveedor activo
        const [proveedorExiste] = await db.query(
            `SELECT id_proveedor
             FROM Proveedor
             WHERE id_proveedor = ?
             AND estado = 'Sí'`,
            [proveedor]
        );

        if (proveedorExiste.length === 0) {
            return res.status(400).json({
                mensaje: "El proveedor seleccionado no existe o está inactivo."
            });
        }

        const estadoFinal = estado === "No" ? "No" : "Sí";

        await db.query(
            `INSERT INTO Productos
            (
                id_producto,
                nombre_producto,
                descripcion,
                precio_venta,
                id_categoria,
                id_proveedor,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                codigo,
                nombre,
                descripcion,
                precio,
                categoria,
                proveedor,
                estadoFinal
            ]
        );

        res.status(201).json({
            mensaje: "Producto registrado correctamente.",
            producto: {
                codigo,
                nombre,
                descripcion,
                precio: Number(precio),
                categoria,
                proveedor,
                estado: estadoFinal
            }
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                mensaje: "El código del producto ya existe."
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                mensaje: "La categoría o proveedor seleccionado no existe."
            });
        }

        res.status(500).json({
            mensaje: "Error al registrar el producto."
        });
    }
});


// PUT - Activar / Desactivar producto
// IMPORTANTE: esta ruta debe estar ANTES de PUT /:codigo
app.put("/api/productos/:codigo/estado", async (req, res) => {
    const { codigo } = req.params;
    const { estado } = req.body;

    if (estado !== "Sí" && estado !== "No") {
        return res.status(400).json({
            mensaje: "El estado debe ser Sí o No."
        });
    }

    try {
        const [resultado] = await db.query(
            `UPDATE Productos
             SET estado = ?
             WHERE id_producto = ?`,
            [estado, codigo]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Producto no encontrado."
            });
        }

        res.json({
            mensaje: "Estado actualizado correctamente."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar el estado del producto."
        });
    }
});


// PUT - Modificar producto
app.put("/api/productos/:codigo", async (req, res) => {
    const codigoOriginal = req.params.codigo;

    const {
        codigo,
        nombre,
        descripcion,
        precio,
        categoria,
        proveedor
    } = req.body;

    if (
        !codigo ||
        !nombre ||
        !descripcion ||
        precio === undefined ||
        precio === null ||
        !categoria ||
        !proveedor
    ) {
        return res.status(400).json({
            mensaje: "Todos los campos obligatorios deben estar completos."
        });
    }

    try {
        // Verificar que el producto original exista
        const [productoExistente] = await db.query(
            `SELECT estado
             FROM Productos
             WHERE id_producto = ?`,
            [codigoOriginal]
        );

        if (productoExistente.length === 0) {
            return res.status(404).json({
                mensaje: "Producto no encontrado."
            });
        }

        // Verificar código nuevo
        const [codigoExistente] = await db.query(
            `SELECT id_producto
             FROM Productos
             WHERE id_producto = ?
             AND id_producto <> ?`,
            [codigo, codigoOriginal]
        );

        if (codigoExistente.length > 0) {
            return res.status(400).json({
                mensaje: `El Código ${codigo} ya existe.`
            });
        }

        // Verificar categoría activa
        const [categoriaExiste] = await db.query(
            `SELECT id_categoria
             FROM Categoria
             WHERE id_categoria = ?
             AND estado = 'Sí'`,
            [categoria]
        );

        if (categoriaExiste.length === 0) {
            return res.status(400).json({
                mensaje: "La categoría seleccionada no existe o está inactiva."
            });
        }

        // Verificar proveedor activo
        const [proveedorExiste] = await db.query(
            `SELECT id_proveedor
             FROM Proveedor
             WHERE id_proveedor = ?
             AND estado = 'Sí'`,
            [proveedor]
        );

        if (proveedorExiste.length === 0) {
            return res.status(400).json({
                mensaje: "El proveedor seleccionado no existe o está inactivo."
            });
        }

        const estadoActual = productoExistente[0].estado;

        await db.query(
            `UPDATE Productos
             SET
                id_producto = ?,
                nombre_producto = ?,
                descripcion = ?,
                precio_venta = ?,
                id_categoria = ?,
                id_proveedor = ?,
                estado = ?
             WHERE id_producto = ?`,
            [
                codigo,
                nombre,
                descripcion,
                precio,
                categoria,
                proveedor,
                estadoActual,
                codigoOriginal
            ]
        );

        res.json({
            mensaje: "Producto actualizado correctamente.",
            producto: {
                codigo,
                nombre,
                descripcion,
                precio: Number(precio),
                categoria,
                proveedor,
                estado: estadoActual
            }
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                mensaje: "El código del producto ya existe."
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                mensaje: "La categoría o proveedor seleccionado no existe."
            });
        }

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(400).json({
                mensaje:
                    "No se puede modificar el código porque el producto ya está siendo utilizado en otros registros."
            });
        }

        res.status(500).json({
            mensaje: "Error al modificar el producto."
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

// GET: obtener pedidos con sus detalles
app.get("/api/pedidos-proveedor", async (req, res) => {
  try {
    const [pedidos] = await db.query(`
      SELECT
        p.id_pedido_proveedor AS codigo,
        p.fecha_pedido AS fechaPedido,
        p.id_proveedor AS proveedor,
        pr.nombre_proveedor AS nombreProveedor,
        p.id_empleado AS empleado,
        CONCAT(
          e.nombre,
          ' ',
          COALESCE(e.apellido, '')
        ) AS nombreEmpleado,
        p.estado AS estado,
        p.observacion AS observacion
      FROM Pedido_Proveedor p
      INNER JOIN Proveedor pr
        ON p.id_proveedor = pr.id_proveedor
      INNER JOIN Empleados e
        ON p.id_empleado = e.id_empleado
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
      INNER JOIN Productos pr
        ON d.id_producto = pr.id_producto
      ORDER BY d.id_detalle_pedido_proveedor
    `);

    const pedidosConDetalles = pedidos.map((pedido) => ({
      ...pedido,
      fechaPedido: pedido.fechaPedido
        ? new Date(pedido.fechaPedido).toLocaleString("es-PY")
        : "",
      detalles: detalles
        .filter(
          (detalle) =>
            detalle.codigoPedido === pedido.codigo
        )
        .map((detalle) => ({
          idDetalle: detalle.idDetalle,
          producto: detalle.producto,
          nombreProducto: detalle.nombreProducto,
          cantidad: detalle.cantidad,
        })),
    }));

    res.json(pedidosConDetalles);

  } catch (error) {
    console.error(
      "Error al obtener pedidos a proveedores:",
      error
    );

    res.status(500).json({
      mensaje:
        "Error al obtener los pedidos a proveedores.",
    });
  }
});


// POST: registrar un pedido a proveedor
app.post("/api/pedidos-proveedor", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const {
      codigo,
      proveedor,
      empleado,
      estado,
      observacion,
      detalles,
    } = req.body;

    if (
      !codigo ||
      !proveedor ||
      !empleado ||
      !estado ||
      !Array.isArray(detalles) ||
      detalles.length === 0
    ) {
      return res.status(400).json({
        mensaje:
          "Complete todos los datos obligatorios del pedido.",
      });
    }

    if (codigo.length > 10) {
      return res.status(400).json({
        mensaje:
          "El código del pedido no puede superar los 10 caracteres.",
      });
    }

    // Verificar código duplicado
    const [pedidoExistente] = await connection.query(
      `
      SELECT id_pedido_proveedor
      FROM Pedido_Proveedor
      WHERE id_pedido_proveedor = ?
      `,
      [codigo]
    );

    if (pedidoExistente.length > 0) {
      return res.status(400).json({
        mensaje: `El Código ${codigo} ya existe.`,
      });
    }

    // Verificar proveedor activo
    const [proveedorExiste] = await connection.query(
      `
      SELECT id_proveedor
      FROM Proveedor
      WHERE id_proveedor = ?
        AND estado = 'Sí'
      `,
      [proveedor]
    );

    if (proveedorExiste.length === 0) {
      return res.status(400).json({
        mensaje:
          "El proveedor seleccionado no existe o está inactivo.",
      });
    }

    // Verificar empleado
    const [empleadoExiste] = await connection.query(
      `
      SELECT id_empleado
      FROM Empleados
      WHERE id_empleado = ?
      `,
      [empleado]
    );

    if (empleadoExiste.length === 0) {
      return res.status(400).json({
        mensaje:
          "El empleado seleccionado no existe.",
      });
    }

    // Verificar estado
    const estadosPermitidos = [
      "REGISTRADO",
      "ENVIADO",
      "RECIBIDO",
      "CANCELADO",
    ];

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        mensaje: "El estado del pedido no es válido.",
      });
    }

    // Verificar productos y cantidades
    for (const detalle of detalles) {
      if (
        !detalle.producto ||
        !Number.isInteger(Number(detalle.cantidad)) ||
        Number(detalle.cantidad) <= 0
      ) {
        return res.status(400).json({
          mensaje:
            "Los detalles del pedido contienen datos inválidos.",
        });
      }

      const [productoExiste] = await connection.query(
        `
        SELECT id_producto
        FROM Productos
        WHERE id_producto = ?
          AND estado = 'Sí'
        `,
        [detalle.producto]
      );

      if (productoExiste.length === 0) {
        return res.status(400).json({
          mensaje:
            `El producto ${detalle.producto} no existe o está inactivo.`,
        });
      }
    }

    await connection.beginTransaction();

    await connection.query(
      `
      INSERT INTO Pedido_Proveedor
      (
        id_pedido_proveedor,
        id_proveedor,
        id_empleado,
        estado,
        observacion
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        codigo,
        proveedor,
        empleado,
        estado,
        observacion || null,
      ]
    );

    let contadorDetalle = 1;

    for (const detalle of detalles) {

      const idDetalle =
        `${codigo}${String(contadorDetalle).padStart(5, "0")}`
          .slice(0, 15);

      await connection.query(
        `
        INSERT INTO Detalle_Pedido_Proveedor
        (
          id_detalle_pedido_proveedor,
          id_pedido_proveedor,
          id_producto,
          cantidad
        )
        VALUES (?, ?, ?, ?)
        `,
        [
          idDetalle,
          codigo,
          detalle.producto,
          Number(detalle.cantidad),
        ]
      );

      contadorDetalle++;
    }

    await connection.commit();

    const [pedidoCreado] = await connection.query(
      `
      SELECT
        p.id_pedido_proveedor AS codigo,
        DATE_FORMAT(
          p.fecha_pedido,
          '%d/%m/%Y %H:%i:%s'
        ) AS fechaPedido,
        p.id_proveedor AS proveedor,
        pr.nombre_proveedor AS nombreProveedor,
        p.id_empleado AS empleado,
        CONCAT(
          e.nombre,
          ' ',
          COALESCE(e.apellido, '')
        ) AS nombreEmpleado,
        p.estado AS estado,
        p.observacion AS observacion
      FROM Pedido_Proveedor p
      INNER JOIN Proveedor pr
        ON p.id_proveedor = pr.id_proveedor
      INNER JOIN Empleados e
        ON p.id_empleado = e.id_empleado
      WHERE p.id_pedido_proveedor = ?
      `,
      [codigo]
    );

    const [detallesCreados] = await connection.query(
      `
      SELECT
        d.id_detalle_pedido_proveedor AS idDetalle,
        d.id_producto AS producto,
        pr.nombre_producto AS nombreProducto,
        d.cantidad AS cantidad
      FROM Detalle_Pedido_Proveedor d
      INNER JOIN Productos pr
        ON d.id_producto = pr.id_producto
      WHERE d.id_pedido_proveedor = ?
      ORDER BY d.id_detalle_pedido_proveedor
      `,
      [codigo]
    );

    res.status(201).json({
      mensaje:
        "Pedido a proveedor registrado correctamente.",
      pedido: {
        ...pedidoCreado[0],
        detalles: detallesCreados,
      },
    });

  } catch (error) {

    await connection.rollback();

    console.error(
      "Error al registrar pedido a proveedor:",
      error
    );

    res.status(500).json({
      mensaje:
        "Error al registrar el pedido a proveedor.",
    });

  } finally {
    connection.release();
  }
});


// PUT: modificar un pedido a proveedor
app.put(
  "/api/pedidos-proveedor/:codigo",
  async (req, res) => {

    const connection = await db.getConnection();

    try {

      const codigoOriginal = req.params.codigo;

      const {
        codigo,
        proveedor,
        empleado,
        estado,
        observacion,
        detalles,
      } = req.body;

      if (
        !codigo ||
        !proveedor ||
        !empleado ||
        !estado ||
        !Array.isArray(detalles) ||
        detalles.length === 0
      ) {
        return res.status(400).json({
          mensaje:
            "Complete todos los datos obligatorios del pedido.",
        });
      }

      if (codigo.length > 10) {
        return res.status(400).json({
          mensaje:
            "El código del pedido no puede superar los 10 caracteres.",
        });
      }

      // Verificar pedido original
      const [pedidoExiste] = await connection.query(
        `
        SELECT id_pedido_proveedor
        FROM Pedido_Proveedor
        WHERE id_pedido_proveedor = ?
        `,
        [codigoOriginal]
      );

      if (pedidoExiste.length === 0) {
        return res.status(404).json({
          mensaje:
            "El pedido a proveedor no existe.",
        });
      }

      // Verificar nuevo código
      const [codigoDuplicado] = await connection.query(
        `
        SELECT id_pedido_proveedor
        FROM Pedido_Proveedor
        WHERE id_pedido_proveedor = ?
          AND id_pedido_proveedor <> ?
        `,
        [codigo, codigoOriginal]
      );

      if (codigoDuplicado.length > 0) {
        return res.status(400).json({
          mensaje: `El Código ${codigo} ya existe.`,
        });
      }

      // Verificar proveedor
      const [proveedorExiste] = await connection.query(
        `
        SELECT id_proveedor
        FROM Proveedor
        WHERE id_proveedor = ?
          AND estado = 'Sí'
        `,
        [proveedor]
      );

      if (proveedorExiste.length === 0) {
        return res.status(400).json({
          mensaje:
            "El proveedor seleccionado no existe o está inactivo.",
        });
      }

      // Verificar empleado
      const [empleadoExiste] = await connection.query(
        `
        SELECT id_empleado
        FROM Empleados
        WHERE id_empleado = ?
        `,
        [empleado]
      );

      if (empleadoExiste.length === 0) {
        return res.status(400).json({
          mensaje:
            "El empleado seleccionado no existe.",
        });
      }

      // Verificar estado
      const estadosPermitidos = [
        "REGISTRADO",
        "ENVIADO",
        "RECIBIDO",
        "CANCELADO",
      ];

      if (!estadosPermitidos.includes(estado)) {
        return res.status(400).json({
          mensaje:
            "El estado del pedido no es válido.",
        });
      }

      // Verificar productos
      for (const detalle of detalles) {

        if (
          !detalle.producto ||
          !Number.isInteger(
            Number(detalle.cantidad)
          ) ||
          Number(detalle.cantidad) <= 0
        ) {
          return res.status(400).json({
            mensaje:
              "Los detalles del pedido contienen datos inválidos.",
          });
        }

        const [productoExiste] =
          await connection.query(
            `
            SELECT id_producto
            FROM Productos
            WHERE id_producto = ?
              AND estado = 'Sí'
            `,
            [detalle.producto]
          );

        if (productoExiste.length === 0) {
          return res.status(400).json({
            mensaje:
              `El producto ${detalle.producto} no existe o está inactivo.`,
          });
        }
      }

      await connection.beginTransaction();

      /*
       * Si cambia el código del pedido,
       * primero eliminamos los detalles antiguos
       * y luego actualizamos el pedido.
       */

      await connection.query(
        `
        DELETE FROM Detalle_Pedido_Proveedor
        WHERE id_pedido_proveedor = ?
        `,
        [codigoOriginal]
      );

      /*
       * Como existen claves foráneas sin ON UPDATE CASCADE,
       * solamente permitimos cambiar el código cuando no
       * existen dependencias adicionales.
       */

      await connection.query(
        `
        UPDATE Pedido_Proveedor
        SET
          id_pedido_proveedor = ?,
          id_proveedor = ?,
          id_empleado = ?,
          estado = ?,
          observacion = ?
        WHERE id_pedido_proveedor = ?
        `,
        [
          codigo,
          proveedor,
          empleado,
          estado,
          observacion || null,
          codigoOriginal,
        ]
      );

      let contadorDetalle = 1;

      for (const detalle of detalles) {

        const idDetalle =
          `${codigo}${String(contadorDetalle).padStart(5, "0")}`
            .slice(0, 15);

        await connection.query(
          `
          INSERT INTO Detalle_Pedido_Proveedor
          (
            id_detalle_pedido_proveedor,
            id_pedido_proveedor,
            id_producto,
            cantidad
          )
          VALUES (?, ?, ?, ?)
          `,
          [
            idDetalle,
            codigo,
            detalle.producto,
            Number(detalle.cantidad),
          ]
        );

        contadorDetalle++;
      }

      await connection.commit();

      const [pedidoActualizado] =
        await connection.query(
          `
          SELECT
            p.id_pedido_proveedor AS codigo,
            DATE_FORMAT(
              p.fecha_pedido,
              '%d/%m/%Y %H:%i:%s'
            ) AS fechaPedido,
            p.id_proveedor AS proveedor,
            pr.nombre_proveedor AS nombreProveedor,
            p.id_empleado AS empleado,
            CONCAT(
              e.nombre,
              ' ',
              COALESCE(e.apellido, '')
            ) AS nombreEmpleado,
            p.estado AS estado,
            p.observacion AS observacion
          FROM Pedido_Proveedor p
          INNER JOIN Proveedor pr
            ON p.id_proveedor = pr.id_proveedor
          INNER JOIN Empleados e
            ON p.id_empleado = e.id_empleado
          WHERE p.id_pedido_proveedor = ?
          `,
          [codigo]
        );

      const [detallesActualizados] =
        await connection.query(
          `
          SELECT
            d.id_detalle_pedido_proveedor AS idDetalle,
            d.id_producto AS producto,
            pr.nombre_producto AS nombreProducto,
            d.cantidad AS cantidad
          FROM Detalle_Pedido_Proveedor d
          INNER JOIN Productos pr
            ON d.id_producto = pr.id_producto
          WHERE d.id_pedido_proveedor = ?
          ORDER BY d.id_detalle_pedido_proveedor
          `,
          [codigo]
        );

      res.json({
        mensaje:
          "Pedido a proveedor actualizado correctamente.",
        pedido: {
          ...pedidoActualizado[0],
          detalles: detallesActualizados,
        },
      });

    } catch (error) {

      await connection.rollback();

      console.error(
        "Error al actualizar pedido a proveedor:",
        error
      );

      if (
        error.code === "ER_ROW_IS_REFERENCED_2"
      ) {
        return res.status(400).json({
          mensaje:
            "No se puede modificar el código porque el pedido ya está relacionado con otros registros.",
        });
      }

      res.status(500).json({
        mensaje:
          "Error al actualizar el pedido a proveedor.",
      });

    } finally {
      connection.release();
    }
  }
);

// ======================================================
// COMPRAS
// ======================================================

// GET COMPRAS
app.get("/api/compras", async (req, res) => {
    try {
        const [compras] = await db.query(`
            SELECT
                c.id_compra AS codigo,
                DATE_FORMAT(
                    c.fecha_compra,
                    '%d/%m/%Y %H:%i:%s'
                ) AS fechaCompra,
                c.id_proveedor AS proveedor,
                c.id_empleado AS empleado,
                c.id_pedido_proveedor AS pedidoProveedor,
                c.total_compra AS totalCompra,
                c.estado
            FROM Compras c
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
                    dpp.cantidad AS cantidadSolicitada,
                    dc.cantidad AS cantidadRecibida,
                    dc.precio_unitario AS precioUnitario,
                    dc.subtotal AS subtotal
                FROM Detalle_Compra dc
                INNER JOIN Productos p
                    ON p.id_producto = dc.id_producto
                LEFT JOIN Detalle_Pedido_Proveedor dpp
                    ON dpp.id_pedido_proveedor = (
                        SELECT id_pedido_proveedor
                        FROM Compras
                        WHERE id_compra = ?
                    )
                    AND dpp.id_producto = dc.id_producto
                WHERE dc.id_compra = ?
                ORDER BY dc.id_detalle_compra
                `,
                [
                    compra.codigo,
                    compra.codigo,
                ]
            );

            comprasConDetalles.push({
                ...compra,
                totalCompra:
                    Number(compra.totalCompra || 0),
                detalles,
            });
        }

        res.json(comprasConDetalles);
    } catch (error) {
        console.error(
            "Error al obtener compras:",
            error
        );

        res.status(500).json({
            error:
                "Error al obtener las compras.",
        });
    }
});


// POST CREAR COMPRA
app.post("/api/compras", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const {
            codigo,
            pedidoProveedor,
            proveedor,
            empleado,
            detalles,
        } = req.body;

        if (
            !codigo ||
            !pedidoProveedor ||
            !proveedor ||
            !empleado
        ) {
            return res.status(400).json({
                error:
                    "Faltan datos obligatorios.",
            });
        }

        if (codigo.length > 10) {
            return res.status(400).json({
                error:
                    "El código de compra no puede superar los 10 caracteres.",
            });
        }

        if (
            !Array.isArray(detalles) ||
            detalles.length === 0
        ) {
            return res.status(400).json({
                error:
                    "La compra debe contener al menos un detalle.",
            });
        }

        const [compraExistente] =
            await connection.query(
                `
                SELECT id_compra
                FROM Compras
                WHERE id_compra = ?
                `,
                [codigo]
            );

        if (compraExistente.length > 0) {
            return res.status(409).json({
                error:
                    "El código de compra ya existe.",
            });
        }

        const [pedidoRows] =
            await connection.query(
                `
                SELECT
                    id_pedido_proveedor,
                    id_proveedor,
                    id_empleado
                FROM Pedido_Proveedor
                WHERE id_pedido_proveedor = ?
                `,
                [pedidoProveedor]
            );

        if (pedidoRows.length === 0) {
            return res.status(404).json({
                error:
                    "El pedido a proveedor no existe.",
            });
        }

        const pedido = pedidoRows[0];

        if (
            pedido.id_proveedor !==
            proveedor
        ) {
            return res.status(400).json({
                error:
                    "El proveedor no coincide con el pedido.",
            });
        }

        if (
            pedido.id_empleado !==
            empleado
        ) {
            return res.status(400).json({
                error:
                    "El empleado no coincide con el pedido.",
            });
        }

        const [compraPedido] =
            await connection.query(
                `
                SELECT id_compra
                FROM Compras
                WHERE id_pedido_proveedor = ?
                `,
                [pedidoProveedor]
            );

        if (compraPedido.length > 0) {
            return res.status(409).json({
                error:
                    "Este pedido a proveedor ya tiene una compra registrada.",
            });
        }

        const [detallesPedido] =
            await connection.query(
                `
                SELECT
                    id_producto,
                    cantidad
                FROM Detalle_Pedido_Proveedor
                WHERE id_pedido_proveedor = ?
                `,
                [pedidoProveedor]
            );

        if (detallesPedido.length === 0) {
            return res.status(400).json({
                error:
                    "El pedido a proveedor no tiene productos.",
            });
        }

        const detallesCompra = [];
        let totalCompra = 0;
        let existeRecepcion = false;

        for (
            const detallePedido
            of detallesPedido
        ) {
            const detalleRecibido =
                detalles.find(
                    (detalle) =>
                        detalle.producto ===
                        detallePedido.id_producto
                );

            const cantidadRecibida =
                detalleRecibido
                    ? Number(
                          detalleRecibido.cantidadRecibida ||
                              0
                      )
                    : 0;

            const precioUnitario =
                detalleRecibido
                    ? Number(
                          detalleRecibido.precioUnitario ||
                              0
                      )
                    : 0;

            if (
                !Number.isInteger(
                    cantidadRecibida
                ) ||
                cantidadRecibida < 0
            ) {
                return res.status(400).json({
                    error:
                        "La cantidad recibida debe ser un número entero mayor o igual a cero.",
                });
            }

            if (
                cantidadRecibida >
                detallePedido.cantidad
            ) {
                return res.status(400).json({
                    error:
                        `La cantidad recibida del producto ${detallePedido.id_producto} supera la cantidad solicitada.`,
                });
            }

            if (
                cantidadRecibida > 0 &&
                precioUnitario <= 0
            ) {
                return res.status(400).json({
                    error:
                        `El precio unitario del producto ${detallePedido.id_producto} debe ser mayor a cero.`,
                });
            }

            if (cantidadRecibida > 0) {
                existeRecepcion = true;
            }

            const subtotal =
                cantidadRecibida *
                precioUnitario;

            totalCompra += subtotal;

            detallesCompra.push({
                producto:
                    detallePedido.id_producto,
                cantidadRecibida,
                precioUnitario,
                subtotal,
            });
        }

        if (!existeRecepcion) {
            return res.status(400).json({
                error:
                    "Debe recibirse al menos un producto.",
            });
        }

        const recepcionCompleta =
            detallesCompra.every(
                (detalle, indice) =>
                    detalle.cantidadRecibida ===
                    detallesPedido[indice].cantidad
            );

        const estadoCompra =
            recepcionCompleta
                ? "RECIBIDA"
                : "PARCIAL";

        await connection.beginTransaction();

        await connection.query(
            `
            INSERT INTO Compras (
                id_compra,
                id_proveedor,
                id_empleado,
                id_pedido_proveedor,
                total_compra,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?)
            `,
            [
                codigo,
                proveedor,
                empleado,
                pedidoProveedor,
                totalCompra,
                estadoCompra,
            ]
        );

        for (
            let i = 0;
            i < detallesCompra.length;
            i++
        ) {
            const detalle =
                detallesCompra[i];

            const idDetalle =
                `${codigo}${String(
                    i + 1
                ).padStart(5, "0")}`.substring(
                    0,
                    15
                );

            await connection.query(
                `
                INSERT INTO Detalle_Compra (
                    id_detalle_compra,
                    id_compra,
                    id_producto,
                    cantidad,
                    precio_unitario,
                    subtotal
                )
                VALUES (?, ?, ?, ?, ?, ?)
                `,
                [
                    idDetalle,
                    codigo,
                    detalle.producto,
                    detalle.cantidadRecibida,
                    detalle.precioUnitario,
                    detalle.subtotal,
                ]
            );
        }

        await connection.commit();

        const [compraCreada] =
            await connection.query(
                `
                SELECT
                    id_compra AS codigo,
                    id_proveedor AS proveedor,
                    id_empleado AS empleado,
                    id_pedido_proveedor AS pedidoProveedor,
                    total_compra AS totalCompra,
                    estado
                FROM Compras
                WHERE id_compra = ?
                `,
                [codigo]
            );

        const [detallesCreados] =
            await connection.query(
                `
                SELECT
                    dc.id_detalle_compra AS idDetalle,
                    dc.id_compra AS codigoCompra,
                    dc.id_producto AS producto,
                    p.nombre_producto AS nombreProducto,
                    dpp.cantidad AS cantidadSolicitada,
                    dc.cantidad AS cantidadRecibida,
                    dc.precio_unitario AS precioUnitario,
                    dc.subtotal AS subtotal
                FROM Detalle_Compra dc
                INNER JOIN Productos p
                    ON p.id_producto =
                       dc.id_producto
                LEFT JOIN Detalle_Pedido_Proveedor dpp
                    ON dpp.id_pedido_proveedor = ?
                    AND dpp.id_producto =
                       dc.id_producto
                WHERE dc.id_compra = ?
                `,
                [
                    pedidoProveedor,
                    codigo,
                ]
            );

        res.status(201).json({
            ...compraCreada[0],
            totalCompra:
                Number(
                    compraCreada[0]
                        .totalCompra || 0
                ),
            detalles: detallesCreados,
        });
    } catch (error) {
        await connection.rollback();

        console.error(
            "Error al registrar compra:",
            error
        );

        if (
            error.code === "ER_DUP_ENTRY"
        ) {
            return res.status(409).json({
                error:
                    "Ya existe una compra con esos datos.",
            });
        }

        res.status(500).json({
            error:
                "Error al registrar la compra.",
        });
    } finally {
        connection.release();
    }
});


// ======================================================
// MODIFICAR COMPRA
// ======================================================

app.put(
  "/api/compras/:codigo",
  async (req, res) => {

    const connection =
      await db.getConnection();

    try {

      const codigoOriginal =
        req.params.codigo;

      const { 
  codigo, 
  pedidoProveedor, 
  proveedor, 
  empleado,
  estado,
  detalles 
} = req.body;

      console.log(
        "======================================"
      );

      console.log(
        "MODIFICAR COMPRA"
      );

      console.log(
        "Código original:",
        codigoOriginal
      );

      console.log(
        "Datos recibidos:",
        req.body
      );

      console.log(
        "======================================"
      );

      /*
      ======================================================
      VALIDACIONES BÁSICAS
      ======================================================
      */

      if (
        !codigo ||
        !pedidoProveedor ||
        !proveedor ||
        !empleado
      ) {

        return res.status(400).json({
          error:
            "Faltan datos obligatorios."
        });

      }

      if (codigo.length > 10) {

        return res.status(400).json({
          error:
            "El código de compra no puede superar los 10 caracteres."
        });

      }

      if (
        !Array.isArray(detalles) ||
        detalles.length === 0
      ) {

        return res.status(400).json({
          error:
            "La compra debe contener al menos un detalle."
        });

      }

      /*
      ======================================================
      BUSCAR COMPRA ORIGINAL
      ======================================================
      */

      const [compraRows] =
        await connection.query(
          `
          SELECT
            id_compra,
            id_proveedor,
            id_empleado,
            id_pedido_proveedor,
            total_compra,
            estado
          FROM Compras
          WHERE id_compra = ?
          `,
          [codigoOriginal]
        );

      if (compraRows.length === 0) {

        return res.status(404).json({
          error:
            "La compra que desea modificar no existe."
        });

      }

      const compraActual =
        compraRows[0];

      /*
      ======================================================
      EL PEDIDO NO SE CAMBIA EN EDICIÓN
      ======================================================
      */

      if (
        compraActual.id_pedido_proveedor !==
        pedidoProveedor
      ) {

        return res.status(400).json({
          error:
            "No se puede cambiar el Pedido a Proveedor de una compra existente."
        });

      }

      /*
      ======================================================
      VERIFICAR CÓDIGO DUPLICADO
      ======================================================
      */

      if (codigo !== codigoOriginal) {

        const [codigoExistente] =
          await connection.query(
            `
            SELECT id_compra
            FROM Compras
            WHERE id_compra = ?
            `,
            [codigo]
          );

        if (
          codigoExistente.length > 0
        ) {

          return res.status(409).json({
            error:
              "El nuevo código de compra ya existe."
          });

        }

      }

      /*
      ======================================================
      VERIFICAR PEDIDO
      ======================================================
      */

      const [pedidoRows] =
        await connection.query(
          `
          SELECT
            id_pedido_proveedor,
            id_proveedor,
            id_empleado
          FROM Pedido_Proveedor
          WHERE id_pedido_proveedor = ?
          `,
          [pedidoProveedor]
        );

      if (pedidoRows.length === 0) {

        return res.status(404).json({
          error:
            "El pedido a proveedor no existe."
        });

      }

      const pedido =
        pedidoRows[0];

      /*
      ======================================================
      VERIFICAR PROVEEDOR
      ======================================================
      */

      if (
        pedido.id_proveedor !==
        proveedor
      ) {

        return res.status(400).json({
          error:
            "El proveedor no coincide con el pedido."
        });

      }

      /*
      ======================================================
      VERIFICAR EMPLEADO
      ======================================================
      */

      if (
        pedido.id_empleado !==
        empleado
      ) {

        return res.status(400).json({
          error:
            "El empleado no coincide con el pedido."
        });

      }

      /*
      ======================================================
      OBTENER DETALLES DEL PEDIDO
      ======================================================
      */

      const [detallesPedido] =
        await connection.query(
          `
          SELECT
            id_producto,
            cantidad
          FROM Detalle_Pedido_Proveedor
          WHERE id_pedido_proveedor = ?
          `,
          [pedidoProveedor]
        );

      if (
        detallesPedido.length === 0
      ) {

        return res.status(400).json({
          error:
            "El pedido a proveedor no tiene productos."
        });

      }

      /*
      ======================================================
      PREPARAR DETALLES DE COMPRA
      ======================================================
      */

      const detallesCompra = [];

      let totalCompra = 0;

      let existeRecepcion = false;

      for (
        const detallePedido
        of detallesPedido
      ) {

        const detalleRecibido =
          detalles.find(
            detalle =>
              detalle.producto ===
              detallePedido.id_producto
          );

        const cantidadRecibida =
          detalleRecibido
            ? Number(
                detalleRecibido.cantidadRecibida ||
                0
              )
            : 0;

        const precioUnitario =
          detalleRecibido
            ? Number(
                detalleRecibido.precioUnitario ||
                0
              )
            : 0;

        /*
        ------------------------------------------------------
        CANTIDAD VÁLIDA
        ------------------------------------------------------
        */

        if (
          !Number.isInteger(
            cantidadRecibida
          ) ||
          cantidadRecibida < 0
        ) {

          return res.status(400).json({
            error:
              "La cantidad recibida debe ser un número entero mayor o igual a cero."
          });

        }

        /*
        ------------------------------------------------------
        NO SUPERAR CANTIDAD SOLICITADA
        ------------------------------------------------------
        */

        if (
          cantidadRecibida >
          detallePedido.cantidad
        ) {

          return res.status(400).json({
            error:
              `La cantidad recibida del producto ${detallePedido.id_producto} supera la cantidad solicitada.`
          });

        }

        /*
        ------------------------------------------------------
        PRECIO
        ------------------------------------------------------
        */

        if (
          cantidadRecibida > 0 &&
          precioUnitario <= 0
        ) {

          return res.status(400).json({
            error:
              `El precio unitario del producto ${detallePedido.id_producto} debe ser mayor a cero.`
          });

        }

        if (
          cantidadRecibida > 0
        ) {

          existeRecepcion = true;

        }

        const subtotal =
          cantidadRecibida *
          precioUnitario;

        totalCompra += subtotal;

        detallesCompra.push({
          producto:
            detallePedido.id_producto,

          cantidadRecibida,

          precioUnitario,

          subtotal
        });

      }

      /*
      ======================================================
      DEBE EXISTIR AL MENOS UNA RECEPCIÓN
      ======================================================
      */

      if (!existeRecepcion) {

        return res.status(400).json({
          error:
            "Debe recibirse al menos un producto."
        });

      }

      /*
      ======================================================
      DETERMINAR ESTADO
      ======================================================
      */

      const recepcionCompleta =
        detallesCompra.every(
          (detalle, indice) =>
            detalle.cantidadRecibida ===
            detallesPedido[indice].cantidad
        );

      const estadoCompra =
        recepcionCompleta
          ? "RECIBIDA"
          : "PARCIAL";

      /*
      ======================================================
      INICIAR TRANSACCIÓN
      ======================================================
      */

      await connection.beginTransaction();

      /*
      ======================================================
      ELIMINAR DETALLES ANTERIORES
      ======================================================
      */

      await connection.query(
        `
        DELETE FROM Detalle_Compra
        WHERE id_compra = ?
        `,
        [codigoOriginal]
      );

      /*
      ======================================================
      ACTUALIZAR CABECERA DE COMPRA
      ======================================================
      */

      const [
        resultadoUpdate
      ] = await connection.query(
        `
        UPDATE Compras
        SET
          id_proveedor = ?,
          id_empleado = ?,
          total_compra = ?,
          estado = ?
        WHERE id_compra = ?
        `,
        [
          proveedor,
          empleado,
          totalCompra,
          estadoCompra,
          codigoOriginal
        ]
      );

      console.log(
        "======================================"
      );

      console.log(
        "RESULTADO UPDATE COMPRAS"
      );

      console.log(
        "Código:",
        codigoOriginal
      );

      console.log(
        "Proveedor:",
        proveedor
      );

      console.log(
        "Empleado:",
        empleado
      );

      console.log(
        "Total:",
        totalCompra
      );

      console.log(
        "Estado:",
        estadoCompra
      );

      console.log(
        "affectedRows:",
        resultadoUpdate.affectedRows
      );

      console.log(
        "changedRows:",
        resultadoUpdate.changedRows
      );

      console.log(
        "======================================"
      );

      /*
      ======================================================
      VERIFICAR QUE MYSQL ENCONTRÓ LA COMPRA
      ======================================================
      */

      if (
        resultadoUpdate.affectedRows === 0
      ) {

        throw new Error(
          "MySQL no encontró la compra para actualizar."
        );

      }

      /*
      ======================================================
      INSERTAR NUEVOS DETALLES
      ======================================================
      */

      for (
        let i = 0;
        i < detallesCompra.length;
        i++
      ) {

        const detalle =
          detallesCompra[i];

        const idDetalle =
          `${codigoOriginal}${String(
            i + 1
          ).padStart(5, "0")}`;

        await connection.query(
          `
          INSERT INTO Detalle_Compra (
            id_detalle_compra,
            id_compra,
            id_producto,
            cantidad,
            precio_unitario,
            subtotal
          )
          VALUES (?, ?, ?, ?, ?, ?)
          `,
          [
            idDetalle.substring(
              0,
              15
            ),

            codigoOriginal,

            detalle.producto,

            detalle.cantidadRecibida,

            detalle.precioUnitario,

            detalle.subtotal
          ]
        );

      }

      /*
      ======================================================
      CONFIRMAR TRANSACCIÓN
      ======================================================
      */

      await connection.commit();

      console.log(
        "Compra modificada correctamente en MySQL."
      );

      /*
      ======================================================
      OBTENER COMPRA ACTUALIZADA
      ======================================================
      */

      const [
        compraActualizadaRows
      ] = await connection.query(
        `
        SELECT
          c.id_compra AS codigo,
          DATE_FORMAT(
            c.fecha_compra,
            '%d/%m/%Y %H:%i:%s'
          ) AS fechaCompra,
          c.id_proveedor AS proveedor,
          c.id_empleado AS empleado,
          c.id_pedido_proveedor AS pedidoProveedor,
          c.total_compra AS totalCompra,
          c.estado
        FROM Compras c
        WHERE c.id_compra = ?
        `,
        [codigoOriginal]
      );

      /*
      ======================================================
      OBTENER DETALLES ACTUALIZADOS
      ======================================================
      */

      const [
        detallesActualizados
      ] = await connection.query(
        `
        SELECT
          dc.id_detalle_compra AS idDetalle,
          dc.id_compra AS codigoCompra,
          dc.id_producto AS producto,
          p.nombre_producto AS nombreProducto,
          dpp.cantidad AS cantidadSolicitada,
          dc.cantidad AS cantidadRecibida,
          dc.precio_unitario AS precioUnitario,
          dc.subtotal AS subtotal
        FROM Detalle_Compra dc

        INNER JOIN Productos p
          ON p.id_producto =
             dc.id_producto

        LEFT JOIN Detalle_Pedido_Proveedor dpp
          ON dpp.id_pedido_proveedor = ?
          AND dpp.id_producto =
              dc.id_producto

        WHERE dc.id_compra = ?

        ORDER BY dc.id_detalle_compra
        `,
        [
          pedidoProveedor,
          codigoOriginal
        ]
      );

      /*
      ======================================================
      RESPUESTA
      ======================================================
      */

      res.json({
        compra: {
          ...compraActualizadaRows[0],

          totalCompra:
            Number(
              compraActualizadaRows[0]
                .totalCompra || 0
            ),

          detalles:
            detallesActualizados
        }
      });

    } catch (error) {

      await connection.rollback();

      console.error(
        "======================================"
      );

      console.error(
        "ERROR AL MODIFICAR COMPRA"
      );

      console.error(error);

      console.error(
        "======================================"
      );

      if (
        error.code ===
        "ER_DUP_ENTRY"
      ) {

        return res.status(409).json({
          error:
            "El código de compra ya existe o existe un registro duplicado."
        });

      }

      if (
        error.code ===
        "ER_ROW_IS_REFERENCED_2"
      ) {

        return res.status(400).json({
          error:
            "No se puede modificar la compra porque está relacionada con otros registros."
        });

      }

      res.status(500).json({
        error:
          error.message ||
          "Error al modificar la compra."
      });

    } finally {

      connection.release();

    }
  }
);

// =====================================================
// PEDIDOS DE CLIENTES
// =====================================================

// OBTENER
app.get("/api/pedidos-cliente", async (req, res) => {

    try {

        const [pedidos] = await db.query(`
            SELECT
                id_pedido_cliente AS codigo,
                fecha_pedido AS fechaPedido,
                id_cliente AS cliente,
                id_empleado AS empleado,
                estado,
                observacion
            FROM Pedido_Cliente
            ORDER BY id_pedido_cliente
        `);

        res.json(pedidos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los pedidos de clientes",
            error: error.message
        });
    }
});


// INSERTAR
app.post("/api/pedidos-cliente", async (req, res) => {

    const conexion = await db.getConnection();

    try {

        const {
            codigo,
            cliente,
            empleado,
            estado,
            observacion,
            detalles
        } = req.body;

        if (!codigo || !cliente || !empleado) {

            return res.status(400).json({
                mensaje: "Código, cliente y empleado son obligatorios."
            });
        }

        if (!detalles || detalles.length === 0) {

            return res.status(400).json({
                mensaje: "El pedido debe tener al menos un producto."
            });
        }

        await conexion.beginTransaction();

        await conexion.query(
            `
            INSERT INTO Pedido_Cliente
            (
                id_pedido_cliente,
                id_cliente,
                id_empleado,
                estado,
                observacion
            )
            VALUES (?, ?, ?, ?, ?)
            `,
            [
                codigo,
                cliente,
                empleado,
                estado || "REGISTRADO",
                observacion || null
            ]
        );

        for (const detalle of detalles) {

            await conexion.query(
                `
                INSERT INTO Detalle_Pedido_Cliente
                (
                    id_detalle_pedido_cliente,
                    id_pedido_cliente,
                    id_producto,
                    cantidad
                )
                VALUES (?, ?, ?, ?)
                `,
                [
                    detalle.idDetalle,
                    codigo,
                    detalle.producto,
                    detalle.cantidad
                ]
            );
        }

        await conexion.commit();

        res.status(201).json({
            mensaje: "Pedido de cliente guardado correctamente."
        });

    } catch (error) {

        await conexion.rollback();

        console.error(error);

        res.status(500).json({
            mensaje: "Error al guardar el pedido de cliente.",
            error: error.message
        });

    } finally {

        conexion.release();
    }
});


// =====================================================
// VENTAS
// =====================================================

// OBTENER
app.get("/api/ventas", async (req, res) => {

    try {

        const [ventas] = await db.query(`
            SELECT
                id_venta AS codigo,
                fecha_venta AS fechaVenta,
                id_cliente AS cliente,
                id_empleado AS empleado,
                id_pedido_cliente AS pedidoCliente,
                total_venta AS totalVenta,
                estado
            FROM Ventas
            ORDER BY id_venta
        `);

        res.json(ventas);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener las ventas",
            error: error.message
        });
    }
});


// =====================================================
// COMPROBANTES
// =====================================================

// OBTENER
app.get("/api/comprobantes", async (req, res) => {

    try {

        const [comprobantes] = await db.query(`
            SELECT
                id_comprobante AS codigo,
                id_venta AS venta,
                tipo_comprobante AS tipoComprobante,
                numero_comprobante AS numeroComprobante,
                fecha_emision AS fechaEmision,
                total
            FROM Comprobante
            ORDER BY id_comprobante
        `);

        res.json(comprobantes);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los comprobantes",
            error: error.message
        });
    }
});


// =====================================================
// CAJA
// =====================================================

// OBTENER
app.get("/api/cajas", async (req, res) => {

    try {

        const [cajas] = await db.query(`
            SELECT
                id_caja AS codigo,
                fecha_apertura AS fechaApertura,
                fecha_cierre AS fechaCierre,
                saldo_inicial AS saldoInicial,
                saldo_final AS saldoFinal,
                id_empleado AS empleado,
                estado
            FROM Caja
            ORDER BY id_caja
        `);

        res.json(cajas);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener las cajas",
            error: error.message
        });
    }
});


// =====================================================
// MOVIMIENTOS DE CAJA
// =====================================================

// OBTENER
app.get("/api/movimientos-caja", async (req, res) => {

    try {

        const [movimientos] = await db.query(`
            SELECT
                id_movimiento AS codigo,
                id_caja AS caja,
                tipo_movimiento AS tipoMovimiento,
                descripcion,
                monto,
                fecha_movimiento AS fechaMovimiento,
                id_venta AS venta,
                id_compra AS compra
            FROM Movimiento_Caja
            ORDER BY id_movimiento
        `);

        res.json(movimientos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los movimientos de caja",
            error: error.message
        });
    }
});


// mandarina, inicia servidor

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `Servidor SGCL ejecutándose en http://localhost:${PORT}`
    );

});