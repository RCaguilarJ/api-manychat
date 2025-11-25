// server.js

// 1. Cargar variables de entorno
require("dotenv").config();

const express = require("express");
const app = express();
const apiRoutes = require("./routes/api.routes");

// --- Middleware ---

// Permite a Express leer JSON en el cuerpo de las solicitudes (POST)
app.use(express.json());

// Carga las rutas de la API bajo el prefijo /api
app.use("/api", apiRoutes);

// --- Inicialización del Servidor ---

// El puerto se toma del .env o por defecto 3000
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor Express escuchando en http://localhost:${PORT}`);

  // NOTA: La verificación de la conexión a MySQL (Sprint 1) se haría aquí
  // si se tuviera el archivo de configuración db.js.
});
