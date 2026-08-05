const { POSICIONES } = require("./data/store");

const EDAD_MIN = 16;
const EDAD_MAX = 45;
const ESTATURA_MIN = 150;
const ESTATURA_MAX = 230;

function validatePlayer(body) {
  const errors = [];
  const { nombre, pais, edad, estatura, posicion } = body;

  if (!nombre || nombre.trim() === "") {
    errors.push("El nombre es obligatorio.");
  }

  if (!pais || pais.trim() === "") {
    errors.push("El país es obligatorio.");
  }

  const edadNum = Number(edad);
  if (edad === undefined || edad === "" || Number.isNaN(edadNum)) {
    errors.push("La edad debe ser un número.");
  } else if (edadNum < EDAD_MIN || edadNum > EDAD_MAX) {
    errors.push(`La edad debe estar entre ${EDAD_MIN} y ${EDAD_MAX}.`);
  }

  const estaturaNum = Number(estatura);
  if (estatura === undefined || estatura === "" || Number.isNaN(estaturaNum)) {
    errors.push("La estatura debe ser un número.");
  } else if (estaturaNum < ESTATURA_MIN || estaturaNum > ESTATURA_MAX) {
    errors.push(`La estatura debe estar entre ${ESTATURA_MIN} y ${ESTATURA_MAX} cm.`);
  }

  if (!posicion || !POSICIONES.includes(posicion)) {
    errors.push("Selecciona una posición válida.");
  }

  return errors;
}

module.exports = { validatePlayer, EDAD_MIN, EDAD_MAX, ESTATURA_MIN, ESTATURA_MAX };