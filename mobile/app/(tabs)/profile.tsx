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
import { Star, Bell, Calendar, Clock, MapPin, Globe, Edit3, Share2, Infinity } from 'lucide-react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const { birthDetails, dashaData, resetAll } = useUserStore();

  const name = birthDetails?.name || 'Arjun Rao';
  const dobText = birthDetails?.dob ? new Date(birthDetails.dob).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '16 Feb 2003';
  const placeText = birthDetails?.city || 'Wani, Maharashtra, India';
  const timeText = birthDetails?.tob ? `${birthDetails.tob} IST` : '14:30 IST';

  // State calculations or defaults
  const mDashaLord = dashaData?.mahaDasha?.lord || 'Jupiter';
  const mDashaEnd = dashaData?.mahaDasha?.endYear || 2029;
  const mDashaPercent = dashaData?.mahaDasha?.percentage || 65;

  const handleEditDetails = () => {
    // Navigate back to Onboarding/details inputs
    router.replace('/(onboarding)');
  };

  const handleReset = () => {
    resetAll();
    router.replace('/(onboarding)');
  };

  return (
    <SafeAreaView id="safereaview-profile" style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.topAppBar}>
        <TouchableOpacity style={styles.iconButton}>
          <Star size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ekante</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Bell size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Avatar & Title summary */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>
              {name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.profileName}>{name}</Text>
          <Text style={styles.profileBio}>
            Born {dobText} <Text style={styles.bulletSymbol}>•</Text> {placeText.split(',')[0]}
          </Text>
        </View>

        {/* Cosmic Blueprint Placements Box */}
        <View style={styles.blueprintCard}>
          <View style={styles.blueprintHeaderRow}>
            <Text style={styles.blueprintHeaderTitle}>Cosmic Blueprint</Text>
            <Star size={14} color={COLORS.outline} />
          </View>

          <View style={styles.symbolGrid}>
            {/* Sun Sign Column */}
            <View style={styles.symbolCol}>
              <Text style={styles.astroGlyph}>♒</Text>
              <Text style={styles.columnLabel}>Sun</Text>
              <Text style={styles.columnValue}>Aquarius</Text>
            </View>

            {/* Moon Sign Column */}
            <View style={styles.symbolCol}>
              <Text style={styles.astroGlyph}>♌</Text>
              <Text style={styles.columnLabel}>Moon</Text>
              <Text style={styles.columnValue}>Leo</Text>
            </View>

            {/* Ascendant Column */}
            <View style={styles.symbolCol}>
              <Text style={[styles.astroGlyph, styles.glyphAsc]}>♏</Text>
              <Text style={[styles.columnLabel, styles.labelAsc]}>Asc</Text>
              <Text style={styles.columnValue}>Scorpio</Text>
            </View>
          </View>
        </View>

        {/* Active Dasha Card */}
        <View style={styles.dashaInfobar}>
          <View style={styles.infiniteCircle}>
            <Infinity size={20} color={COLORS.primary} />
          </View>
          <View style={styles.dashaBarContent}>
            <View style={styles.dashaBarHeader}>
              <Text style={styles.dashaBarLabel}>Active Mahadasha</Text>
              <Text style={styles.dashaBarValue}>{mDashaLord}</Text>
            </View>
            <View style={styles.progressBarWrapper}>
              <View style={[styles.progressBarFill, { width: `${mDashaPercent}%` }]} />
            </View>
            <View style={styles.progressBarMetaRow}>
              <Text style={styles.progressBarMeta}>Ends {mDashaEnd}</Text>
              <Text style={styles.progressBarMeta}>{mDashaPercent}%</Text>
            </View>
          </View>
        </View>

        {/* Saved Birth details information */}
        <View style={styles.detailsGroup}>
          <Text style={styles.detailsGroupTitle}>Birth Information</Text>

          {/* Date Row */}
          <View style={styles.detailsRow}>
            <Calendar size={18} color={COLORS.outline} style={styles.rowIcon} />
            <View style={styles.rowInfoColumn}>
              <Text style={styles.rowLabel}>Date</Text>
              <Text style={styles.rowValue}>{dobText}</Text>
            </View>
          </View>

          {/* Time Row */}
          <View style={styles.detailsRow}>
            <Clock size={18} color={COLORS.outline} style={styles.rowIcon} />
            <View style={styles.rowInfoColumn}>
              <Text style={styles.rowLabel}>Time</Text>
              <Text style={styles.rowValue}>{timeText}</Text>
            </View>
          </View>

          {/* Location Row */}
          <View style={styles.detailsRow}>
            <MapPin size={18} color={COLORS.outline} style={styles.rowIcon} />
            <View style={styles.rowInfoColumn}>
              <Text style={styles.rowLabel}>Place</Text>
              <Text style={styles.rowValue}>{placeText}</Text>
            </View>
          </View>

          {/* Coordinates Row */}
          <View style={styles.detailsRow}>
            <Globe size={18} color={COLORS.outline} style={styles.rowIcon} />
            <View style={styles.rowInfoColumn}>
              <Text style={styles.rowLabel}>Coordinates</Text>
              <Text style={styles.rowValue}>20°03'N, 78°57'E</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons edit details & share chart */}
        <View style={styles.actionsBox}>
          <TouchableOpacity onPress={handleEditDetails} activeOpacity={0.8} style={styles.actionOutlineBtn}>
            <Edit3 size={18} color={COLORS.primary} />
            <Text style={styles.actionBtnText}>EDIT BIRTH DETAILS</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleReset} activeOpacity={0.8} style={[styles.actionOutlineBtn, styles.actionShareBtn]}>
            <Share2 size={18} color={COLORS.secondary} />
            <Text style={[styles.actionBtnText, styles.actionShareText]}>RESET ALL DATA</Text>
          </TouchableOpacity>
        </View>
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
    paddingTop: 24,
    paddingBottom: 32,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: COLORS.outlineVariant,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 16,
  },
  avatarInitials: {
    fontFamily: 'Playfair Display',
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.onPrimaryContainer,
  },
  profileName: {
    fontFamily: 'Playfair Display',
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
    textAlign: 'center',
  },
  profileBio: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 4,
  },
  bulletSymbol: {
    opacity: 0.5,
    marginHorizontal: 4,
  },
  blueprintCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  blueprintHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  blueprintHeaderTitle: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  symbolGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  symbolCol: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 0.5,
    borderColor: `${COLORS.outlineVariant}50`,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  astroGlyph: {
    fontFamily: 'Inter',
    fontSize: 28,
    color: COLORS.primary,
    marginBottom: 8,
  },
  glyphAsc: {
    color: COLORS.secondary,
  },
  columnLabel: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  labelAsc: {
    color: COLORS.secondary,
  },
  columnValue: {
    fontFamily: 'Inter',
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  dashaInfobar: {
    backgroundColor: `${COLORS.primary}05`,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  infiniteCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 0.5,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 1,
  },
  dashaBarContent: {
    flex: 1,
  },
  dashaBarHeader: {
    flexDirection: 'row',
    justifyContent: 'auto',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  dashaBarLabel: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  dashaBarValue: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  progressBarWrapper: {
    width: '100%',
    height: 6,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  progressBarMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  progressBarMeta: {
    fontFamily: 'Inter',
    fontSize: 10,
    color: COLORS.onSurfaceVariant,
  },
  detailsGroup: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 24,
  },
  detailsGroupTitle: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
    marginBottom: 16,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: `${COLORS.outlineVariant}30`,
  },
  rowIcon: {
    marginRight: 16,
  },
  rowInfoColumn: {
    flex: 1,
  },
  rowLabel: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  rowValue: {
    fontFamily: 'Inter',
    fontSize: 15,
    color: COLORS.onSurface,
  },
  actionsBox: {
    gap: 8,
    marginBottom: 24,
  },
  actionOutlineBtn: {
    width: '100%',
    borderWidth: 0.5,
    borderColor: COLORS.primaryContainer,
    borderRadius: 999,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  actionBtnText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  actionShareBtn: {
    borderColor: COLORS.secondary,
  },
  actionShareText: {
    color: COLORS.secondary,
  }
});
