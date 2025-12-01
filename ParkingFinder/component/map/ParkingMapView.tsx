import ParkingLotInfo from '@/utils/ParkingLotInfo';
import MapView, { Marker } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';



interface ParkingMapViewProps {
    startingLat: number;
    startingLon: number;
    onMarkerPress?: (lot: ParkingLotInfo) => void;
    parkingLots?: ParkingLotInfo[];
    selectedParkingLot?: ParkingLotInfo | null;
    mapRef?: React.RefObject<MapView>;
    children?: React.ReactNode;
}

export default function ParkingMapView({ startingLat, startingLon, onMarkerPress, parkingLots, selectedParkingLot, mapRef, children }: ParkingMapViewProps) {
    return (
        <View style={{ flex: 1 }}>
            <MapView
                ref={mapRef}
                style={styles.map}
                initialRegion={{
                    latitude: startingLat,
                    longitude: startingLon,
                    latitudeDelta: 0.015,
                    longitudeDelta: 0.015,
                }}
                showsUserLocation={true}
            >
                {parkingLots?.map((lot) => (
                    <Marker
                        key={lot.id}
                        coordinate={{ latitude: lot.latitude, longitude: lot.longitude }}
                        title={lot.name}
                        onPress={() => onMarkerPress?.(lot)}
                        pinColor={selectedParkingLot?.id === lot.id ? 'blue' : 'red'}
                    />
                ))}
            </MapView>
            <View style={styles.overlay}>
                <SafeAreaView style={styles.children}>
                    {children}
                </SafeAreaView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-start',
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  children: {
    backgroundColor: 'white',
    paddingHorizontal: 12,
  },
});
