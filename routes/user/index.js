const express = require('express');
const authController = require('../../controllers/auth');
const { auth } = require('../../middlewares/auth');
const router = express.Router();
const validateParams = require('./params');
const { validateRequestParams } = require('../../utils/validationUtils');

router.post('/auth/register', validateRequestParams(validateParams.register), authController.register);
router.post('/auth/login', validateRequestParams(validateParams.login), authController.login);
router.get('/get-user-data', auth, authController.getUserDetails);
router.put('/edit-user-data', auth, authController.editUserDetails);

module.exports = router;