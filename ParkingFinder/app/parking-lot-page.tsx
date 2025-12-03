import BottomSheetParkingLotDetails from "@/component/bottomsheet/BottomSheetParkingLotDetails"
import { View, Text, StyleSheet } from "react-native"
import { useSelectedParkingLot } from "@/context/SelectedParkingLotContext"
import { router } from "expo-router";
import { getDistanceInMiles } from "@/utils/SortParkingLotByDistance";
import { useContext } from "react";
import { LocationContext } from "@/context/LocationContext";

export default function parkingLotPage() {
    const { selectedParkingLot } = useSelectedParkingLot();
    const { currLat, currLon } = useContext(LocationContext);

    if (!selectedParkingLot) {
        return (
            <View style={styles.title}>
                <Text>No parking lot selected.</Text>
            </View>
        );
    }

    return (
        <View style={{ backgroundColor: "white", height: "100%" }}>
            <View style={styles.modalContainer}>
                <BottomSheetParkingLotDetails
                    parkingLot={selectedParkingLot}
                    distance={getDistanceInMiles(currLat, currLon, selectedParkingLot.latitude, selectedParkingLot.longitude)}
                    showImage={true}
                />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    modalContainer: {
        marginTop: 20,
        marginHorizontal: 10,
    },
    title: {
        fontSize: 20,
        fontWeight: "600",
        marginBottom: 5,
        color: "black",
    },
});