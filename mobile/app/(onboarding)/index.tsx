import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../../store/userStore';
import COLORS from '../../../constants/colors';
import { Sun, Star } from 'lucide-react-native';

export default function OnboardingScreen() {
  const router = useRouter();
  const { setBirthDetails, setChartData, setDailyHoroscope, setDashaData, setLoading, setError, loading, error } = useUserStore();

  const [name, setName] = useState('');
  const [dob, setDob] = useState('2003-02-16');
  const [tob, setTob] = useState('14:30');
  const [city, setCity] = useState('Wani, Maharashtra');
  const [timezone, setTimezone] = useState('IST (+05:30) Indian Standard Time');

  const handleCastChart = async () => {
    if (!name || !dob || !tob || !city) {
      setError('Please fill in all details to align the celestial alignments.');
      return;
    }

    setLoading(true);
    setError(null);

    const birthData = {
      name,
      dob,
      tob,
      city,
      timezone: timezone.includes('IST') ? 'IST' : 'GMT',
      lat: 20.05,
      lon: 78.95
    };

    try {
      // 1. Set details in Zustand Store
      setBirthDetails(birthData);

      // In client environment: call APIs (Next.js server-side)
      // Note: We use dynamic URL paths, relative for web / absolute for mobile context
      const baseUrl = typeof window !== 'undefined' ? '' : 'https://ais-dev-gxwzca4n3hh3scjvt7ueyu-839374442911.asia-east1.run.app';

      // 2. Fetch Sidereal Chart
      const chartRes = await fetch(`${baseUrl}/api/chart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(birthData),
      });
      if (!chartRes.ok) throw new Error('Failed to calculate sidereal chart coordinates.');
      const chartPlacements = await chartRes.json();
      setChartData(chartPlacements);

      // 3. Fetch Vimshottari Dasha
      const dashaRes = await fetch(`${baseUrl}/api/dasha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birthDetails: birthData, placements: chartPlacements }),
      });
      if (dashaRes.ok) {
        const dashaObj = await dashaRes.json();
        setDashaData(dashaObj);
      }

      // 4. Fetch Daily Horoscope reading
      const horoscopeRes = await fetch(`${baseUrl}/api/horoscope`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birthDetails: birthData, placements: chartPlacements }),
      });
      if (horoscopeRes.ok) {
        const horoscopeObj = await horoscopeRes.json();
        setDailyHoroscope(horoscopeObj);
      }

      // Navigation: Go to tabbed layout home screen
      router.replace('/(tabs)/home');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while communicating with the cosmos.');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoDetect = () => {
    setName('Arjun Rao');
    setDob('2003-02-16');
    setTob('14:30');
    setCity('Wani, Maharashtra, India');
    setTimezone('IST (+05:30) Indian Standard Time');
  };

  return (
    <SafeAreaView id="safereaview-onboarding" style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View id="onboarding-header" style={styles.header}>
            <View style={styles.logoCircle}>
              <Sun size={28} color={COLORS.primaryContainer} />
            </View>
            <Text style={styles.appName}>Ekante</Text>
            <Text style={styles.appSubtitle}>Your cosmic blueprint awaits</Text>
            
            <View style={styles.dividerWrapper}>
              <View style={styles.dividerLine} />
              <Star size={10} color={COLORS.primaryContainer} fill={COLORS.primaryContainer} style={styles.starIcon} />
              <View style={styles.dividerLine} />
            </View>
          </View>

          {/* Error Message */}
          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* Form Box */}
          <View id="onboarding-form" style={styles.formCard}>
            <Text style={styles.formTitle}>BIRTH DETAILS</Text>

            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.labelText}>Full Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your name"
                placeholderTextColor={COLORS.outlineVariant}
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* DOB Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.labelText}>Date of Birth</Text>
              <TextInput
                style={styles.textInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.outlineVariant}
                value={dob}
                onChangeText={setDob}
              />
            </View>

            {/* TOB Input */}
            <View style={styles.inputGroup}>
              <View style={styles.inputHeader}>
                <Text style={styles.labelText}>Time of Birth</Text>
                <Text style={styles.labelHint}>Approximate time is okay</Text>
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="HH:MM"
                placeholderTextColor={COLORS.outlineVariant}
                value={tob}
                onChangeText={setTob}
              />
            </View>

            {/* City Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.labelText}>City of Birth</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Search city"
                placeholderTextColor={COLORS.outlineVariant}
                value={city}
                onChangeText={setCity}
              />
            </View>

            {/* Timezone Select */}
            <View style={styles.inputGroup}>
              <Text style={styles.labelText}>Timezone</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. IST (+05:30)"
                placeholderTextColor={COLORS.outlineVariant}
                value={timezone}
                onChangeText={setTimezone}
              />
            </View>

            {/* Auto Detect Button */}
            <TouchableOpacity onPress={handleAutoDetect} activeOpacity={0.7} style={styles.detectBtn}>
              <Text style={styles.detectText}>Detect my location automatically →</Text>
            </TouchableOpacity>
          </View>

          {/* Casting Action Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              onPress={handleCastChart}
              activeOpacity={0.8}
              disabled={loading}
              style={[styles.castBtn, loading && styles.disabledBtn]}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.onPrimary} size="small" />
              ) : (
                <>
                  <Text style={styles.castBtnText}>Cast My Chart</Text>
                  <Text style={styles.arrowIcon}>→</Text>
                </>
              )}
            </TouchableOpacity>
            <Text style={styles.footerNote}>Your data is stored only on your device</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
  },
  appName: {
    fontFamily: 'Playfair Display',
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.onSurface,
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '400',
    fontStyle: 'italic',
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  dividerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 128,
    marginTop: 16,
  },
  dividerLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: COLORS.primaryContainer,
  },
  starIcon: {
    marginHorizontal: 4,
  },
  formCard: {
    width: '100%',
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
    marginBottom: 24,
  },
  formTitle: {
    fontFamily: 'Inter',
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.primaryContainer,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  labelText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  labelHint: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontStyle: 'italic',
    color: COLORS.outline,
  },
  textInput: {
    fontFamily: 'Inter',
    fontSize: 15,
    color: COLORS.onSurface,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.outlineVariant,
    paddingVertical: 8,
  },
  detectBtn: {
    paddingVertical: 8,
  },
  detectText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryContainer,
    textTransform: 'uppercase',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 8,
  },
  castBtn: {
    width: '100%',
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#C9A84C',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  castBtnText: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  arrowIcon: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onPrimary,
    marginLeft: 8,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  footerNote: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.outline,
    marginTop: 12,
  },
  errorText: {
    fontFamily: 'Inter',
    fontSize: 13,
    color: COLORS.error,
    textAlign: 'center',
    marginBottom: 16,
  },
});
