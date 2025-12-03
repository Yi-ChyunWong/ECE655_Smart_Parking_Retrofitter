import { PRELOADED_PARKING_LOTS } from "@/utils/ParkingLotSeeds";
import { getParkingLotsAll, refreshParkingLots, removeParkingLotAll } from "@/storage/ParkingLotsAsyncStore";

export const initializeParkingLots = async () => {
    const existing = await getParkingLotsAll();

    // If no existing data → seed everything
    if (existing.length === 0) {
        console.log("Seeding parking lots into AsyncStorage...");
        await refreshParkingLots(PRELOADED_PARKING_LOTS);
        return;
    }

    // Otherwise, merge missing lots
    const missingLots = PRELOADED_PARKING_LOTS.filter(
        seedLot => !existing.some(savedLot => savedLot.id === seedLot.id)
    );

    if (missingLots.length > 0) {
        console.log(`Adding ${missingLots.length} new parking lots from seed...`);
        const updatedLots = [...existing, ...missingLots];
        await refreshParkingLots(updatedLots);
    } else {
        console.log("All seeded parking lots already exist — nothing to add.");
    }
};

export const resetParkingLots = async () => {
    console.log("Resetting parking lots to initial seed data...");
    await removeParkingLotAll();
}