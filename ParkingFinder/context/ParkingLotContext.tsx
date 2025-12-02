import { createContext, useContext, useState } from "react";
import ParkingLotInfo from "@/utils/ParkingLotInfo";

interface ParkingLotContextType {
    lots: ParkingLotInfo[];
    setLots: (lots: ParkingLotInfo[]) => void;
    getLotById: (id: string) => ParkingLotInfo | undefined;
}

export const ParkingLotContext = createContext<ParkingLotContextType | undefined>(undefined);

export function ParkingLotProvider({ children }: { children: React.ReactNode }) {
    const [lots, setLots] = useState<ParkingLotInfo[]>([]);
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