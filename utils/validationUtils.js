//************************* Utility function to trim spaces from a string ******************************//

const isTrim = (value) => {
  if (typeof value === "string") {
    const trimmedValue = value.trim();
    return trimmedValue;
  }

  if (Array.isArray(value)) {
    const trimmedArray = value.map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }
      return item; // Return the item as is if it's not a string
    });
    return trimmedArray;
  }
  return value;
};

//******************* Utility function to check if a parameter is required and not empty ************************//

const isRequired = (param, value) => {
  if (
    param.isRequired &&
    (value === undefined || value === null || value === "")
  ) {
    return { valid: false, message: `${param.name} is required` };
  }
  return { valid: true };
};

//*************************** Utility function to validate enum values ********************************//

const isValidEnum = (value, enumValues) => {
  // Handle cases where the value might be null or undefined
  const providedValue = value?.toString()?.toLowerCase();
  if (!providedValue) {
    return false; // Early return for invalid input
  }

  // Convert all enum values to lowercase and trim for case-insensitive comparison
  const lowercaseEnumValues = enumValues.map((item) =>
    item?.toString()?.toLowerCase().trim()
  );

  // Check if the lowercase version of the provided value exists in the enum array
  return lowercaseEnumValues.includes(providedValue);
};

//**************************** Middleware to validate request parameters *********************************//

const validateRequestParams = (paramRules) => {
  return (req, res, next) => {
    const errors = [];

    for (const [key, param] of Object.entries(paramRules)) {
      let value =  req.query?.[key] || req.body?.[key] || req.params?.[key]; // Check params, query and body parameters

      // Check if the parameter is required
      const { valid: isRequiredValid, message } = isRequired(
        { name: key, ...param },
        value
      );

      if (!isRequiredValid) {
        errors.push({ message });
        continue;
      }

      // Trim spaces if required
      if (param.isTrim && value !== undefined) {
        value = isTrim(value);
      }

      // Validate if the number should be positive
      if (param.isPositive && value !== undefined) {
        const convertedValue = isNumber(value);
        if (convertedValue === null || !isPositive(convertedValue)) {
          errors.push({ message: `${key} should be a positive number.` });
          continue;
        }
      }

      // Check whether the value provided is in the valid values
      if (
        param.enumValues &&
        value !== undefined &&
        !isValidEnum(value, param.enumValues)
      ) {
        errors.push({
          message: `${key} must be one of the following values: ${param.enumValues.join(
            ", "
          )}.`,
        });
        continue;
      }

      // Check whether the value provided is in valid time format
      if (param.isTime && value !== undefined && !isValidTime(value)) {
        errors.push({
          message: `${key} must be a valid 24-hour time in the format HH:MM:SS`,
        });
        continue;
      }
    }

    if (errors.length) {
      return res.status(400).json({
        status: "failed",
        code: 400,
        message: errors[0].message,
      });
    }

    next(); // Proceed to the next middleware or route handler if validation passes
  };
};

module.exports = {
  validateRequestParams,
};
