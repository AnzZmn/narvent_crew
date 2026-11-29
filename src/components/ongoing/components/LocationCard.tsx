import {Platform, StyleSheet, Text, View} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import Surface from '../../worker-home/components/Surface';
import {Icon, MapPin, PATHS} from '../../ui/icons';
import {C, font} from '../../ui/theme';
import SoftButton from '../../discover/components/SoftButton';
import {MAP_STYLE} from '../../discover/mapStyle';
import {regionAround} from '../../discover/utils/geo';
import type {LiveAssignment} from '../types';

type Props = {
  location: LiveAssignment['location'];
  onDirections: () => void;
  onCopyAddress: () => void;
};

const android = Platform.OS === 'android';

/** Static map of the site, the address, how to get in, and Directions / Copy address. */
export default function LocationCard({location, onDirections, onCopyAddress}: Props) {
  return (
    <Surface radius={22} style={styles.card}>
      <View style={styles.map} accessible accessibilityLabel={`Map of ${location.line1}`}>
        <MapView
          style={StyleSheet.absoluteFill}
          provider={android ? PROVIDER_GOOGLE : undefined}
          customMapStyle={android ? MAP_STYLE : undefined}
          mapType={android ? 'standard' : 'mutedStandard'}
          userInterfaceStyle="light"
          initialRegion={regionAround(location.coordinate, 0.012, 0.4)}
          liteMode={android}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          toolbarEnabled={false}
          showsPointsOfInterests={false}
          showsBuildings={false}
          showsCompass={false}
          pointerEvents="none">
          <Marker coordinate={location.coordinate} anchor={{x: 0.5, y: 1}} tracksViewChanges={false}>
            <MapPin />
          </Marker>
        </MapView>
        {location.distance ? (
          <View style={styles.distance}>
            <Text style={styles.distanceText}>{location.distance}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <View style={styles.address}>
          <Text style={styles.line1}>{location.line1}</Text>
          <Text style={styles.line2}>{location.line2}</Text>
        </View>
        {location.entryNote ? (
          <View style={styles.note}>
            <Icon d={PATHS.info} size={16} color={C.tagText} strokeWidth={2} />
            <Text style={styles.noteText}>{location.entryNote}</Text>
          </View>
        ) : null}
        <View style={styles.actions}>
          <SoftButton label="Directions" icon={PATHS.map} height={44} onPress={onDirections} style={styles.flex} />
          <SoftButton label="Copy address" icon={PATHS.copy} height={44} onPress={onCopyAddress} style={styles.flex} />
        </View>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {marginHorizontal: 20, overflow: 'hidden'},
  map: {height: 128, backgroundColor: '#E9E5F8', overflow: 'hidden', borderTopLeftRadius: 22, borderTopRightRadius: 22},
  distance: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    height: 24,
    paddingHorizontal: 9,
    borderRadius: 12,
    backgroundColor: C.white,
    justifyContent: 'center',
  },
  distanceText: font('600', 11, C.body),
  body: {paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16, rowGap: 12},
  address: {rowGap: 3},
  line1: font('600', 15, C.ink),
  line2: font('400', 13, C.body),
  note: {flexDirection: 'row', columnGap: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.flatBg},
  noteText: {...font('400', 13, C.body, 18), flex: 1},
  actions: {flexDirection: 'row', columnGap: 10},
  flex: {flex: 1},
});
