import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useUserStore } from '../../../store/userStore';
import COLORS from '../../../constants/colors';
import { PLANETS } from '../../../constants/vedic';
import KundaliWheel from '../../components/KundaliWheel';
import { Info, BarChart2, Star, Bell } from 'lucide-react-native';

export default function KundaliScreen() {
  const { chartData, dashaData } = useUserStore();
  const [chartStyle, setChartStyle] = useState<'NORTH' | 'SOUTH'>('NORTH');

  // Hardcoded default values if chart is not loaded yet (matches Arjun Rao style from Stitch HTML)
  const placements = chartData || [
    { id: 'Sy', name: 'Sun', sign: 'Leo', signId: 5, degree: "15° 22'", exalted: true },
    { id: 'Ch', name: 'Moon', sign: 'Cancer', signId: 4, degree: "04° 10'" },
    { id: 'Bu', name: 'Mercury', sign: 'Virgo', signId: 6, degree: "22° 45'" },
    { id: 'Sk', name: 'Venus', sign: 'Libra', signId: 7, degree: "09° 05'" },
  ];

  // Dasha placeholders from Stitch specs
  const mahaDasha = dashaData?.mahaDasha || {
    lord: 'Jupiter',
    lordSanskrit: 'Guru',
    startYear: 2010,
    endYear: 2026,
    percentage: 85,
  };

  const antarDasha = dashaData?.antarDasha || {
    lord: 'Venus',
    lordSanskrit: 'Shukra',
    endYearText: 'Nov 2024',
    percentage: 60,
  };

  return (
    <SafeAreaView id="safereaview-kundali" style={styles.container}>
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
        {/* Header Section */}
        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.pageTitle}>My Kundali</Text>
            <Text style={styles.pageSubtitle}>Sidereal · Lahiri Ayanamsa</Text>
          </View>
          
          {/* North South toggle */}
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              onPress={() => setChartStyle('NORTH')}
              style={[styles.toggleBtn, chartStyle === 'NORTH' && styles.toggleBtnActive]}
            >
              <Text style={[styles.toggleText, chartStyle === 'NORTH' && styles.toggleTextActive]}>
                NORTH
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setChartStyle('SOUTH')}
              style={[styles.toggleBtn, chartStyle === 'SOUTH' && styles.toggleBtnActive]}
            >
              <Text style={[styles.toggleText, chartStyle === 'SOUTH' && styles.toggleTextActive]}>
                SOUTH
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* North Indian Chart Wheel wrapper */}
        <View style={styles.chartCard}>
          <KundaliWheel chartStyle={chartStyle} placements={placements} />
        </View>

        {/* Planet positions details table */}
        <View style={styles.tableCard}>
          <Text style={styles.tableCardTitle}>Planetary Details</Text>
          
          {/* Table Row Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, styles.cellPL]}>PL</Text>
            <Text style={[styles.headerCell, styles.cellName]}>NAME</Text>
            <Text style={[styles.headerCell, styles.cellSign]}>SIGN</Text>
            <Text style={[styles.headerCell, styles.cellDeg]}>DEG</Text>
          </View>

          {/* Table Rows */}
          {placements.map((p, index) => {
            const planetMeta = PLANETS[p.id];
            const symbol = planetMeta?.symbol || '✦';
            return (
              <View
                key={p.id}
                style={[
                  styles.tableRow,
                  index % 2 === 1 && styles.rowAlternate,
                  index === placements.length - 1 && styles.rowLast,
                ]}
              >
                <Text style={styles.planetSymbol}>{symbol}</Text>
                <Text style={styles.planetName}>{p.name}</Text>
                <View style={styles.signWrapper}>
                  <Text style={styles.planetSign}>{p.sign}</Text>
                  {p.exalted && (
                    <View style={styles.exBadge}>
                      <Text style={styles.exText}>Ex</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.planetDeg}>{p.degree}</Text>
              </View>
            );
          })}
        </View>

        {/* Vimshottari Dasha progress tracker timeline */}
        <View style={styles.dashaCard}>
          <View style={styles.dashaTop}>
            <Text style={styles.dashaTitle}>Vimshottari Dasha</Text>
            <Info size={18} color={COLORS.tertiary} />
          </View>

          {/* Maha Dasha */}
          <View style={styles.dashaProgressItem}>
            <View style={styles.dashaLabels}>
              <View>
                <Text style={styles.dashaSub}>MAHA DASHA</Text>
                <Text style={styles.dashaLord}>
                  {mahaDasha.lord} ({mahaDasha.lordSanskrit})
                </Text>
              </View>
              <Text style={styles.dashaTimeline}>
                {mahaDasha.startYear} - {mahaDasha.endYear}
              </Text>
            </View>
            <View style={styles.barPath}>
              <View style={[styles.barFill, { width: `${mahaDasha.percentage}%` }]} />
            </View>
          </View>

          {/* Antar Dasha */}
          <View style={styles.dashaProgressItem}>
            <View style={styles.dashaLabels}>
              <View>
                <Text style={styles.dashaSub}>ANTAR DASHA</Text>
                <Text style={styles.dashaLord}>
                  {antarDasha.lord} ({antarDasha.lordSanskrit})
                </Text>
              </View>
              <Text style={styles.dashaTimeline}>Ends {antarDasha.endYearText || 'Nov 2024'}</Text>
            </View>
            <View style={styles.barPath}>
              <View style={[styles.barFill, styles.barFillSub, { width: `${antarDasha.percentage}%` }]} />
            </View>
          </View>

          <TouchableOpacity style={styles.viewTimelineBtn}>
            <Text style={styles.viewTimelineBtnText}>VIEW FULL TIMELINE</Text>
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
    paddingTop: 16,
    paddingBottom: 32,
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'auto',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  pageTitle: {
    fontFamily: 'Playfair Display',
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  pageSubtitle: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.primaryContainer,
    marginTop: 4,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 3,
    borderRadius: 99,
    borderWidth: 0.5,
    borderColor: COLORS.outlineVariant,
  },
  toggleBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 99,
  },
  toggleBtnActive: {
    backgroundColor: COLORS.surfaceContainerLowest,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 1,
  },
  toggleText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  toggleTextActive: {
    color: COLORS.onSurface,
  },
  chartCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 24,
  },
  tableCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 24,
    overflow: 'hidden',
  },
  tableCardTitle: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: `${COLORS.surfaceContainerLow}50`,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderSubtle,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderSubtle,
  },
  headerCell: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.tertiary,
    letterSpacing: 0.8,
  },
  cellPL: {
    width: 32,
    textAlign: 'center',
  },
  cellName: {
    flex: 1,
  },
  cellSign: {
    flex: 1,
  },
  cellDeg: {
    width: 64,
    textAlign: 'right',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: `${COLORS.outlineVariant}30`,
  },
  rowAlternate: {
    backgroundColor: COLORS.surfaceBright,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  planetSymbol: {
    fontFamily: 'Inter',
    fontSize: 18,
    color: COLORS.primaryContainer,
    width: 32,
    textAlign: 'center',
  },
  planetName: {
    fontFamily: 'Inter',
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.onSurface,
    flex: 1,
  },
  signWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  planetSign: {
    fontFamily: 'Inter',
    fontSize: 15,
    color: COLORS.onSurfaceVariant,
  },
  exBadge: {
    backgroundColor: `${COLORS.primaryFixed}60`,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  exText: {
    fontFamily: 'Inter',
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.onPrimaryFixed,
  },
  planetDeg: {
    fontFamily: 'Inter',
    fontSize: 15,
    color: COLORS.onSurface,
    width: 64,
    textAlign: 'right',
  },
  dashaCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 24,
  },
  dashaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dashaTitle: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  dashaProgressItem: {
    marginBottom: 16,
  },
  dashaLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  dashaSub: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.tertiary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  dashaLord: {
    fontFamily: 'Inter',
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  dashaTimeline: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.tertiary,
  },
  barPath: {
    height: 6,
    width: '100%',
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 3,
  },
  barFillSub: {
    backgroundColor: `${COLORS.inversePrimary}`,
  },
  viewTimelineBtn: {
    width: '100%',
    paddingVertical: 10,
    borderWidth: 0.5,
    borderColor: COLORS.primaryContainer,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  viewTimelineBtnText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryContainer,
    letterSpacing: 0.8,
  }
});
