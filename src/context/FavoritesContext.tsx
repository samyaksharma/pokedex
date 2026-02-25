import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pokemon } from "../types/pokemon";

interface FavoritesContextType {
    favorites: Pokemon[];
    addFavorite: (pokemon: Pokemon) => void;
    removeFavorite: (pokemonId: number) => void;
    isFavorite: (pokemonId: number) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const STORAGE_KEY = "@pokemon_favorites";

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const [favorites, setFavorites] = useState<Pokemon[]>([]);

    useEffect(() => {
        loadFavorites();
    }, []);

    const loadFavorites = async () => {
        try {
            const stored = await AsyncStorage.getItem(STORAGE_KEY);
            if (stored) {
                setFavorites(JSON.parse(stored));
            }
        } catch (error) {
            console.error("Failed to load favorites:", error);
        }
    };

    const saveFavorites = async (newFavorites: Pokemon[]) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newFavorites));
        } catch (error) {
            console.error("Failed to save favorites:", error);
        }
    };

    const addFavorite = (pokemon: Pokemon) => {
        const newFavorites = [...favorites, pokemon];
        setFavorites(newFavorites);
        saveFavorites(newFavorites);
    };

    const removeFavorite = (pokemonId: number) => {
        const newFavorites = favorites.filter((p) => p.id !== pokemonId);
        setFavorites(newFavorites);
        saveFavorites(newFavorites);
    };

    const isFavorite = (pokemonId: number) => {
        return favorites.some((p) => p.id === pokemonId);
    };

    return (
        <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    const context = useContext(FavoritesContext);
    if (!context) {
        throw new Error("useFavorites must be used within a FavoritesProvider");
    }
    return context;
}
