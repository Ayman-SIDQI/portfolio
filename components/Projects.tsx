"use client";

import { useRef, useState, MouseEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ExternalLink, Code, Play, X } from "lucide-react";

type Role = 'friend' | 'foe' | 'employer';

type PortfolioItem = {
  title: string;
  category: string;
  description: string;
  hostileDesc: string;
  employerDesc: string;
  tags: string[];
  attribution?: string;
  link?: string;
  github?: string;
  demos?: { title: string; src: string; alt: string; width: number; height: number }[];
};

const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    title: "LIMPETX",
    category: "SaaS Engineering & Observability",
    attribution: "Work at CaptainDev",
    description: "Contributed to a SaaS platform with self-hosted error monitoring across four applications, plus reviews of authorization and tenant isolation. Validated six error-reporting paths in staging.",
    hostileDesc: "Monitoring online: four applications, six error-reporting paths verified in staging. Authorization and tenant boundaries under review.",
    employerDesc: "Integrated self-hosted GlitchTip across four applications in a Next.js/TypeScript SaaS ecosystem. Validated six error-reporting paths in staging through CI/CD and smoke tests; audited authorization and tenant isolation.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Docker", "GlitchTip"],
    link: "https://limpetx.com/",
  },
  {
    title: "CaptainDev",
    category: "Cloud Migration & Frontend",
    attribution: "Work at CaptainDev",
    description: "Migrated a production website from Vercel to Cloudflare Workers and R2. Verified 261 storage objects and improved mobile animations, Safari compatibility, and reduced-motion support.",
    hostileDesc: "Migration complete: 261 storage objects verified. The first post-cutover hour recorded 1,634 requests with zero server errors.",
    employerDesc: "Migrated the production website from Vercel to Cloudflare Workers and R2, verifying 261 storage objects. Monitored 1,634 requests with zero 5xx responses in the first post-cutover hour; improved mobile animations and Safari compatibility.",
    tags: ["Cloudflare Workers", "R2", "CI/CD", "Responsive UI"],
    link: "https://captaindev.co/",
  },
  {
    title: "Application Security",
    category: "Security Audits & Data Protection",
    attribution: "Work at CaptainDev",
    description: "Conducted extensive web application security audits, including Hygiene Pro Solutions and Voisine. Identified multiple high- and critical-severity data exposure risks, including potential disclosure of user email addresses, and documented remediation priorities.",
    hostileDesc: "Security assessment complete. Data protection and access controls reviewed; remediation priorities documented.",
    employerDesc: "Conducted OWASP-aligned security audits across client web applications, including Hygiene Pro Solutions and Voisine. Identified multiple high- and critical-severity database exposure risks with potential impact on user email privacy. Documented findings and prioritized access control and tenant isolation improvements.",
    tags: ["OWASP", "Application Security", "Access Control", "Data Protection"],
  },
  {
    title: "TSBarnum",
    category: "E-commerce Modernization",
    attribution: "Work at CaptainDev",
    description: "Contributed to the redesign and modernization of an existing PrestaShop storefront, with work on custom themes, responsive interfaces, checkout workflows, and performance.",
    hostileDesc: "Storefront reconstruction in progress. Contributions cover custom themes, responsive interfaces, checkout workflows, and performance.",
    employerDesc: "Contributed to an existing PrestaShop storefront using PHP, Smarty, MySQL, and Docker, focusing on custom theme architecture, responsive UX, checkout workflows, and performance optimization.",
    tags: ["PrestaShop", "PHP", "Smarty", "MySQL", "Docker"],
    link: "https://staging.tentebarnumts.fr/",
  },
  {
    title: "Aquarium Studio",
    category: "Music Platform",
    attribution: "Work at CaptainDev",
    description: "Contributed to the development and maintenance of a digital music platform serving artists and beatmakers.",
    hostileDesc: "Studio session active. Development and maintenance contributions to a platform for artists and beatmakers.",
    employerDesc: "Contributed to the development and maintenance of a digital music product serving artists and beatmakers as part of the CaptainDev team.",
    tags: [],
    link: "https://aquarium-studio.com/",
  },
  {
    title: "DogLoop",
    category: "Full-Stack SaaS",
    description: "A comprehensive SaaS platform for dog owner networking and playdate coordination, featuring compatibility matching and subscription management.",
    hostileDesc: "WARNING: High-level data structures detected. Intruders will be routed to the quarantine zone.",
    employerDesc: "Built a production-ready SaaS using Next.js and Supabase, implementing complex backend logic, payments with Stripe, and AI integrations.",
    tags: ["Next.js", "Supabase", "Stripe", "Tailwind CSS"],
    link: "https://dogloop.co/",
    github: "#",
  },
  {
    title: "AccForge",
    category: "Digital Marketplace",
    description: "A digital marketplace with multi-provider payment processing, escrow systems, and secure digital product delivery.",
    hostileDesc: "Financial transaction firewall active. Your attempts to bypass the JWT authentication have been logged.",
    employerDesc: "Developed a secure marketplace with React 18 and FastAPI, handling complex multi-tier escrow logic and secure containerized deployments.",
    tags: ["React", "FastAPI", "Docker", "Redis"],
    link: "#",
    github: "#",
  },
  {
    title: "Navimar Systems",
    category: "Real-time Surveillance",
    description: "Web application for real-time maritime surveillance using the Automatic Identification System (AIS) and advanced mapping.",
    hostileDesc: "Surveillance grid online. Tracking unauthorized access attempts across the maritime sector.",
    employerDesc: "Engineered high-performance real-time mapping solutions handling vast amounts of data with MapLibre GL and Redux.",
    tags: ["React.js", "TypeScript", "MapLibre GL"],
    link: "#",
    github: "#",
  },
  {
    title: "PortEYE",
    category: "Computer Vision System",
    description: "Ship classification system featuring a fine-tuned YOLO model, blending AI detection with a 3D visualization frontend.",
    hostileDesc: "Computer vision anomaly detected. You are being analyzed by the neural network.",
    employerDesc: "Integrated complex machine learning pipelines (YOLO/FastAPI) with an interactive 3D frontend using React Three Fiber.",
    tags: ["YOLO", "FastAPI", "Three.js"],
    demos: [
      { title: "Cruise ship", src: "/portEye-cruise.gif", alt: "PortEYE cruise ship classification and 3D visualization demo", width: 800, height: 456 },
      { title: "Container ship", src: "/portEye-container-no-loading.gif", alt: "PortEYE container ship classification and 3D visualization demo", width: 800, height: 458 },
    ],
  },
  {
    title: "Ft_transcendence",
    category: "Real-time Multiplayer",
    description: "A highly interactive multiplayer Pong platform utilizing Django Channels for seamless real-time matchmaking.",
    hostileDesc: "WebSockets encrypted. Any attempt to intercept the game state will result in immediate connection termination.",
    employerDesc: "Demonstrated full-stack capabilities by orchestrating real-time state management and WebSockets via Django.",
    tags: ["Django", "WebSockets", "Multiplayer"],
    link: "#",
    github: "#",
  },
  {
    title: "tareeqhealth",
    category: "Mobile Application",
    description: "A streamlined doctor appointment application enabling users to browse medical specialties and book virtual consultations.",
    hostileDesc: "Medical database heavily encrypted. Access denied to unauthorized personnel.",
    employerDesc: "Delivered a cross-platform mobile experience using React Native to facilitate remote healthcare access.",
    tags: ["React Native", "Mobile"],
    link: "#",
    github: "#",
  }
];

function TiltCard({ project, idx, role, onOpenDemos }: { project: PortfolioItem, idx: number, role: Role, onOpenDemos: (project: PortfolioItem) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    
    const width = rect.width;
    const height = rect.height;
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const isFoe = role === 'foe';
  
  const description = isFoe ? project.hostileDesc : role === 'employer' ? project.employerDesc : project.description;
  
  // Dynamic styling based on role
  const hoverColor = isFoe ? "group-hover:text-red-500" : role === 'employer' ? "group-hover:text-[#ecc7ae]" : "group-hover:text-white";
  const hoverBorderColor = isFoe ? "group-hover:border-red-500/30" : role === 'employer' ? "group-hover:border-[#ecc7ae]/30" : "group-hover:border-white/10";
  const iconHoverColor = isFoe ? "hover:text-red-500 hover:bg-red-500/10" : role === 'employer' ? "hover:text-[#ecc7ae] hover:bg-[#ecc7ae]/10" : "hover:text-white hover:bg-white/20";
  const tagColor = isFoe ? "bg-red-500/10 border-red-500/20 text-red-200" : role === 'employer' ? "bg-[#ecc7ae]/10 border-[#ecc7ae]/20 text-[#ecc7ae]" : "bg-white/5 border-white/10 text-zinc-300";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (idx % 3) * 0.2, duration: 0.5 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ 
        rotateX, 
        rotateY,
        transformStyle: "preserve-3d"
      }}
      className="group relative p-[1px] rounded-2xl bg-gradient-to-b from-white/20 to-white/5 perspective-1000 h-full min-w-0"
    >
      <div 
        className={`absolute inset-0 bg-gradient-to-b opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl ${isFoe ? 'from-red-500/20 to-transparent' : role === 'employer' ? 'from-[#ecc7ae]/20 to-transparent' : 'from-white/10 to-transparent'}`}
        style={{ transform: "translateZ(10px)" }}
      />
      
      <div 
        className={`relative h-full bg-black/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl flex flex-col border border-white/5 transition-colors ${hoverBorderColor}`}
        style={{ transform: "translateZ(30px)" }}
      >
        <span className={`text-xs uppercase tracking-widest font-bold mb-2 transition-colors ${hoverColor}`}>
          {project.category}
        </span>
        <h3 className={`text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-white transition-colors ${hoverColor}`}>
          {project.title}
        </h3>
        {project.attribution && (
          <p className="text-xs font-medium text-zinc-300 mb-4">
            {project.attribution}
          </p>
        )}
        <p className="text-zinc-400 text-sm sm:text-base mb-6 sm:mb-8 flex-grow leading-relaxed">
          {description}
        </p>
        
        {project.tags.length > 0 && <div className="flex flex-wrap gap-2 mb-6 sm:mb-8">
          {project.tags.map((tag, tIdx) => (
            <span key={tIdx} className={`px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-full border ${tagColor}`}>
              {tag}
            </span>
          ))}
        </div>}
        
        <div className="flex gap-4 items-center">
          {project.demos?.length ? (
            <button
              type="button"
              onClick={() => onOpenDemos(project)}
              aria-label={`View ${project.title} demos`}
              aria-haspopup="dialog"
              className={`inline-flex items-center gap-2 rounded-full px-4 py-3 bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-white ${iconHoverColor}`}
            >
              <Play size={16} aria-hidden="true" />
              View demos
            </button>
          ) : null}
          {project.link && project.link !== "#" && (
            <a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.title} (opens in a new tab)`} className={`p-3 bg-white/10 rounded-full transition-colors text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${iconHoverColor}`}>
              <ExternalLink size={20} aria-hidden="true" />
            </a>
          )}
          {project.github && project.github !== "#" && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} source code (opens in a new tab)`} className={`p-3 bg-white/10 rounded-full transition-colors text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${iconHoverColor}`}>
              <Code size={20} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects({ role }: { role: Role }) {
  const demoDialog = useRef<HTMLDialogElement>(null);
  const [activeProject, setActiveProject] = useState<PortfolioItem | null>(null);

  const openDemos = (project: PortfolioItem) => {
    if (!project.demos?.length || !demoDialog.current) return;
    setActiveProject(project);
    demoDialog.current.showModal();
  };

  const closeDemos = () => demoDialog.current?.close();

  const getSectionTitle = () => {
    switch (role) {
      case 'foe': return "System Exploits";
      case 'employer': return "Selected Works";
      case 'friend':
      default: return "Recent Projects";
    }
  };

  const titleColor = role === 'foe' ? "from-red-500 to-red-500/50" : role === 'employer' ? "from-[#ecc7ae] to-[#ecc7ae]/50" : "from-white to-white/50";
  const demoAccent = role === 'foe' ? "text-red-400" : role === 'employer' ? "text-[#ecc7ae]" : "text-zinc-300";

  return (
    <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-12 max-w-6xl mx-auto relative z-10" id="projects">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
      >
        <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold mb-10 sm:mb-16 text-transparent bg-clip-text bg-gradient-to-r ${titleColor} uppercase tracking-widest text-center md:text-left`}>
          {getSectionTitle()}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8" style={{ perspective: "1000px" }}>
          {PORTFOLIO_ITEMS.map((project, idx) => (
            <TiltCard key={project.title} project={project} idx={idx} role={role} onOpenDemos={openDemos} />
          ))}
        </div>
      </motion.div>

      <dialog
        ref={demoDialog}
        aria-labelledby="project-demo-title"
        onClose={() => setActiveProject(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDemos();
        }}
        className="fixed inset-0 m-auto w-[calc(100vw-2rem)] max-w-6xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#101010] p-0 text-white shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-[#101010]/95 px-5 py-4 backdrop-blur-xl sm:px-8 sm:py-5">
          <div>
            <p className={`text-xs font-bold uppercase tracking-widest ${demoAccent}`}>{activeProject?.category}</p>
            <h2 id="project-demo-title" className="mt-1 text-2xl font-semibold sm:text-3xl">{activeProject?.title ?? "Project"} demos</h2>
          </div>
          <button
            type="button"
            onClick={closeDemos}
            aria-label="Close project demos"
            className="shrink-0 cursor-pointer rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 sm:gap-6 sm:p-8 lg:grid-cols-2">
          {activeProject?.demos?.map((demo) => (
            <figure key={demo.src} className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-black/40">
              <Image src={demo.src} alt={demo.alt} width={demo.width} height={demo.height} unoptimized loading="eager" className="block h-auto w-full" />
              <figcaption className="border-t border-white/10 px-4 py-3 text-sm font-medium text-zinc-200">{demo.title}</figcaption>
            </figure>
          ))}
        </div>
      </dialog>
    </section>
  );
}
