// Vercel serverless function: handles every /api/* request.
const { handleApi } = require("../backend/api");
module.exports = (req, res) => handleApi(req, res);
