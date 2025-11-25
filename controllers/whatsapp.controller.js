// controllers/whatsapp.controller.js

const { callHrsjApi } = require("../utils/hrsj_api");

// Middleware simulado de validación de datos (Sprint 4)
// En un proyecto real, se usaría Joi o similar para validar 'req.body'
const validateAgendarBody = (body) => {
  const requiredFields = [
    "sucursal",
    "nombre",
    "sexo",
    "numero_telefonico",
    "estudios",
    "fecha_hora",
  ];
  for (const field of requiredFields) {
    if (!body[field]) {
      throw new Error(`Falta el campo obligatorio: ${field}`);
    }
  }
  // Lógica para validar el número de estudios (máximo 5 lab, 3 Rx) [cite: 229]
  if (body.estudios.length > 5) {
    throw new Error("Máximo 5 estudios permitidos por cita.");
  }
  // NOTA: La validación de Rx vs Lab es más compleja y se haría aquí.
};

// --- ENDPOINTS DE CONSULTA (GET) ---

exports.getEstudios = async (req, res) => {
  // La sucursal y el tipo deben venir como query parameters: ?sucursal=LC&tipo=lab
  const { tipo, sucursal } = req.query;

  let endpoint;
  if (tipo === "lab") {
    endpoint = "/whatsapp/lab/top"; // Endpoint para Laboratorio [cite: 198]
  } else if (tipo === "rx") {
    endpoint = "/whatsapp/rx/top"; // Endpoint para Rayos X [cite: 215]
  } else {
    return res.status(400).json({ error: "Tipo de estudio no válido." });
  }

  try {
    const estudios = await callHrsjApi(sucursal, endpoint, "GET");

    // Se devuelve la lista de estudios para que ManyChat los procese
    return res.status(200).json({ estudios: estudios });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// --- ENDPOINTS TRANSACCIONALES (POST) ---

exports.getDiasDisponibles = async (req, res) => {
  // ManyChat enviaría: { sucursal: 'LC', estudios: [101, 105] }
  const { sucursal, estudios } = req.body;

  if (!estudios || !Array.isArray(estudios) || estudios.length === 0) {
    return res
      .status(400)
      .json({ error: "Debe enviar un arreglo de IDs de estudios." });
  }

  try {
    const endpoint = "/whatsapp/agenda/disponible"; // Endpoint para Días Disponibles [cite: 222]

    // Contenido del Body: Arreglo de IDs de estudios [cite: 222]
    const disponibilidad = await callHrsjApi(sucursal, endpoint, "POST", {
      estudios: estudios,
    });

    // Devuelve el listado de fechas disponibles [cite: 224]
    return res.status(200).json({ disponibilidad: disponibilidad });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.agendarCita = async (req, res) => {
  // ManyChat debe enviar todos los campos requeridos en el body
  const { sucursal, ...datosCita } = req.body;

  try {
    // 1. Validar Campos Requeridos (Sprint 4)
    validateAgendarBody(datosCita);

    const endpoint = "/whatsapp/agenda"; // Endpoint para Agendar [cite: 231]

    // 2. Llamar a la API del Hospital
    // La estructura de datosCita debe coincidir con la documentación [cite: 232, 233]
    const respuestaApiHrsj = await callHrsjApi(
      sucursal,
      endpoint,
      "POST",
      datosCita
    );

    // 3. Manejo de Respuesta
    const folio = respuestaApiHrsj.folio; // La API devuelve el folio [cite: 237]

    // Se devuelve un JSON a ManyChat para que pueda extraer el folio
    return res.status(200).json({
      status: "success",
      folio_cita: folio,
      fecha_hora: respuestaApiHrsj.fecha_hora, // Para confirmación [cite: 237]
    });
  } catch (error) {
    // Si hay un error de validación o de la API
    console.error("Error al agendar cita:", error.message);
    return res.status(500).json({ status: "error", error_msg: error.message });
  }
};
