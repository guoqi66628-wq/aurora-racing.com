import { getAssetUrl } from "../utils/cdn";
import { useState, useEffect } from "react";
import Alumni from "./Alumni";

interface TeamMember {
  name: string;
  image: string;
  subgroup?: string;
  isLeader?: boolean;
  roleTitle?: string;
}

interface TeamGroup {
  name: string;
  enName: string;
  members: TeamMember[];
}

const TEAM_IMAGE_FALLBACK = getAssetUrl("/images/team/temp.webp");

export default function Team() {
  const [activeMember, setActiveMember] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [showAlumni, setShowAlumni] = useState<boolean>(() => {
    const stored = sessionStorage.getItem('selectedTeamView');
    if (stored) {
      sessionStorage.removeItem('selectedTeamView');
      return stored === 'alumni';
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(max-width: 767px)");

    const handler = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsMobile(e.matches);
    };

    handler(mq);

    const changeHandler = (event: MediaQueryListEvent) => handler(event);

    if (mq.addEventListener) mq.addEventListener("change", changeHandler);
    else mq.addListener(changeHandler);

    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", changeHandler);
      else mq.removeListener(changeHandler);
    };
  }, []);

  // Listen for team view change events from navbar
  useEffect(() => {
    const handleTeamViewChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setShowAlumni(customEvent.detail === 'alumni');
    };

    window.addEventListener('changeTeamView', handleTeamViewChange);
    return () => window.removeEventListener('changeTeamView', handleTeamViewChange);
  }, []);

  // When switching to desktop, clear any active (clicked) member so cards don't stay stuck
  useEffect(() => {
    if (!isMobile) setActiveMember(null);
  }, [isMobile]);

  const teamGroups: TeamGroup[] = [
    {
      name: "管理层",
      enName: "Management",
      members: [
        { name: "许德淋", roleTitle: "队长", image: getAssetUrl("/images/team/xu-delin.webp") },
        { name: "马晓阳", roleTitle: "底盘总监", image: getAssetUrl("/images/team/ma-xiaoyang.webp") },
        { name: "陈君灏", roleTitle: "车身总监", image: getAssetUrl("/images/team/chen-junhao.webp") },
        { name: "冯俞霖", roleTitle: "电气总监", image: getAssetUrl("/images/team/feng-yulin.webp") },
        { name: "郭祺", roleTitle: "运营总监", image: getAssetUrl("/images/team/guo-qi.webp") },
        { name: "霍文祺", roleTitle: "车队经理", image: getAssetUrl("/images/team/huo-wenqi.webp") },
        { name: "李浩然", roleTitle: "运动部长", image: getAssetUrl("/images/team/li-haoran.webp") },
      ]
    },
    {
      name: "运营部",
      enName: "Operations",
      members: [
        { name: "张城铭", roleTitle: "商业组组长", image: getAssetUrl("/images/team/zhang-chengming.webp") },
        { name: "杨梓贻", roleTitle: "商业组组员", image: getAssetUrl("/images/team/yang-ziyi.webp") },
        { name: "陶劲安", roleTitle: "运营组组员", image: getAssetUrl("/images/team/tao-jinan.webp") },
      ]
    },
    {
      name: "底盘部",
      enName: "Mechanical",
      members: [
        { name: "姜鸿元", subgroup: "悬架转向组", isLeader: true, image: getAssetUrl("/images/team/jiang-hongyuan.webp") },
        { name: "郭家旭", subgroup: "悬架转向组", image: getAssetUrl("/images/team/guo-jiaxu.webp") },
        { name: "陈冰", subgroup: "悬架转向组", image: getAssetUrl("/images/team/chen-bing.webp") },
        { name: "邹梓泓", subgroup: "悬架转向组", image: getAssetUrl("/images/team/zou-zihong.webp") },
        { name: "邱国烨", subgroup: "悬架转向组", image: getAssetUrl("/images/team/qiu-guoye.webp") },
        { name: "杨杰文", subgroup: "传动组", isLeader: true, image: getAssetUrl("/images/team/yang-jiewen.webp") },
        { name: "肖维", subgroup: "传动组", image: getAssetUrl("/images/team/xiao-wei.webp") },
        { name: "何博宇", subgroup: "传动组", image: getAssetUrl("/images/team/he-boyu.webp") },
        { name: "彭绍阳", subgroup: "制动组", isLeader: true, image: getAssetUrl("/images/team/peng-shaoyang.webp") },
        
        { name: "胡铭彦", subgroup: "动力学算法组", isLeader: true, image: getAssetUrl("/images/team/hu-mingyan.webp") },
        { name: "江泽伟", subgroup: "动力学算法组", image: getAssetUrl("/images/team/jiang-zewei.webp") },
      ]
    },
    {
      name: "车身部",
      enName: "Aerodynamics & Bodywork",
      members: [
        { name: "王振宇", subgroup: "单体壳组", isLeader: true, image: getAssetUrl("/images/team/wang-zhenyu.webp") },
        { name: "刘沂轩", subgroup: "单体壳组", image: getAssetUrl("/images/team/liu-yixuan.webp") },
        { name: "彭成君", subgroup: "空套组", isLeader: true, image: getAssetUrl("/images/team/peng-chengjun.webp") },
        { name: "杨贯弘", subgroup: "空套组", image: getAssetUrl("/images/team/yang-guanhong.webp") },
        { name: "徐瀚文", subgroup: "空套组", image: getAssetUrl("/images/team/xu-hanwen.webp") },
        { name: "黎梓浩", subgroup: "空套组", image: getAssetUrl("/images/team/li-zihao.webp") },

      ]
    },
    {
      name: "电气部",
      enName: "Electrical",
      members: [
        { name: "黄熙文", subgroup: "电池组", isLeader: true, image: getAssetUrl("/images/team/huang-xiwen.webp") },
        { name: "赵耀豪", subgroup: "电池组", image: getAssetUrl("/images/team/zhao-yaohao.webp") },
        { name: "曾潮锋", subgroup: "电池组", image: getAssetUrl("/images/team/zeng-chaofeng.webp") },
        { name: "陈天柚", subgroup: "电池组", image: getAssetUrl("/images/team/chen-tianyou.webp") },
        { name: "杨辉利", subgroup: "电池组", image: getAssetUrl("/images/team/yang-huili.webp") },
        { name: "李魏朝阳", subgroup: "电子系统组", image: getAssetUrl("/images/team/li-weizhaoyang.webp") },
        { name: "连梓键", subgroup: "电子系统组", image: getAssetUrl("/images/team/lian-zijian.webp") },
        { name: "邱贤辉", subgroup: "电机组", isLeader: true, image: getAssetUrl("/images/team/qiu-xianhui.webp") },
      ]
    }
  ];

  // If showing Alumni, render the Alumni component instead
  useEffect(() => {
    if (showAlumni) return;
    const cards = document.querySelectorAll<HTMLElement>("#team [data-team-reveal]");
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const card = entry.target as HTMLElement;
        observer.unobserve(card);
        card.animate([{ opacity: 0, transform: "translateY(48px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 850, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" });
      });
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });
    cards.forEach((card) => { card.style.opacity = "0"; observer.observe(card); });
    return () => observer.disconnect();
  }, [showAlumni]);

  if (showAlumni) {
    return <Alumni onBack={() => setShowAlumni(false)} />;
  }

  return (
    <section
      id="team"
      className="w-full relative bg-white pt-12 pb-28 md:py-24 pl-4 pr-4 md:pl-20 md:pr-20"
    >
      {/* Removed background grid and glow for a cleaner white background */}

      <div className="relative z-10 max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="text-center mb-10 md:mb-32">
          <h2 className="font-display text-4xl md:text-5xl font-black text-[#6722C1] uppercase tracking-tighter break-words">
            MEET THE TEAM-2026
          </h2>
          <div className="w-24 h-1 bg-[#6722C1] mx-auto mt-4"></div>
        </div>

        {/* Groups */}
        <div className="flex flex-col gap-20">
          {teamGroups.map((group) => (
            <div key={group.enName} className="w-full">
              {/* Left-aligned Title */}
              <div className="flex flex-col items-start mb-10 border-b border-gray-100 pb-4">
                <h3 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-2 tracking-wide">
                  {group.name}
                </h3>
                <span className="flex items-center gap-2.5">
                  <span className="h-[2px] w-5 md:w-7 rounded-full bg-gradient-to-r from-[#7928CA] to-[#7928CA]/0" />
                  <span className="font-display text-[13px] md:text-sm font-semibold italic uppercase tracking-[0.22em] bg-clip-text text-transparent bg-gradient-to-r from-[#1E096A] via-[#3C1088] to-[#6722C1]">
                    {group.enName}
                  </span>
                </span>
              </div>

              {/* Members Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 sm:gap-x-8 lg:gap-x-10 xl:gap-x-12 gap-y-20 md:gap-y-24">
                {group.members.map((member, idx) => {
                  const memberId = `${group.enName}-${member.name}-${idx}`;
                  const isActive = activeMember === memberId;

                  return (
                    <div
                      key={memberId}
                      data-team-reveal
                      className="relative group w-full aspect-[3/4] cursor-pointer"
                      onClick={() => {
                        if (!isMobile) return;
                        setActiveMember(isActive ? null : memberId);
                      }}
                    >
                      {/* The Back Card */}
                      <div
                        className={`absolute inset-0 translate-x-3 translate-y-3 md:translate-x-4 md:translate-y-4 bg-gray-300 rounded-2xl z-0 transition-all duration-200 ease-in-[cubic-bezier(0.175,0.885,0.32,1.275)]
                                      group-hover:translate-x-0 group-hover:translate-y-0 group-hover:-bottom-16 group-hover:-left-2 group-hover:-right-2 group-hover:-top-2
                                      group-hover:bg-white group-hover:shadow-2xl
                                      flex flex-col justify-end p-4 shadow-xl border border-black/5
                                      ${
                                        isActive
                                          ? "translate-x-0 translate-y-0 -bottom-16 -left-2 -right-2 -top-2 bg-white shadow-2xl"
                                          : ""
                                      }`}
                        style={{ willChange: "transform", backfaceVisibility: "hidden" }}
                      >
                        <div
                          className={`transition-opacity duration-300 delay-100 transform
                                        ${
                                          isActive
                                            ? "opacity-100 translate-y-0"
                                            : "opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
                                        }`}
                        >
                          <p className="text-gray-600 text-[10px] md:text-xs font-bold uppercase tracking-wider mb-1.5 truncate">
                            {group.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-950 font-bold text-sm truncate">
                              {member.roleTitle ||
                                (member.isLeader && member.subgroup
                                  ? `${member.subgroup}组长`
                                  : member.subgroup || "队员")}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* The Front Card */}
                      <div
                        className={`absolute inset-0 z-10 rounded-2xl overflow-hidden transition-all duration-200 ease-in-[cubic-bezier(0.175,0.885,0.32,1.275)]
                                      group-hover:-translate-y-4 group-hover:-translate-x-2 group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] bg-gray-100 border border-black/5
                                      ${isActive ? "-translate-y-4 -translate-x-2 shadow-[0_20px_40px_rgba(0,0,0,0.3)]" : ""}`}
                      >
                        <img
                          src={member.image}
                          alt={member.name}
                          width="300"
                          height="400"
                          decoding="async"
                          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                            isActive ? "scale-105" : "group-hover:scale-105"
                          }`}
                          referrerPolicy="no-referrer"
                          onError={(event) => {
                            const img = event.currentTarget;
                            // Prevent infinite loop: only fallback once
                            if (img.dataset.fallback) return;
                            img.dataset.fallback = "1";
                            img.src = TEAM_IMAGE_FALLBACK;
                          }}
                        />

                        {/* Name Overlay always visible */}
                        <div className="absolute bottom-0 left-0 right-0 p-4 pt-16 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end">
                          <p className="text-white font-bold text-lg md:text-xl leading-tight w-full drop-shadow-md">
                            {member.name}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
