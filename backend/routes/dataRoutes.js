// server/routes/dataRoutes.js
const express = require('express');
const dataController = require('../controllers/dataController');
const authService = require('../services/authService');
const router = express.Router();

router.get('/', authService.verifyToken, dataController.getData);
router.post('/', authService.verifyToken, dataController.addData);

module.exports = router;