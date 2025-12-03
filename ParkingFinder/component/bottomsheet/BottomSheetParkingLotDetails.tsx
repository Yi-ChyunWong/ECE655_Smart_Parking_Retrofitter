import ParkingLotInfo from "@/utils/ParkingLotInfo";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useRef } from "react";
import { updateParkingLot } from "@/storage/ParkingLotsAsyncStore";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
    Image,
    ActivityIndicator
} from "react-native";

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

    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loadingImage, setLoadingImage] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const mountedRef = useRef(true);

    const [localVacancies, setLocalVacancies] = useState<number>(parkingLot.vacancies);
    const [localVehicles, setLocalVehicles] = useState<number>(parkingLot.vehicles ?? 0);

    useEffect(() => {
        setLocalVacancies(parkingLot.vacancies);
        setLocalVehicles(parkingLot.vehicles ?? 0);
    }, [parkingLot.vacancies, parkingLot.vehicles]);

    useEffect(() => {
        return () => {
            mountedRef.current = false;
        };
    }, []);

    const fetchImageFromPage = async () => {
        if (loadingImage) return;
        setImageError(null);
        setLoadingImage(true);

        try {
            const id = parkingLot.id ?? parkingLot.name ?? "Han";
            const pageUrl = `http://3.151.51.243:5000/parking/image_page/${encodeURIComponent(id)}`;
            const res = await fetch(pageUrl);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            const text = await res.text();
            const match = text.match(/<img\s+[^>]*src=(['"])(.*?)\1/i);

            if (match && match[2]) {
                const src = match[2];
                const absolute = src.startsWith("http") ? src : new URL(src, pageUrl).toString();

                let finalUrl = absolute;
                try {
                    const u = new URL(absolute);
                    u.searchParams.set("cb", String(Date.now()));
                    finalUrl = u.toString();
                } catch {
                    finalUrl = `${absolute}?cb=${Date.now()}`;
                }

                if (mountedRef.current) {
                    setImageUrl(finalUrl);

                    try {
                        const updated = await updateParkingLot(parkingLot.id ?? parkingLot.name ?? "Han");
                        if (updated && mountedRef.current) {
                            setLocalVacancies(updated.vacancies);
                            setLocalVehicles(updated.vehicles ?? 0);
                        }
                    } catch {}
                }
            } else {
                if (mountedRef.current) setImageError("No <img> found in page");
            }
        } catch (err: any) {
            if (mountedRef.current) setImageError(String(err));
        } finally {
            if (mountedRef.current) setLoadingImage(false);
        }
    };

    return (
        <>
            <Text style={styles.title}>{parkingLot.name}</Text>

            <Text style={styles.distance}>
                {distance.toFixed(1)} mi · {parkingLot.city}
                {parkingLot.state ? `, ${parkingLot.state}` : ""} · {parkingLot.country}
            </Text>

            {/* ===================== */}
            {/*     SHOW IMAGE MODE    */}
            {/* ===================== */}
            {showImage && (
                <>
                    {imageUrl ? (
                        <View style={styles.imageWrapper}>
                            <Image source={{ uri: imageUrl }} style={styles.lotImage} />

                            <Pressable onPress={fetchImageFromPage} style={styles.refreshButton}>
                                {loadingImage ? (
                                    <ActivityIndicator color="#ffffff" />
                                ) : (
                                    <Text style={styles.refreshText}>Refresh Image</Text>
                                )}
                            </Pressable>
                        </View>
                    ) : (
                        <Pressable onPress={fetchImageFromPage} style={styles.detailsButton}>
                            {loadingImage ? (
                                <ActivityIndicator color="#004a52" style={{ marginRight: 8 }} />
                            ) : (
                                <Ionicons name="camera-outline" size={24} color="#004a52" />
                            )}
                            <Text style={styles.detailsText}>
                                {loadingImage ? "Loading..." : "Show Live Photo"}
                            </Text>
                        </Pressable>
                    )}

                    {imageError && (
                        <Text style={styles.imageError}>{imageError}</Text>
                    )}
                </>
            )}

            {/* ===================== */}
            {/*   NON-IMAGE MODE      */}
            {/* ===================== */}
            {!showImage && (
                <Pressable onPress={handleDetailsPress} style={styles.detailsButton}>
                    <Ionicons name="information-circle-outline" size={24} color="#004a52" />
                    <Text style={styles.detailsText}>View Details</Text>
                </Pressable>
            )}

            {/* STATIC INFO ROWS */}
            <InfoRow
                icon="car-sport-outline"
                value={`${localVacancies} / ${parkingLot.capacity} spots`}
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

    /* IMAGE MODE */
    imageWrapper: {
        marginHorizontal: 10,
        marginTop: 20,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#000",
        alignItems: "center"
    },
    lotImage: {
        width: "100%",
        height: 180,
        resizeMode: "cover",
        backgroundColor: "#000"
    },
    refreshButton: {
        marginTop: 10,
        marginBottom: 6,
        backgroundColor: "#004a52",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8
    },
    refreshText: {
        color: "white",
        fontWeight: "600"
    },
    imageError: {
        color: "red",
        marginHorizontal: 10,
        marginTop: 8
    },

    /* UNIVERSAL STYLES */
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
