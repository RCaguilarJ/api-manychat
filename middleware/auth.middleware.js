// middleware/auth.middleware.js

// NOTA: Esto simula la validación. El token real debe ser secreto.
const authenticate = (req, res, next) => {
  // Ejemplo: buscar el token en el header "Authorization"
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Acceso denegado. Falta el Token." });
  }

  // Aquí se extraería y validaría el token si lo requiriera el endpoint.
  // Para simplificar, asumimos que solo se necesita el token de la API HRSJ.
  // Si ManyChat envia un token, se validaría aquí.

  next();
};

module.exports = { authenticate };
