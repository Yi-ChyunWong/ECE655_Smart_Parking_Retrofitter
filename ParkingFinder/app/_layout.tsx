import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import { LocationProvider } from "@/context/LocationContext"
import { Stack } from "expo-router"
import { ParkingLotProvider } from "@/context/ParkingLotContext"

export default function RootLayout() {
    return (
        <BottomSheetModalProvider>
            <LocationProvider>
                <ParkingLotProvider>
                    <Stack>
                        <Stack.Screen
                            name="index"
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="(parking-lot)/parking-lot-page"
                            options={{ headerShown: true }}
                        />
                    </Stack>
                </ParkingLotProvider>
            </LocationProvider>
        </BottomSheetModalProvider>
    )
}