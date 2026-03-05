const express = require('express');
const router = express.Router();
const { auth } = require('../../middlewares/auth');
const taskController = require('../../controllers/task');
const validateParams = require('./params');
const { validateRequestParams } = require('../../utils/validationUtils');

router.post('/tasks', validateRequestParams(validateParams.addTask), auth, taskController.createTask);
router.get('/tasks', auth, taskController.getAllTasks);
router.get('/tasks/:id', validateRequestParams(validateParams.getTask), auth, taskController.getTask);
router.put('/tasks/:id', validateRequestParams(validateParams.editTask), auth, taskController.editTask);
router.delete('/tasks/:id', validateRequestParams(validateParams.getTask), auth, taskController.deleteTask);

module.exports = router;