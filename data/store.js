// Almacenamiento en memoria. Se reinicia al reiniciar el servidor,
// lo cual es intencional: no queremos dependencias externas (BD) que
// puedan fallar el día de la grabación del video.

const POSICIONES = ["Colocador", "Opuesto", "Central", "Receptor", "Líbero"];

const usuarios = [
  { usuario: "admin", password: "admin123" }
];

let players = [
  { id: 1, nombre: "Kelvin Mercedes", edad: 19, pais: "República Dominicana", estatura: 188, posicion: "Colocador" }
];

let nextId = 2;

function listPlayers() {
  return players;
}

function getPlayer(id) {
  return players.find(p => p.id === Number(id));
}

function createPlayer(data) {
  const player = { id: nextId++, ...data };
  players.push(player);
  return player;
}

function updatePlayer(id, data) {
  const idx = players.findIndex(p => p.id === Number(id));
  if (idx === -1) return null;
  players[idx] = { ...players[idx], ...data };
  return players[idx];
}

function deletePlayer(id) {
  const before = players.length;
  players = players.filter(p => p.id !== Number(id));
  return players.length < before;
}

function findUser(usuario, password) {
  return usuarios.find(u => u.usuario === usuario && u.password === password);
}

module.exports = {
  POSICIONES,
  listPlayers,
  getPlayer,
  createPlayer,
  updatePlayer,
  deletePlayer,
  findUser
};