import { NextRequest, NextResponse } from "next/server";

const topLevelHtmlPages = new Set([
  "about",
  "bathroom-remodeling",
  "carpet-installation",
  "concrete-polishing",
  "epoxy-flooring",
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
]);

const curatedBlogPages = new Set([
  "custom-kitchen-cabinets-miami-cost-guide",
  "mdf-vs-plywood-vs-particleboard-kitchen-cabinets",
  "frameless-vs-framed-kitchen-cabinets",
  "kitchen-cabinet-planning-before-installation",
  "kitchen-cabinet-installation-sequence",
  "kitchen-island-clearance-guide",
  "cabinet-fillers-panels-scribes-explained",
  "cabinet-hardware-hinges-drawer-slides-guide",
  "condo-kitchen-cabinet-renovation-miami",
  "kitchen-cabinet-moisture-humidity-south-florida",
  "countertop-templating-after-cabinet-installation",
  "custom-vs-semi-custom-stock-kitchen-cabinets",
  "floor-polishing-vs-floor-restoration",
  "terrazzo-restoration-vs-replacement",
  "polished-concrete-vs-epoxy",
  "when-should-old-tile-be-removed",
]);

const projectPages = new Set([
  "commercial-corridor-door-replacement-fort-lauderdale",
  "high-rise-office-carpet-tile-fort-lauderdale",
  "worn-concrete-floor-polishing-south-florida",
]);

export default function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname === "/index.html") {
    return NextResponse.redirect(new URL("/", request.url), 308);
  }

  if (pathname === "/blog/index.html") {
    return NextResponse.redirect(new URL("/blog", request.url), 308);
  }

  const topLevel = pathname.match(/^\/([^/]+)\.html$/);
  if (topLevel && topLevelHtmlPages.has(topLevel[1])) {
    return NextResponse.redirect(new URL(`/${topLevel[1]}`, request.url), 308);
  }

  const blog = pathname.match(/^\/blog\/([^/]+)\.html$/);
  if (blog && curatedBlogPages.has(blog[1])) {
    return NextResponse.redirect(new URL(`/blog/${blog[1]}`, request.url), 308);
  }

  const project = pathname.match(/^\/projects\/([^/]+)\.html$/);
  if (project && projectPages.has(project[1])) {
    return NextResponse.redirect(new URL(`/projects/${project[1]}`, request.url), 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/index.html",
    "/blog/index.html",
    "/:page.html",
    "/blog/:slug.html",
    "/projects/:slug.html",
  ],
};
