const express = require("express");
const session = require("express-session");
const store = require("./data/store");
const { validatePlayer } = require("./validation");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", __dirname + "/views");

app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname + "/public"));
app.use(
  session({
    secret: "voley-app-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 } // 1 hora
  })
);

function requireLogin(req, res, next) {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  next();
}

// ---------- LOGIN ----------

app.get("/", (req, res) => {
  res.redirect(req.session.usuario ? "/players" : "/login");
});

app.get("/login", (req, res) => {
  if (req.session.usuario) return res.redirect("/players");
  res.render("login", { error: null });
});

app.post("/login", (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.render("login", { error: "Usuario y contraseña son obligatorios." });
  }

  const user = store.findUser(usuario, password);
  if (!user) {
    return res.render("login", { error: "Usuario o contraseña incorrectos." });
  }

  req.session.usuario = usuario;
  res.redirect("/players");
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

// ---------- CRUD JUGADORES ----------

app.get("/players", requireLogin, (req, res) => {
  res.render("players/list", { players: store.listPlayers(), usuario: req.session.usuario });
});

app.get("/players/new", requireLogin, (req, res) => {
  res.render("players/form", {
    player: {},
    errors: [],
    posiciones: store.POSICIONES,
    action: "/players/new",
    title: "Nuevo jugador"
  });
});

app.post("/players/new", requireLogin, (req, res) => {
  const errors = validatePlayer(req.body);
  if (errors.length > 0) {
    return res.render("players/form", {
      player: req.body,
      errors,
      posiciones: store.POSICIONES,
      action: "/players/new",
      title: "Nuevo jugador"
    });
  }

  store.createPlayer({
    nombre: req.body.nombre.trim(),
    pais: req.body.pais.trim(),
    edad: Number(req.body.edad),
    estatura: Number(req.body.estatura),
    posicion: req.body.posicion
  });

  res.redirect("/players");
});

app.get("/players/:id/edit", requireLogin, (req, res) => {
  const player = store.getPlayer(req.params.id);
  if (!player) return res.status(404).send("Jugador no encontrado");

  res.render("players/form", {
    player,
    errors: [],
    posiciones: store.POSICIONES,
    action: `/players/${player.id}/edit`,
    title: "Editar jugador"
  });
});

app.post("/players/:id/edit", requireLogin, (req, res) => {
  const errors = validatePlayer(req.body);
  if (errors.length > 0) {
    return res.render("players/form", {
      player: { id: req.params.id, ...req.body },
      errors,
      posiciones: store.POSICIONES,
      action: `/players/${req.params.id}/edit`,
      title: "Editar jugador"
    });
  }

  const updated = store.updatePlayer(req.params.id, {
    nombre: req.body.nombre.trim(),
    pais: req.body.pais.trim(),
    edad: Number(req.body.edad),
    estatura: Number(req.body.estatura),
    posicion: req.body.posicion
  });

  if (!updated) return res.status(404).send("Jugador no encontrado");
  res.redirect("/players");
});

app.post("/players/:id/delete", requireLogin, (req, res) => {
  const deleted = store.deletePlayer(req.params.id);
  if (!deleted) {
    return res.status(404).send("Jugador no encontrado");
  }
  res.redirect("/players");
});
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});