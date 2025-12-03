import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Pressable, StyleSheet, View, Text } from "react-native";
import ParkingMapView from "@/component/map/ParkingMapView";
import { useEffect, useRef, useState } from "react";
import { useLocationContext } from "@/context/LocationContext";
import MapView from "react-native-maps";
import ParkingLotInfo from "@/utils/ParkingLotInfo";
import { useParkingLotContext } from "@/context/ParkingLotContext";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSelectedParkingLot } from "@/context/SelectedParkingLotContext";
import MapBottomSheet, { MapBottomSheetRef } from "@/component/bottomsheet/MapBottomSheet";
import { getDistanceInMiles, sortParkingLotsByDistance } from "@/utils/SortParkingLotByDistance";
import ParkingLotCard from "@/component/search/ParkingLotCard";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import BottomSheetParkingLotDetails from "@/component/bottomsheet/BottomSheetParkingLotDetails";
import { updateParkingLot } from "@/storage/ParkingLotsAsyncStore";

export default function HomePage() {
    const { currLat, currLon } = useLocationContext();
    const { lots } = useParkingLotContext();
    const mapRef = useRef<MapView>(null!);
    const bottomSheetRef = useRef<MapBottomSheetRef>(null);
    const { selectedParkingLot, setSelectedParkingLot } = useSelectedParkingLot();
    const [bottomSheetIndex, setBottomSheetIndex] = useState(0);

    const sortedLots = sortParkingLotsByDistance(lots, currLat, currLon);
    const withDistance = sortedLots.map(lot => ({
        parkingLot: lot,
        distance: getDistanceInMiles(currLat, currLon, lot.latitude, lot.longitude),
    }));

    const handleRecenterMap = () => {
        mapRef.current?.animateToRegion({
            latitude: currLat - 0.001,
            longitude: currLon,
            latitudeDelta: 0.015,
            longitudeDelta: 0.015,
        });
        setSelectedParkingLot(null);
        bottomSheetRef.current?.snapToIndex(1);
    };

    const handleParkingLotPress = async (lot: ParkingLotInfo) => {
        console.log("Marker pressed:", lot.name);
        const updated = await updateParkingLot(lot.id);
        if (updated) {
            setSelectedParkingLot(updated);
        } else {
            setSelectedParkingLot(lot);
        }
    };
    
    const handleSnapChange = (index: number) => {
        console.log("Bottom sheet snapped to index:", index);
        setBottomSheetIndex(index);
    };

    useEffect(() => {
        if (selectedParkingLot) {
            bottomSheetRef.current?.snapToIndex(1);
            mapRef.current?.animateToRegion({
                latitude: selectedParkingLot.latitude - 0.001,
                longitude: selectedParkingLot.longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            });
        }
    }, [selectedParkingLot]);

    
    return (
        <GestureHandlerRootView style={styles.overlayContainer}>
            <ParkingMapView 
                startingLat={currLat} 
                startingLon={currLon} 
                mapRef={mapRef} 
                onMarkerPress={handleParkingLotPress} 
                parkingLots={lots} 
                selectedParkingLot={selectedParkingLot}
            >
                <View style={styles.navContainer}>
                    <Pressable style={styles.navButton} onPress={() => { router.push("/search"); }}>
                        <Ionicons name="search" size={30} color="black" />
                    </Pressable>
                    <Pressable style={styles.navButton} onPress={() => { handleRecenterMap(); }}>
                        <Ionicons name="navigate-outline" size={30} color="black" />
                    </Pressable>
                </View>
                
            </ParkingMapView>
            <MapBottomSheet
                ref={bottomSheetRef}
                onSnapChange={handleSnapChange}
                showDetails={selectedParkingLot !== null}
            >
                {!selectedParkingLot && (
                    <>
                        <Text style={styles.nearbyLots}>
                            Nearby Parking Lots
                        </Text>
                        <BottomSheetScrollView 
                            style={{ marginTop: 45 }}
                            showsVerticalScrollIndicator={false}
                        >
                            {withDistance.map(({ parkingLot, distance }) => (
                                <ParkingLotCard
                                    key={parkingLot.id}
                                    parkingLot={parkingLot}
                                    distance={distance}
                                    onPress={() => handleParkingLotPress(parkingLot)}
                                />
                            ))}
                        </BottomSheetScrollView>
                        <View style={{ height: 30 }} />
                    </>
                )}
                {selectedParkingLot && (
                    <>
                        <Pressable
                            onPress={() => setSelectedParkingLot(null)}
                            style={styles.closeButton}
                        >
                            <Ionicons name="close-circle" size={30} color="black" />
                        </Pressable>
                        <BottomSheetParkingLotDetails
                            parkingLot={selectedParkingLot}
                            distance={getDistanceInMiles(currLat, currLon, selectedParkingLot.latitude, selectedParkingLot.longitude)}
                            handleDetailsPress={() => {router.push(`/parking-lot-page`)}}
                            showImage={false}
                        />
                    </>
                )}
            </MapBottomSheet>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    pointerEvents: "box-none",
  },
  navContainer: {
        position: "absolute",
        right: 12,          
        top: 50,            
        alignItems: "flex-end",
  },
  navButton: {
    backgroundColor: "white",
    padding: 8,
    borderRadius: 50,
    elevation: 3,   
    shadowColor: "#000", 
    shadowOpacity: 0.2,
    shadowRadius: 4,
    marginTop: 10,
  },
    nearbyLots: {
        fontSize: 20,
        fontWeight: "600",
        color: "black",
    },
    closeButton: {
        position: "absolute",
        top: 0,
        right: 0,
        zIndex: 10,
    },
});