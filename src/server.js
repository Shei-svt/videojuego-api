
import express from "express";

import playerRoutes from "./routes/playerRoutes.js";
import characterRoutes from "./routes/characterRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";

const app = express();
const PORT = 3001;

app.use(express.json());

// Ruta principal
app.get("/", (req, res) => {
    res.json({
        message: "API del videojuego por turnos funcionando correctamente",
        status: "OK"
    });
});

// Rutas de usuarios
app.use("/api", playerRoutes);

// Rutas de personajes
app.use("/api/characters", characterRoutes);

app.use("/api/games", gameRoutes);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
