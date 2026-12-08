import { showLabAndTelemetryLinks } from "../lib/siteFeatures";
import { motion } from "motion/react";
import { Instagram, ShoppingCart } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLiquidGlass } from "../hooks/useLiquidGlass";
import { getAssetUrl } from "../utils/cdn";
import {
  DAY_MS,
  RACE_SCHEDULE,
  RACE_START,
  SEASON_YEAR,
  getPreviewPhase,
  getRacePhase,
  type RacePhase,
} from "../lib/raceSchedule";

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isInitialized, setIsInitialized] = useState(false);
  const [phase, setPhase] = useState<RacePhase>({ kind: "countdown" });

  useEffect(() => {
    const preview = getPreviewPhase(window.location.search);
    if (preview) {
      setPhase(preview);
      setIsInitialized(true);
      return;
    }

    const tick = () => {
      const now = new Date();
      const next = getRacePhase(now);
      if (next.kind === "countdown") {
        const difference = RACE_START.getTime() - now.getTime();
        setTimeLeft({
          days: Math.floor(difference / DAY_MS),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
      // 只在阶段/天数变化时更新，避免每秒无意义重渲染
      setPhase((prev) =>
        prev.kind === next.kind &&
        (prev.kind !== "race" || next.kind !== "race" || prev.day === next.day)
          ? prev
          : next,
      );
      setIsInitialized(true);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  // 比赛中 / 赛后面板显示的内容
  const statusBadgeTop = phase.kind === "race" ? "RACE" : "SEASON";
  const statusBadgeMain = phase.kind === "race" ? `DAY${phase.day}` : String(SEASON_YEAR);
  const statusLabel =
    phase.kind === "race"
      ? RACE_SCHEDULE[phase.day]
      : { zh: "赛季圆满结束", en: "Season Complete · See You Next Year" };
  const bannerText =
    phase.kind === "countdown" ? "NEXT RACE START IN"
    : phase.kind === "race" ? "RACE IN PROGRESS"
    : "SEASON FINISHED";

  const instagramRef = useRef<HTMLAnchorElement>(null);
  const douyinRef = useRef<HTMLAnchorElement>(null);
  const wechatRef = useRef<HTMLAnchorElement>(null);
  const storeRef = useRef<HTMLAnchorElement>(null);
  useLiquidGlass(instagramRef, "control");
  useLiquidGlass(douyinRef, "control");
  useLiquidGlass(wechatRef, "control");
  useLiquidGlass(storeRef, "control");

  const formatNumber = (num: number) => num.toString().padStart(2, "0");

  return (
    <section
      id="home"
      className="hero-section relative w-full min-h-screen flex md:items-center items-start pt-20 md:pt-24 pb-24 md:py-24 overflow-hidden bg-aurora-black"
    >
      {/* Background Image with Lightened Overlay */}
      <div className="absolute inset-0 z-0">
        {/* Desktop Image */}
        <img
          src={getAssetUrl("/images/hero/hero-desktop.webp")}
          alt="AURORA Racing Car"
          width="1920"
          height="1080"
          fetchPriority="high"
          decoding="async"
          className="hidden md:block w-full h-full object-cover opacity-100 md:scale-125 lg:scale-100 md:origin-[85%_70%] lg:origin-center"
          referrerPolicy="no-referrer"
        />
        {/* Mobile Image */}
        <img
          src={getAssetUrl("/images/hero/hero-mobile-20261031.webp")}
          alt="AURORA Racing Car (Mobile)"
          width="941"
          height="1672"
          fetchPriority="high"
          decoding="async"
          className="block md:hidden w-full h-full object-cover object-center opacity-100"
          referrerPolicy="no-referrer"
        />

        {/* Speed streaks */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Speed Streaks (Moving lines to convey motion) */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={`streak-${i}`}
              initial={{ x: "-100vw", opacity: 0 }}
              animate={{ x: "100vw", opacity: [0, 1, 0] }}
              transition={{
                duration: 1.5 + (i % 3) * 0.5,
                repeat: Infinity,
                ease: "linear",
                delay: i * 0.4,
              }}
              className="absolute h-[1px] md:h-[2px] bg-gradient-to-r from-transparent via-[#a5d6a7] to-transparent w-64 md:w-96 mix-blend-screen"
              style={{
                top: `${20 + i * 12}%`,
                filter: "drop-shadow(0 0 8px rgba(165,214,167,0.8))",
              }}
            />
          ))}

        </div>
        <div className="hero-bottom-fade" aria-hidden="true" />
      </div>

      {/* Content */}
      <div className="hero-content relative z-10 w-full max-w-[1800px] mx-auto px-4 md:px-12 flex flex-col items-start mt-2 md:mt-8">
        {/* Mobile: School Name (Above title) */}
        <motion.p
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.05 }}
          className="hero-mobile-school md:hidden text-[13px] text-[#4a4a4a] tracking-[0.15em] font-sans font-medium uppercase mb-2 italic px-1"
        >
          Shenzhen Technology University
        </motion.p>

        <motion.h1
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.08 }}
          className="hero-mobile-heading font-display text-4xl sm:text-5xl md:text-[100px] leading-[0.9] font-black uppercase mb-3 md:mb-4 flex flex-col italic md:px-0 px-1"
        >
          {/* Desktop Title Structure */}
          <div className="hidden md:flex items-end gap-6 text-[100%]">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#1E096A] via-[#3C1088] to-[#6722C1]">
              AURORA
            </span>
            <span className="flex gap-3 mb-8">
              <span className="w-16 h-4 bg-[#1E096A] skew-x-[-20deg]"></span>
              <span className="w-5 h-4 bg-[#6722C1] skew-x-[-20deg]"></span>
              <span className="w-5 h-4 bg-[#177A45] skew-x-[-20deg]"></span>
              <span className="w-10 h-4 bg-[#2CF06D] skew-x-[-20deg]"></span>
            </span>
          </div>
          <span className="hidden md:block text-[#151515]">RACING</span>

          {/* Mobile Title Structure */}
          <div className="md:hidden flex flex-col gap-0 tracking-tight">
            <span className="hero-mobile-title bg-clip-text text-transparent bg-gradient-to-r from-[#1E096A] via-[#3C1088] to-[#6722C1] text-[64px] leading-[0.95]">
              AURORA
            </span>
            <span className="hero-mobile-title text-[#151515] text-[64px] leading-[0.9] -mt-1">
              RACING
            </span>
            <span className="hero-mobile-stripes flex gap-2 mt-3 mb-2">
              <span className="w-10 h-2 bg-[#1E096A] skew-x-[-20deg]"></span>
              <span className="w-4 h-2 bg-[#6722C1] skew-x-[-20deg]"></span>
              <span className="w-4 h-2 bg-[#177A45] skew-x-[-20deg]"></span>
              <span className="w-8 h-2 bg-[#2CF06D] skew-x-[-20deg]"></span>
            </span>
          </div>
        </motion.h1>

        {/* Desktop: Subtitles */}
        <motion.p
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.15 }}
          className="hidden md:block text-xl font-medium text-gray-700 tracking-[0.15em] uppercase max-w-lg mb-8 italic leading-tight"
        >
          Pushing the limits of electric performance
          <br />
          <span className="text-sm text-gray-500 mt-2 block tracking-widest font-sans font-bold">
            From Shenzhen Technology University
          </span>
        </motion.p>

        {/* Mobile: Subtitles */}
        <motion.p
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.15 }}
          className="hero-mobile-subtitle md:hidden text-[10px] font-medium text-[#4a4a4a] tracking-[0.08em] uppercase mb-4 italic leading-snug px-1"
        >
          Pushing the limits of electric performance
        </motion.p>

        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
          className="hero-mobile-countdown-wrap relative -mt-0.5"
        >
          <div className="relative z-10 w-fit -ml-4 -mt-2 hidden md:block">
            {/* Cyberpunk Style Countdown Panels */}
            <div className="hero-countdown flex flex-col gap-2">
              
              {/* Top Banner (Dark) */}
              <div className="relative flex h-14 md:h-[60px] w-fit">
                {/* Background Shadow */}
                <div className="absolute inset-0 bg-green-400/10 blur-[20px] rounded-full"></div>
                
                {/* Skewed Container */}
                <div className="relative flex bg-[#111116] skew-x-[-20deg] border border-white/5 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
                  
                  {/* Left Red & Purple Accents */}
                  <div className="absolute left-[-2px] inset-y-0 w-[4px] bg-[#2CF06D] shadow-[0_0_12px_#2CF06D]"></div>
                  <div className="absolute left-[-2px] bottom-[-2px] w-8 h-[3px] bg-[#2CF06D] shadow-[0_0_8px_#2CF06D]"></div>
                  <div className="absolute left-6 bottom-[-2px] w-1/3 h-[2px] bg-[#9922EE] shadow-[0_0_10px_#9922EE]"></div>
                  
                  {/* Left Top subtle accent */}
                  <div className="absolute top-2 left-6 flex gap-1 opacity-80 skew-x-[20deg]">
                    <div className="w-2 h-[2px] bg-[#2CF06D] skew-x-[-20deg]"></div>
                    <div className="w-2 h-[2px] bg-[#2CF06D] skew-x-[-20deg]"></div>
                  </div>

                  {/* Left Content */}
                  <div className="px-5 md:px-8 flex items-center justify-center relative">
                    <div className="skew-x-[20deg] flex items-center gap-3">
                      <div className="w-3.5 h-3.5 md:w-4 md:h-4 rounded-full border-[2px] border-[#2CF06D] bg-transparent flex items-center justify-center relative shadow-[0_0_8px_#2CF06D]">
                         <div className="w-1.5 h-1.5 rounded-full bg-[#2CF06D]"></div>
                      </div>
                      <span className="text-gray-100 font-display font-medium tracking-[0.2em] text-[10px] md:text-[13px] uppercase italic drop-shadow-md">
                        {bannerText}
                      </span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="w-[2px] bg-gradient-to-t from-[#9922EE] to-transparent bg-[#9922EE] shadow-[0_0_10px_#9922EE] h-[130%] -my-1 origin-bottom rotate-[20deg]"></div>

                  {/* Right Content */}
                  <div className="px-6 md:px-12 pr-12 md:pr-16 flex items-center justify-center relative">
                    {/* Top right red accent line & tick marks */}
                    <div className="absolute top-[-2px] right-0 w-2/3 h-[3px] bg-[#2CF06D] shadow-[0_0_10px_#2CF06D]"></div>
                    <div className="absolute top-[-2px] right-[-2px] w-[3px] h-6 bg-[#2CF06D] shadow-[0_0_10px_#2CF06D]"></div>
                    <div className="absolute top-[8px] right-5 flex gap-1 skew-x-[20deg]">
                      <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px]"></div>
                      <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px]"></div>
                      <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px]"></div>
                    </div>
                    {/* Bottom right purple edge */}
                    <div className="absolute bottom-[-2px] right-4 w-1/3 h-[2px] bg-[#9922EE] shadow-[0_0_10px_#9922EE]"></div>

                    <div className="skew-x-[20deg] flex flex-col items-start pt-1 ml-4">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-display font-black tracking-widest text-lg md:text-[22px] italic leading-none drop-shadow-[0_0_5px_rgba(255,255,255,0.4)]">
                          合肥
                        </span>
                        <span className="text-base md:text-lg" role="img" aria-label="China Flag">🇨🇳</span>
                      </div>
                      <span className="text-[#2CF06D] font-sans font-bold tracking-[0.25em] text-[10px] md:text-sm uppercase italic drop-shadow-[0_0_5px_rgba(44,240,109,0.6)] mt-0.5">
                        FSC
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Banner (Light) */}
              <div className="relative mt-2 drop-shadow-[0_15px_25px_rgba(0,0,0,0.2)] h-[90px] md:h-[110px] flex w-fit">
                <div className="absolute inset-0 bg-white/20 blur-[30px]"></div>
                
                <div className="relative flex bg-[#f5f6f8] skew-x-[-20deg] border border-gray-200">
                  
                  {/* Top left red corner block */}
                  <div className="absolute top-[-2px] left-8 w-16 h-[3px] bg-[#2CF06D] shadow-[0_0_10px_#2CF06D]"></div>
                  <div className="absolute top-[-2px] left-[-2px] w-[3px] h-12 bg-[#2CF06D] shadow-[0_0_10px_#2CF06D]"></div>
                  
                  {/* Left bottom purple edge */}
                  <div className="absolute left-[-2px] bottom-2 w-[2px] h-1/2 bg-[#9922EE] shadow-[0_0_8px_#9922EE]"></div>

                  {/* Decorative faint slots/lines top */}
                  <div className="absolute top-2 left-6 flex gap-1 skew-x-[20deg] opacity-70">
                      <div className="w-2 h-1 bg-[#2CF06D] skew-x-[-20deg]"></div>
                      <div className="w-2 h-1 bg-[#2CF06D] skew-x-[-20deg]"></div>
                      <div className="w-2 h-1 bg-[#2CF06D] skew-x-[-20deg]"></div>
                  </div>

                  {/* Decorative faint lines middle top/bottom */}
                  <div className="absolute top-[8px] right-[40%] flex gap-[3px] opacity-20 skew-x-[20deg]">
                      <div className="w-1 h-0.5 bg-black skew-x-[-20deg]"></div>
                      <div className="w-3 h-0.5 bg-black skew-x-[-20deg]"></div>
                      <div className="w-1 h-0.5 bg-black skew-x-[-20deg]"></div>
                  </div>
                  <div className="absolute bottom-[8px] left-[30%] flex gap-[3px] opacity-20 skew-x-[20deg]">
                      <div className="w-3 h-0.5 bg-black skew-x-[-20deg]"></div>
                      <div className="w-1 h-0.5 bg-black skew-x-[-20deg]"></div>
                      <div className="w-1 h-0.5 bg-black skew-x-[-20deg]"></div>
                  </div>
                  
                  {/* Bottom right red corner block */}
                  <div className="absolute bottom-[-2px] right-2 w-32 h-[3px] bg-[#2CF06D] shadow-[0_0_12px_rgba(44,240,109,0.8)]"></div>
                  <div className="absolute bottom-[-2px] right-[-2px] w-[3px] h-10 bg-[#2CF06D] shadow-[0_0_12px_rgba(44,240,109,0.8)]"></div>
                  <div className="absolute top-[10px] right-10 flex gap-1 skew-x-[20deg] opacity-80">
                      <div className="w-2 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px]"></div>
                      <div className="w-2 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px]"></div>
                      <div className="w-2 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px]"></div>
                  </div>

                  {/* Content (Timers / Race Day) */}
                  <div className="skew-x-[20deg] flex items-center justify-center px-10 md:px-14">
                    <div className={`flex items-center justify-center transition-opacity duration-300 ${isInitialized ? 'opacity-100' : 'opacity-0'}`}>

                      {phase.kind === "countdown" ? (
                        /* ── Pre-race countdown ── */
                        <div className="flex items-center gap-6 md:gap-10 font-display">
                          {/* Days */}
                          <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                            <span className="text-[38px] md:text-[58px] font-black leading-none text-[#151522] italic -tracking-wider drop-shadow-sm">
                              {formatNumber(timeLeft.days)}
                            </span>
                            <span className="text-[9px] md:text-[11px] font-bold text-gray-500 mt-2 uppercase tracking-[0.2em] font-sans">DD</span>
                          </div>
                          <div className="flex flex-col gap-2 items-center justify-center -mt-6">
                            <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px] shadow-[0_0_5px_rgba(44,240,109,0.4)]"></div>
                            <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px] shadow-[0_0_5px_rgba(44,240,109,0.4)]"></div>
                          </div>
                          {/* Hours */}
                          <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                            <span className="text-[38px] md:text-[58px] font-black leading-none text-[#151522] italic -tracking-wider drop-shadow-sm">
                              {formatNumber(timeLeft.hours)}
                            </span>
                            <span className="text-[9px] md:text-[11px] font-bold text-gray-500 mt-2 uppercase tracking-[0.2em] font-sans">HH</span>
                          </div>
                          <div className="flex flex-col gap-2 items-center justify-center -mt-6">
                            <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px] shadow-[0_0_5px_rgba(44,240,109,0.4)]"></div>
                            <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px] shadow-[0_0_5px_rgba(44,240,109,0.4)]"></div>
                          </div>
                          {/* Minutes */}
                          <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                            <span className="text-[38px] md:text-[58px] font-black leading-none text-[#151522] italic -tracking-wider drop-shadow-sm">
                              {formatNumber(timeLeft.minutes)}
                            </span>
                            <span className="text-[9px] md:text-[11px] font-bold text-gray-500 mt-2 uppercase tracking-[0.2em] font-sans">MM</span>
                          </div>
                          <div className="flex flex-col gap-2 items-center justify-center -mt-6">
                            <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px] shadow-[0_0_5px_rgba(44,240,109,0.4)]"></div>
                            <div className="w-1.5 h-1.5 bg-[#2CF06D] skew-x-[-20deg] rounded-[1px] shadow-[0_0_5px_rgba(44,240,109,0.4)]"></div>
                          </div>
                          {/* Seconds */}
                          <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                            <span className="text-[38px] md:text-[58px] font-black leading-none text-[#151522] italic -tracking-wider drop-shadow-sm">
                              {formatNumber(timeLeft.seconds)}
                            </span>
                            <span className="text-[9px] md:text-[11px] font-bold text-gray-500 mt-2 uppercase tracking-[0.2em] font-sans">SS</span>
                          </div>
                        </div>
                      ) : (
                        /* ── Race-day display ── */
                        <div className="flex items-center gap-5 md:gap-8 font-display py-1">
                          {/* DAY N badge */}
                          <div className="flex flex-col items-center">
                            <span className="text-[11px] md:text-[13px] font-bold text-gray-400 uppercase tracking-[0.25em] font-sans leading-none mb-1">
                              {statusBadgeTop}
                            </span>
                            <span className="text-[42px] md:text-[62px] font-black leading-none text-[#151522] italic -tracking-wider drop-shadow-sm">
                              {statusBadgeMain}
                            </span>
                          </div>

                          {/* Vertical divider */}
                          <div className="w-[2px] h-12 md:h-16 bg-gradient-to-b from-[#2CF06D] to-[#9922EE] shadow-[0_0_8px_rgba(44,240,109,0.5)]"></div>

                          {/* Event label */}
                          <div className="flex flex-col items-start gap-1 max-w-[200px] md:max-w-[260px]">
                            <span className="text-[#151522] font-display font-black italic text-[15px] md:text-[20px] leading-tight -tracking-wide">
                              {statusLabel.zh}
                            </span>
                            <span className="text-gray-500 font-sans font-semibold text-[9px] md:text-[11px] uppercase tracking-[0.18em] leading-snug">
                              {statusLabel.en}
                            </span>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile countdown / race-day panel */}
          <div className="md:hidden relative z-10 w-fit -mt-2 cd-mob origin-top-left">
            <div className={`bg-white/95 backdrop-blur-xl text-aurora-black px-4 py-3 shadow-[0_10px_30px_rgba(30,9,106,0.15)] rounded-xl border-t border-r border-b border-white/40 overflow-hidden relative skew-x-[-10deg] max-w-fit mt-2 transition-opacity duration-300 ${isInitialized ? 'opacity-100' : 'opacity-0'}`}>
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[#2CF06D] to-[#9922EE]"></div>

              <div className="flex items-center gap-2 mb-2 mt-0.5 px-1 skew-x-[10deg]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#9922EE]"></span>
                </span>
                <span className="text-sm font-sans font-black tracking-wider text-[#9922EE] uppercase">合肥FSC</span>
              </div>

              {phase.kind === "countdown" ? (
                /* ── Mobile pre-race countdown ── */
                <div className="flex items-center gap-3 font-display skew-x-[10deg] px-1">
                  <div className="flex flex-col items-center min-w-[32px]">
                    <span className="text-2xl font-black leading-none text-[#151522] italic -tracking-wide">{formatNumber(timeLeft.days)}</span>
                    <span className="text-[8px] font-bold text-gray-500 mt-1 uppercase tracking-widest font-sans">DD</span>
                  </div>
                  <div className="flex flex-col gap-1 items-center justify-center -mt-2">
                    <div className="w-1 h-1 bg-[#9922EE] skew-x-[-10deg]"></div>
                    <div className="w-1 h-1 bg-[#9922EE] skew-x-[-10deg]"></div>
                  </div>
                  <div className="flex flex-col items-center min-w-[32px]">
                    <span className="text-2xl font-black leading-none text-[#151522] italic -tracking-wide">{formatNumber(timeLeft.hours)}</span>
                    <span className="text-[8px] font-bold text-gray-500 mt-1 uppercase tracking-widest font-sans">HH</span>
                  </div>
                  <div className="flex flex-col gap-1 items-center justify-center -mt-2">
                    <div className="w-1 h-1 bg-[#9922EE] skew-x-[-10deg]"></div>
                    <div className="w-1 h-1 bg-[#9922EE] skew-x-[-10deg]"></div>
                  </div>
                  <div className="flex flex-col items-center min-w-[32px]">
                    <span className="text-2xl font-black leading-none text-[#151522] italic -tracking-wide">{formatNumber(timeLeft.minutes)}</span>
                    <span className="text-[8px] font-bold text-gray-500 mt-1 uppercase tracking-widest font-sans">MM</span>
                  </div>
                  <div className="flex flex-col gap-1 items-center justify-center -mt-2">
                    <div className="w-1 h-1 bg-[#9922EE] skew-x-[-10deg]"></div>
                    <div className="w-1 h-1 bg-[#9922EE] skew-x-[-10deg]"></div>
                  </div>
                  <div className="flex flex-col items-center min-w-[32px]">
                    <span className="text-2xl font-black leading-none text-[#151522] italic -tracking-wide">{formatNumber(timeLeft.seconds)}</span>
                    <span className="text-[8px] font-bold text-gray-500 mt-1 uppercase tracking-widest font-sans">SS</span>
                  </div>
                </div>
              ) : (
                /* ── Mobile race-day display ── */
                <div className="flex items-center gap-3 skew-x-[10deg] px-1">
                  <div className="flex flex-col items-end">
                    <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest font-sans leading-none mb-0.5">
                      {statusBadgeTop}
                    </span>
                    <span className="text-[28px] font-black leading-none text-[#151522] italic -tracking-wide font-display">
                      {statusBadgeMain}
                    </span>
                  </div>
                  <div className="w-[2px] h-9 bg-gradient-to-b from-[#2CF06D] to-[#9922EE]"></div>
                  <div className="flex flex-col gap-0.5 max-w-[160px]">
                    <span className="text-[13px] font-black italic leading-tight text-[#151522] font-display">
                      {statusLabel.zh}
                    </span>
                    <span className="text-[8px] font-semibold text-gray-400 uppercase tracking-[0.12em] leading-snug font-sans">
                      {statusLabel.en}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Info Bar & Social Media Links */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        className="hero-socials absolute bottom-0 left-0 w-full px-6 md:px-24 pb-6 md:pb-8 flex items-end justify-end z-30 pointer-events-none"
      >
        {/* Social Links */}
        <div className="hidden md:flex items-center gap-3 md:gap-4 ml-4 pointer-events-auto">
          <a
            ref={instagramRef}
            href="https://www.instagram.com/_auroraracing?igsh=YW5pNW9ham85bDho&utm_source=qr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Aurora Racing on Instagram"
            className="hero-social-glass w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-aurora-white"
          >
            <Instagram size={18} className="md:w-5 md:h-5" />
          </a>
          <a
            ref={douyinRef}
            href="https://v.douyin.com/oEkcT_36nZI/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Aurora Racing on Douyin"
            className="hero-social-glass w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-aurora-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="md:w-5 md:h-5"
            >
              <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
            </svg>
          </a>
          <a 
            ref={wechatRef}
            href="https://mp.weixin.qq.com/s/8kjwtOT2J_G8X5M89j0Bbw"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Read Aurora Racing on WeChat"
            className="hero-social-glass w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-aurora-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 1024 1024"
              fill="currentColor"
              className="md:w-[22px] md:h-[22px]"
            >
              <path d="M690.1 377.4c5.9 0 11.8.2 17.6.5-24.4-128.7-158.3-227.1-319.9-227.1C209 150.8 64 271.4 64 420.2c0 81.1 43.6 154.2 111.9 203.6a21.5 21.5 0 0 1 9.1 17.6c0 2.4-.5 4.6-1.1 6.9-5.5 20.3-14.2 52.8-14.6 54.3-.7 2.6-1.7 5.2-1.7 7.9 0 5.9 4.8 10.8 10.8 10.8 2.3 0 4.2-.9 6.2-2l70.9-40.9c5.3-3.1 11-5 17.2-5 3.2 0 6.4.5 9.5 1.4 33.1 9.5 68.8 14.8 105.7 14.8 6 0 11.9-.1 17.8-.4-7.1-21-10.9-43.1-10.9-66 0-135.8 132.2-245.8 295.3-245.8zm-194.3-86.5c23.8 0 43.2 19.3 43.2 43.1s-19.3 43.1-43.2 43.1c-23.8 0-43.2-19.3-43.2-43.1s19.4-43.1 43.2-43.1zm-215.9 86.2c-23.8 0-43.2-19.3-43.2-43.1s19.3-43.1 43.2-43.1 43.2 19.3 43.2 43.1-19.4 43.1-43.2 43.1zm586.8 415.6c56.9-41.2 93.2-102 93.2-169.7 0-124-120.8-224.5-269.9-224.5-149 0-269.9 100.5-269.9 224.5S540.9 847.5 690 847.5c30.8 0 60.6-4.4 88.1-12.3 2.6-.8 5.2-1.2 7.9-1.2 5.2 0 9.9 1.6 14.3 4.1l59.1 34c1.7 1 3.3 1.7 5.2 1.7a9 9 0 0 0 6.4-2.6 9 9 0 0 0 2.6-6.4c0-2.2-.9-4.4-1.4-6.6-.3-1.2-7.6-28.3-12.2-45.3-.5-1.9-.9-3.8-.9-5.7.1-5.9 3.1-11.2 7.6-14.5zM600.2 587.2c-19.9 0-36-16.1-36-35.9 0-19.8 16.1-35.9 36-35.9s36 16.1 36 35.9c0 19.8-16.2 35.9-36 35.9zm179.9 0c-19.9 0-36-16.1-36-35.9 0-19.8 16.1-35.9 36-35.9s36 16.1 36 35.9a36.08 36.08 0 0 1-36 35.9z" />
            </svg>
          </a>

          {showLabAndTelemetryLinks && (
          <a
            ref={storeRef}
            href="https://lab.aurora-racing.com/"
            aria-label="Visit Aurora Racing Lab"
            className="hero-social-glass w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-aurora-white"
          >
            <ShoppingCart size={18} className="md:w-5 md:h-5" />
          </a>
          )}
        </div>
      </motion.div>
    </section>
  );
}
