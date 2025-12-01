import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";

export default function HomePage() {
    return (
        <GestureHandlerRootView style={styles.overlayContainer}>

        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    pointerEvents: "box-none",
  },
});