const formatIndianPlate = (value) => {
  const standard = value.match(/^([A-Z]{2})(\d{1,2})([A-Z]{1,3})(\d{1,4})$/);
  if (standard) {
    return `${standard[1]}${standard[2]} ${standard[3]} ${standard[4]}`;
  }

  const bharat = value.match(/^(\d{2})BH(\d{4})([A-Z]{1,2})$/);
  if (bharat) {
    return `${bharat[1]} BH ${bharat[2]} ${bharat[3]}`;
  }

  return "";
};

export const extractIndianLicensePlate = (text) => {
  const tokens = String(text || "").toUpperCase().match(/[A-Z0-9]+/g) || [];

  for (let start = 0; start < tokens.length; start += 1) {
    for (let length = 1; length <= 4 && start + length <= tokens.length; length += 1) {
      const plate = formatIndianPlate(tokens.slice(start, start + length).join(""));
      if (plate) return plate;
    }
  }

  return "";
};
