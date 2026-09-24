const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        mensaje: "Backend SGCL funcionando correctamente"
    });
});

app.get("/api/prueba-db", async (req, res) => {
    try {
        const [resultado] = await db.query("SELECT 1 AS conectado");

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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Servidor SGCL ejecutándose en http://localhost:${PORT}`);
});