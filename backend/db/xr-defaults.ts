export interface XrCapabilityItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  interestPreset: string;
  accent: "cyan" | "magenta" | "purple";
  features: [string, string, string];
}

export interface XrTechPillar {
  id: string;
  label: string;
  value: string;
}

export interface XrPageData {
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    imageUrl: string;
  };
  capabilitiesHeader: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  capabilities: XrCapabilityItem[];
  ecosystemHeader: {
    eyebrow: string;
    title: string;
  };
  pillars: XrTechPillar[];
}

export const DEFAULT_XR_PAGE_DATA: XrPageData = {
  hero: {
    eyebrow: "XR TECHNOLOGIES · AR · VR · MR · 3D",
    headline: "Immersive Technology Built for Real-World Enterprise Impact.",
    description:
      "From standalone Virtual Reality safety simulators and WebAR product experiences to AI-guided coaching and air-gapped enterprise kiosks — we engineer practical XR systems that scale across industrial and commercial operations.",
    imageUrl: "/images/xr/hero-xr-tech.jpg",
  },
  capabilitiesHeader: {
    eyebrow: "OUR XR TECHNOLOGIES",
    title: "End-to-End XR Capabilities",
    subtitle:
      "Every solution is engineered around measurable operational outcomes — faster training readiness, safer workflows, and interactive digital experiences.",
  },
  capabilities: [
    {
      id: "vr-development",
      title: "VR Development",
      description:
        "Custom, immersive VR experiences for training, safety, and industrial operations with realistic simulation and measurable learning outcomes.",
      imageUrl: "/images/xr/cap-vr.jpg",
      interestPreset: "VR Safety Training",
      accent: "cyan",
      features: [
        "Training & Safety Simulations",
        "Multi-user Experiences",
        "Realistic Environments",
      ],
    },
    {
      id: "ar-development",
      title: "AR Development",
      description:
        "Scalable and interactive AR solutions that bring products, processes, and real-world information into your environment using mobile and web AR.",
      imageUrl: "/images/xr/cap-ar.jpg",
      interestPreset: "IMMERSE / WayAR",
      accent: "magenta",
      features: ["Product Visualization", "Guided Maintenance", "Marker & Markerless AR"],
    },
    {
      id: "mr-development",
      title: "MR Development",
      description:
        "Mixed Reality solutions that blend digital content with the physical world for hands-on training, remote assistance, and complex operation workflows.",
      imageUrl: "/images/xr/cap-mr.jpg",
      interestPreset: "Custom Simulators",
      accent: "purple",
      features: ["Spatial Overlays", "Hands-free Workflows", "Real-time Collaboration"],
    },
    {
      id: "ai-tools",
      title: "AI Tools Development",
      description:
        "Intelligent, domain-specific AI tools that enhance training, assist decision-making, and automate safety and operational workflows.",
      imageUrl: "/images/xr/cap-ai.jpg",
      interestPreset: "AI-Guided Scenarios",
      accent: "cyan",
      features: ["Voice Assistants", "AI-powered Assessment", "Intelligent Feedback"],
    },
    {
      id: "3d-educational",
      title: "3D Educational Experience",
      description:
        "Engaging and interactive 3D learning experiences for STEM, vocational, and industrial training with rich visuals, animations, and hands-on exploration.",
      imageUrl: "/images/xr/cap-edu.jpg",
      interestPreset: "Custom Simulators",
      accent: "magenta",
      features: ["Immersive Learning", "Interactive 3D Models", "Gamified Assessments"],
    },
    {
      id: "mobile-web-dev",
      title: "Mobile and Web Development",
      description:
        "Robust, scalable mobile and web applications to deliver XR experiences, training platforms, asset management, and enterprise solutions.",
      imageUrl: "/images/xr/cap-web.jpg",
      interestPreset: "IMMERSE / WayAR",
      accent: "purple",
      features: ["Mobile Apps (Android / iOS)", "Web Apps & Portals", "API & System Integration"],
    },
  ],
  ecosystemHeader: {
    eyebrow: "PLATFORM & ECOSYSTEM",
    title: "Engineered to Fit Your Infrastructure",
  },
  pillars: [
    { id: "p1", label: "Real-Time 3D Engines", value: "Unity · Unreal Engine · WebXR" },
    {
      id: "p2",
      label: "Headset & Hardware",
      value: "Meta Quest · Pico · HTC Vive · Custom Rigs",
    },
    {
      id: "p3",
      label: "Compliance & Analytics",
      value: "SCORM 1.2 · xAPI · Audit Dashboards",
    },
    {
      id: "p4",
      label: "Deployment Modes",
      value: "Standalone · On-Premise · Air-Gapped Kiosks",
    },
  ],
};
