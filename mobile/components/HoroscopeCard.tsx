import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import COLORS from '../../constants/colors';
import { Sun } from 'lucide-react-native';

interface HoroscopeCardProps {
  reading: string;
}

export default function HoroscopeCard({ reading }: HoroscopeCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.goldLine} />
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Sun size={15} color={COLORS.primary} fill={COLORS.primary} />
        </View>
        <Text style={styles.headerLabel}>Your Daily Reading</Text>
      </View>
      <Text style={styles.readingText}>"{reading}"</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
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
  headerLabel: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  readingText: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    fontStyle: 'italic',
    color: COLORS.onSurface,
    lineHeight: 24,
  },
});
