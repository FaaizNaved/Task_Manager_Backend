module.exports = {
  addTask: {
    title: { isTrim: true, isRequired: true },
    description: { isTrim: true, isRequired: true },
    status: {
      enumValues: ["pending", "in-progress", "completed", "cancelled"],
    },
  },
  editTask: {
    id: { isTrim: true, isRequired: true },
    title: { isTrim: true, isRequired: true },
    description: { isTrim: true, isRequired: true },
    status: {
      enumValues: ["pending", "in-progress", "completed", "cancelled"],
    },
  },
  getTask: {
    id: { isTrim: true, isRequired: true },
  },
};
