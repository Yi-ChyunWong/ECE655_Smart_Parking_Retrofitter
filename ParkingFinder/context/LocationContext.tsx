import * as Location from "expo-location";
import * as SplashScreen from "expo-splash-screen";
import { createContext, useContext, useEffect, useState } from "react";

interface LocationContextType {
    currLat: number;
    currLon: number;
    isReady: boolean;
}

export const LocationContext = createContext<LocationContextType>({
    currLat: 0,
    currLon: 0,
    isReady: false,
});

export function LocationProvider({ children }: { children: React.ReactNode }) {
    const DEFAULT_LAT = 36.00138950788219;
    const DEFAULT_LON = -78.94235104012326;

    const [currLat, setCurrLat] = useState<number>(DEFAULT_LAT);
    const [currLon, setCurrLon] = useState<number>(DEFAULT_LON);
    const [isReady, setIsReady] = useState<boolean>(false);

    useEffect(() => {
    let isFetchingLocation = true;
    const getLocation = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            // console.log("location status:", status);
            if (status !== "granted") {
                console.log("Location permission not granted.");
                setIsReady(true);
                return;
            }
            const loc = await Location.getCurrentPositionAsync({});
            // console.log("location: ", loc);
            setCurrLat(loc.coords.latitude);
            setCurrLon(loc.coords.longitude);
        } catch (e) {
            console.log("Error getting position async (using prev location):", e);
        } finally {
            setIsReady(true);
            if (isFetchingLocation) { // fetch location every 30 seconds
                setTimeout(getLocation, 30 * 1000);
            }
        }
        }
        getLocation();

        return () => { // clean up function, stop scheduling
            isFetchingLocation = false;
        }
    }, []);

    if (!isReady) return null;


    return (
    <LocationContext.Provider value={{ currLat, currLon, isReady }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
    const ctx = useContext(LocationContext);
    if (!ctx) {
        throw new Error("useLocationContext must be used inside a LocationProvider");
    }
    return ctx;
}