const User = require("../models/User");
const Task = require("../models/Task");

/**
 * @desc Create a new task and associate it with the logged-in user
 * @route POST /api/tasks
 * @access Private
 */
exports.createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    // Create new task
    const newTask = await Task.create({
      title,
      description,
      status,
    });

    // Associate task with the current user
    await User.findByIdAndUpdate(
      req.user.id,
      {
        $push: {
          tasks: newTask._id,
        },
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "New Task added successfully",
      data: newTask,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error creating a task, please try again",
    });
  }
};

/**
 * @desc Get all tasks associated with the logged-in user
 * @route GET /api/tasks
 * @access Private
 */
exports.getAllTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch the user and populate all tasks
    const user = await User.findById(userId).populate("tasks").exec();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: user.tasks,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching tasks, please try again",
      error: error.message,
    });
  }
};

/**
 * @desc Edit an existing task by ID
 * @route PUT /api/tasks/:id
 * @access Private
 */
exports.editTask = async (req, res) => {
  try {
    const id = req.params.id;
    const { title, description, status } = req.body;

    // Create update object only with fields that are provided
    const newTask = {};
    if (title) newTask.title = title;
    if (description) newTask.description = description;
    if (status) newTask.status = status;

    // Check if task exists
    let task = await Task.findById(id);
    if (!task) {
      return res.status(401).json({
        success: false,
        message: "Task does not exist",
      });
    }

    // Update the task
    task = await Task.findByIdAndUpdate(id, { $set: newTask }, { new: true });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error editing task, please try again",
    });
  }
};

/**
 * @desc Get a task by ID
 * @route GET /api/tasks/:id
 * @access Private
 */
exports.getTask = async (req, res) => {
  try {
    const id = req.query.id || req.params.id;

    if (!id) {
      return res.status(401).json({
        success: false,
        message: "id is required",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(401).json({
        success: false,
        message: "Task does not exist!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task details fetched successfully",
      data: task,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching task, please try again",
    });
  }
};

/**
 * @desc Delete a task by ID and remove it from the user's tasks array
 * @route DELETE /api/tasks/:id
 * @access Private
 */
exports.deleteTask = async (req, res) => {
  try {
    const id = req.params.id;
    const userId = req.user.id;

    const task = await Task.findById(id);

    if (!task) {
      return res.status(401).json({
        success: false,
        message: "Cannot find task",
      });
    }

    // Delete task
    await Task.findByIdAndDelete(id);

    // Remove reference from user
    const userData = await User.findByIdAndUpdate(
      userId,
      {
        $pull: {
          tasks: {
            _id: id,
          },
        },
      },
      { new: true }
    );

    if (!userData) {
      return res.status(400).json({
        success: false,
        message: "Cannot update the user details",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      userData,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Cannot delete task, please try again",
    });
  }
};
