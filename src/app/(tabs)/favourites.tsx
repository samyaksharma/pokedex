import { Text, View, StyleSheet, FlatList, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useFavorites } from "../../context/FavoritesContext";
import { Pokemon } from "../../types/pokemon";

export default function Favourites() {
    const router = useRouter();
    const { favorites, removeFavorite } = useFavorites();

    const handlePokemonPress = (id: number) => {
        router.push(`/pokemon/${id}`);
    };

    const getImageUrl = (pokemon: Pokemon): string => {
        return (
            pokemon.sprites.other?.["official-artwork"]?.front_default ||
            pokemon.sprites.front_default ||
            `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`
        );
    };

    const renderPokemon = ({ item }: { item: Pokemon }) => (
        <TouchableOpacity
            style={styles.pokemonCard}
            onPress={() => handlePokemonPress(item.id)}
            activeOpacity={0.7}
        >
            <Image source={{ uri: getImageUrl(item) }} style={styles.pokemonImage} />
            <View style={styles.pokemonInfo}>
                <Text style={styles.pokemonId}>#{item.id.toString().padStart(3, "0")}</Text>
                <Text style={styles.pokemonName}>
                    {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
                </Text>
            </View>
            <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeFavorite(item.id)}
            >
                <Ionicons name="heart-dislike" size={24} color="#DC0A2D" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    if (favorites.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="heart-outline" size={80} color="#CCC" />
                <Text style={styles.emptyTitle}>No Favourites Yet</Text>
                <Text style={styles.emptySubtitle}>
                    Tap the heart icon on a Pokemon to add it to your favourites
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={favorites}
                renderItem={renderPokemon}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        padding: 40,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        color: "#666",
        marginTop: 8,
        textAlign: "center",
    },
    listContent: {
        padding: 8,
    },
    pokemonCard: {
        flexDirection: "row",
        alignItems: "center",
        margin: 8,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    pokemonImage: {
        width: 60,
        height: 60,
        resizeMode: "contain",
    },
    pokemonInfo: {
        flex: 1,
        marginLeft: 12,
    },
    pokemonId: {
        fontSize: 12,
        color: "#999",
    },
    pokemonName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        marginTop: 2,
    },
    removeButton: {
        padding: 8,
    },
});
