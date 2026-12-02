/**
 * RINSHAN — PORTFOLIO WORKS DATA
 * Single source of truth for both index.html and works.html.
 * Adding an entry here automatically renders it across the entire site.
 */

const portfolioWorks = [
  {
    id: "magnus01",
    title: "MAGNUS INNOVATIVE",
    category: "commercial",
    categoryLabel: "COMMERCIAL / MOTION VIDEO",
    year: "2026",
    description: "Futuristic cyberpunk concept motion visual featuring volumetric smoke, and high-energy kinetic pacing.",
    thumbnail: "images/motionvideo.png",
    poster: "images/motionvideo.png",
    videoSrc: "videos/01.mp4", // Real 16:9 widescreen landscape video (1920x1080)
    youtubeId: "",
    duration: "02:14 MIN",
    featured: true,
    specs: ["4K PRORES", "AFTER EFFECTS", "PREMIERE PRO"]
  },
  {
    id: "car01",
    title: "Automotive Edit",
    category: "editing",
    categoryLabel: "Automotive / MOTION",
    year: "2025",
    description: "Atmospheric documentary still of coastal waterways at dawn with warm tones and rhythm-driven narrative cuts.",
    thumbnail: "images/editing.png",
    poster: "images/editing.png",
    videoSrc: "videos/02.mp4", // YouTube embed work
    youtubeId: "dQw4w9WgXcQ",
    duration: "00:13 SEC",
    featured: true,
    specs: ["YOUTUBE 4K", "COLOR GRADING", "DOCUMENTARY"]
  },
  {
    id: "magnusmotion01",
    title: "IPHONE 18 SERIES // RUMERS",
    category: "motion",
    categoryLabel: "MOTION GRAPHICS",
    year: "2026",
    description: "High-octane kinetic commercial sequence featuring electric sports cars and custom sound design.",
    thumbnail: "images/motiongraphics.png",
    poster: "images/motiongraphics.png",
    videoSrc: "videos/03.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "01:01 MIN",
    featured: true,
    specs: ["9:16 VERTICAL", "4K 60FPS", "AFTER EFFECTS"]
  },
  {
    id: "magnus02",
    title: "iphone 18 pro // iphone 17 pro",
    category: "commercial",
    categoryLabel: "text motion / commercial",
    year: "2024",
    description: "Brutalist typographic identity, luxury black vinyl packaging, and editorial poster art.",
    thumbnail: "images/textmotion.png",
    poster: "images/textmotion.png",
    videoSrc: "videos/04.mp4", // Image artwork
    youtubeId: "",
    duration: "02:14 MIN",
    featured: true,
    specs: ["PHOTOSHOP", "ILLUSTRATOR", "KEY ART"]
  },
  {
    id: "docmotion01",
    title: "the mysterious phone",
    category: "motion",
    categoryLabel: "Documentary / Motion",
    year: "2026",
    description: "High-tempo 9:16 vertical social cut engineered with aggressive beat-matched transitions.",
    thumbnail: "images/motionvideo.png",
    poster: "images/motionvideo.png",
    videoSrc: "videos/05.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "01:59 MIN",
    featured: false,
    specs: ["9:16 VERTICAL", "INSTAGRAM REEL", "AFTER EFFECTS"]
  },
  {
    id: "edit01",
    title: "happy user // hu",
    category: "editing",
    categoryLabel: "video Edit",
    year: "2025",
    description: "Vertical fashion campaign cut with strobe pacing, split screens, and bespoke typography.",
    thumbnail: "images/editing.png",
    poster: "images/editing.png",
    videoSrc: "videos/06.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "01:35 MIN",
    featured: false,
    specs: ["9:16 VERTICAL", "TIKTOK / REEL", "PREMIERE PRO"]
  },
  {
    id: "edit02",
    title: "MAGNUS INNOVATIVE",
    category: "editing",
    categoryLabel: "speed ramp / Edit",
    year: "2026",
    description: "Experimental generative AI video workflow combining Magnific upscaling and Google Flow synthesis.",
    thumbnail: "images/speedramp.png",
    poster: "images/speedramp.png",
    videoSrc: "videos/07.mp4", // Real landscape video (320x240)
    youtubeId: "",
    duration: "01:24 MIN",
    featured: false,
    specs: ["AI VIDEO", "MAGNIFIC", "GOOGLE FLOW"]
  },
  {
    id: "magnus03",
    title: "camera apperture",
    category: "commercial",
    categoryLabel: "Motion & Graphic Design + ai",
    year: "2026",
    description: "Bespoke typographic rhythm piece exploring brutalist letterforms and grid deconstruction.",
    thumbnail: "images/textmotion.png",
    poster: "images/textmotion.png",
    videoSrc: "videos/08.mp4", // Real landscape video (960x540)
    youtubeId: "",
    duration: "01:45 MIN",
    featured: false,
    specs: ["PHOTOSHOP", "AFTER EFFECTS", "TYPE DESIGN"]
  },
  {
    id: "magnus04",
    title: "Accelerometer // Motion",
    category: "commercial",
    categoryLabel: "Motion & Graphic Design",
    year: "2026",
    description: "High-tempo 9:16 vertical social cut engineered with aggressive beat-matched transitions.",
    thumbnail: "images/motionvideo.png",
    poster: "images/motionvideo.png",
    videoSrc: "videos/09.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "02:07 MIN",
    featured: false,
    specs: ["9:16 VERTICAL", "INSTAGRAM REEL", "AFTER EFFECTS"]
  },
  {
    id: "magnusmotion02",
    title: "iphone 18 series // innovation",
    category: "motion",
    categoryLabel: "motion / editing",
    year: "2026",
    description: "Vertical fashion campaign cut with strobe pacing, split screens, and bespoke typography.",
    thumbnail: "images/motiongraphics.png",
    poster: "images/motiongraphics.png",
    videoSrc: "videos/10.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "01:01 MIN",
    featured: false,
    specs: ["9:16 VERTICAL", "TIKTOK / REEL", "PREMIERE PRO"]
  },
  {
    id: "magnus05",
    title: "opening iphone 18 pro",
    category: "commercial",
    categoryLabel: "motion / editing / ai",
    year: "2026",
    description: "Experimental generative AI video workflow combining Magnific upscaling and Google Flow synthesis.",
    thumbnail: "images/motionvideo.png",
    poster: "images/motionvideo.png",
    videoSrc: "videos/11.mp4", // Real landscape video (320x240)
    youtubeId: "",
    duration: "03:40 MIN",
    featured: false,
    specs: ["AI VIDEO", "MAGNIFIC", "GOOGLE FLOW"]
  },
  {
    id: "edit03",
    title: "automotive 02",
    category: "editing",
    categoryLabel: "speed ramp / motion",
    year: "2025",
    description: "Vertical fashion campaign cut with strobe pacing, split screens, and bespoke typography.",
    thumbnail: "images/speedramp.png",
    poster: "images/speedramp.png",
    videoSrc: "videos/12.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "00:09 SEC",
    featured: false,
    specs: ["9:16 VERTICAL", "TIKTOK / REEL", "PREMIERE PRO"]
  },
  {
    id: "edit04",
    title: "automotive 03",
    category: "editing",
    categoryLabel: "speed ramp / motion",
    year: "2025",
    description: "Experimental generative AI video workflow combining Magnific upscaling and Google Flow synthesis.",
    thumbnail: "images/speedramp.png",
    poster: "images/speedramp.png",
    videoSrc: "videos/13.mp4", // Real landscape video (320x240)
    youtubeId: "",
    duration: "00:12 SEC",
    featured: false,
    specs: ["AI VIDEO", "MAGNIFIC", "GOOGLE FLOW"]
  },
  {
    id: "motion01",
    title: "romantic motion",
    category: "motion",
    categoryLabel: "Motion & Graphic Design",
    year: "2024",
    description: "Bespoke typographic rhythm piece exploring brutalist letterforms and grid deconstruction.",
    thumbnail: "images/motiongraphics.png",
    poster: "images/motiongraphics.png",
    videoSrc: "videos/14.mp4", // Real landscape video (960x540)
    youtubeId: "",
    duration: "00:21 sec",
    featured: false,
    specs: ["PHOTOSHOP", "AFTER EFFECTS", "TYPE DESIGN"]
  },
  {
    id: "motion02",
    title: "rinshan",
    category: "motion",
    categoryLabel: "motion graphics ",
    year: "2025",
    description: "High-tempo 9:16 vertical social cut engineered with aggressive beat-matched transitions.",
    thumbnail: "images/motiongraphics.png",
    poster: "images/motiongraphics.png",
    videoSrc: "videos/15.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "00:44 sec",
    featured: false,
    specs: ["9:16 VERTICAL", "INSTAGRAM REEL", "AFTER EFFECTS"]
  },
  {
    id: "magnusmotion03",
    title: "R&D TEAM // MOTION",
    category: "motion",
    categoryLabel: "MOTION GRAPHICS",
    year: "2026",
    description: "Vertical fashion campaign cut with strobe pacing, split screens, and bespoke typography.",
    thumbnail: "images/motiongraphics.png",
    poster: "images/motiongraphics.png",
    videoSrc: "videos/16.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "01:01 MIN",
    featured: false,
    specs: ["9:16 VERTICAL", "TIKTOK / REEL", "PREMIERE PRO"]
  },
  {
    id: "rinshan01",
    title: "my work vfx",
    category: "brand",
    categoryLabel: "motion / VFX",
    year: "2026",
    description: "Experimental generative AI video workflow combining Magnific upscaling and Google Flow synthesis.",
    thumbnail: "images/motionvideo.png",
    poster: "images/motionvideo.png",
    videoSrc: "videos/17.mp4", // Real landscape video (320x240)
    youtubeId: "",
    duration: "00:23 sec",
    featured: false,
    specs: ["AI VIDEO", "MAGNIFIC", "GOOGLE FLOW"]
  },
  {
    id: "rinshan02",
    title: "my work vfx",
    category: "brand",
    categoryLabel: "Motion / VFX",
    year: "2026",
    description: "Bespoke typographic rhythm piece exploring brutalist letterforms and grid deconstruction.",
    thumbnail: "images/motionvideo.png",
    poster: "images/motionvideo.png",
    videoSrc: "videos/18.mp4", // Real landscape video (960x540)
    youtubeId: "",
    duration: "01:24 MIN",
    featured: false,
    specs: ["PHOTOSHOP", "AFTER EFFECTS", "TYPE DESIGN"]
  }
,
  {
    id: "docmotion02",
    title: "history of bluetooth",
    category: "motion",
    categoryLabel: "Documentary / Motion",
    year: "2026",
    description: "High-tempo 9:16 vertical social cut engineered with aggressive beat-matched transitions.",
    thumbnail: "images/motionvideo.png",
    poster: "images/motionvideo.png",
    videoSrc: "videos/19.mp4", // Real 9:16 vertical portrait reel (1080x1920)
    youtubeId: "",
    duration: "01:59 MIN",
    featured: false,
    specs: ["9:16 VERTICAL", "INSTAGRAM REEL", "AFTER EFFECTS"]
  }
  ,
  {
    id: "magnus06",
    title: "INFRA // SPEED RAMP",
    category: "editing",
    categoryLabel: "SPEED RAMP",
    year: "2025",
    description: "Atmospheric documentary still of coastal waterways at dawn with warm tones and rhythm-driven narrative cuts.",
    thumbnail: "images/editing.png",
    poster: "images/editing.png",
    videoSrc: "videos/20.mp4", // YouTube embed work
    youtubeId: "dQw4w9WgXcQ",
    duration: "00:57 SEC",
    featured: true,
    specs: ["YOUTUBE 4K", "COLOR GRADING", "DOCUMENTARY"]
  }
  ,
  {
    id: "magnus07",
    title: "INFRA // SPEED RAMP",
    category: "editing",
    categoryLabel: "SPEED RAMP",
    year: "2025",
    description: "Atmospheric documentary still of coastal waterways at dawn with warm tones and rhythm-driven narrative cuts.",
    thumbnail: "images/editing.png",
    poster: "images/editing.png",
    videoSrc: "videos/21.mp4", // YouTube embed work
    youtubeId: "dQw4w9WgXcQ",
    duration: "00:29 SEC",
    featured: true,
    specs: ["YOUTUBE 4K", "COLOR GRADING", "DOCUMENTARY"]
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { portfolioWorks };
}
