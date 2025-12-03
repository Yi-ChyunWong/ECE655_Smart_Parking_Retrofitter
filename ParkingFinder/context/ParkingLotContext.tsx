import { createContext, useContext, useEffect, useState } from "react";
import ParkingLotInfo from "@/utils/ParkingLotInfo";
import { getParkingLotsAll } from "@/storage/ParkingLotsAsyncStore";

interface ParkingLotContextType {
    lots: ParkingLotInfo[];
    setLots: (lots: ParkingLotInfo[]) => void;
    getLotById: (id: string) => ParkingLotInfo | undefined;
}

export const ParkingLotContext = createContext<ParkingLotContextType | undefined>(undefined);

export function ParkingLotProvider({ children }: { children: React.ReactNode }) {
    const [lots, setLots] = useState<ParkingLotInfo[]>([]);

    useEffect(() => {
        const fetchLots = async () => {
            const savedLots = await getParkingLotsAll();
            setLots(savedLots);
        }
        fetchLots();
    }, []);

    const getLotById = (id: string) => {
        return lots.find(lot => lot.id === id);
    }

    return (
        <ParkingLotContext.Provider value={{ lots, setLots, getLotById }}>
            {children}
        </ParkingLotContext.Provider>
    );
}

export function useParkingLotContext() {
    const context = useContext(ParkingLotContext);
    if (!context) {
        throw new Error("useParkingLotContext must be used within a ParkingLotProvider");
    }
    return context;
}