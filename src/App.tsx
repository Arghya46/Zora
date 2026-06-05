import React, { useState, useEffect, useRef } from 'react';
import { useUserStore, ChatMessage, PlanetPlacement } from '../store/userStore';
import COLORS from '../constants/colors';
import { PLANETS } from '../constants/vedic';
import {
  Sun,
  Star,
  Bell,
  MessageCircle,
  Sparkles,
  BarChart2,
  User,
  Compass,
  ArrowRight,
  ChevronLeft,
  Send,
  Mic,
  PlusCircle,
  Calendar,
  Clock,
  MapPin,
  Globe,
  Edit3,
  Share2,
  Infinity,
  HelpCircle,
  Smartphone,
  Cpu
} from 'lucide-react';

export default function App() {
  const {
    birthDetails,
    chartData,
    dailyHoroscope,
    dashaData,
    chatMessages,
    loading,
    error,
    setBirthDetails,
    setChartData,
    setDailyHoroscope,
    setDashaData,
    addChatMessage,
    clearChatHistory,
    setLoading,
    setError,
    resetAll
  } = useUserStore();

  // Active Screen Tab State inside our Mobile Device Frame
  const [activeTab, setActiveTab] = useState<'home' | 'chat' | 'kundali' | 'profile'>('home');
  const [chartStyle, setChartStyle] = useState<'NORTH' | 'SOUTH'>('NORTH');

  // Local state for Onboarding Form inputs
  const [name, setName] = useState('');
  const [dob, setDob] = useState('2003-02-16');
  const [tob, setTob] = useState('14:30');
  const [city, setCity] = useState('Wani, Maharashtra');
  const [timezone, setTimezone] = useState('IST (+05:30) Indian Standard Time');

  // Chat message input box state
  const [chatInput, setChatInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat log to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isStreaming, activeTab]);

  // Handle Onboarding Cast Chart Submission
  const handleCastChart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !dob || !tob || !city) {
      setError('Please provide all details to align the celestial coordinates.');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = {
      name,
      dob,
      tob,
      city,
      timezone: timezone.includes('IST') ? 'IST' : 'GMT',
      lat: 20.05,
      lon: 78.95
    };

    try {
      // 1. Save data in Zustand State
      setBirthDetails(formData);

      // 2. Fetch Sidereal Chart Calculation from Express API
      const chartRes = await fetch('/api/chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!chartRes.ok) throw new Error('Failed to compute sidereal charts.');
      const placements: PlanetPlacement[] = await chartRes.json();
      setChartData(placements);

      // 3. Fetch Vimshottari Dashas
      const dashaRes = await fetch('/api/dasha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birthDetails: formData, placements }),
      });
      if (dashaRes.ok) {
        const dashaObj = await dashaRes.json();
        setDashaData(dashaObj);
      }

      // 4. Fetch daily horoscope
      const horoscopeRes = await fetch('/api/horoscope', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birthDetails: formData, placements }),
      });
      if (horoscopeRes.ok) {
        const horoscopeObj = await horoscopeRes.json();
        setDailyHoroscope(horoscopeObj);
      }

      setActiveTab('home');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while calling the galactic oracle.');
    } finally {
      setLoading(false);
    }
  };

  // Pre-fill fields for standard testing coordinates (from Arjun Rao's profile specs)
  const handleAutoFill = () => {
    setName('Arjun Rao');
    setDob('2003-02-16');
    setTob('14:30');
    setCity('Wani, Maharashtra, India');
    setTimezone('IST (+05:30) Indian Standard Time');
  };

  // Send message to assistant
  const handleSendChatMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };

    addChatMessage(userMsg);
    setChatInput('');
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          birthDetails,
          chartData,
          dashaData
        }),
      });

      if (!response.ok) {
        throw new Error('Lost mental frequency with the digital oracle.');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');

      const assistantMsgId = `assistant-${Date.now()}`;
      let incoming = '';

      const placeholderMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };

      addChatMessage(placeholderMsg);

      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const cleanLine = line.trim();
            if (!cleanLine || !cleanLine.startsWith('data: ')) continue;
            
            const dataStr = cleanLine.slice(6);
            if (dataStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                incoming += parsed.text;
                // Live update store
                useUserStore.setState((state) => {
                  const items = state.chatMessages.map(m =>
                    m.id === assistantMsgId ? { ...m, content: incoming } : m
                  );
                  return { chatMessages: items };
                });
              }
            } catch (e) {
              // chunk incomplete
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `assist-error-${Date.now()}`,
        role: 'assistant',
        content: `I detect a faint distortion in the universal frequency (system loading). As of current planetary transit maps, you are guided with high cosmic intent.`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };
      addChatMessage(errorMsg);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleQuickPrompt = (promptKey: string) => {
    let text = '';
    if (promptKey === 'sun') text = "What represents my Sun sign from a spiritual perspective?";
    if (promptKey === 'career') text = "I feel stuck in my active career path. What do the planetary placements indicate?";
    if (promptKey === 'love') text = "Can you outline love and relationship compatibility according to my houses?";
    if (promptKey === 'horoscope') text = "Elaborate more on my daily horoscope transit overview.";
    handleSendChatMessage(text);
  };

  // Extract planet labels for the UI
  const getPlanetDetails = (pid: string, fallbackSign: string) => {
  if (!chartData) return fallbackSign;
  // Fix: handle both array and object formats from localStorage
  const dataArray = Array.isArray(chartData) 
    ? chartData 
    : Object.values(chartData);
  const found = dataArray.find((c: any) => c.id === pid);
  return found ? `${PLANETS[found.id]?.symbol || '✦'} ${found.sign}` : fallbackSign;
};

  const sunSign = getPlanetDetails('Sy', '☀ Aquarius');
  const moonSign = getPlanetDetails('Ch', '☽ Leo');
  const ascSign = getPlanetDetails('Asc', '↑ Scorpio');

  const formattedChart = Array.isArray(chartData) 
  ? chartData 
  : chartData 
    ? Object.values(chartData) 
    : [
        { id: 'Sy', name: 'Sun', sign: 'Leo', signId: 5, degree: "15° 22'", exalted: true },
        { id: 'Ch', name: 'Moon', sign: 'Cancer', signId: 4, degree: "04° 10'" },
        { id: 'Bu', name: 'Mercury', sign: 'Virgo', signId: 6, degree: "22° 45'" },
        { id: 'Sk', name: 'Venus', sign: 'Libra', signId: 7, degree: "09° 05'" }
      ];

  // Vedic Math rule: HouseNo = (PlanetSignId - AscendantSignId + 12) % 12 + 1
 // Normalize chartData to array regardless of how it was stored
const getChartArray = (): PlanetPlacement[] => {
  if (!chartData) return [];
  return Array.isArray(chartData) ? chartData : Object.values(chartData);
};

const getHouseIdx = (planetSignId: number) => {
  const ascId = getChartArray().find(c => c.id === 'Asc')?.signId || 8;
  return (planetSignId - ascId + 12) % 12 + 1;
};

const getPlanetsInHouse = (h: number) => {
  const arr = getChartArray();
  const activePlacements = arr.length > 0 ? arr : [
    { id: 'Sy', name: 'Sun', sign: 'Leo', signId: 5, degree: "15° 22'" },
    { id: 'Ch', name: 'Moon', sign: 'Cancer', signId: 4, degree: "04° 10'" },
    { id: 'Bu', name: 'Mercury', sign: 'Virgo', signId: 6, degree: "22° 45'" },
    { id: 'Sk', name: 'Venus', sign: 'Libra', signId: 7, degree: "09° 05'" }
  ];
  return activePlacements
    .filter(p => p.id !== 'Asc' && getHouseIdx(p.signId) === h)
    .map(p => PLANETS[p.id]?.symbol || '✦')
    .join(' ');
};

const getSignForHouseNum = (h: number) => {
  const ascId = getChartArray().find(c => c.id === 'Asc')?.signId || 8;
  return (h - 1 + ascId - 1) % 12 + 1;
};

  return (
    <div className="min-h-screen bg-[#F0EEEA] flex flex-col items-center justify-start py-8 px-4 font-sans antialiased text-[#1C1B1B]">
      
      {/* Visual Identity Logo & Subtitles Header */}
      <div className="text-center mb-6 max-w-xl">
        <h1 className="text-4xl font-serif font-bold text-[#755B00] mb-2 tracking-tight">Vedic Oracle</h1>
        <p className="text-sm font-light text-[#4D4637] uppercase tracking-widest">
          Premium Sidereal Astrology Console · Lahiri Ayanamsa
        </p>
        
        {/* Info badges */}
        <div className="flex justify-center items-center gap-3 mt-3">
          <div className="bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-[#625E53] border border-[#EBEBEB] flex items-center gap-1.5 shadow-sm">
            <Smartphone size={13} className="text-[#C9A84C]" />
            Expo client build
          </div>
          <div className="bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-[#625E53] border border-[#EBEBEB] flex items-center gap-1.5 shadow-sm">
            <Cpu size={13} className="text-[#6D5098]" />
            Llama-3.3-70b-versatile Engine
          </div>
        </div>
      </div>

      {/* Main Interactive Casing Framework */}
      <div className="w-full max-w-[420px] bg-[#FAFAF8] rounded-[42px] overflow-hidden shadow-[0_24px_50px_rgba(40,35,20,0.12)] border-[8px] border-[#313030] relative aspect-[9/19] flex flex-col">
        
        {/* Simulated mobile phone ear piece & camera notch panel */}
        <div className="absolute top-0 left-0 right-0 h-6 bg-[#313030] z-50 flex justify-center items-center gap-2">
          <div className="w-12 h-1 bg-[#4A473D] rounded-full" />
          <div className="w-2.5 h-2.5 bg-[#4A473D] rounded-full" />
        </div>

        {/* Dynamic status timing and battery row inside phone body */}
        <div className="h-7 bg-[#FAFAF8] flex justify-between items-center px-6 pt-5 pb-1 text-[11px] font-semibold text-[#4D4637] tracking-wider shrink-0 select-none">
          <span>10:45</span>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px]">5G</span>
            <div className="w-5 h-2.5 border border-[#4D4637] rounded-sm p-0.5 flex">
              <div className="w-full h-full bg-[#4D4637] rounded-2xs" />
            </div>
          </div>
        </div>

        {/* Dynamic Page Views renderer inside phone wrapper */}
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col bg-[#FAFAF8] relative">
          
          {/* If birth details are missing, lock to Onboarding form */}
          {!birthDetails ? (
            <div className="flex-1 flex flex-col p-6 pt-10">
              
              {/* Header */}
              <div className="flex flex-col items-center text-center mt-3 mb-6">
                <div className="w-16 h-16 rounded-full border border-[#C9A84C] flex items-center justify-center text-[#755B00] mb-4 bg-white shadow-sm">
                  <Sun size={32} className="animate-spin-slow" />
                </div>
                <h2 className="font-serif text-3xl font-bold tracking-tight">Ekante</h2>
                <p className="font-serif italic text-lg text-[#4D4637] font-normal">Your cosmic blueprint awaits</p>
                
                <div className="flex items-center w-32 mt-6 mb-2">
                  <div className="h-[0.5px] bg-[#C9A84C] flex-1" />
                  <Star size={12} className="text-[#C9A84C] fill-[#C9A84C] mx-1" />
                  <div className="h-[0.5px] bg-[#C9A84C] flex-1" />
                </div>
              </div>

              {/* Error messages */}
              {error && (
                <div className="bg-red-50 text-red-600 px-4 py-2.5 rounded-xl text-center text-xs border border-red-100 mb-4 font-semibold">
                  {error}
                </div>
              )}

              {/* Form box layout specs */}
              <form onSubmit={handleCastChart} className="bg-white rounded-2xl border border-[#EBEBEB] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] space-y-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-[11px] font-semibold text-[#C9A84C] uppercase tracking-widest text-center mb-5">
                    Birth Particulars
                  </h3>

                  {/* Full Name */}
                  <div className="space-y-1.5 mb-4">
                    <label className="block text-[11px] font-semibold text-[#4D4637] uppercase tracking-wider">Full Name</label>
                    <input
                      className="w-full bg-transparent border-0 border-b-[0.5px] border-[#D0C5B2] text-[#1C1B1B] focus:border-[#C9A84C] focus:ring-0 px-0 py-2 text-[15px] transition-colors outline-none placeholder-[#D0C5B2]"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  {/* Date of Birth */}
                  <div className="space-y-1.5 mb-4">
                    <label className="block text-[11px] font-semibold text-[#4D4637] uppercase tracking-wider">Date of Birth</label>
                    <div className="relative">
                      <input
                        className="w-full bg-transparent border-0 border-b-[0.5px] border-[#D0C5B2] text-[#1C1B1B] focus:border-[#C9A84C] focus:ring-0 px-0 py-2 text-[15px] outline-none"
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Time of Birth */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between items-baseline">
                      <label className="block text-[11px] font-semibold text-[#4D4637] uppercase tracking-wider">Time of Birth</label>
                      <span className="text-[11px] text-[#7E7665] italic font-normal">Approximate time is okay</span>
                    </div>
                    <input
                      className="w-full bg-transparent border-0 border-b-[0.5px] border-[#D0C5B2] text-[#1C1B1B] focus:border-[#C9A84C] focus:ring-0 px-0 py-2 text-[15px] outline-none"
                      type="time"
                      value={tob}
                      onChange={(e) => setTob(e.target.value)}
                    />
                  </div>

                  {/* City of Birth */}
                  <div className="space-y-1.5 mb-4">
                    <label className="block text-[11px] font-semibold text-[#4D4637] uppercase tracking-wider">City of Birth</label>
                    <input
                      className="w-full bg-transparent border-0 border-b-[0.5px] border-[#D0C5B2] text-[#1C1B1B] focus:border-[#C9A84C] focus:ring-0 px-0 py-2 text-[15px] transition-colors outline-none placeholder-[#D0C5B2]"
                      placeholder="Search city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>

                  {/* Timezone */}
                  <div className="space-y-1.5 mb-1">
                    <label className="block text-[11px] font-semibold text-[#4D4637] uppercase tracking-wider">Timezone</label>
                    <select
                      className="w-full bg-transparent border-0 border-b-[0.5px] border-[#D0C5B2] text-[#1C1B1B] focus:border-[#C9A84C] focus:ring-0 px-0 py-2 text-[15px] outline-none transition-colors"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                    >
                      <option value="IST">IST (+05:30) Indian Standard Time</option>
                      <option value="GMT">GMT (+00:00) Greenwich Mean Time</option>
                      <option value="EST">EST (-05:00) Eastern Standard Time</option>
                    </select>
                  </div>
                </div>

                {/* Detect location action link */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleAutoFill}
                    className="text-xs text-[#C9A84C] font-semibold uppercase hover:opacity-85 transition-opacity flex items-center gap-1"
                  >
                    Auto-Fill Test Profile (Arjun Rao)
                    <ArrowRight size={14} />
                  </button>
                </div>
              </form>

              {/* Action Button cast chart */}
              <div className="mt-6 text-center space-y-3">
                <button
                  onClick={handleCastChart}
                  disabled={loading}
                  className="w-full bg-[#C9A84C] text-[#241A00] font-serif text-lg font-semibold py-3.5 px-6 rounded-full flex justify-center items-center gap-2 hover:scale-[0.98] active:scale-[0.98] transition-transform duration-200 select-none shadow-[w-full]"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-[#241A00] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Cast My Chart
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
                <p className="text-xs text-[#7E7665]">Your birth charts are persistent only on this device</p>
              </div>

            </div>
          ) : (
            
            // Standard Tab Content Screens (Once Logged In)
            <div className="flex-1 flex flex-col h-full relative">
              
              {/* Profile Top Bar Header Panel */}
              <div className="bg-white border-b-[0.5px] border-[#EBEBEB] flex justify-between items-center px-5 py-3 shrink-0">
                <button onClick={() => resetAll()} className="text-[#755B00] hover:scale-95 transition-transform">
                  <Star size={18} />
                </button>
                <h1 className="text-lg font-serif font-semibold text-[#755B00] tracking-tight">Ekante</h1>
                <button className="text-[#755B00] hover:scale-95 transition-transform">
                  <Bell size={18} />
                </button>
              </div>

              {/* Dynamic Pages Tab router casing */}
              <div className="flex-1 overflow-y-auto no-scrollbar pb-3">
                
                {/* 1. HOME SCREEN VIEW */}
                {activeTab === 'home' && (
                  <div className="p-4 space-y-5">
                    {/* Welcome Header */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-serif font-bold text-[#1C1B1B]">
                          Good morning, {birthDetails.name} <span className="text-[#755B00] text-sm italic">✦</span>
                        </h2>
                        <p className="text-xs text-[#4D4637] mt-0.5">Here is your daily transit reading</p>
                      </div>
                      <div className="bg-[#C9A84C]/20 border border-[#C9A84C]/20 text-[#755B00] px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase">
                        {dailyHoroscope?.date || 'OCT 24'}
                      </div>
                    </div>

                    {/* Horoscope Card Section */}
                    <div className="relative bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#755B00] via-[#C9A84C] to-[#755B00]" />
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-full bg-[#FAFAF8] flex items-center justify-center border border-[#EBEBEB] text-[#755B00]">
                          <Sun size={13} className="fill-[#755B00]" />
                        </div>
                        <span className="text-[10px] font-semibold text-[#4D4637] uppercase tracking-widest">Daily Reading</span>
                      </div>
                      <p className="font-serif text-lg text-[#1C1B1B] italic leading-relaxed">
                        "{dailyHoroscope?.reading || "The Moon's transit through Leo invites you to step into the spotlight. Trust your creative instincts today, as unexpected opportunities may arise from expressing your authentic self."}"
                      </p>
                    </div>

                    {/* Placements overview row chips */}
                    <div className="flex flex-wrap gap-2">
                      <div className="bg-[#F6F3F2] border border-[#EBEBEB] text-[#1C1B1B] px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-2xs">
                        <span className="text-[#755B00]">{sunSign.split(' ')[0]}</span>
                        <span className="font-medium">{sunSign.split(' ').slice(1).join(' ')}</span>
                      </div>
                      <div className="bg-[#F6F3F2] border border-[#EBEBEB] text-[#1C1B1B] px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-2xs">
                        <span className="text-[#6D5098]">{moonSign.split(' ')[0]}</span>
                        <span className="font-medium">{moonSign.split(' ').slice(1).join(' ')}</span>
                      </div>
                      <div className="bg-[#F6F3F2] border border-[#EBEBEB] text-[#1C1B1B] px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-2xs">
                        <span className="text-[#625E53]">{ascSign.split(' ')[0]}</span>
                        <span className="font-medium">{ascSign.split(' ').slice(1).join(' ')}</span>
                      </div>
                    </div>

                    {/* Focus areas tag row layout */}
                    <div className="space-y-2">
                      <h3 className="text-[11px] font-semibold text-[#4D4637] uppercase tracking-widest">Today's Focus</h3>
                      <div className="flex gap-2">
                        {(dailyHoroscope?.focusAreas || ["Career", "Relationships", "Inner Growth"]).map((focus, idx) => (
                          <div key={idx} className="bg-white border-[0.5px] border-[#755B00] text-[#755B00] px-4 py-1.5 rounded-full text-xs font-semibold">
                            {focus}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Lucky Numbers Grid cells visual style pairing */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 flex flex-col items-center justify-center text-center shadow-2xs h-24">
                        <span className="text-[11px] font-semibold text-[#4D4637] uppercase tracking-widest mb-1">Lucky Color</span>
                        <span className="text-lg font-serif font-semibold text-[#1C1B1B]">{dailyHoroscope?.luckyColor || 'Ivory'}</span>
                      </div>
                      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 flex flex-col items-center justify-center text-center shadow-2xs h-24">
                        <span className="text-[11px] font-semibold text-[#4D4637] uppercase tracking-widest mb-1">Lucky Number</span>
                        <span className="text-3xl font-serif font-semibold text-[#755B00]">{dailyHoroscope?.luckyNumber || 7}</span>
                      </div>
                    </div>

                    {/* Special Affirmation Card Container */}
                    <div className="bg-[#FCF7EC] rounded-2xl border border-[#C9A84C]/20 p-5 text-center relative overflow-hidden">
                      <Compass size={40} className="absolute top-2 left-2 text-[#755B00]/10 rotate-180" />
                      <div className="relative z-10 space-y-2">
                        <span className="text-[11px] font-bold text-[#755B00] uppercase tracking-widest">Affirmation</span>
                        <p className="font-serif text-lg text-[#1C1B1B] italic leading-relaxed">
                          "{dailyHoroscope?.affirmation || "I am aligned with the universe's abundant flow and trust the timing of my life."}"
                        </p>
                      </div>
                    </div>

                    {/* Action trigger tab change to Chat */}
                    <button
                      onClick={() => setActiveTab('chat')}
                      className="w-full bg-transparent border border-[#755B00] text-[#755B00] py-3 rounded-xl flex justify-center items-center gap-2 text-xs font-bold uppercase tracking-widest hover:bg-[#755B00]/5 transition-colors"
                    >
                      Chat with your Astrologer
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}

                {/* 2. CHAT SCREEN VIEW (STREAMING GURU JYOTISH PANEL) */}
                {activeTab === 'chat' && (
                  <div className="flex flex-col h-full bg-[#FAFAF8]">
                    
                    {/* Chat log visual scrolling frame */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px]">
                      
                      {/* Timestamp segment decoration */}
                      <div className="text-center">
                        <span className="text-[10px] font-semibold text-[#7E7665] bg-[#F0EDED] rounded-full border border-[#D0C5B2]/30 px-3 py-1 shadow-2xs">
                          Today, 10:45 AM
                        </span>
                      </div>

                      {/* Chat array maps */}
                      {chatMessages.map(msg => {
                        const isAI = msg.role === 'assistant';
                        return (
                          <div key={msg.id} className={`flex flex-col space-y-1 max-w-[85%] ${isAI ? 'self-start align-left mr-auto' : 'self-end ml-auto text-right'}`}>
                            {isAI && <span className="text-[10px] text-[#7E7665] font-semibold uppercase tracking-wider ml-1">Guru Jyotish</span>}
                            <div key={`bubble-${msg.id}`} className={`p-4 rounded-2xl leading-relaxed text-[14px] ${isAI? 'bg-[#FDF6E8] border border-[#D0C5B2] text-[#1C1B1B] rounded-tl-none shadow-3xs' : 'bg-[#C9A84C] text-[#241A00] rounded-tr-none text-left shadow-2xs font-semibold'}`}>
                              {msg.content}
                            </div>
                            {!isAI && <span className="text-[9px] text-[#7E7665] uppercase font-bold mr-1">{msg.timestamp}</span>}
                          </div>
                        );
                      })}

                      {/* typing stream bubbles */}
                      {isStreaming && chatMessages[chatMessages.length - 1]?.role !== 'assistant' && (
                        <div className="flex flex-col space-y-1 max-w-[85%] mr-auto">
                          <span className="text-[10px] text-[#7E7665] font-semibold uppercase tracking-wider ml-1">Guru Jyotish</span>
                          <div className="bg-[#FDF6E8] border border-[#D0C5B2] rounded-2xl rounded-tl-none p-4 w-16 h-12 flex items-center justify-center gap-1.5 shadow-3xs">
                            <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      )}

                      <div ref={chatEndRef} />
                    </div>

                    {/* Quick helper prompts layout maps */}
                    <div className="bg-white/80 border-t border-[#EBEBEB] py-2 px-3 overflow-x-auto select-none no-scrollbar">
                      <div className="flex gap-2 w-max">
                        <button onClick={() => handleQuickPrompt('sun')} className="px-3.5 py-1.5 bg-[#C9A84C]/5 border border-[#C9A84C] rounded-full text-[11px] font-bold text-[#755B00] whitespace-nowrap hover:bg-[#C9A84C]/10 active:scale-95 transition-all">
                          ✨ My sun sign
                        </button>
                        <button onClick={() => handleQuickPrompt('career')} className="px-3.5 py-1.5 bg-[#C9A84C]/5 border border-[#C9A84C] rounded-full text-[11px] font-bold text-[#755B00] whitespace-nowrap hover:bg-[#C9A84C]/10 active:scale-95 transition-all">
                          💼 Career path
                        </button>
                        <button onClick={() => handleQuickPrompt('love')} className="px-3.5 py-1.5 bg-transparent border border-[#D0C5B2] rounded-full text-[11px] font-bold text-[#4D4637] whitespace-nowrap hover:bg-slate-50 active:scale-95 transition-all">
                          Love compatibility
                        </button>
                        <button onClick={() => handleQuickPrompt('horoscope')} className="px-3.5 py-1.5 bg-transparent border border-[#D0C5B2] rounded-full text-[11px] font-bold text-[#4D4637] whitespace-nowrap hover:bg-slate-50 active:scale-95 transition-all">
                          Daily Horoscope
                        </button>
                      </div>
                    </div>

                    {/* Message typing send box bar */}
                    <div className="bg-white border-t border-[#EBEBEB] p-3 flex items-center gap-2 shrink-0">
                      <button className="text-[#7E7665] hover:text-[#C9A84C] p-1.5">
                        <PlusCircle size={22} />
                      </button>
                      
                      <div className="flex-1 relative">
                        <input
                          className="w-full bg-[#F6F3F2] border border-[#D0C5B2] rounded-full py-2.5 pl-4 pr-10 text-sm text-[#1C1B1B] outline-none placeholder-[#7E7665] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] transition-all"
                          placeholder="Ask Guru Jyotish..."
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage(chatInput)}
                        />
                        <button className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7E7665]">
                          <Mic size={18} />
                        </button>
                      </div>

                      <button
                        onClick={() => handleSendChatMessage(chatInput)}
                        disabled={isStreaming}
                        className="w-10 h-10 rounded-full bg-[#C9A84C] text-white flex justify-center items-center shadow-sm active:scale-95 transition-all shrink-0"
                      >
                        <Send size={15} className="text-[#241A00]" />
                      </button>
                    </div>

                  </div>
                )}

                {/* 3. KUNDALI SCHEMATIC PLANETARY PLACEMENT WHEEL SCREEN */}
                {activeTab === 'kundali' && (
                  <div className="p-4 space-y-5">
                    
                    {/* Header */}
                    <div className="flex justify-between items-end">
                      <div>
                        <h2 className="text-2xl font-serif font-bold text-[#1C1B1B]">My Kundali</h2>
                        <p className="text-xs text-[#C9A84C] mt-0.5">Sidereal · Lahiri Ayanamsa</p>
                      </div>
                      
                      {/* Map Style Toggle NORTH or SOUTH */}
                      <div className="flex bg-[#F6F3F2] p-1 rounded-full border border-[#D0C5B2]">
                        <button
                          onClick={() => setChartStyle('NORTH')}
                          className={`px-3 py-1 text-[10px] font-bold rounded-full transition-all ${chartStyle === 'NORTH' ? 'bg-white text-black shadow-xs' : 'text-[#4D4637]'}`}
                        >
                          NORTH
                        </button>
                        <button
                          onClick={() => setChartStyle('SOUTH')}
                          className={`px-3 py-1 text-[10px] font-bold rounded-full transition-all ${chartStyle === 'SOUTH' ? 'bg-white text-black shadow-xs' : 'text-[#4D4637]'}`}
                        >
                          SOUTH
                        </button>
                      </div>
                    </div>

                    {/* North Indian Custom SVG diagram card casing */}
                    <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] relative">
                      
                      {/* Decorative corner hairline guidelines */}
                      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-[#D0C5B2] opacity-50" />
                      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-[#D0C5B2] opacity-50" />
                      <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-[#D0C5B2] opacity-50" />
                      <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-[#D0C5B2] opacity-50" />

                      <div className="aspect-square relative w-full border border-[#C9A84C]/30 p-1 bg-[#FAFAF8]/40">
                        {/* Dynamic SVG graphic alignment */}
                        <svg className="absolute inset-0 w-full h-full stroke-[#C9A84C]/40 stroke-[0.75px] fill-none" preserveAspectRatio="none" viewBox="0 0 100 100">
                          <rect width="100" height="100" x="0" y="0" />
                          <line x1="0" y1="0" x2="100" y2="100" />
                          <line x1="100" y1="0" x2="0" y2="100" />
                          
                          <line x1="50" y1="0" x2="100" y2="50" />
                          <line x1="100" y1="50" x2="50" y2="100" />
                          <line x1="50" y1="100" x2="0" y2="50" />
                          <line x1="0" y1="50" x2="50" y2="0" />
                        </svg>

                        {/* Yellowish accent shading in House 1 (center top diamond) */}
                        <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
                          <polygon points="50,0 100,50 50,50 0,50" fill="url(#grad)" opacity="0.15" />
                          <defs>
                            <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                        </svg>

                        {/* Absolutes positions of Vedic Houses coordinate placements */}
                        {/* House 1 */}
                        <div className="absolute top-[8%] left-1/2 -translate-x-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(1)}</span>
                          <span className="text-sm font-bold text-[#755B00] leading-none">Asc</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(1)}</span>
                        </div>
                        {/* House 2 */}
                        <div className="absolute top-[18%] left-[23%] -translate-x-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(2)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(2)}</span>
                        </div>
                        {/* House 3 */}
                        <div className="absolute top-[16%] left-[8%] flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(3)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(3)}</span>
                        </div>
                        {/* House 4 */}
                        <div className="absolute top-1/2 left-[18%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(4)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(4)}</span>
                        </div>
                        {/* House 5 */}
                        <div className="absolute bottom-[16%] left-[8%] flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(5)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(5)}</span>
                        </div>
                        {/* House 6 */}
                        <div className="absolute bottom-[18%] left-[23%] -translate-x-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(6)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(6)}</span>
                        </div>
                        {/* House 7 */}
                        <div className="absolute bottom-[8%] left-1/2 -translate-x-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(7)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(7)}</span>
                        </div>
                        {/* House 8 */}
                        <div className="absolute bottom-[18%] right-[23%] translate-x-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(8)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(8)}</span>
                        </div>
                        {/* House 9 */}
                        <div className="absolute bottom-[16%] right-[8%] flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(9)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(9)}</span>
                        </div>
                        {/* House 10 */}
                        <div className="absolute top-1/2 right-[18%] translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(10)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(10)}</span>
                        </div>
                        {/* House 11 */}
                        <div className="absolute top-[16%] right-[8%] flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(11)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(11)}</span>
                        </div>
                        {/* House 12 */}
                        <div className="absolute top-[18%] right-[23%] translate-x-1/2 flex flex-col items-center">
                          <span className="text-[9px] text-[#625E53] font-semibold">{getSignForHouseNum(12)}</span>
                          <span className="text-[15px] mt-1">{getPlanetsInHouse(12)}</span>
                        </div>

                      </div>
                    </div>

                    {/* Table representing placements of planets */}
                    <div className="bg-white rounded-2xl border border-[#EBEBEB] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
                      <h3 className="font-serif text-lg font-semibold text-[#1C1B1B] px-4 py-3 border-b-[0.5px] border-[#EBEBEB] bg-[#F6F3F2]/50">Planetary Details</h3>
                      
                      <div className="flex flex-col">
                        {/* Header Row */}
                        <div className="grid grid-cols-[36px_1fr_1fr_64px] gap-4 px-4 py-2 bg-[#F6F3F2] border-b border-[#EBEBEB] text-[10px] font-bold text-[#625E53] tracking-widest uppercase">
                          <div className="text-center">PL</div>
                          <div>NAME</div>
                          <div>SIGN</div>
                          <div className="text-right">DEG</div>
                        </div>
                        {/* Rows */}
                        {formattedChart.map((p, index) => {
                          const planet = PLANETS[p.id];
                          const symbol = planet?.symbol || '✦';
                          return (
                            <div key={p.id} className={`grid grid-cols-[36px_1fr_1fr_64px] gap-4 px-4 py-3 border-b border-[#D0C5B2]/20 items-center text-sm ${index % 2 === 1 ? 'bg-[#FCF9F8]' : ''} ${index === formattedChart.length - 1 ? 'border-b-0' : ''}`}>
                              <div className="text-center text-lg text-[#C9A84C] font-semibold">{symbol}</div>
                              <div className="font-medium text-[#1C1B1B]">{p.name}</div>
                              <div className="text-[#4D4637] flex items-center gap-1">
                                {p.sign}
                                {p.exalted && <span className="bg-[#FFE08F]/50 text-[#503D00] text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">Ex</span>}
                              </div>
                              <div className="text-right text-[#1C1B1B]">{p.degree}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vimshottari Dasha visual slider period */}
                    <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="font-serif text-lg font-semibold text-[#1C1B1B]">Vimshottari Dasha</span>
                        <HelpCircle size={18} className="text-[#625E53]" />
                      </div>

                      {/* Maha Dasha Cycle info layout */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-end">
                          <div>
                            <span className="text-[10px] text-[#625E53] font-bold tracking-widest block mb-0.5 uppercase">Maha Dasha</span>
                            <span className="text-[14px] font-bold text-[#1C1B1B]">
                              {dashaData?.mahaDasha?.lord || 'Jupiter'} ({dashaData?.mahaDasha?.lordSanskrit || 'Guru'})
                            </span>
                          </div>
                          <span className="text-[11px] text-[#625E53]">{dashaData?.mahaDasha?.startYear || 2010} - {dashaData?.mahaDasha?.endYear || 2026}</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#E5E2E1] rounded-full overflow-hidden">
                          <div className="h-full bg-[#C9A84C] rounded-full" style={{ width: `${dashaData?.mahaDasha?.percentage || 85}%` }} />
                        </div>
                      </div>

                      {/* Antar Dasha */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-end">
                          <div>
                            <span className="text-[10px] text-[#625E53] font-bold tracking-widest block mb-0.5 uppercase">Antar Dasha</span>
                            <span className="text-[14px] font-bold text-[#1C1B1B]">
                              {dashaData?.antarDasha?.lord || 'Venus'} ({dashaData?.antarDasha?.lordSanskrit || 'Shukra'})
                            </span>
                          </div>
                          <span className="text-[11px] text-[#625E53]">Ends {dashaData?.antarDasha?.endYearText || 'Nov 2024'}</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#E5E2E1] rounded-full overflow-hidden">
                          <div className="h-full bg-[#D0B0FF] rounded-full" style={{ width: `${dashaData?.antarDasha?.percentage || 60}%` }} />
                        </div>
                      </div>

                      <button className="w-full text-center py-2 border-[0.5px] border-[#C9A84C] rounded-lg text-[10px] text-[#C9A84C] font-bold tracking-widest uppercase mt-2">
                        View Full Timeline
                      </button>
                    </div>

                  </div>
                )}

                {/* 4. PROFILE SCREEN VIEW */}
                {activeTab === 'profile' && (
                  <div className="p-4 space-y-5">
                    
                    {/* User Profile summary avatar */}
                    <div className="flex flex-col items-center text-center space-y-2 mt-2">
                      <div className="w-16 h-16 rounded-full bg-[#C9A84C] text-white flex items-center justify-center font-serif text-2xl font-bold border border-[#EBEBEB] shadow-2xs">
                        {birthDetails.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="space-y-0.5">
                        <h3 className="text-xl font-serif font-bold text-[#1C1B1B]">{birthDetails.name}</h3>
                        <p className="text-xs text-[#4D4637]">
                          Born {new Date(birthDetails.dob).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })} <span className="opacity-40">•</span> {birthDetails.city}
                        </p>
                      </div>
                    </div>

                    {/* Cosmic Blueprint placements card bento overview */}
                    <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="font-serif text-[17px] font-bold">Cosmic Blueprint</h4>
                        <Star size={14} className="text-[#C9A84C]" />
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-[#FAFAF8] rounded-xl border-[0.5px] p-2.5 flex flex-col items-center justify-center text-center">
                          <span className="text-2xl mb-1 text-[#755B00]">♒</span>
                          <span className="text-[10px] font-semibold text-[#4D4637] uppercase tracking-wider mb-0.5">Sun</span>
                          <span className="text-xs font-bold text-[#1C1B1B]">Aquarius</span>
                        </div>
                        <div className="bg-[#FAFAF8] rounded-xl border-[0.5px] p-2.5 flex flex-col items-center justify-center text-center">
                          <span className="text-2xl mb-1 text-[#6D5098]">♌</span>
                          <span className="text-[10px] font-semibold text-[#4D4637] uppercase tracking-wider mb-0.5">Moon</span>
                          <span className="text-xs font-bold text-[#1C1B1B]">Leo</span>
                        </div>
                        <div className="bg-[#FAFAF8] rounded-xl border-[0.5px] p-2.5 flex flex-col items-center justify-center text-center">
                          <span className="text-2xl mb-1 text-[#625E53]">♏</span>
                          <span className="text-[10px] font-semibold text-[#4D4637] uppercase tracking-wider mb-0.5">Asc</span>
                          <span className="text-xs font-bold text-[#270550]">Scorpio</span>
                        </div>
                      </div>
                    </div>

                    {/* Active Dasha panel details */}
                    <div className="bg-[#755B00]/5 border border-[#EBEBEB] rounded-2xl p-4 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-white border border-[#EBEBEB] flex items-center justify-center text-[#755B00] shadow-2xs shrink-0">
                        <Infinity size={22} />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between items-end">
                          <span className="text-[10px] font-bold text-[#755B00] uppercase tracking-wider">Active Mahadasha</span>
                          <span className="text-xs font-medium text-[#4D4637]">{dashaData?.mahaDasha?.lord || 'Jupiter'}</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#E5E2E1] rounded-full overflow-hidden">
                          <div className="h-full bg-[#755B00] rounded-full" style={{ width: '65%' }} />
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>Ends {dashaData?.mahaDasha?.endYear || 2029}</span>
                          <span className="font-semibold">65% Progressed</span>
                        </div>
                      </div>
                    </div>

                    {/* Saved details items list */}
                    <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                      <h4 className="font-serif text-[17px] font-bold">Birth Information</h4>
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <Calendar size={18} className="text-[#7E7665]" />
                          <div>
                            <span className="text-[10px] font-bold text-[#4D4637] uppercase tracking-wide">Date of Birth</span>
                            <span className="block text-sm font-medium text-[#1C1B1B]">
                              {new Date(birthDetails.dob).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Clock size={18} className="text-[#7E7665]" />
                          <div>
                            <span className="text-[10px] font-bold text-[#4D4637] uppercase tracking-wide">Time of Birth</span>
                            <span className="block text-sm font-medium text-[#1C1B1B]">{birthDetails.tob} IST</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <MapPin size={18} className="text-[#7E7665]" />
                          <div>
                            <span className="text-[10px] font-bold text-[#4D4637] uppercase tracking-wide">Birth Location</span>
                            <span className="block text-sm font-medium text-[#1C1B1B]">{birthDetails.city}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Globe size={18} className="text-[#7E7665]" />
                          <div>
                            <span className="text-[10px] font-bold text-[#4D4637] uppercase tracking-wide">Global Coordinates</span>
                            <span className="block text-sm font-medium text-[#1C1B1B]">20°03'N, 78°57'E</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action button rows */}
                    <div className="space-y-2 pt-2">
                      <button
                        onClick={() => resetAll()}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-full border border-[#C9A84C] text-[#755B00] text-xs font-bold tracking-widest uppercase hover:bg-[#C9A84C]/5 transition-colors"
                      >
                        <Edit3 size={15} />
                        EDIT BIRTH DETAILS
                      </button>
                      <button className="w-full flex items-center justify-center gap-2 py-3 rounded-full border border-[#6D5098] text-[#6D5098] text-xs font-bold tracking-widest uppercase hover:bg-[#6D5098]/5 transition-all">
                        <Share2 size={15} />
                        SHARE MY COSMIC BLUEPRINT
                      </button>
                    </div>

                  </div>
                )}

              </div>

              {/* Dynamic Bottom Navigation Bar inside phone Casing */}
              <div className="h-18 border-t border-[#EBEBEB] bg-white flex justify-around items-center px-4 py-2 shrink-0 select-none z-10 bottom-nav">
                
                {/* 1. HOME tab */}
                <button
                  onClick={() => setActiveTab('home')}
                  className={`flex flex-col items-center gap-0.5 justify-center transition-all ${activeTab === 'home' ? 'text-[#755B00] font-bold scale-102' : 'text-[#625E53] hover:text-[#755B00]'}`}
                >
                  <Sparkles size={18} className={activeTab === 'home' ? 'text-[#C9A84C]' : ''} />
                  <span className="text-[9px] uppercase tracking-wider">Home</span>
                </button>

                {/* 2. CHAT tab */}
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex flex-col items-center gap-0.5 justify-center transition-all ${activeTab === 'chat' ? 'text-[#755B00] font-bold scale-102' : 'text-[#625E53] hover:text-[#755B00]'}`}
                >
                  <MessageCircle size={18} className={activeTab === 'chat' ? 'text-[#C9A84C]' : ''} />
                  <span className="text-[9px] uppercase tracking-wider">Chat</span>
                </button>

                {/* 3. KUNDALI tab */}
                <button
                  onClick={() => setActiveTab('kundali')}
                  className={`flex flex-col items-center gap-0.5 justify-center transition-all ${activeTab === 'kundali' ? 'text-[#755B00] font-bold scale-102' : 'text-[#625E53] hover:text-[#755B00]'}`}
                >
                  <BarChart2 size={18} className={activeTab === 'kundali' ? 'text-[#C9A84C]' : ''} />
                  <span className="text-[9px] uppercase tracking-wider">Kundali</span>
                </button>

                {/* 4. PROFILE tab */}
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`flex flex-col items-center gap-0.5 justify-center transition-all ${activeTab === 'profile' ? 'text-[#755B00] font-bold scale-102' : 'text-[#625E53] hover:text-[#755B00]'}`}
                >
                  <User size={18} className={activeTab === 'profile' ? 'text-[#C9A84C]' : ''} />
                  <span className="text-[9px] uppercase tracking-wider">Profile</span>
                </button>

              </div>

            </div>
          )}

        </div>

        {/* Home gesture dynamic phone bar button wrapper */}
        <div className="absolute bottom-1 left-0 right-0 h-4 bg-transparent flex justify-center items-center pointer-events-none z-10 select-none">
          <div className="w-32 h-1 bg-[#313030] rounded-full" />
        </div>

      </div>

      <p className="text-xs text-[#7E7665] mt-6 text-center max-w-sm">
        Connect phone to a live internet to stream readings with the Guru Jyotish persona via llama-3.3-70b-versatile.
      </p>

    </div>
  );
}
