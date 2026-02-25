import { useEffect, useState } from "react";
import {
    Text,
    View,
    StyleSheet,
    Image,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { fetchWithCache } from "../../utils/cache";
import { Pokemon } from "../../types/pokemon";
import { useFavorites } from "../../context/FavoritesContext";

const BASE_URL = "https://pokeapi.co/api/v2";

const TYPE_COLORS: Record<string, string> = {
    normal: "#A8A878",
    fire: "#F08030",
    water: "#6890F0",
    electric: "#F8D030",
    grass: "#78C850",
    ice: "#98D8D8",
    fighting: "#C03028",
    poison: "#A040A0",
    ground: "#E0C068",
    flying: "#A890F0",
    psychic: "#F85888",
    bug: "#A8B820",
    rock: "#B8A038",
    ghost: "#705898",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    fairy: "#EE99AC",
};

export default function PokemonDetail() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [pokemon, setPokemon] = useState<Pokemon | null>(null);
    const [loading, setLoading] = useState(true);
    const { addFavorite, removeFavorite, isFavorite } = useFavorites();

    useEffect(() => {
        fetchPokemonDetails();
    }, [id]);

    const fetchPokemonDetails = async () => {
        try {
            setLoading(true);
            const data = await fetchWithCache<Pokemon>(`${BASE_URL}/pokemon/${id}`);
            setPokemon(data);
        } catch (error) {
            console.error("Failed to fetch Pokemon details:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFavoritePress = () => {
        if (!pokemon) return;

        if (isFavorite(pokemon.id)) {
            removeFavorite(pokemon.id);
        } else {
            addFavorite(pokemon);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#DC0A2D" />
            </View>
        );
    }

    if (!pokemon) {
        return (
            <View style={styles.loadingContainer}>
                <Text>Pokemon not found</Text>
            </View>
        );
    }

    const pokemonName = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    const mainType = pokemon.types[0]?.type.name || "normal";
    const backgroundColor = TYPE_COLORS[mainType] || "#A8A878";
    const imageUrl =
        pokemon.sprites.other?.["official-artwork"]?.front_default ||
        pokemon.sprites.front_default;

    return (
        <>
            <Stack.Screen
                options={{
                    title: pokemonName,
                    headerRight: () => (
                        <TouchableOpacity onPress={handleFavoritePress} style={styles.favoriteButton}>
                            <Ionicons
                                name={isFavorite(pokemon.id) ? "heart" : "heart-outline"}
                                size={24}
                                color={isFavorite(pokemon.id) ? "#FF6B6B" : "#FFFFFF"}
                            />
                        </TouchableOpacity>
                    ),
                }}
            />
            <ScrollView style={styles.container}>
                <View style={[styles.header, { backgroundColor }]}>
                    {imageUrl && <Image source={{ uri: imageUrl }} style={styles.pokemonImage} />}
                    <Text style={styles.pokemonId}>#{pokemon.id.toString().padStart(3, "0")}</Text>
                    <View style={styles.typesContainer}>
                        {pokemon.types.map((t) => (
                            <View
                                key={t.type.name}
                                style={[styles.typeChip, { backgroundColor: TYPE_COLORS[t.type.name] }]}
                            >
                                <Text style={styles.typeText}>
                                    {t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.content}>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>About</Text>
                        <View style={styles.aboutRow}>
                            <View style={styles.aboutItem}>
                                <Text style={styles.aboutLabel}>Height</Text>
                                <Text style={styles.aboutValue}>{(pokemon.height / 10).toFixed(1)} m</Text>
                            </View>
                            <View style={styles.aboutItem}>
                                <Text style={styles.aboutLabel}>Weight</Text>
                                <Text style={styles.aboutValue}>{(pokemon.weight / 10).toFixed(1)} kg</Text>
                            </View>
                            <View style={styles.aboutItem}>
                                <Text style={styles.aboutLabel}>Base XP</Text>
                                <Text style={styles.aboutValue}>{pokemon.base_experience}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Abilities</Text>
                        <View style={styles.abilitiesContainer}>
                            {pokemon.abilities.map((a) => (
                                <View key={a.ability.name} style={styles.abilityChip}>
                                    <Text style={styles.abilityText}>
                                        {a.ability.name.replace("-", " ")}
                                        {a.is_hidden && " (Hidden)"}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Base Stats</Text>
                        {pokemon.stats.map((stat) => (
                            <View key={stat.stat.name} style={styles.statRow}>
                                <Text style={styles.statName}>
                                    {formatStatName(stat.stat.name)}
                                </Text>
                                <Text style={styles.statValue}>{stat.base_stat}</Text>
                                <View style={styles.statBarContainer}>
                                    <View
                                        style={[
                                            styles.statBar,
                                            {
                                                width: `${Math.min(100, (stat.base_stat / 255) * 100)}%`,
                                                backgroundColor: getStatColor(stat.base_stat),
                                            },
                                        ]}
                                    />
                                </View>
                            </View>
                        ))}
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Moves ({pokemon.moves.length})</Text>
                        <View style={styles.movesContainer}>
                            {pokemon.moves.slice(0, 20).map((m) => (
                                <View key={m.move.name} style={styles.moveChip}>
                                    <Text style={styles.moveText}>
                                        {m.move.name.replace("-", " ")}
                                    </Text>
                                </View>
                            ))}
                            {pokemon.moves.length > 20 && (
                                <View style={styles.moveChip}>
                                    <Text style={styles.moveText}>+{pokemon.moves.length - 20} more</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>
    );
}

function formatStatName(name: string): string {
    const statNames: Record<string, string> = {
        hp: "HP",
        attack: "ATK",
        defense: "DEF",
        "special-attack": "SP.ATK",
        "special-defense": "SP.DEF",
        speed: "SPD",
    };
    return statNames[name] || name.toUpperCase();
}

function getStatColor(value: number): string {
    if (value < 50) return "#F34444";
    if (value < 80) return "#FF7F0F";
    if (value < 100) return "#FFDD57";
    if (value < 120) return "#A0E515";
    return "#23CD5E";
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    header: {
        paddingTop: 20,
        paddingBottom: 30,
        alignItems: "center",
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    pokemonImage: {
        width: 200,
        height: 200,
        resizeMode: "contain",
    },
    pokemonId: {
        fontSize: 16,
        color: "rgba(255,255,255,0.8)",
        fontWeight: "600",
    },
    typesContainer: {
        flexDirection: "row",
        marginTop: 10,
        gap: 8,
    },
    typeChip: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
    },
    typeText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },
    favoriteButton: {
        padding: 8,
    },
    content: {
        padding: 16,
    },
    section: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 12,
    },
    aboutRow: {
        flexDirection: "row",
        justifyContent: "space-around",
    },
    aboutItem: {
        alignItems: "center",
    },
    aboutLabel: {
        fontSize: 12,
        color: "#999",
    },
    aboutValue: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        marginTop: 4,
    },
    abilitiesContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    abilityChip: {
        backgroundColor: "#F0F0F0",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    abilityText: {
        fontSize: 14,
        color: "#333",
        textTransform: "capitalize",
    },
    statRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    statName: {
        width: 60,
        fontSize: 12,
        color: "#666",
        fontWeight: "600",
    },
    statValue: {
        width: 35,
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        textAlign: "right",
        marginRight: 10,
    },
    statBarContainer: {
        flex: 1,
        height: 8,
        backgroundColor: "#E0E0E0",
        borderRadius: 4,
        overflow: "hidden",
    },
    statBar: {
        height: "100%",
        borderRadius: 4,
    },
    movesContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    moveChip: {
        backgroundColor: "#F0F0F0",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    moveText: {
        fontSize: 12,
        color: "#333",
        textTransform: "capitalize",
    },
});
