import type { NextConfig } from "next";

const staticPages = [
  "about",
  "bathroom-remodeling",
  "concrete-polishing",
  "exterior",
  "floor-polishing",
  "floor-restoration",
  "interior-door-installation",
  "kitchen-cabinets",
  "kitchen-remodeling",
  "marble-restoration",
  "materials",
  "millwork-installation",
  "patio-remodeling",
  "project-support",
  "projects",
  "quote",
  "references",
  "renovation",
  "tenant-improvement",
  "terrazzo-restoration",
  "tile-installation",
] as const;

const curatedBlogPages = [
  "custom-kitchen-cabinets-miami-cost-guide",
  "mdf-vs-plywood-vs-particleboard-kitchen-cabinets",
  "frameless-vs-framed-kitchen-cabinets",
  "kitchen-cabinet-planning-before-installation",
  "kitchen-cabinet-installation-sequence",
  "kitchen-island-clearance-guide",
  "cabinet-fillers-panels-scribes-explained",
  "cabinet-hardware-hinges-drawer-slides-guide",
  "condo-kitchen-cabinet-renovation-miami",
  "kitchen-remodel-cost-miami",
  "kitchen-cabinet-installation-miami-guide",
  "appliance-cabinet-coordination-guide",
  "miami-high-rise-kitchen-remodeling-guide",
  "kitchen-cabinet-moisture-humidity-south-florida",
  "countertop-templating-after-cabinet-installation",
  "custom-vs-semi-custom-stock-kitchen-cabinets",
  "floor-polishing-vs-floor-restoration",
  "terrazzo-restoration-vs-replacement",
  "when-should-old-tile-be-removed",
] as const;

const legacyCabinetBlogPrefixes = [
  "cabinet-installation-miami-",
  "kitchen-cabinets-miami-",
  "kitchen-remodel-cost-guide-",
  "kitchen-remodeling-miami-",
  "kitchen-renovation-miami-",
  "millwork-installation-miami-",
] as const;

const projectPages = [
  "commercial-corridor-door-replacement-fort-lauderdale",
  "worn-concrete-floor-polishing-south-florida",
] as const;

const nextConfig: NextConfig = {
  async headers() {
    return [
      ...legacyCabinetBlogPrefixes.map((prefix) => ({
        source: `/blog/${prefix}:rest`,
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      })),
      {
        source: "/lead-radar/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/projects/open-plan-office-interior-finish-miami-dade.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/projects/reception-millwork-marble-restoration-broward.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/thank-you.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/capability-presentation.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/carpet-installation", destination: "/renovation", permanent: true },
      { source: "/carpet-installation.html", destination: "/renovation", permanent: true },
      { source: "/_pages/carpet-installation.html", destination: "/renovation", permanent: true },
      { source: "/epoxy-flooring", destination: "/floor-restoration", permanent: true },
      { source: "/epoxy-flooring.html", destination: "/floor-restoration", permanent: true },
      { source: "/_pages/epoxy-flooring.html", destination: "/floor-restoration", permanent: true },
      { source: "/blog/polished-concrete-vs-epoxy", destination: "/concrete-polishing", permanent: true },
      { source: "/blog/polished-concrete-vs-epoxy.html", destination: "/concrete-polishing", permanent: true },
      { source: "/_pages/blog/polished-concrete-vs-epoxy.html", destination: "/concrete-polishing", permanent: true },
      { source: "/projects/high-rise-office-carpet-tile-fort-lauderdale", destination: "/projects", permanent: true },
      { source: "/projects/high-rise-office-carpet-tile-fort-lauderdale.html", destination: "/projects", permanent: true },
      { source: "/_pages/projects/high-rise-office-carpet-tile-fort-lauderdale.html", destination: "/projects", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/contact", destination: "/quote", permanent: true },
      { source: "/lead-radar.html", destination: "/lead-radar/login", permanent: true },
      ...staticPages.map((page) => ({
        source: `/${page}.html`,
        destination: `/${page}`,
        permanent: true,
      })),
      { source: "/blog/index.html", destination: "/blog", permanent: true },
      ...curatedBlogPages.map((page) => ({
        source: `/blog/${page}.html`,
        destination: `/blog/${page}`,
        permanent: true,
      })),
      ...projectPages.map((page) => ({
        source: `/projects/${page}.html`,
        destination: `/projects/${page}`,
        permanent: true,
      })),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/_pages/index.html" },
        ...staticPages.map((page) => ({
          source: `/${page}`,
          destination: `/_pages/${page}.html`,
        })),
        { source: "/blog", destination: "/_pages/blog/index.html" },
        ...curatedBlogPages.map((page) => ({
          source: `/blog/${page}`,
          destination: `/_pages/blog/${page}.html`,
        })),
        ...projectPages.map((page) => ({
          source: `/projects/${page}`,
          destination: `/_pages/projects/${page}.html`,
        })),
      ],
    };
  },
};

export default nextConfig;
