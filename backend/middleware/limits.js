const { rateLimit } = require('express-rate-limit');

exports.loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: { message: 'Too many failed logins. Try again in 15 minutes.' },
});

exports.matchLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => req.userId,
  message: { message: 'Match limit reached. Try again in an hour.' },
});