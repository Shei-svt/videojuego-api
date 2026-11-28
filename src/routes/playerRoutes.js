
import express from "express";

import {
    registerPlayer,
    loginPlayer,
    getPlayers,
    getPlayerById,
    updatePlayer,
    getPlayerStatistics
} from "../controllers/playerController.js";

const router = express.Router();

router.post("/register", registerPlayer);
router.post("/login", loginPlayer);

router.get("/players", getPlayers);
router.get("/players/:id/statistics", getPlayerStatistics);
router.get("/players/:id", getPlayerById);
router.put("/players/:id", updatePlayer);

export default router;
