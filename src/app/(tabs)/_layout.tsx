import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: "#FFCC01",
                tabBarInactiveTintColor: "#F5F5F5",
                headerTintColor: "#FFFFFF",
                headerTitleAlign: "center",
                tabBarStyle: {
                    backgroundColor: "#DC0A2D",
                    borderTopColor: "#A1081F"
                },
                headerStyle: {
                    backgroundColor: "#DC0A2D"
                }
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Pokedex",
                    tabBarIcon: ({ color, size }) => ((
                        <Ionicons name="list" color={color} size={size} />
                    )),
                    tabBarActiveTintColor: "#009922",
                }}
            />
            <Tabs.Screen
                name="favourites"
                options={{
                    title: "Favourites",
                    tabBarIcon: ({ color, size }) => ((
                        <Ionicons name="heart" color={color} size={size} />
                    )),
                    tabBarActiveTintColor: "#5500bb",
                }}
            />
        </Tabs>
    )
}