import type { NextConfig } from "next";

const staticPages = [
  "about",
  "bathroom-remodeling",
  "carpet-installation",
  "concrete-polishing",
  "epoxy-flooring",
  "exterior",
  "floor-polishing",
  "floor-restoration",
  "interior-door-installation",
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
  "floor-polishing-vs-floor-restoration",
  "terrazzo-restoration-vs-replacement",
  "polished-concrete-vs-epoxy",
  "when-should-old-tile-be-removed",
] as const;

const projectPages = [
  "commercial-corridor-door-replacement-fort-lauderdale",
  "high-rise-office-carpet-tile-fort-lauderdale",
  "worn-concrete-floor-polishing-south-florida",
] as const;

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/lead-radar/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/blog",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/blog/index.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/blog/:slug*.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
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
        { source: "/", destination: "/index.html" },
        ...staticPages.map((page) => ({
          source: `/${page}`,
          destination: `/${page}.html`,
        })),
        { source: "/blog", destination: "/blog/index.html" },
        ...curatedBlogPages.map((page) => ({
          source: `/blog/${page}`,
          destination: `/blog/${page}.html`,
        })),
        ...projectPages.map((page) => ({
          source: `/projects/${page}`,
          destination: `/projects/${page}.html`,
        })),
      ],
    };
  },
};

export default nextConfig;
