// utils/hrsj_api.js

const axios = require("axios");

// Determina la URL base según la sucursal o contexto de prueba
const getBaseUrl = (sucursal) => {
    const sucursalLower = sucursal.toLowerCase();
    
    // Lógica para la URL de Testing (Soluciona el error de la prueba).pdf]
    if (sucursalLower.includes('testing')) {
        return 'https://webservicesvr.hrsj.com.mx/test/api'; 
    }
    
    // Lógica de Producción Lázaro Cárdenas (LC)
    if (sucursalLower.includes("lazaro") || sucursalLower.includes("lc")) {
        return process.env.HRSJ_API_BASE_URL_LC;
    }
    // Lógica de Producción Valle Real (VR)
    if (sucursalLower.includes("valle") || sucursalLower.includes("vr")) {
        return process.env.HRSJ_API_BASE_URL_VR;
    }
    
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
                // Tipo de Autenticación: Bearer Token.pdf]
                Authorization: `Bearer ${TOKEN}`,
                // Tipo de Contenido: application/json.pdf]
                "Content-Type": "application/json",
            },
            data: data,
        });

        // La respuesta esperada de la API es un código 200.pdf]
        if (response.status !== 200) {
            throw new Error(`Error en API HRSJ. Código: ${response.status}`);
        }

        return response.data;
    } catch (error) {
        const errMsg = error.response ? error.response.data : error.message;
        throw new Error(`Error en el servicio externo: ${errMsg}`);
    }
};

module.exports = { callHrsjApi };