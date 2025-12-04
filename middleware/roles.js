module.exports = function(...allowedRoles) {
    return function(req, res, next) {
      // Verificar que el usuario esté autenticado
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Usuario no autenticado' 
        });
      }
  
      // Verificar que tenga un rol válido
      if (!req.user.role) {
        return res.status(403).json({ 
          error: 'Usuario sin rol asignado' 
        });
      }
  
      // Verificar si el rol está permitido
      const hasRole = allowedRoles.includes(req.user.role);
      
      if (!hasRole) {
        return res.status(403).json({ 
          error: `No tienes permiso para acceder a este recurso`,
          detalle: `Rol requerido: ${allowedRoles.join(' o ')}`,
          tuRol: req.user.role
        });
      }
  
      next();
    };
  };