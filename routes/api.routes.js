// routes/api.routes.js

const express = require("express");
const router = express.Router();
const whatsappController = require("../controllers/whatsapp.controller");
// const { authenticate } = require('../middleware/auth.middleware'); // Se puede agregar si se requiere token de MC

// --- Rutas que ManyChat llama ---
// Usaremos el prefijo /v1/whatsapp para las rutas de ManyChat

// 1. Obtener listado de estudios (usa query params: /estudios?sucursal=LC&tipo=lab)
router.get("/v1/whatsapp/estudios", whatsappController.getEstudios);

// 2. Obtener días y horas disponibles (POST con array de IDs en el body)
router.post(
  "/v1/whatsapp/disponibilidad",
  whatsappController.getDiasDisponibles
);

// 3. Agendar la cita (POST con todos los datos del paciente)
router.post("/v1/whatsapp/agendar", whatsappController.agendarCita);

// 4. Ruta de prueba (Simula la llamada a echoping de la API HRSJ)
router.get("/v1/test/echoping", whatsappController.echoPing);

module.exports = router;
