
import {
    players,
    generatePlayerId,
    saveDatabase,
    games
} from "../data/database.js";

// Registrar un usuario
export function registerPlayer(req, res) {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({
            message: "Todos los campos son obligatorios"
        });
    }

    const existingPlayer = players.find(
        player => player.email === email
    );

    if (existingPlayer) {
        return res.status(409).json({
            message: "Este correo ya está registrado"
        });
    }

    const newPlayer = {
        id: generatePlayerId(),
        username,
        email,
        password,
        victories: 0,
        defeats: 0,
        createdAt: new Date()
    };

    players.push(newPlayer);
    saveDatabase();

    const { password: _, ...playerWithoutPassword } = newPlayer;

    return res.status(201).json({
        message: "Jugador registrado correctamente",
        player: playerWithoutPassword
    });
}

// Iniciar sesión
export function loginPlayer(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "El correo y la contraseña son obligatorios"
        });
    }

    const player = players.find(
        player =>
            player.email === email &&
            player.password === password
    );

    if (!player) {
        return res.status(401).json({
            message: "Correo o contraseña incorrectos"
        });
    }

    const { password: _, ...playerWithoutPassword } = player;

    return res.status(200).json({
        message: "Inicio de sesión exitoso",
        player: playerWithoutPassword
    });
}

// Consultar todos los jugadores
export function getPlayers(req, res) {
    const playersWithoutPasswords = players.map(
        ({ password, ...player }) => player
    );

    return res.status(200).json({
        total: players.length,
        players: playersWithoutPasswords
    });
}

// Consultar un jugador por su ID
export function getPlayerById(req, res) {
    const id = Number(req.params.id);

    const player = players.find(
        player => player.id === id
    );

    if (!player) {
        return res.status(404).json({
            message: "Jugador no encontrado"
        });
    }

    const { password: _, ...playerWithoutPassword } = player;

    return res.status(200).json({
        player: playerWithoutPassword
    });
}

// Actualizar perfil
export function updatePlayer(req, res) {
    const id = Number(req.params.id);

    const player = players.find(
        player => player.id === id
    );

    if (!player) {
        return res.status(404).json({
            message: "Jugador no encontrado"
        });
    }

    const { username, email } = req.body;

    if (!username && !email) {
        return res.status(400).json({
            message: "Debes proporcionar información para actualizar"
        });
    }

    if (email) {
        const emailExists = players.find(
            otherPlayer =>
                otherPlayer.email === email &&
                otherPlayer.id !== id
        );

        if (emailExists) {
            return res.status(409).json({
                message: "Este correo ya pertenece a otro jugador"
            });
        }

        player.email = email;
    }

    if (username) {
        player.username = username;
    }

    saveDatabase();

    const { password: _, ...playerWithoutPassword } = player;

    return res.status(200).json({
        message: "Perfil actualizado correctamente",
        player: playerWithoutPassword
    });
}

// Consultar estadísticas de un jugador
export function getPlayerStatistics(req, res) {
    const id = Number(req.params.id);

    const player = players.find(
        player => player.id === id
    );

    if (!player) {
        return res.status(404).json({
            message: "Jugador no encontrado"
        });
    }

    const playerGames = games.filter(
        game =>
            game.players.some(
                participant => participant.playerId === id
            )
    );

    const finishedGames = playerGames.filter(
        game => game.status === "finished"
    );

    const statistics = {
        playerId: player.id,
        username: player.username,
        victories: player.victories,
        defeats: player.defeats,
        totalGames: playerGames.length,
        finishedGames: finishedGames.length,
        pendingGames: playerGames.filter(
            game => game.status === "pending"
        ).length,
        gamesInProgress: playerGames.filter(
            game => game.status === "in_progress"
        ).length
    };

    return res.status(200).json({
        statistics
    });
}
