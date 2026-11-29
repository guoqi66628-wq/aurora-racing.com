import { getAssetUrl } from "../utils/cdn";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, ChevronUp } from "lucide-react";
import SponsorshipBrochure from "./SponsorshipBrochure";

export default function Partners() {
  const [isExpanded, setIsExpanded] = useState(false);

  // Individual naming for sponsor logos to facilitate easy replacement
  const specialStrategicSponsors = [
    { src: getAssetUrl('/images/partners/strategic-1.webp'), link: null },
    { src: getAssetUrl('/images/partners/strategic-2.webp'), link: null },
    { src: getAssetUrl('/images/partners/strategic-3.webp'), link: 'https://qingxian.com/' },
    { src: getAssetUrl('/images/partners/strategic-4.webp'), link: null },
  ];
  const topSponsors = Array.from({ length: 3 }, (_, i) => getAssetUrl(`/images/partners/top-${i + 1}.webp`));
  const secondRowSponsors = Array.from({ length: 4 }, (_, i) => getAssetUrl(`/images/partners/top-rem-${i + 1}.webp`));
  const topStrategicSponsors = [...topSponsors, getAssetUrl("/images/partners/top-4.webp")];
  const expandedStrategicSponsors = [...secondRowSponsors, getAssetUrl("/images/partners/top-rem-5.webp")];
  const visibleMobileStrategicSponsors = isExpanded
    ? [...topStrategicSponsors, ...expandedStrategicSponsors]
    : topStrategicSponsors.slice(0, 3);

  const sponsorTiers = [
    {
      name: "紧密合作伙伴",
      color: "text-slate-700",
      sponsors: [
        ...Array.from({ length: 12 }, (_, i) => getAssetUrl(`/images/partners/tier1-${i + 1}.webp`)),
        getAssetUrl("/images/partners/tier1-13.webp"),
      ],
      gridClass: "grid-cols-3 sm:grid-cols-3 md:grid-cols-5 px-4 md:px-0",
    },
    {
      name: "合作伙伴",
      color: "text-slate-600",
      sponsors: Array.from({ length: 14 }, (_, i) => getAssetUrl(`/images/partners/tier2-${i + 1}.webp`)),
      gridClass: "grid-cols-3 sm:grid-cols-3 md:grid-cols-5 px-4 md:px-0",
    }
  ];

  return (
    <section
      id="partners"
      className="w-full bg-white pt-5 md:pt-24 overflow-clip relative"
    >
      <div
        className="max-w-[1600px] mx-auto px-6 mb-12 text-center relative z-10"
      >
        <h2 className="font-display text-4xl md:text-5xl font-black text-[#6722C1] uppercase tracking-tighter">
          Our Sponsors
        </h2>
        <div className="w-24 h-1 bg-[#6722C1] mx-auto mt-4"></div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 relative z-10">
        <h3 className="text-lg md:text-xl font-bold tracking-widest mb-8 md:mb-10 text-center text-slate-800">
          特约战略合作伙伴
        </h3>

        {/* Special Strategic Sponsors Display */}
        {/* Mobile: 2x2 grid, Desktop: single row */}
        <div className="grid grid-cols-2 sm:flex sm:flex-row justify-center justify-items-center items-center gap-x-8 gap-y-8 sm:gap-8 md:gap-12 lg:gap-16 mb-16 w-full max-w-4xl mx-auto px-4 sm:px-0">
          {specialStrategicSponsors.map((sponsor, idx) => {
            const image = (
              <motion.img
                key={`special-sponsor-${idx}`}
                initial={{ y: 20 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                src={sponsor.src}
                alt={`Special Strategic Sponsor ${idx + 1}`}
                width="160"
                height="64"
                loading="lazy"
                decoding="async"
                className="w-[120px] sm:w-[140px] md:w-[160px] h-10 sm:h-14 md:h-16 object-contain hover:scale-110 transition-all duration-300"
                referrerPolicy="no-referrer"
              />
            );

            return sponsor.link ? (
              <a
                key={`special-sponsor-link-${idx}`}
                href={sponsor.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block"
              >
                {image}
              </a>
            ) : (
              image
            );
          })}
        </div>

        <h3 className="text-base md:text-lg font-bold tracking-widest mb-8 md:mb-10 text-center text-slate-700">
          战略合作伙伴
        </h3>

        {/* Initial Top Sponsors Display */}
        <div className="flex flex-col items-center w-full max-w-5xl mx-auto px-4 sm:px-0 mb-8">
          <div className="grid grid-cols-3 justify-items-center items-center gap-x-4 gap-y-8 w-full max-w-sm mx-auto sm:hidden">
            {visibleMobileStrategicSponsors.map((src, idx) => (
              <motion.img
                key={`mobile-strategic-sponsor-${idx}`}
                initial={{ y: 20 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 + 0.2 }}
                src={src}
                alt={`Strategic Sponsor ${idx + 1}`}
                width="160"
                height="64"
                loading="lazy"
                decoding="async"
                className={`${idx === 4 || idx === 8 ? "w-[96px] h-10" : "w-[80px] h-8"} object-contain hover:scale-110 transition-all duration-300`}
                referrerPolicy="no-referrer"
              />
            ))}
          </div>

          {/* Row 1: top-1 ~ top-4 */}
          <div className="hidden sm:flex sm:flex-row justify-center justify-items-center items-center gap-6 sm:gap-8 md:gap-16 lg:gap-24 w-full">
            {topStrategicSponsors.map((src, idx) => (
              <motion.img
                key={`top-sponsor-${idx}`}
                initial={{ y: 20 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 + 0.2 }}
                src={src}
                alt={`Top Sponsor ${idx + 1}`}
                width="160"
                height="64"
                loading="lazy"
                decoding="async"
                className="w-[80px] sm:w-[160px] h-8 sm:h-16 md:h-20 object-contain hover:scale-110 transition-all duration-300"
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
        </div>

        {/* Expanded Sponsors Panel with Jelly Effect */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: -12 }}
              animate={{ 
                opacity: 1, 
                scale: 1, 
                y: 0,
                transition: { 
                  type: "spring", 
                  bounce: 0.5, 
                  damping: 12, 
                  stiffness: 100,
                  mass: 0.8
                } 
              }}
              exit={{ 
                opacity: 0, 
                scale: 0.98, 
                y: -12,
                transition: { duration: 0.3, ease: "easeInOut" }
              }}
              className="overflow-hidden"
            >
              <div className="pb-12">
                <div className="flex flex-col gap-16 md:gap-24">
                  {/* Row 2 & Row 3: top-rem-1 ~ top-rem-5 grouped together */}
                  <div className="hidden sm:flex flex-col items-center gap-2 sm:gap-4">
                    {/* Row 2: top-rem-1 ~ top-rem-4 */}
                    <div className="grid grid-cols-2 sm:flex sm:flex-row justify-center justify-items-center items-center gap-6 sm:gap-8 md:gap-16 lg:gap-24 w-full max-w-5xl mx-auto px-4 sm:px-0">
                      {secondRowSponsors.map((src, idx) => (
                        <motion.img
                          key={`expanded-second-row-${idx}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05 + (idx * 0.05), duration: 0.4, ease: "easeOut" }}
                          src={src}
                          alt={`Second Row Sponsor ${idx + 1}`}
                          width="160"
                          height="64"
                          loading="lazy"
                          decoding="async"
                          className="w-[80px] sm:w-[160px] h-8 sm:h-16 md:h-20 object-contain hover:scale-110 transition-all duration-300"
                          referrerPolicy="no-referrer"
                        />
                      ))}
                    </div>

                    {/* Row 3: top-rem-5 */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 justify-items-center items-center gap-6 sm:gap-8 md:gap-16 lg:gap-24 w-full max-w-5xl mx-auto px-4 sm:px-0">
                      <motion.img
                        key="expanded-top-rem-5"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25, duration: 0.4, ease: "easeOut" }}
                        src={getAssetUrl("/images/partners/top-rem-5.webp")}
                        alt="Top Sponsor 5"
                        width="160"
                        height="64"
                        loading="lazy"
                        decoding="async"
                        className="w-[80px] sm:w-[160px] h-8 sm:h-16 md:h-20 object-contain hover:scale-110 transition-all duration-300 sm:translate-x-8"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {sponsorTiers.map((tier, tierIdx) => (
                    <div key={tier.name} className="flex flex-col items-center">
                      <h3 className={`text-base md:text-lg font-bold tracking-widest mb-8 md:mb-10 text-center ${tier.color}`}>
                        {tier.name}
                      </h3>
                      <div className={`grid ${tier.gridClass} justify-items-center justify-center items-center gap-6 sm:gap-10 md:gap-16 w-full max-w-6xl mx-auto`}>
                        {tier.sponsors.map((src, idx) => (
                          <motion.img
                            key={`tier-${tierIdx}-sponsor-${idx}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 + (idx * 0.05), duration: 0.4, ease: "easeOut" }}
                            src={src}
                            alt={tierIdx === 0 && idx === 12 ? "正浩 ECOFLOW" : `${tier.name} Sponsor ${idx + 1}`}
                            width="120"
                            height="56"
                            loading="lazy"
                            decoding="async"
                            className={`${tierIdx === 0 && idx === 12 ? "w-[80px] sm:w-[150px]" : "w-[60px] sm:w-[120px]"} h-5 sm:h-12 md:h-14 object-contain hover:scale-110 transition-all duration-300`}
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expand/Collapse Button */}
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex flex-col items-center gap-2 text-aurora-black/50 hover:text-aurora-purple transition-colors group"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Hide all sponsors" : "View all sponsors"}
          >
            <span className="text-sm font-bold tracking-widest uppercase">
              {isExpanded ? "Hide All Sponsors" : "View All Sponsors"}
            </span>
            <motion.div
              animate={{ y: isExpanded ? 0 : [0, 5, 0] }}
              transition={{ repeat: isExpanded ? 0 : Infinity, duration: 1.5 }}
              className="w-10 h-10 rounded-full bg-aurora-black/5 flex items-center justify-center group-hover:bg-aurora-purple/10"
            >
              {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </motion.div>
          </button>
        </div>
      </div>
      <SponsorshipBrochure />
    </section>
  );
}
