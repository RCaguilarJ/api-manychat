// utils/hrsj_api.js

const axios = require("axios");

// Determina la URL base según la sucursal que viene de ManyChat
const getBaseUrl = (sucursal) => {
  const sucursalLower = sucursal.toLowerCase();

  // Usamos includes para manejar variaciones de texto desde ManyChat
  if (sucursalLower.includes("lazaro") || sucursalLower.includes("lc")) {
    return process.env.HRSJ_API_BASE_URL_LC;
  }
  if (sucursalLower.includes("valle") || sucursalLower.includes("vr")) {
    return process.env.HRSJ_API_BASE_URL_VR;
  }
  // Si no se especifica o es inválido, forzamos un error para evitar una llamada incorrecta
  throw new Error(
    'Sucursal no válida. Por favor, especifique "Lázaro Cárdenas" o "Valle Real".'
  );
};

const callHrsjApi = async (sucursal, endpoint, method = "GET", data = null) => {
  const BASE_URL = getBaseUrl(sucursal);
  const TOKEN = process.env.HRSJ_API_TOKEN;

  if (!TOKEN) {
    throw new Error("TOKEN de API no configurado en el servidor.");
  }

  try {
    const url = `${BASE_URL}${endpoint}`;
    const response = await axios({
      method: method,
      url: url,
      headers: {
        // Tipo de Autenticación: Bearer Token
        Authorization: `Bearer ${TOKEN}`,
        // Tipo de Contenido: application/json
        "Content-Type": "application/json",
      },
      data: data,
    });

    // La respuesta esperada de la API es un código 200 [cite: 169]
    if (response.status !== 200) {
      throw new Error(`Error en API HRSJ. Código: ${response.status}`);
    }

    return response.data;
  } catch (error) {
    // Devuelve el mensaje de error de la API o de la conexión
    const errMsg = error.response ? error.response.data : error.message;
    throw new Error(`Error en el servicio externo: ${errMsg}`);
  }
};

module.exports = { callHrsjApi };
