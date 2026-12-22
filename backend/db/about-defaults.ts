export interface AboutFounderItem {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string;
  linkedinUrl?: string;
}

export interface AboutMentorItem {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string;
  linkedinUrl?: string;
}

export interface AboutCredentialCard {
  id: string;
  title: string;
  description: string;
  href: string;
}

export interface AboutStatItem {
  id: string;
  value: string;
  label: string;
}

export interface AboutWhyCard {
  id: string;
  title: string;
  description: string;
}

export interface AboutPageData {
  story: {
    eyebrow: string;
    headline: string;
    description: string;
    heroImageUrl: string;
  };
  stats: AboutStatItem[];
  journey: {
    eyebrow: string;
    headline: string;
    description: string;
    imageUrl: string;
    vision: string;
    mission: string;
    values: string;
  };
  whyUs: {
    eyebrow: string;
    headline: string;
    description: string;
    cards: AboutWhyCard[];
  };
  leadership: {
    eyebrow: string;
    headline: string;
    description: string;
    founders: AboutFounderItem[];
  };
  mentors: {
    eyebrow: string;
    headline: string;
    description: string;
    items: AboutMentorItem[];
  };
  credentials: {
    eyebrow: string;
    headline: string;
    description: string;
    cards: AboutCredentialCard[];
  };
  contact: {
    eyebrow: string;
    headline: string;
    description: string;
    submitLabel: string;
    privacyNotice: string;
  };
  office: {
    heading: string;
    location: string;
    address: string;
    phone: string;
    email: string;
    mapsUrl: string;
  };
}

export const DEFAULT_ABOUT_PAGE_DATA: AboutPageData = {
  story: {
    eyebrow: "OUR STORY / 2020–2026",
    headline: "Six Years of Turning Ideas Into Impact.",
    description:
      "Mystical Productions is an immersive technology solutions company delivering innovative AR, VR, XR and 3D experiences. Since 2020, we've been helping businesses simplify complex challenges through practical digital solutions, from industrial safety training to interactive product experiences.",
    heroImageUrl: "/images/about/hero-about-team.jpg",
  },
  stats: [
    { id: "stat-1", value: "6+ Years", label: "of Innovation" },
    { id: "stat-2", value: "30+", label: "XR, AI & Web Projects" },
    { id: "stat-3", value: "10+", label: "Industry Clients" },
    { id: "stat-4", value: "End-to-End", label: "Design, Development & Deployment" },
  ],
  journey: {
    eyebrow: "OUR JOURNEY",
    headline: "A Journey of Innovation and Impact.",
    description:
      "Founded with a vision to make immersive technologies practical, accessible and valuable for industries, we have grown into a trusted XR & AI partner for enterprises, government and training institutions.",
    imageUrl: "/images/xr/cap-vr.jpg",
    vision:
      "To create meaningful, immersive experiences that make learning, training and operations safer and smarter.",
    mission:
      "To design, develop and deliver reliable XR, AI and 3D solutions that drive real-world impact for industries and society.",
    values: "Innovation  •  Quality  •  Safety  •  Collaboration  •  Impact",
  },
  whyUs: {
    eyebrow: "WHY WORK WITH US",
    headline: "More Than a Development Partner.",
    description:
      "We combine creative design, deep technical expertise and industry understanding to deliver immersive solutions that work in the real world.",
    cards: [
      {
        id: "why-1",
        title: "Domain Expertise",
        description:
          "Proven experience in safety, training, industrial and enterprise use-cases.",
      },
      {
        id: "why-2",
        title: "End-to-End Delivery",
        description: "From concept and design to deployment and support.",
      },
      {
        id: "why-3",
        title: "Industry Collaboration",
        description:
          "Experience working with enterprises, government bodies and research institutions.",
      },
      {
        id: "why-4",
        title: "Real Business Impact",
        description:
          "Measurable outcomes in training effectiveness, safety and operational efficiency.",
      },
    ],
  },
  leadership: {
    eyebrow: "THE PEOPLE BEHIND MYSTICAL",
    headline: "Driven by Ideas. United by Innovation.",
    description:
      "A team of creative thinkers, technology specialists and industry professionals working together to turn complex requirements into practical digital solutions.",
    founders: [
      {
        id: "founder-1",
        name: "Founder Name",
        role: "Founder / CEO",
        description: "Vision, strategy and business leadership",
        imageUrl: "",
      },
      {
        id: "founder-2",
        name: "Co-Founder Name",
        role: "XR Technology Lead",
        description: "Technology development and innovation",
        imageUrl: "",
      },
      {
        id: "founder-3",
        name: "Co-Founder Name",
        role: "HSE / L&D Lead",
        description: "Safety training and learning solutions",
        imageUrl: "",
      },
    ],
  },
  mentors: {
    eyebrow: "MENTORSHIP & GUIDANCE",
    headline: "Guided by Experience. Inspired by Excellence.",
    description:
      "Our journey is strengthened by the guidance of experienced industry leaders who bring valuable perspectives, knowledge and strategic direction.",
    items: [
      {
        id: "mentor-1",
        name: "Mr. Dinesh Singh",
        role: "Founder & CEO, SEESEC",
        description:
          "Industry mentor offering leadership perspectives and entrepreneurial guidance.",
        imageUrl: "",
      },
      {
        id: "mentor-2",
        name: "Mr. Shrey Aggarwal",
        role: "CTO, SEESEC",
        description:
          "Technology mentor bringing technical insights and perspectives on innovation.",
        imageUrl: "",
      },
    ],
  },
  credentials: {
    eyebrow: "OUR CREDIBILITY",
    headline: "Experience That Speaks Through Our Work.",
    description:
      "Explore our projects, industry collaborations and professional network to understand the experience and capabilities behind Mystical Productions.",
    cards: [
      {
        id: "cred-1",
        title: "Selected Clients",
        description: "Businesses and organisations we've worked with",
        href: "/case-studies",
      },
      {
        id: "cred-2",
        title: "Projects & Proof",
        description: "Explore our completed AR, VR and XR projects",
        href: "/case-studies",
      },
      {
        id: "cred-3",
        title: "Mentors & Ecosystem",
        description: "Meet the industry leaders guiding our journey",
        href: "#mentors",
      },
      {
        id: "cred-4",
        title: "Careers",
        description: "Explore opportunities to grow with Mystical",
        href: "#contact",
      },
    ],
  },
  contact: {
    eyebrow: "LET'S CONNECT / START A CONVERSATION",
    headline: "Have a Project in Mind? Let's Talk.",
    description:
      "Tell us about your business requirements, training needs or technology challenges. Our team will help you explore the right AR, VR, XR or 3D solution.",
    submitLabel: "SEND YOUR ENQUIRY",
    privacyNotice:
      "By submitting this form, you agree to our Privacy Policy. Your information will only be used to respond to your business enquiry.",
  },
  office: {
    heading: "Find Us Here.",
    location: "Gurugram, Haryana, India",
    address: "Signature Tower 3, Sec 15, Gurugram, India",
    phone: "+91 7042477819",
    email: "contact@mysticalproductions.co.in",
    mapsUrl: "https://maps.google.com/?q=Mystical+Productions+Pvt.+Ltd.+Gurugram",
  },
};
