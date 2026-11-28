import {
    players,
    characters,
    games,
    generateGameId,
    saveDatabase
} from "../data/database.js";

const validStatuses = ["pending", "in_progress", "finished", "cancelled"];

// Crear los datos de combate de un personaje para una partida
function createCombatant(playerId, characterId) {
    const character = characters.find(
        character => character.id === characterId
    );

    return {
        playerId,
        characterId,
        name: character.name,
        class: character.class,
        health: character.maxHealth,
        maxHealth: character.maxHealth,
        attack: character.attack,
        defense: character.defense,
        speed: character.speed,
        defending: false
    };
}

// Registrar el resultado de una partida
function registerWinner(game, winnerId) {
    game.status = "finished";
    game.winner = winnerId;
    game.finishedAt = new Date();

    const winner = players.find(
        player => player.id === winnerId
    );

    const loserId = game.players.find(
        participant => participant.playerId !== winnerId
    )?.playerId;

    const loser = players.find(
        player => player.id === loserId
    );

    if (winner) {
        winner.victories++;
    }

    if (loser) {
        loser.defeats++;
    }
}

// Crear una partida (opcional: opponentId para invitar a un jugador)
export function createGame(req, res) {
    const { playerId, characterId, opponentId } = req.body;

    if (!playerId || !characterId) {
        return res.status(400).json({
            message: "El jugador y el personaje son obligatorios"
        });
    }

    const numericPlayerId = Number(playerId);
    const numericCharacterId = Number(characterId);

    const player = players.find(
        player => player.id === numericPlayerId
    );

    if (!player) {
        return res.status(404).json({
            message: "El jugador no existe"
        });
    }

    const character = characters.find(
        character =>
            character.id === numericCharacterId &&
            character.playerId === numericPlayerId
    );

    if (!character) {
        return res.status(404).json({
            message: "El personaje no existe o no pertenece al jugador"
        });
    }

    // Oponente invitado (opcional)
    let invitedPlayerId = null;

    if (opponentId !== undefined && opponentId !== null && opponentId !== "") {
        invitedPlayerId = Number(opponentId);

        if (!Number.isInteger(invitedPlayerId) || invitedPlayerId <= 0) {
            return res.status(400).json({
                message: "El ID del oponente no es válido"
            });
        }

        if (invitedPlayerId === numericPlayerId) {
            return res.status(400).json({
                message: "No puedes invitarte a ti mismo"
            });
        }

        const opponent = players.find(
            player => player.id === invitedPlayerId
        );

        if (!opponent) {
            return res.status(404).json({
                message: "El oponente invitado no existe"
            });
        }
    }

    const newGame = {
        id: generateGameId(),
        players: [
            {
                playerId: numericPlayerId,
                characterId: numericCharacterId
            }
        ],
        invitedPlayerId,
        combatants: [],
        status: "pending",
        currentTurn: null,
        winner: null,
        history: [],
        createdAt: new Date(),
        finishedAt: null
    };

    games.push(newGame);

    // Guardar cambios
    saveDatabase();

    return res.status(201).json({
        message: "Partida creada correctamente",
        game: newGame
    });
}

// Consultar partidas (opcional: ?status=pending para ver las disponibles)
export function getGames(req, res) {
    const { status } = req.query;

    let result = games;

    if (status !== undefined) {
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Estado no válido. Usa pending, in_progress, finished o cancelled"
            });
        }

        result = games.filter(
            game => game.status === status
        );
    }

    return res.status(200).json({
        total: result.length,
        games: result
    });
}

// Consultar una partida por su ID
export function getGameById(req, res) {
    const id = Number(req.params.id);

    const game = games.find(
        game => game.id === id
    );

    if (!game) {
        return res.status(404).json({
            message: "Partida no encontrada"
        });
    }

    return res.status(200).json({
        game
    });
}

// Unirse a una partida
export function joinGame(req, res) {
    const id = Number(req.params.id);
    const { playerId, characterId } = req.body;

    const game = games.find(
        game => game.id === id
    );

    if (!game) {
        return res.status(404).json({
            message: "Partida no encontrada"
        });
    }

    if (game.status !== "pending") {
        return res.status(400).json({
            message: "La partida no está disponible para unirse"
        });
    }

    if (!playerId || !characterId) {
        return res.status(400).json({
            message: "El jugador y el personaje son obligatorios"
        });
    }

    const numericPlayerId = Number(playerId);
    const numericCharacterId = Number(characterId);

    const player = players.find(
        player => player.id === numericPlayerId
    );

    if (!player) {
        return res.status(404).json({
            message: "El jugador no existe"
        });
    }

    if (
        game.players.some(
            participant => participant.playerId === numericPlayerId
        )
    ) {
        return res.status(400).json({
            message: "Este jugador ya participa en la partida"
        });
    }

    // Si la partida tiene un oponente invitado, solo él puede unirse
    if (
        game.invitedPlayerId &&
        game.invitedPlayerId !== numericPlayerId
    ) {
        return res.status(403).json({
            message: "Esta partida es solo para el jugador invitado"
        });
    }

    const character = characters.find(
        character =>
            character.id === numericCharacterId &&
            character.playerId === numericPlayerId
    );

    if (!character) {
        return res.status(404).json({
            message: "El personaje no existe o no pertenece al jugador"
        });
    }

    game.players.push({
        playerId: numericPlayerId,
        characterId: numericCharacterId
    });

    game.combatants = game.players.map(
        participant =>
            createCombatant(
                participant.playerId,
                participant.characterId
            )
    );

    game.status = "in_progress";

    // Determinar quién comienza según la velocidad
    // Si hay empate, comienza el creador de la partida
    const firstPlayer = game.combatants.reduce(
        (faster, combatant) =>
            combatant.speed > faster.speed
                ? combatant
                : faster
    );

    game.currentTurn = firstPlayer.playerId;

    // Guardar cambios
    saveDatabase();

    return res.status(200).json({
        message: "Te has unido a la partida correctamente",
        game
    });
}

// Ejecutar una acción de combate
export function executeGameAction(req, res) {
    const id = Number(req.params.id);
    const { playerId, action } = req.body;

    const game = games.find(
        game => game.id === id
    );

    if (!game) {
        return res.status(404).json({
            message: "Partida no encontrada"
        });
    }

    if (game.status !== "in_progress") {
        return res.status(400).json({
            message: "La partida no está en curso"
        });
    }

    if (!playerId || !action) {
        return res.status(400).json({
            message: "El jugador y la acción son obligatorios"
        });
    }

    const numericPlayerId = Number(playerId);

    if (
        !game.players.some(
            participant => participant.playerId === numericPlayerId
        )
    ) {
        return res.status(403).json({
            message: "Este jugador no participa en la partida"
        });
    }

    if (game.currentTurn !== numericPlayerId) {
        return res.status(400).json({
            message: "No es el turno de este jugador"
        });
    }

    const validActions = [
        "attack",
        "defend",
        "special",
        "heal"
    ];

    if (!validActions.includes(action)) {
        return res.status(400).json({
            message: "Acción no válida. Usa attack, defend, special o heal"
        });
    }

    const attacker = game.combatants.find(
        combatant => combatant.playerId === numericPlayerId
    );

    const opponent = game.combatants.find(
        combatant => combatant.playerId !== numericPlayerId
    );

    if (!attacker || !opponent) {
        return res.status(400).json({
            message: "No se encontraron los personajes de combate"
        });
    }

    if (attacker.health <= 0) {
        return res.status(400).json({
            message: "Un personaje derrotado no puede realizar acciones"
        });
    }

    if (opponent.health <= 0) {
        return res.status(400).json({
            message: "El oponente ya ha sido derrotado"
        });
    }

    // La defensa solo dura hasta el siguiente turno del jugador
    attacker.defending = false;

    let description = "";
    let damage = 0;
    let healing = 0;

    if (action === "attack" || action === "special") {
        const multiplier = action === "special" ? 1.5 : 1;

        damage = Math.max(
            1,
            Math.floor(
                attacker.attack * multiplier -
                opponent.defense * 0.5
            )
        );

        if (opponent.defending) {
            damage = Math.max(1, Math.floor(damage * 0.5));
            opponent.defending = false;
        }

        opponent.health = Math.max(
            0,
            opponent.health - damage
        );

        description = action === "attack"
            ? `${attacker.name} atacó a ${opponent.name}`
            : `${attacker.name} utilizó una habilidad especial contra ${opponent.name}`;
    }

    if (action === "defend") {
        attacker.defending = true;
        description = `${attacker.name} adoptó una posición defensiva`;
    }

    if (action === "heal") {
        healing = Math.floor(attacker.maxHealth * 0.20);

        const previousHealth = attacker.health;

        attacker.health = Math.min(
            attacker.maxHealth,
            attacker.health + healing
        );

        healing = attacker.health - previousHealth;

        description = `${attacker.name} recuperó ${healing} puntos de salud`;
    }

    const historyEntry = {
        playerId: numericPlayerId,
        character: attacker.name,
        action,
        description,
        damage,
        healing,
        attackerHealth: attacker.health,
        opponentHealth: opponent.health,
        date: new Date()
    };

    game.history.push(historyEntry);

    // Comprobar si el oponente fue derrotado
    if (opponent.health <= 0) {
        registerWinner(game, numericPlayerId);

        // Guardar combate, ganador e historial
        saveDatabase();

        return res.status(200).json({
            message: "¡La partida ha terminado!",
            result: "victory",
            winner: numericPlayerId,
            game
        });
    }

    // Cambiar el turno
    game.currentTurn = opponent.playerId;

    // Guardar combate, salud, turno e historial
    saveDatabase();

    return res.status(200).json({
        message: "Acción realizada correctamente",
        action: historyEntry,
        currentTurn: game.currentTurn,
        combatants: game.combatants
    });
}

// Finalizar una partida manualmente
export function finishGame(req, res) {
    const id = Number(req.params.id);

    const game = games.find(
        game => game.id === id
    );

    if (!game) {
        return res.status(404).json({
            message: "Partida no encontrada"
        });
    }

    if (game.status === "finished") {
        return res.status(400).json({
            message: "La partida ya ha finalizado"
        });
    }

    if (game.status === "cancelled") {
        return res.status(400).json({
            message: "La partida está cancelada"
        });
    }

    if (game.status !== "in_progress") {
        return res.status(400).json({
            message: "No se puede finalizar una partida que no ha comenzado"
        });
    }

    game.status = "finished";
    game.finishedAt = new Date();

    // Guardar cambios
    saveDatabase();

    return res.status(200).json({
        message: "Partida finalizada correctamente",
        game
    });
}

// Cancelar una partida (solo un participante, y si no ha terminado)
export function cancelGame(req, res) {
    const id = Number(req.params.id);
    const { playerId } = req.body;

    const game = games.find(
        game => game.id === id
    );

    if (!game) {
        return res.status(404).json({
            message: "Partida no encontrada"
        });
    }

    if (!playerId) {
        return res.status(400).json({
            message: "El jugador es obligatorio"
        });
    }

    const numericPlayerId = Number(playerId);

    if (
        !game.players.some(
            participant => participant.playerId === numericPlayerId
        )
    ) {
        return res.status(403).json({
            message: "Este jugador no participa en la partida"
        });
    }

    if (game.status === "finished") {
        return res.status(400).json({
            message: "La partida ya ha finalizado"
        });
    }

    if (game.status === "cancelled") {
        return res.status(400).json({
            message: "La partida ya está cancelada"
        });
    }

    game.status = "cancelled";
    game.currentTurn = null;
    game.finishedAt = new Date();

    // Guardar cambios
    saveDatabase();

    return res.status(200).json({
        message: "Partida cancelada correctamente",
        game
    });
}

// Consultar el historial de una partida
export function getGameHistory(req, res) {
    const id = Number(req.params.id);

    const game = games.find(
        game => game.id === id
    );

    if (!game) {
        return res.status(404).json({
            message: "Partida no encontrada"
        });
    }

    return res.status(200).json({
        gameId: game.id,
        total: game.history.length,
        history: game.history
    });
}