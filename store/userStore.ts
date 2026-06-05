import { create } from 'zustand';

// Birth Details Interface
export interface BirthDetails {
  name: string;
  dob: string;       // YYYY-MM-DD
  tob: string;       // HH:MM
  city: string;
  timezone: string;   // e.g. "IST"
  lat: number;        // Optional, defaults to standard values
  lon: number;        // Optional
}

// Chart Plant Placement Interface
export interface PlanetPlacement {
  id: string;        // e.g. "Sy", "Ch"
  name: string;
  sign: string;      // e.g. "Leo"
  signId: number;    // 1-12
  degree: string;    // e.g. "15° 22'"
  exalted?: boolean; // Exalted
}

// Vimshottari Dasha details
export interface DashaInfo {
  mahaDasha: {
    lord: string;    // Jupiter
    lordSanskrit: string; // Guru
    startYear: number;
    endYear: number;
    percentage: number;
  };
  antarDasha: {
    lord: string;    // Venus
    lordSanskrit: string; // Shukra
    endYearText: string;
    percentage: number;
  };
  timeline: Array<{
    lord: string;
    start: string;
    end: string;
  }>;
}

// Chat message format
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// Daily Horoscope reading
export interface DailyHoroscope {
  reading: string;
  luckyColor: string;
  luckyNumber: number;
  focusAreas: string[];
  affirmation: string;
  date: string;       // OCT 24, etc.
}

// Complete Astrological Profile state
export interface UserState {
  birthDetails: BirthDetails | null;
  chartData: PlanetPlacement[] | null;
  dailyHoroscope: DailyHoroscope | null;
  dashaData: DashaInfo | null;
  chatMessages: ChatMessage[];
  loading: boolean;
  error: string | null;

  // Actions
  setBirthDetails: (details: BirthDetails) => void;
  setChartData: (data: PlanetPlacement[]) => void;
  setDailyHoroscope: (horoscope: DailyHoroscope) => void;
  setDashaData: (dasha: DashaInfo) => void;
  addChatMessage: (msg: ChatMessage) => void;
  clearChatHistory: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (msg: string | null) => void;
  resetAll: () => void;
}

// Simple browser-safe persistence layer
const isWeb = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const getInitialState = () => {
  if (isWeb) {
    try {
      const saved = window.localStorage.getItem('vedic_oracle_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          birthDetails: parsed.birthDetails || null,
          chartData: parsed.chartData || null,
          dailyHoroscope: parsed.dailyHoroscope || null,
          dashaData: parsed.dashaData || null,
          chatMessages: parsed.chatMessages || [
            {
              id: 'initial',
              role: 'assistant' as const,
              content: 'Namaste. The celestial bodies hold profound wisdom for your journey today. How may I illuminate your path? We can look at your current planetary transits or explore specific queries.',
              timestamp: '10:45 AM',
            }
          ],
        };
      }
    } catch (e) {
      console.warn('LocalStorage load failed', e);
    }
  }
  
  // Default values
  return {
    birthDetails: null,
    chartData: null,
    dailyHoroscope: null,
    dashaData: null,
    chatMessages: [
      {
        id: 'initial',
        role: 'assistant' as const,
        content: 'Namaste. The celestial bodies hold profound wisdom for your journey today. How may I illuminate your path? We can look at your current planetary transits or explore specific queries.',
        timestamp: '10:45 AM',
      }
    ],
  };
};

const saveState = (state: Partial<UserState>) => {
  if (isWeb) {
    try {
      const current = window.localStorage.getItem('vedic_oracle_state');
      const parsed = current ? JSON.parse(current) : {};
      const updated = { ...parsed, ...state };
      window.localStorage.setItem('vedic_oracle_state', JSON.stringify(updated));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }
};

export const useUserStore = create<UserState>((set) => {
  const init = getInitialState();

  return {
    birthDetails: init.birthDetails,
    chartData: init.chartData,
    dailyHoroscope: init.dailyHoroscope,
    dashaData: init.dashaData,
    chatMessages: init.chatMessages,
    loading: false,
    error: null,

    setBirthDetails: (details) => {
      set({ birthDetails: details });
      saveState({ birthDetails: details });
    },
    
    setChartData: (chartData) => {
      set({ chartData });
      saveState({ chartData });
    },

    setDailyHoroscope: (dailyHoroscope) => {
      set({ dailyHoroscope });
      saveState({ dailyHoroscope });
    },

    setDashaData: (dashaData) => {
      set({ dashaData });
      saveState({ dashaData });
    },

    addChatMessage: (msg) => {
      set((state) => {
        const updated = [...state.chatMessages, msg];
        saveState({ chatMessages: updated });
        return { chatMessages: updated };
      });
    },

    clearChatHistory: () => {
      const defaultChat: ChatMessage[] = [
        {
          id: 'initial',
          role: 'assistant' as const,
          content: 'Namaste. The celestial bodies hold profound wisdom for your journey today. How may I illuminate your path? We can look at your current planetary transits or explore specific queries.',
          timestamp: '10:45 AM',
        }
      ];
      set({ chatMessages: defaultChat });
      saveState({ chatMessages: defaultChat });
    },

    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),

    resetAll: () => {
      const cleared: Partial<UserState> = {
        birthDetails: null,
        chartData: null,
        dailyHoroscope: null,
        dashaData: null,
        chatMessages: [
          {
            id: 'initial',
            role: 'assistant' as const,
            content: 'Namaste. The celestial bodies hold profound wisdom for your journey today. How may I illuminate your path? We can look at your current planetary transits or explore specific queries.',
            timestamp: '10:45 AM',
          }
        ],
        loading: false,
        error: null,
      };
      set(cleared);
      if (isWeb) {
        window.localStorage.removeItem('vedic_oracle_state');
      }
    },
  };
});
