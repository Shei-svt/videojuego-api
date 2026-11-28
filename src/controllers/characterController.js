
import {
    players,
    characters,
    generateCharacterId,
    saveDatabase
} from "../data/database.js";

// Atributos iniciales según la clase
const characterClasses = {
    Guerrero: {
        health: 120,
        attack: 20,
        defense: 15,
        speed: 8
    },
    Mago: {
        health: 80,
        attack: 30,
        defense: 7,
        speed: 12
    },
    Arquero: {
        health: 95,
        attack: 23,
        defense: 10,
        speed: 15
    }
};

// Consultar todos los personajes
export function getCharacters(req, res) {
    const { playerId } = req.query;

    let result = characters;

    if (playerId !== undefined) {
        const id = Number(playerId);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "El ID del jugador no es válido"
            });
        }

        result = characters.filter(
            character => character.playerId === id
        );
    }

    return res.status(200).json({
        total: result.length,
        characters: result
    });
}

// Consultar personaje por ID
export function getCharacterById(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "El ID del personaje no es válido"
        });
    }

    const character = characters.find(
        character => character.id === id
    );

    if (!character) {
        return res.status(404).json({
            message: "Personaje no encontrado"
        });
    }

    return res.status(200).json({
        character
    });
}

// Crear personaje
export function createCharacter(req, res) {
    const { playerId, name, class: characterClass } = req.body;

    if (!playerId || !name || !characterClass) {
        return res.status(400).json({
            message: "El jugador, nombre y clase son obligatorios"
        });
    }

    const numericPlayerId = Number(playerId);

    if (!Number.isInteger(numericPlayerId) || numericPlayerId <= 0) {
        return res.status(400).json({
            message: "El ID del jugador no es válido"
        });
    }

    const player = players.find(
        player => player.id === numericPlayerId
    );

    if (!player) {
        return res.status(404).json({
            message: "El jugador no existe"
        });
    }

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            message: "El nombre del personaje no es válido"
        });
    }

    if (!characterClasses[characterClass]) {
        return res.status(400).json({
            message: "Clase no válida. Usa Guerrero, Mago o Arquero"
        });
    }

    const attributes = characterClasses[characterClass];

    const newCharacter = {
        id: generateCharacterId(),
        playerId: numericPlayerId,
        name: name.trim(),
        class: characterClass,
        level: 1,
        health: attributes.health,
        maxHealth: attributes.health,
        attack: attributes.attack,
        defense: attributes.defense,
        speed: attributes.speed,
        createdAt: new Date()
    };

    characters.push(newCharacter);

    saveDatabase();

    return res.status(201).json({
        message: "Personaje creado correctamente",
        character: newCharacter
    });
}

// Actualizar personaje
export function updateCharacter(req, res) {
    const id = Number(req.params.id);

    const character = characters.find(
        character => character.id === id
    );

    if (!character) {
        return res.status(404).json({
            message: "Personaje no encontrado"
        });
    }

    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            message: "Debes proporcionar un nombre válido"
        });
    }

    character.name = name.trim();

    saveDatabase();

    return res.status(200).json({
        message: "Personaje actualizado correctamente",
        character
    });
}

// Eliminar personaje
export function deleteCharacter(req, res) {
    const id = Number(req.params.id);

    const index = characters.findIndex(
        character => character.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Personaje no encontrado"
        });
    }

    const deletedCharacter = characters.splice(index, 1)[0];

    saveDatabase();

    return res.status(200).json({
        message: "Personaje eliminado correctamente",
        character: deletedCharacter
    });
}
