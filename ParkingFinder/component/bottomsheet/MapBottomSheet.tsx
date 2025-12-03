import BottomSheet from "@gorhom/bottom-sheet";
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";

interface MapBottomSheetProps {
    children?: React.ReactNode;
    onSnapChange?: (index: number) => void;
    showDetails?: boolean;
}

export interface MapBottomSheetRef {
    snapToPosition: (position: number) => void;
    snapToIndex: (index: number) => void;
    showDetails?: boolean;
}

const MapBottomSheet = forwardRef<MapBottomSheetRef, MapBottomSheetProps>(
    ({ children, onSnapChange, showDetails=false }, ref) => {
        const bottomSheetRef = useRef<BottomSheet>(null);
        const snapPoints = useMemo(() => ["10%", "45%"], []);
        const handleSheetChange = useCallback(
            (index: number) => onSnapChange?.(index),
            [onSnapChange]
        );

        useImperativeHandle(ref, () => ({
            snapToPosition: (position: number) => {
                bottomSheetRef.current?.snapToPosition(position);
            },
            snapToIndex: (index: number) => {
                bottomSheetRef.current?.snapToIndex(index);
            },
        }));

        return (
            <BottomSheet
                ref={bottomSheetRef}
                index={1}
                snapPoints={snapPoints}
                onChange={handleSheetChange}
                enableDynamicSizing={false}
                style={styles.contentContainer}
            >
                {children}
            </BottomSheet>
        );
    }
);

export default MapBottomSheet;

const styles = StyleSheet.create({
  contentContainer: {
    backgroundColor: "white",
    paddingHorizontal: 12,
  },
});
