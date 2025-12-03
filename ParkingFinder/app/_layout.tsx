import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import { LocationProvider } from "@/context/LocationContext"
import { SplashScreen, Stack } from "expo-router"
import { ParkingLotProvider } from "@/context/ParkingLotContext"
import { initializeParkingLots, resetParkingLots } from "@/utils/InitializeParkingLots";
import { useEffect } from "react";
import { SelectedParkingLotProvider } from "@/context/SelectedParkingLotContext";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const REMOVE_ALL_PARKING_LOTS = true; 
    useEffect(() => {
        if (REMOVE_ALL_PARKING_LOTS) {
            resetParkingLots();
        }
        initializeParkingLots();
    }, []);

    return (
        <BottomSheetModalProvider>
            <LocationProvider>
                <ParkingLotProvider>
                    <SelectedParkingLotProvider>
                        <Stack>
                            <Stack.Screen
                                name="index"
                                options={{ headerShown: false }}
                            />
                            <Stack.Screen
                                name="(parking-lot)/parking-lot-page"
                                options={{ headerShown: true }}
                            />
                            <Stack.Screen
                                name="search"
                                options={{ presentation: "modal", headerShown: false }}
                            />
                        </Stack>
                    </SelectedParkingLotProvider>
                </ParkingLotProvider>
            </LocationProvider>
        </BottomSheetModalProvider>
    )
}