import AsyncStorage from "@react-native-async-storage/async-storage";
import ParkingLotInfo from "@/utils/ParkingLotInfo";

export const getParkingLotsAll = async (): Promise<ParkingLotInfo[]> => {
    try {
        const response = await AsyncStorage.getItem('parkingLots');
        const lots = response ? JSON.parse(response) as ParkingLotInfo[] : [];
        return lots;
    } catch (error) {
        console.error("Error retrieving parking lots:", error);
        return [];
    }
};

export const getParkingLot = async (id: string): Promise<ParkingLotInfo | null> => {
    try {
        const lots = await getParkingLotsAll();
        const exists = lots.find(lot => lot.id === id);
        return exists || null;
    } catch (error) {
        console.error("Error retrieving parking lot:", error);
        return null;
    }
};

export const refreshParkingLots = async (
    lots: ParkingLotInfo[]
) => {
    try {
        const json = JSON.stringify(lots);
        await AsyncStorage.setItem('parkingLots', json);
    } catch (error) {
        console.error("Error saving parking lots:", error);
    }
};

export const removeParkingLot = async (id: string) => {
    const lots = await getParkingLotsAll();
    const filteredLots = lots.filter(lot => lot.id !== id);
    await refreshParkingLots(filteredLots);
};

export const addParkingLot = async (lot: ParkingLotInfo) => {
    const lots = await getParkingLotsAll();
    const exists = lots.find((l) => l.id === lot.id);
    if (!exists) {
        const updatedLots = [...lots, lot];
        await refreshParkingLots(updatedLots);
    }
};

export const removeParkingLotAll = async () => {
    try {
        await AsyncStorage.removeItem('parkingLots');
    } catch (error) {
        console.error("Error removing parking lots:", error);
    }
};

export async function updateParkingLot(id: string): Promise<ParkingLotInfo | null> {
    try {
        const url = `http://3.151.51.243:5000/parking/latest?id=${id}`;
        const latest = await (await fetch(url)).json();
        console.log("Latest data fetched for lot", id, ":", latest);

        const json = await AsyncStorage.getItem("parkingLots");
        const lots: ParkingLotInfo[] = json ? JSON.parse(json) : [];

        const existing = lots.find(l => l.id === id);
        if (!existing) return null;

        const hasValidData =
            typeof latest.vehicles === "number" &&
            typeof latest.vacancies === "number";

        const updatedLot: ParkingLotInfo = hasValidData ? {
            ...existing,
            vehicles: latest.vehicles,
            vacancies: latest.vacancies,
        } : existing;

        const updatedLots = lots.map(l =>
            l.id === id ? updatedLot : l
        );

        await AsyncStorage.setItem("parkingLots", JSON.stringify(updatedLots));
        return updatedLot;
    } catch (error) {
        console.error("Failed to update lot:", error);
        return null;
    }
};