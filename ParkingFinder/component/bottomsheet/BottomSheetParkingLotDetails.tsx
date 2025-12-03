import ParkingLotInfo from "@/utils/ParkingLotInfo";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";

interface BottomSheetParkingLotDetailsProps {
    parkingLot: ParkingLotInfo;
    distance: number;
    handleDetailsPress?: () => void;
    showImage: boolean;
}

type IoniconName = keyof typeof Ionicons.glyphMap;

function InfoRow({ icon, value }: { icon: IoniconName; value: string }) {
    return (
        <View style={styles.infoRow}>
            <Ionicons name={icon} size={24} color="black" style={styles.infoIcon} />
            <Text style={styles.infoText}>{value}</Text>
        </View>
    );
}

export default function BottomSheetParkingLotDetails({
    parkingLot,
    distance,
    handleDetailsPress,
    showImage
}: BottomSheetParkingLotDetailsProps) {
    const [streamAvailable, setStreamAvailable] = useState(true);

    useEffect(() => {
        const checkStream = async () => {
            try {
                const res = await fetch(
                    `http://3.151.51.243:5000/parking/image/${parkingLot.id}`,
                    { method: "HEAD" }
                );

                if (!res.ok) {
                    setStreamAvailable(false);
                }
            } catch {
                setStreamAvailable(false);
            }
        };

        if (showImage) checkStream();
    }, [parkingLot.id, showImage]);

    return (
        <>
            <Text style={styles.title}>{parkingLot.name}</Text>
            <Text style={styles.distance}>
                {distance.toFixed(1)} mi · {parkingLot.city}
                {parkingLot.state ? `, ${parkingLot.state}` : ""} · {parkingLot.country}
            </Text>

            {showImage && (
                <View style={styles.webviewContainer}>
                    {streamAvailable ? (
                        <WebView
                            source={{
                                uri: `http://3.151.51.243:5000/parking/image_page/${parkingLot.id}`
                            }}
                            style={{ flex: 1 }}
                            scrollEnabled={false}
                        />
                    ) : (
                        <View style={styles.fallbackContainer}>
                            <Text style={styles.fallbackText}>Stream not available</Text>
                        </View>
                    )}
                </View>
            )}

            {!showImage && (
                <Pressable onPress={handleDetailsPress} style={styles.detailsButton}>
                    <Ionicons name="information-circle-outline" size={24} color="#004a52" />
                    <Text style={styles.detailsText}>View Details</Text>
                </Pressable>
            )}

            <InfoRow
                icon="car-sport-outline"
                value={`${parkingLot.vacancies} / ${parkingLot.capacity} spots`}
            />
            <InfoRow
                icon="location-outline"
                value={`${parkingLot.address}, ${parkingLot.city}, ${parkingLot.state} ${parkingLot.zipcode}`}
            />
            <InfoRow
                icon="pin-outline"
                value={`${parkingLot.latitude.toFixed(4)}, ${parkingLot.longitude.toFixed(4)}`}
            />
        </>
    );
}

const styles = StyleSheet.create({
    title: {
        fontSize: 20,
        fontWeight: "600",
        marginBottom: 5,
        color: "black"
    },
    distance: {
        fontSize: 18,
        color: "gray"
    },
    webviewContainer: {
        height: 300,
        width: "100%",
        borderRadius: 12,
        overflow: "hidden",
        marginTop: 50,
        marginBottom: 50
    },
    fallbackContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
        borderRadius: 12
    },
    fallbackText: {
        fontSize: 18,
        color: "black"
    },
    detailsButton: {
        flexDirection: "row",
        borderRadius: 30,
        backgroundColor: "#d8f5fd",
        height: 45,
        justifyContent: "center",
        alignItems: "center",
        marginHorizontal: 10,
        marginTop: 20
    },
    detailsText: {
        fontSize: 18,
        marginLeft: 8,
        fontWeight: "500",
        color: "#004a52"
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f5fbfc",
        paddingHorizontal: 15,
        paddingVertical: 14,
        borderRadius: 14,
        marginHorizontal: 10,
        marginTop: 10
    },
    infoText: {
        fontSize: 16,
        color: "black",
        fontWeight: "500"
    },
    infoIcon: {
        marginRight: 15
    }
});
