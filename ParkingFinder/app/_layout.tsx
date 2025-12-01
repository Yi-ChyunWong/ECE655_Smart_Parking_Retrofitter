import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import { LocationProvider } from "@/context/LocationContext"
import { Stack } from "expo-router"

export default function RootLayout() {
    return (
        <BottomSheetModalProvider>
            <LocationProvider>
                <Stack>
                    <Stack.Screen
                        name="index"
                        options={{
                            headerShown: false,
                        }}
                    />
                    <Stack.Screen
                        name="parking-lot/[id]"
                        options={{
                            headerShown: true,
                        }}
                    />
                </Stack>
            </LocationProvider>
        </BottomSheetModalProvider>
    )
}