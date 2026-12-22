export interface ImageSpec {
  label: string;
  width: number;
  height: number;
  ratioLabel: string;
  format: string;
}

export const IMAGE_SPECS = {
  clientLogo: {
    label: "Client Logo",
    width: 320,
    height: 140,
    ratioLabel: "2.3:1",
    format: "Transparent WebP",
  },
  solutionCard: {
    label: "Solution Card",
    width: 800,
    height: 450,
    ratioLabel: "16:9",
    format: "WebP",
  },
  blogBg: {
    label: "Blog Background",
    width: 800,
    height: 500,
    ratioLabel: "16:10",
    format: "WebP",
  },
  hseModule: {
    label: "HSE Module Card",
    width: 800,
    height: 450,
    ratioLabel: "16:9",
    format: "WebP",
  },
  industryHero: {
    label: "Industry Hero",
    width: 1200,
    height: 675,
    ratioLabel: "16:9",
    format: "WebP",
  },
  caseStudyCover: {
    label: "Case Study Cover",
    width: 1200,
    height: 750,
    ratioLabel: "16:10",
    format: "WebP",
  },
  caseStudyHighlight: {
    label: "Highlight Card",
    width: 640,
    height: 360,
    ratioLabel: "16:9",
    format: "WebP",
  },
  techLogo: {
    label: "Tech Logo",
    width: 128,
    height: 128,
    ratioLabel: "1:1",
    format: "Transparent WebP",
  },
} as const satisfies Record<string, ImageSpec>;

export function formatSpecHint(spec: ImageSpec): string {
  return `Recommended: ${spec.width} × ${spec.height} px (${spec.ratioLabel} · ${spec.format})`;
}
