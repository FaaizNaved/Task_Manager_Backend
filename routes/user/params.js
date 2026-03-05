module.exports = {
  register: {
    name: { isTrim: true, isRequired: true },
    email: { isTrim: true, isRequired: true },
    password: { isTrim: true, isRequired: true },
    confirmPassword: { isTrim: true, isRequired: true },
  },
  login: {
    email: { isTrim: true, isRequired: true },
    password: { isTrim: true, isRequired: true },
  },
};
