import { View, FlatList, Keyboard, TouchableWithoutFeedback, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import SearchBar from "@/component/search/SearchBar";
import { router } from "expo-router";
import { useContext, useState } from "react";
import { useParkingLotContext } from "@/context/ParkingLotContext";
import { LocationContext } from "@/context/LocationContext";
import { sortParkingLotsByDistance, getDistanceInMiles } from "@/utils/SortParkingLotByDistance";
import ParkingLotCard from "@/component/search/ParkingLotCard";
import ParkingLotInfo from "@/utils/ParkingLotInfo";
import { useSelectedParkingLot } from "@/context/SelectedParkingLotContext";
import { updateParkingLot } from "@/storage/ParkingLotsAsyncStore";

export default function SearchPage() {
    const [searchText, setSearchText] = useState("");
    const { lots } = useParkingLotContext();
    const { currLat, currLon } = useContext(LocationContext);
    const {  setSelectedParkingLot } = useSelectedParkingLot();

    const filteredLots = sortParkingLotsByDistance(
        lots.filter(lot =>
            lot.name.toLowerCase().includes(searchText.toLowerCase()) ||
            lot.address.toLowerCase().includes(searchText.toLowerCase())
        ),
        currLat,
        currLon
    );

    const withDistance = filteredLots.map(lot => ({
        parkingLot: lot,
        distance: getDistanceInMiles(currLat, currLon, lot.latitude, lot.longitude)
    }));

    const handleCardPress = async (lot: ParkingLotInfo) => {
        console.log("Card pressed:", lot.name);
        const updated = await updateParkingLot(lot.id);
        if (updated) {
            setSelectedParkingLot(updated);
        } else {
            setSelectedParkingLot(lot); 
        }
        router.back();
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={{ backgroundColor: "white", height: "100%" }}>
                <View style={{ marginHorizontal: 12 }}>
                    <View style={styles.closeButton}>
                        <Pressable>
                            <Ionicons name="close" size={30} color="black" onPress={() => { router.back(); }} />
                        </Pressable>
                    </View>
                    <SearchBar value={searchText} onChangeText={setSearchText} />
                    <FlatList
                        style={styles.flatList}
                        data={withDistance}
                        keyExtractor={(item) => item.parkingLot.id}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <ParkingLotCard parkingLot={item.parkingLot} distance={item.distance}  onPress={() => handleCardPress(item.parkingLot)}/>
                        )}
                    />
                </View>
            </View>
        </TouchableWithoutFeedback>
    )
}

const styles = StyleSheet.create({
    closeButton: {
        alignItems: 'flex-end',
        marginTop: 20,
    },
    flatList: {
        marginTop: 20,
        height: '85%',
    },
});