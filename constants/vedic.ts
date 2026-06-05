/**
 * Vedic Astrology (Jyotish) Constants
 * This file defines mapping structures, planet symbols, zodiac signs,
 * nakshatras, and dasha parameters for sidereal calculations.
 */

export interface PlanetInfo {
  id: string;
  name: string;
  sanskritName: string;
  symbol: string;
  ruler: string;
}

export interface ZodiacSignInfo {
  id: number; // 1-12
  name: string;
  sanskritName: string;
  symbol: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  ruler: string;
}

export interface NakshatraInfo {
  id: number; // 1-27
  name: string;
  ruler: string; // Planet ID
  degrees: string;
}

// 9 Grahas (Planets) in Vedic Astrology
export const PLANETS: Record<string, PlanetInfo> = {
  Sy: { id: 'Sy', name: 'Sun', sanskritName: 'Surya', symbol: '☀', ruler: 'Leo' },
  Ch: { id: 'Ch', name: 'Moon', sanskritName: 'Chandra', symbol: '☽', ruler: 'Cancer' },
  Ma: { id: 'Ma', name: 'Mars', sanskritName: 'Mangala', symbol: '♂', ruler: 'Aries/Scorpio' },
  Bu: { id: 'Bu', name: 'Mercury', sanskritName: 'Budha', symbol: '☿', ruler: 'Gemini/Virgo' },
  Gu: { id: 'Gu', name: 'Jupiter', sanskritName: 'Guru', symbol: '♃', ruler: 'Sagittarius/Pisces' },
  Sk: { id: 'Sk', name: 'Venus', sanskritName: 'Shukra', symbol: '♀', ruler: 'Taurus/Libra' },
  Sa: { id: 'Sa', name: 'Saturn', sanskritName: 'Shani', symbol: '♄', ruler: 'Capricorn/Aquarius' },
  Ra: { id: 'Ra', name: 'Rahu', sanskritName: 'Rahu', symbol: '☊', ruler: 'Exalted in Taurus/Gemini' },
  Ke: { id: 'Ke', name: 'Ketu', sanskritName: 'Ketu', symbol: '☋', ruler: 'Exalted in Scorpio/Sagittarius' },
  Asc: { id: 'Asc', name: 'Ascendant', sanskritName: 'Lagna', symbol: 'Asc', ruler: 'Rising Sign' },
};

// 12 Rashis (Zodiac Signs)
export const ZODIAC_SIGNS: Record<number, ZodiacSignInfo> = {
  1: { id: 1, name: 'Aries', sanskritName: 'Mesha', symbol: '♈', element: 'Fire', ruler: 'Ma' },
  2: { id: 2, name: 'Taurus', sanskritName: 'Vrishabha', symbol: '♉', element: 'Earth', ruler: 'Sk' },
  3: { id: 3, name: 'Gemini', sanskritName: 'Mithuna', symbol: '♊', element: 'Air', ruler: 'Bu' },
  4: { id: 4, name: 'Cancer', sanskritName: 'Karka', symbol: '♋', element: 'Water', ruler: 'Ch' },
  5: { id: 5, name: 'Leo', sanskritName: 'Simha', symbol: '♌', element: 'Fire', ruler: 'Sy' },
  6: { id: 6, name: 'Virgo', sanskritName: 'Kanya', symbol: '♍', element: 'Earth', ruler: 'Bu' },
  7: { id: 7, name: 'Libra', sanskritName: 'Tula', symbol: '♎', element: 'Air', ruler: 'Sk' },
  8: { id: 8, name: 'Scorpio', sanskritName: 'Vrishchika', symbol: '♏', element: 'Water', ruler: 'Ma' },
  9: { id: 9, name: 'Sagittarius', sanskritName: 'Dhanu', symbol: '♐', element: 'Fire', ruler: 'Gu' },
  10: { id: 10, name: 'Capricorn', sanskritName: 'Makara', symbol: '♑', element: 'Earth', ruler: 'Sa' },
  11: { id: 11, name: 'Aquarius', sanskritName: 'Kumbha', symbol: '♒', element: 'Air', ruler: 'Sa' },
  12: { id: 12, name: 'Pisces', sanskritName: 'Meena', symbol: '♓', element: 'Water', ruler: 'Gu' },
};

// Vimshottari Dasha Planet Cycles (years)
export const DASHA_YEARS: Record<string, number> = {
  Ke: 7,   // Ketu
  Sk: 20,  // Venus (Shukra)
  Sy: 6,   // Sun (Surya)
  Ch: 10,  // Moon (Chandra)
  Ma: 7,   // Mars (Mangala)
  Ra: 18,  // Rahu
  Gu: 16,  // Jupiter (Guru)
  Sa: 19,  // Saturn (Shani)
  Bu: 17,  // Mercury (Budha)
};

// Dasha Lord Cycle sequence starting from Ketu
export const DASHA_SEQUENCE = ['Ke', 'Sk', 'Sy', 'Ch', 'Ma', 'Ra', 'Gu', 'Sa', 'Bu'];

// 27 Nakshatras (Lunar Mansions) and their ruling planets
export const NAKSHATRAS: NakshatraInfo[] = [
  { id: 1, name: 'Ashwini', ruler: 'Ke', degrees: "00°00' - 13°20' Aries" },
  { id: 2, name: 'Bharani', ruler: 'Sk', degrees: "13°20' - 26°40' Aries" },
  { id: 3, name: 'Krittika', ruler: 'Sy', degrees: "26°40' Aries - 10°00' Taurus" },
  { id: 4, name: 'Rohini', ruler: 'Ch', degrees: "10°00' - 23°20' Taurus" },
  { id: 5, name: 'Mrigashira', ruler: 'Ma', degrees: "23°20' Taurus - 06°40' Gemini" },
  { id: 6, name: 'Ardra', ruler: 'Ra', degrees: "06°40' - 20°00' Gemini" },
  { id: 7, name: 'Punarvasu', ruler: 'Gu', degrees: "20°00' Gemini - 03°20' Cancer" },
  { id: 8, name: 'Pushya', ruler: 'Sa', degrees: "03°20' - 16°40' Cancer" },
  { id: 9, name: 'Ashlesha', ruler: 'Bu', degrees: "16°40' Cancer - 30°00' Cancer" },
  { id: 10, name: 'Magha', ruler: 'Ke', degrees: "00°00' - 13°20' Leo" },
  { id: 11, name: 'Purva Phalguni', ruler: 'Sk', degrees: "13°20' - 26°40' Leo" },
  { id: 12, name: 'Uttara Phalguni', ruler: 'Sy', degrees: "26°40' Leo - 10°00' Virgo" },
  { id: 13, name: 'Hasta', ruler: 'Ch', degrees: "10°00' - 23°20' Virgo" },
  { id: 14, name: 'Chitra', ruler: 'Ma', degrees: "23°20' Virgo - 06°40' Libra" },
  { id: 15, name: 'Swati', ruler: 'Ra', degrees: "06°40' - 20°00' Libra" },
  { id: 16, name: 'Vishakha', ruler: 'Gu', degrees: "20°00' Libra - 03°20' Scorpio" },
  { id: 17, name: 'Anuradha', ruler: 'Sa', degrees: "03°20' - 16°40' Scorpio" },
  { id: 18, name: 'Jyeshtha', ruler: 'Bu', degrees: "16°40' Scorpio - 30°00' Scorpio" },
  { id: 19, name: 'Mula', ruler: 'Ke', degrees: "00°00' - 13°20' Sagittarius" },
  { id: 20, name: 'Purva Ashadha', ruler: 'Sk', degrees: "13°20' - 26°40' Sagittarius" },
  { id: 21, name: 'Uttara Ashadha', ruler: 'Sy', degrees: "26°40' Sagittarius - 10°00' Capricorn" },
  { id: 22, name: 'Shravana', ruler: 'Ch', degrees: "10°00' - 23°20' Capricorn" },
  { id: 23, name: 'Dhanishta', ruler: 'Ma', degrees: "23°20' Capricorn - 06°40' Aquarius" },
  { id: 24, name: 'Shatabhisha', ruler: 'Ra', degrees: "06°40' - 20°00' Aquarius" },
  { id: 25, name: 'Purva Bhadrapada', ruler: 'Gu', degrees: "20°00' Aquarius - 03°20' Pisces" },
  { id: 26, name: 'Uttara Bhadrapada', ruler: 'Sa', degrees: "03°20' - 16°40' Pisces" },
  { id: 27, name: 'Revati', ruler: 'Bu', degrees: "16°40' Pisces - 30°00' Pisces" },
];

export const VEDIC_HOUSES = [
  { id: 1, name: 'Tanu Bhava (1st House)', meaning: 'Self, body, appearance, character, general strength' },
  { id: 2, name: 'Dhana Bhava (2nd House)', meaning: 'Wealth, family, values, speech, non-verbal assets' },
  { id: 3, name: 'Sahaja Bhava (3rd House)', meaning: 'Siblings, courage, expression, desires, manual skills' },
  { id: 4, name: 'Suhrid Bhava (4th House)', meaning: 'Mother, home, happiness, peace, land, sanctuary' },
  { id: 5, name: 'Suta Bhava (5th House)', meaning: 'Children, creativity, romance, memory, past good karma' },
  { id: 6, name: 'Ripu Bhava (6th House)', meaning: 'Enemies, debt, disease, daily work, conflicts, service' },
  { id: 7, name: 'Yuvati Bhava (7th House)', meaning: 'Spouse, partnerships, business relations, mirrors' },
  { id: 8, name: 'Randhra Bhava (8th House)', meaning: 'Longevity, intuition, transformation, secret assets, mystery' },
  { id: 9, name: 'Dharma Bhava (9th House)', meaning: 'Destiny, philosophy, long travels, father, higher guru guidance' },
  { id: 10, name: 'Karma Bhava (10th House)', meaning: 'Career, public profile, authority status, worldly deeds' },
  { id: 11, name: 'Labha Bhava (11th House)', meaning: 'Gains, aspirations, alliances, windfalls, network structure' },
  { id: 12, name: 'Vyaya Bhava (12th House)', meaning: 'Losses, liberation (Moksha), sleep, dreams, solitude, foreign land' },
];
