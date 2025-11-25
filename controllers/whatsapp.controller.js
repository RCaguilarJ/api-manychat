// controllers/whatsapp.controller.js

const { callHrsjApi } = require("../utils/hrsj_api");

// Middleware de validación de campos obligatorios para agendar (Sprint 4)
const validateAgendarBody = (body) => {
  // Se validan los campos obligatorios según la documentación.pdf]
  const requiredFields = [
    "sucursal",
    "nombre",
    "apellido materno", 
    "fecha de nacimiento", 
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
  
  // Lógica para validar el número máximo de estudios (máximo 5).pdf]
  if (body.estudios.length > 5) {
    throw new Error("Máximo 5 estudios permitidos por cita.");
  }
};

// --- ENDPOINTS DE CONSULTA (GET/POST) ---

exports.getEstudios = async (req, res) => {
  const { tipo, sucursal } = req.query;

  let endpoint;
  if (tipo === "lab") {
    endpoint = "/whatsapp/lab/top"; //.pdf]
  } else if (tipo === "rx") {
    endpoint = "/whatsapp/rx/top"; //.pdf]
  } else {
    return res.status(400).json({ error: "Tipo de estudio no válido." });
  }

  try {
    const estudios = await callHrsjApi(sucursal, endpoint, "GET"); 
    return res.status(200).json({ estudios: estudios });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getDiasDisponibles = async (req, res) => {
  const { sucursal, estudios } = req.body;

  if (!estudios || !Array.isArray(estudios) || estudios.length === 0) {
    return res
      .status(400)
      .json({ error: "Debe enviar un arreglo de IDs de estudios." });
  }

  try {
    const endpoint = "/whatsapp/agenda/disponible"; //.pdf]
    
    const disponibilidad = await callHrsjApi(sucursal, endpoint, "POST", { estudios: estudios });

    return res.status(200).json({ disponibilidad: disponibilidad });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};


// --- ENDPOINT CRÍTICO: AGENDAR CITA (POST) ---

exports.agendarCita = async (req, res) => {
  const { sucursal, ...datosCita } = req.body; // Extrae la sucursal y deja el resto en datosCita

  try {
    validateAgendarBody(req.body); 

    const endpoint = "/whatsapp/agenda"; //.pdf]

    // 1. Llama a la API del Hospital con todos los datos
    const respuestaApiHrsj = await callHrsjApi(
      sucursal,
      endpoint,
      "POST",
      datosCita
    );

    // 2. Manejo de Respuesta (Devuelve el Folio a ManyChat)
    const folio = respuestaApiHrsj.folio; // El hospital devuelve el folio.pdf]

    // JSON que ManyChat mapea a {{folio_cita}}
    return res.status(200).json({
      status: "success",
      folio_cita: folio,
      fecha_hora: respuestaApiHrsj.fecha_hora, 
    });
  } catch (error) {
    console.error("Error al agendar cita:", error.message);
    return res.status(500).json({ status: "error", error_msg: error.message });
  }
};


// --- ENDPOINT DE PRUEBA DE CONEXIÓN (ECHO PING) ---

exports.echoPing = async (req, res) => {
    try {
        // Llama a la utilidad con 'Testing' para usar la URL de prueba pública.pdf]
        const result = await callHrsjApi('Testing', '/login/echoping', 'GET'); 
        
        // El resultado debe ser {"true"}
        return res.status(200).json(result); 
    } catch (error) {
        console.error("Error en echoPing:", error.message);
        return res.status(500).json({ error: error.message });
    }
};