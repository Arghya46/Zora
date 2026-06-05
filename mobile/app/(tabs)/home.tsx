import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../../store/userStore';
import COLORS from '../../../constants/colors';
import { Star, Bell, Sun, Compass, ArrowRight } from 'lucide-react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { birthDetails, dailyHoroscope, chartData } = useUserStore();

  // Pick some planet signs from our saved placements, or fallback to default
  const getPlanetPlacementStr = (planetId: string, defaultVal: string) => {
    if (!chartData) return defaultVal;
    const found = chartData.find(p => p.id === planetId);
    return found ? `${found.symbol} ${found.sign}` : defaultVal;
  };

  const sunSign = getPlanetPlacementStr('Sy', '☀ Aquarius');
  const moonSign = getPlanetPlacementStr('Ch', '☽ Leo');
  const ascSign = getPlanetPlacementStr('Asc', '↑ Scorpio');

  // Load custom reading or default placeholders from Stitch HTML
  const reading = dailyHoroscope?.reading || 
    "The Moon's transit through Leo invites you to step into the spotlight. Trust your creative instincts today, as unexpected opportunities may arise from expressing your authentic self.";
  const luckyColor = dailyHoroscope?.luckyColor || "Ivory";
  const luckyNumber = dailyHoroscope?.luckyNumber || 7;
  const focusAreas = dailyHoroscope?.focusAreas || ["Career", "Relationships", "Inner Growth"];
  const affirmation = dailyHoroscope?.affirmation || 
    "I am aligned with the universe's abundant flow and trust the timing of my life.";
  const dateFormatted = dailyHoroscope?.date || "OCT 24";

  return (
    <SafeAreaView id="safereaview-home" style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.topAppBar}>
        <TouchableOpacity style={styles.iconButton}>
          <Star size={20} color={COLORS.onSurfaceVariant} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ekante</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Bell size={20} color={COLORS.onSurfaceVariant} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Greetings Frame */}
        <View style={styles.greetingsBox}>
          <View style={styles.greetRow}>
            <View>
              <Text style={styles.greetText}>
                Good morning, {birthDetails?.name || 'Arjun'} <Text style={styles.sparkleLight}>✦</Text>
              </Text>
              <Text style={styles.subtext}>Here is your cosmic reading for today</Text>
            </View>
            <View style={styles.dateBadge}>
              <Text style={styles.dateText}>{dateFormatted}</Text>
            </View>
          </View>
        </View>

        {/* Daily Horoscope Card */}
        <View style={styles.horoscopeCard}>
          <View style={styles.goldLine} />
          <View style={styles.cardHeader}>
            <View style={styles.sunCircle}>
              <Sun size={15} color={COLORS.primary} fill={COLORS.primary} />
            </View>
            <Text style={styles.cardHeaderTitle}>Your Daily Reading</Text>
          </View>
          <Text style={styles.horoscopeText}>"{reading}"</Text>
        </View>

        {/* Planet placements Chips Row */}
        <View style={styles.chipRow}>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{sunSign}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{moonSign}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{ascSign}</Text>
          </View>
        </View>

        {/* Today's Focus Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>Today's Focus</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.focusRow}>
            {focusAreas.map((area, index) => (
              <View key={index} style={styles.focusPill}>
                <Text style={styles.focusText}>{area}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Lucky grid specifications */}
        <View style={styles.luckyGrid}>
          <View style={styles.luckyBox}>
            <Text style={styles.luckyLabel}>Lucky Color</Text>
            <Text style={styles.luckyValue}>{luckyColor}</Text>
          </View>
          <View style={styles.luckyBox}>
            <Text style={styles.luckyLabel}>Lucky Number</Text>
            <Text style={[styles.luckyValue, styles.luckyNum]}>{luckyNumber}</Text>
          </View>
        </View>

        {/* Affirmation Card Section */}
        <View style={styles.affirmationCard}>
          <Compass size={32} color={`${COLORS.primary}40`} style={styles.affirmationQuoteIcon} />
          <View style={styles.affirmationInner}>
            <Text style={styles.affirmationLabel}>Affirmation</Text>
            <Text style={styles.affirmationBody}>"{affirmation}"</Text>
          </View>
        </View>

        {/* Action button triggers Chat Session */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/chat')}
          activeOpacity={0.8}
          style={styles.chatActionBtn}
        >
          <Text style={styles.chatBtnText}>Chat with your Astrologer</Text>
          <ArrowRight size={16} color={COLORS.primary} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topAppBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 56,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.surface,
  },
  iconButton: {
    padding: 4,
  },
  headerTitle: {
    fontFamily: 'Playfair Display',
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  greetingsBox: {
    marginBottom: 20,
  },
  greetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greetText: {
    fontFamily: 'Playfair Display',
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  sparkleLight: {
    color: COLORS.primary,
    fontSize: 18,
  },
  subtext: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  dateBadge: {
    backgroundColor: `${COLORS.primaryContainer}20`,
    borderWidth: 1,
    borderColor: `${COLORS.primary}20`,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  dateText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  horoscopeCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 20,
  },
  goldLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: COLORS.primaryContainer,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sunCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    marginRight: 8,
  },
  cardHeaderTitle: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  horoscopeText: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    fontStyle: 'italic',
    color: COLORS.onSurface,
    lineHeight: 24,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  chip: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 0.5,
    borderColor: `${COLORS.outlineVariant}50`,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chipText: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.onSurface,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  focusRow: {
    gap: 8,
    paddingBottom: 4,
  },
  focusPill: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  focusText: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.primary,
  },
  luckyGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  luckyBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 0.5,
    borderColor: `${COLORS.outlineVariant}50`,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 112,
  },
  luckyLabel: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  luckyValue: {
    fontFamily: 'Playfair Display',
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  luckyNum: {
    color: COLORS.primary,
    fontSize: 32,
  },
  affirmationCard: {
    backgroundColor: COLORS.warmGoldLight,
    borderWidth: 1,
    borderColor: `${COLORS.primary}20`,
    borderRadius: 16,
    padding: 16,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  affirmationQuoteIcon: {
    position: 'absolute',
    top: 8,
    left: 8,
    transform: [{ rotate: '180deg' }],
  },
  affirmationInner: {
    alignItems: 'center',
    paddingTop: 16,
  },
  affirmationLabel: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  affirmationBody: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    fontStyle: 'italic',
    color: COLORS.onSurface,
    textAlign: 'center',
    lineHeight: 24,
  },
  chatActionBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  chatBtnText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  }
});
