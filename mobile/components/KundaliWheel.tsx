import React from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';
import COLORS from '../../constants/colors';

interface Placement {
  id: string;
  name: string;
  sign: string;
  signId: number;
  degree: string;
}

interface KundaliWheelProps {
  chartStyle: 'NORTH' | 'SOUTH';
  placements: Placement[];
}

export default function KundaliWheel({ chartStyle, placements }: KundaliWheelProps) {
  // Find Ascendant sign to align houses (Vedic rule)
  const ascendant = placements.find(p => p.id === 'Asc') || { signId: 8, sign: 'Scorpio' };
  const ascSignId = ascendant.signId; // e.g. 8 (Scorpio)

  // Calculate which House (1-12) each planet belongs to:
  // HouseNo = (PlanetSignId - AscendantSignId + 12) % 12 + 1
  const getHouseForPlanet = (planetSignId: number) => {
    let house = (planetSignId - ascSignId + 12) % 12 + 1;
    return house;
  };

  // Group planets by their resolved House index:
  const planetsInHouses: Record<number, Placement[]> = {};
  for (let h = 1; h <= 12; h++) {
    planetsInHouses[h] = [];
  }

  placements.forEach(p => {
    if (p.id !== 'Asc') {
      const house = getHouseForPlanet(p.signId);
      planetsInHouses[house].push(p);
    }
  });

  // Calculate which Zodiac Sign number belongs inside each House
  // SignNo = (HouseNo - 1 + AscendantSignId - 1) % 12 + 1
  const getSignNumForHouse = (houseNo: number) => {
    return (houseNo - 1 + ascSignId - 1) % 12 + 1;
  };

  // Render North Indian layout representation
  return (
    <View style={styles.container}>
      <View style={styles.chartWrapper}>
        {/* Dynamic SVG canvas constructed for both Expo SVGs and Web wrappers */}
        <svg
          viewBox="0 0 300 300"
          style={{ width: '100%', height: '100%' }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="glow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.primaryContainer} stopOpacity="0.15" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Golden highlight on House 1 (Ascendant centre diamond) */}
          <polygon
            points="150,0 300,150 150,150 0,150"
            fill="url(#glow)"
            opacity="0.5"
          />

          {/* Bound Lines */}
          <rect x="0" y="0" width="300" height="300" stroke={COLORS.primaryContainer} strokeWidth="1.5" fill="none" />
          
          {/* Diagonals */}
          <line x1="0" y1="0" x2="300" y2="300" stroke={COLORS.primaryContainer} strokeWidth="1" />
          <line x1="300" y1="y" x2="0" y2="300" x1="300" y1="0" stroke={COLORS.primaryContainer} strokeWidth="1" />
          
          {/* Inner Diamond */}
          <line x1="150" y1="0" x2="300" y2="150" stroke={COLORS.primaryContainer} strokeWidth="1" />
          <line x1="300" y1="150" x2="150" y2="300" stroke={COLORS.primaryContainer} strokeWidth="1" />
          <line x1="150" y1="300" x2="0" y2="150" stroke={COLORS.primaryContainer} strokeWidth="1" />
          <line x1="0" y1="150" x2="150" y2="0" stroke={COLORS.primaryContainer} strokeWidth="1" />
        </svg>

        {/* Dynamic Houses details layer absolute positioned markup */}

        {/* House 1 (Ascendant centre) */}
        <View style={[styles.houseContainer, styles.house1]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(1)}</Text>
          <Text style={styles.ascLabel}>Asc</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[1].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 2 */}
        <View style={[styles.houseContainer, styles.house2]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(2)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[2].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 3 */}
        <View style={[styles.houseContainer, styles.house3]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(3)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[3].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 4 */}
        <View style={[styles.houseContainer, styles.house4]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(4)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[4].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 5 */}
        <View style={[styles.houseContainer, styles.house5]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(5)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[5].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 6 */}
        <View style={[styles.houseContainer, styles.house6]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(6)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[6].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 7 */}
        <View style={[styles.houseContainer, styles.house7]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(7)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[7].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 8 */}
        <View style={[styles.houseContainer, styles.house8]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(8)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[8].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 9 */}
        <View style={[styles.houseContainer, styles.house9]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(9)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[9].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 10 */}
        <View style={[styles.houseContainer, styles.house10]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(10)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[10].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 11 */}
        <View style={[styles.houseContainer, styles.house11]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(11)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[11].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

        {/* House 12 */}
        <View style={[styles.houseContainer, styles.house12]}>
          <Text style={styles.houseIndex}>{getSignNumForHouse(12)}</Text>
          <Text style={styles.planetRow}>
            {planetsInHouses[12].map(p => p.id === 'Sy' ? '☀' : p.id === 'Ch' ? '☽' : p.id === 'Bu' ? '☿' : p.id === 'Sk' ? '♀' : p.id === 'Ma' ? '♂' : p.id === 'Gu' ? '♃' : '♄').join(' ')}
          </Text>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  chartWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  houseContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  houseIndex: {
    fontFamily: 'Inter',
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.tertiary,
  },
  ascLabel: {
    fontFamily: 'Playfair Display',
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 1,
  },
  planetRow: {
    fontFamily: 'Inter',
    fontSize: 16,
    color: COLORS.onSurface,
    marginTop: 2,
    letterSpacing: 2,
  },

  // Polar coordinate mappings for the 12 classic North Indian houses
  house1: {
    top: '12%',
    left: '50%',
    transform: [{ translateX: -15 }],
  },
  house2: {
    top: '20%',
    left: '25%',
    transform: [{ translateX: -15 }],
  },
  house3: {
    top: '20%',
    left: '8%',
  },
  house4: {
    top: '46%',
    left: '18%',
    transform: [{ translateY: -10 }],
  },
  house5: {
    bottom: '22%',
    left: '8%',
  },
  house6: {
    bottom: '22%',
    left: '25%',
    transform: [{ translateX: -15 }],
  },
  house7: {
    bottom: '12%',
    left: '50%',
    transform: [{ translateX: -15 }],
  },
  house8: {
    bottom: '22%',
    right: '25%',
    transform: [{ translateX: 15 }],
  },
  house9: {
    bottom: '22%',
    right: '8%',
  },
  house10: {
    top: '46%',
    right: '18%',
    transform: [{ translateY: -10 }],
  },
  house11: {
    top: '20%',
    right: '8%',
  },
  house12: {
    top: '20%',
    right: '25%',
    transform: [{ translateX: 15 }],
  },
});
