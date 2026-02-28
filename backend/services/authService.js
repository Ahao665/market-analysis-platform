const jwt = require('jsonwebtoken');
const config = require('../config');

// 生成 JWT token，payload 仅包含用户 id
exports.generateToken = (userId, options = {}) => {
  const payload = { id: userId };
  const signOptions = {
    expiresIn: '7d',
    ...options,
  };
  return jwt.sign(payload, config.secret, signOptions);
};

// 校验 JWT token 的中间件
exports.verifyToken = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(403).json({ success: false, message: '没有提供令牌' });
  }

  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, message: '令牌验证失败或已过期' });
    }
    req.userId = decoded.id;
    next();
  });
};