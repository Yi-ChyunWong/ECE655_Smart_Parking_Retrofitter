import ParkingLotInfo from '@/utils/ParkingLotInfo';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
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
                provider={PROVIDER_GOOGLE}
                initialRegion={{
                    latitude: startingLat - 0.001,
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
                        onPress={() => onMarkerPress?.(lot)}
                        pinColor={selectedParkingLot?.id === lot.id ? 'transparent' : '#0042BF'}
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
    pointerEvents: 'box-none',
  },
  children: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
  },
});
