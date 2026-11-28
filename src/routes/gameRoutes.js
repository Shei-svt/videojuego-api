import express from "express";

import {
    createGame,
    getGames,
    getGameById,
    joinGame,
    finishGame,
    cancelGame,
    getGameHistory,
    executeGameAction
} from "../controllers/gameController.js";

const router = express.Router();

// Crear una partida
router.post("/", createGame);

// Consultar partidas (opcional: ?status=pending)
router.get("/", getGames);

// Consultar el historial de una partida
router.get("/:id/history", getGameHistory);

// Ejecutar una acción de combate
router.post("/:id/actions", executeGameAction);

// Consultar una partida por ID
router.get("/:id", getGameById);

// Unirse a una partida
router.post("/:id/join", joinGame);

// Finalizar una partida
router.put("/:id/finish", finishGame);

// Cancelar una partida
router.put("/:id/cancel", cancelGame);

export default router;