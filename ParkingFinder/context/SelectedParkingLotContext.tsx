import { createContext, useContext, useState } from "react";
import ParkingLotInfo from "@/utils/ParkingLotInfo";

interface SelectedParkingLotContextType {
    selectedParkingLot: ParkingLotInfo | null;
    setSelectedParkingLot: (lot: ParkingLotInfo | null) => void;
}

const SelectedParkingLotContext = createContext<SelectedParkingLotContextType | undefined>(undefined);

export function SelectedParkingLotProvider({ children }: { children: React.ReactNode }) {
    const [selectedParkingLot, setSelectedParkingLot] = useState<ParkingLotInfo | null>(null);

    return (
        <SelectedParkingLotContext.Provider value={{ selectedParkingLot, setSelectedParkingLot }}>
            {children}
        </SelectedParkingLotContext.Provider>
    );
}

export function useSelectedParkingLot() {
    const ctx = useContext(SelectedParkingLotContext);
    if (!ctx) throw new Error("useSelectedParkingLot must be used inside provider");
    return ctx;
}
