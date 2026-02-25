import { Stack } from "expo-router";
import { FavoritesProvider } from "../context/FavoritesContext";

export default function RootLayout() {
    return (
        <FavoritesProvider>
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: "#DC0A2D" },
                    headerTintColor: "#FFFFFF",
                    headerTitleAlign: "center",
                }}
            >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="pokemon/[id]" options={{ title: "Pokemon" }} />
            </Stack>
        </FavoritesProvider>
    );
}
