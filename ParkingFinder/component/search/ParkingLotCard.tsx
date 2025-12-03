import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import ParkingLotInfo from "@/utils/ParkingLotInfo";
import { Ionicons } from "@expo/vector-icons";

interface ParkingLotCardProps {
    parkingLot: ParkingLotInfo;
    distance: number;
    onPress?: () => void;
}

export default function ParkingLotCard({ parkingLot, distance, onPress }: ParkingLotCardProps) { 
    return (
        <Pressable onPress={onPress}>
            <View style={styles.card}>
                <Ionicons name="car-sport-outline" size={30} color="black" style={styles.iconContainer} />
            
                <View style={styles.textContainer}>
                    <Text style={styles.name}>{parkingLot.name}</Text>
                    <Text style={styles.details}>
                        {distance.toFixed(1)} mi
                        {" · "}
                        {parkingLot.city}
                        {parkingLot.state ? `, ${parkingLot.state}` : ""}
                        {" · "}
                        {parkingLot.country}
                    </Text>
                </View>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        padding: 12,
        borderWidth: 0,
        borderColor: "black",
        borderRadius: 8,
        backgroundColor: "#f5fbfc",
        marginBottom: 5,
    },
    iconContainer: {
        justifyContent: "flex-start",
        paddingTop: 4,
        marginRight: 15,
    },
    textContainer: {
        flex: 1,
    },
    name: {
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 4,
        color: "black",
    },
    details: {
        fontSize: 16,
        color: "black",
    },
});