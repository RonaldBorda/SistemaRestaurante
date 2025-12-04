const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ 
        error: 'Acceso denegado. Token no proporcionado' 
      });
    }

    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Acceso denegado. Token no válido' 
      });
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Agregar usuario a la request
    req.user = {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role,
      fullName: decoded.fullName
    };
    
    next();
    
  } catch (error) {
    console.error('Error en middleware auth:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expirado. Vuelva a iniciar sesión' 
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Token inválido' 
      });
    }
    
    res.status(401).json({ 
      error: 'Error de autenticación' 
    });
  }
};