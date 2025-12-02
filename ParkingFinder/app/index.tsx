import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import ParkingMapView from "@/component/map/ParkingMapView";
import { useContext, useRef, useState } from "react";
import { LocationContext } from "@/context/LocationContext";
import MapView from "react-native-maps";
import ParkingLotInfo from "@/utils/ParkingLotInfo";

export default function HomePage() {
    const { currLat, currLon } = useContext(LocationContext);
    const mapRef = useRef<MapView>(null!);
    const parkingLots: ParkingLotInfo[] = [];
    const [selectedParkingLot, setSelectedParkingLot] = useState<ParkingLotInfo | null>(null);

    const handleMarkerPress = (lot: ParkingLotInfo) => {
        console.log("Marker pressed:", lot.name);
    };
    
    return (
        <GestureHandlerRootView style={styles.overlayContainer}>
            <ParkingMapView 
                startingLat={currLat} 
                startingLon={currLon} 
                mapRef={mapRef} 
                onMarkerPress={handleMarkerPress} 
                parkingLots={parkingLots} 
                selectedParkingLot={selectedParkingLot}
            >
            </ParkingMapView>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    pointerEvents: "box-none",
  },
});