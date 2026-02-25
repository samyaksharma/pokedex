import { useEffect, useState, useCallback, useRef, memo } from "react";
import {
    Text,
    View,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { fetchWithCache } from "../../utils/cache";
import { PokemonListResponse, PokemonListItem } from "../../types/pokemon";

const PAGE_SIZE = 30;
const BASE_URL = "https://pokeapi.co/api/v2";

interface PokemonDisplayItem extends PokemonListItem {
    id: number;
    imageUrl: string;
}

function getPokemonIdFromUrl(url: string): number {
    const parts = url.split("/").filter(Boolean);
    return parseInt(parts[parts.length - 1], 10);
}

function getPokemonImageUrl(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

interface PokemonCardProps {
    item: PokemonDisplayItem;
    onPress: (id: number) => void;
}

const PokemonCard = memo(function PokemonCard({ item, onPress }: PokemonCardProps) {
    return (
        <TouchableOpacity
            style={styles.pokemonCard}
            onPress={() => onPress(item.id)}
            activeOpacity={0.7}
        >
            <Image source={{ uri: item.imageUrl }} style={styles.pokemonImage} />
            <Text style={styles.pokemonId}>#{item.id.toString().padStart(3, "0")}</Text>
            <Text style={styles.pokemonName}>
                {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
            </Text>
        </TouchableOpacity>
    );
});

export default function Index() {
    const router = useRouter();
    const [pokemon, setPokemon] = useState<PokemonDisplayItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const offsetRef = useRef(0);
    const loadingMoreRef = useRef(false);

    const fetchPokemon = useCallback(async (currentOffset: number, isInitial: boolean) => {
        if (isInitial) {
            setLoading(true);
        } else {
            setLoadingMore(true);
            loadingMoreRef.current = true;
        }

        try {
            const url = `${BASE_URL}/pokemon?offset=${currentOffset}&limit=${PAGE_SIZE}`;
            const data = await fetchWithCache<PokemonListResponse>(url);

            const newPokemon: PokemonDisplayItem[] = data.results.map((p) => {
                const id = getPokemonIdFromUrl(p.url);
                return {
                    ...p,
                    id,
                    imageUrl: getPokemonImageUrl(id),
                };
            });

            if (isInitial) {
                setPokemon(newPokemon);
            } else {
                setPokemon((prev) => [...prev, ...newPokemon]);
            }

            setHasMore(data.next !== null);
            offsetRef.current = currentOffset + PAGE_SIZE;
        } catch (error) {
            console.error("Failed to fetch Pokemon:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            loadingMoreRef.current = false;
        }
    }, []);

    useEffect(() => {
        fetchPokemon(0, true);
    }, [fetchPokemon]);

    const loadMore = () => {
        if (!loadingMoreRef.current && hasMore) {
            fetchPokemon(offsetRef.current, false);
        }
    };

    const handlePokemonPress = useCallback((id: number) => {
        router.push(`/pokemon/${id}`);
    }, [router]);

    const renderPokemon = useCallback(
        ({ item }: { item: PokemonDisplayItem }) => (
            <PokemonCard item={item} onPress={handlePokemonPress} />
        ),
        [handlePokemonPress]
    );

    const renderFooter = useCallback(() => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footer}>
                <ActivityIndicator size="small" color="#DC0A2D" />
            </View>
        );
    }, [loadingMore]);

    const keyExtractor = useCallback((item: PokemonDisplayItem) => item.id.toString(), []);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#DC0A2D" />
                <Text style={styles.loadingText}>Loading Pokemon...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={pokemon}
                renderItem={renderPokemon}
                keyExtractor={keyExtractor}
                numColumns={2}
                contentContainerStyle={styles.listContent}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                removeClippedSubviews={true}
                maxToRenderPerBatch={10}
                windowSize={5}
                initialNumToRender={10}
            />
        </View>
    );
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
        backgroundColor: "#F5F5F5",
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: "#666",
    },
    listContent: {
        padding: 8,
    },
    pokemonCard: {
        flex: 1,
        margin: 8,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 12,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    pokemonImage: {
        width: 100,
        height: 100,
        resizeMode: "contain",
    },
    pokemonId: {
        fontSize: 12,
        color: "#999",
        marginTop: 4,
    },
    pokemonName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        marginTop: 4,
        textAlign: "center",
    },
    footer: {
        paddingVertical: 20,
        alignItems: "center",
    },
});
