// controllers/whatsapp.controller.js

const { callHrsjApi } = require("../utils/hrsj_api");

// Middleware simulado de validación de datos (Sprint 4)
// Esta función verifica que todos los campos obligatorios existan en la solicitud de ManyChat.
const validateAgendarBody = (body) => {
  // Los campos 'apellido materno', 'fecha de nacimiento' y 'numero_telefonico'
  // deben ser enviados por ManyChat exactamente con estas claves.
  const requiredFields = [
    "sucursal",
    "nombre",
    "apellido materno", // <-- Campo Obligatorio según documentación.pdf]
    "fecha de nacimiento", // <-- Campo Obligatorio según documentación.pdf]
    "sexo",
    "numero_telefonico",
    "estudios",
    "fecha_hora",
  ];

  for (const field of requiredFields) {
    // Verificamos si el campo existe en el cuerpo de la solicitud (body)
    // Nota: 'apellido paterno' no es obligatorio y se omite en esta lista.
    if (!body[field]) {
      throw new Error(`Falta el campo obligatorio: ${field}`);
    }
  }

  // Lógica para validar el número máximo de estudios (máximo 5)
  if (body.estudios.length > 5) {
    throw new Error("Máximo 5 estudios permitidos por cita."); //.pdf]
  }
  // NOTA: Aquí se añadiría la validación más compleja de 3 estudios máximo si es Rayos X.
};

// --- ENDPOINTS DE CONSULTA (GET) ---

exports.getEstudios = async (req, res) => {
  // Parámetros esperados: /estudios?sucursal=LC&tipo=lab
  const { tipo, sucursal } = req.query;

  let endpoint;
  if (tipo === "lab") {
    endpoint = "/whatsapp/lab/top"; // Endpoint para Laboratorio.pdf]
  } else if (tipo === "rx") {
    endpoint = "/whatsapp/rx/top"; // Endpoint para Rayos X.pdf]
  } else {
    return res.status(400).json({ error: "Tipo de estudio no válido." });
  }

  try {
    const estudios = await callHrsjApi(sucursal, endpoint, "GET");

    // Devolvemos el listado completo para que ManyChat procese y muestre las opciones
    return res.status(200).json({ estudios: estudios });
  } catch (error) {
    // Manejo de errores de conexión o token de API
    return res.status(500).json({ error: error.message });
  }
};

// --- ENDPOINTS TRANSACCIONALES (POST) ---

exports.getDiasDisponibles = async (req, res) => {
  // ManyChat debe enviar: { sucursal: 'LC', estudios: [101, 105] }
  const { sucursal, estudios } = req.body;

  if (!estudios || !Array.isArray(estudios) || estudios.length === 0) {
    return res
      .status(400)
      .json({ error: "Debe enviar un arreglo de IDs de estudios." });
  }

  try {
    const endpoint = "/whatsapp/agenda/disponible"; // Endpoint para Días Disponibles.pdf]

    // Contenido del Body: Arreglo de IDs de estudios.pdf]
    const disponibilidad = await callHrsjApi(sucursal, endpoint, "POST", {
      estudios: estudios,
    });

    // Devolvemos la disponibilidad de fechas y horas a ManyChat.pdf]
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
    validateAgendarBody(req.body); // Usamos req.body para incluir la sucursal en la validación

    const endpoint = "/whatsapp/agenda"; // Endpoint para Agendar.pdf]

    // 2. Llamar a la API del Hospital
    const respuestaApiHrsj = await callHrsjApi(
      sucursal,
      endpoint,
      "POST",
      datosCita
    );

    // 3. Manejo de Respuesta: Extracción del Folio
    const folio = respuestaApiHrsj.folio; // La API devuelve el folio.pdf]

    // Se devuelve este JSON a ManyChat, que lo usará para enviar el mensaje de confirmación al usuario.
    return res.status(200).json({
      status: "success",
      folio_cita: folio,
      fecha_hora: respuestaApiHrsj.fecha_hora, // Para confirmación.pdf]
    });
  } catch (error) {
    // Si hay un error de validación o la API rechaza la cita
    console.error("Error al agendar cita:", error.message);
    return res.status(500).json({
      status: "error",
      error_msg:
        "No pudimos agendar la cita. Verifique sus datos o intente más tarde.",
    });
  }
};
