module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'your_fallback_jwt_secret_development',
  dbPath: process.env.DB_PATH || './database/secureshare.db',
  uploadPath: process.env.UPLOAD_PATH || './uploads',
  isProduction: process.env.NODE_ENV === 'production'
};