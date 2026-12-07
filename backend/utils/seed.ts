import connectToDatabase from "../config/db";
import Client from "../models/Client";
import Project from "../models/Project";
import Task from "../models/Task";
import Deliverable from "../models/Deliverable";
import Payment from "../models/Payment";

export async function seedDatabase(ownerId?: string) {
  await connectToDatabase();

  const scope = ownerId ? { ownerId } : {};
  await Promise.all([
    Client.deleteMany(scope),
    Project.deleteMany(scope),
    Task.deleteMany(scope),
    Deliverable.deleteMany(scope),
    Payment.deleteMany(scope),
  ]);

  const client1 = await Client.create({
    fullName: "Sarah Jenkins",
    email: "sarah@novatech.io",
    phone: "+1 (555) 234-5678",
    companyName: "NovaTech Solutions",
    address: "742 Evergreen Terrace, San Francisco, CA",
    notes: "Prefers async Slack communication. Weekly status check-ins on Thursdays.",
  });

  const client2 = await Client.create({
    fullName: "Marcus Vance",
    email: "marcus@apexretail.com",
    phone: "+1 (555) 987-6543",
    companyName: "Apex Retail Group",
    address: "100 Broadway St, Suite 400, New York, NY",
    notes: "Net-30 payment terms. High attention to design details.",
  });

  const client3 = await Client.create({
    fullName: "Elena Rostova",
    email: "elena@starlightmedia.co",
    phone: "+1 (555) 345-6789",
    companyName: "Starlight Media Lab",
    address: "450 Sunset Blvd, Los Angeles, CA",
    notes: "Fast turnaround required. Always open to new design proposals.",
  });

  const client4 = await Client.create({
    fullName: "David Chen",
    email: "david@greenpulse.org",
    phone: "+1 (555) 456-7890",
    companyName: "GreenPulse Organics",
    address: "12 King St, Seattle, WA",
    notes: "Eco-friendly branding guidelines. Very friendly team.",
  });

  const project1 = await Project.create({
    title: "NovaTech Cloud Dashboard UI",
    description: "End-to-end UX research, wireframing, and React component design system for their SaaS platform.",
    client: client1._id,
    budget: 8500,
    startDate: new Date("2026-09-01"),
    deadline: new Date("2026-11-20"),
    priority: "High",
    status: "In Progress",
    progress: 75,
  });

  const project2 = await Project.create({
    title: "Apex E-Commerce Mobile App Redesign",
    description: "Revamp customer checkout flow, navigation, product discovery, and micro-interactions.",
    client: client2._id,
    budget: 12000,
    startDate: new Date("2026-08-15"),
    deadline: new Date("2026-10-30"),
    priority: "High",
    status: "Completed",
    progress: 100,
  });

  const project3 = await Project.create({
    title: "Starlight Brand Identity & Pitch Deck",
    description: "Visual identity guidelines, logo pack, presentation templates, and marketing collaterals.",
    client: client3._id,
    budget: 4500,
    startDate: new Date("2026-10-01"),
    deadline: new Date("2026-11-15"),
    priority: "Medium",
    status: "In Progress",
    progress: 40,
  });

  const project4 = await Project.create({
    title: "GreenPulse Direct-to-Consumer Storefront",
    description: "Shopify headless custom storefront with Next.js and Tailwind CSS.",
    client: client4._id,
    budget: 6800,
    startDate: new Date("2026-11-01"),
    deadline: new Date("2026-12-15"),
    priority: "Medium",
    status: "Planning",
    progress: 15,
  });

  const project5 = await Project.create({
    title: "Apex Seasonal Campaign Microsite",
    description: "Interactive landing page with dynamic countdown and promotional reward system.",
    client: client2._id,
    budget: 3200,
    startDate: new Date("2026-09-10"),
    deadline: new Date("2026-10-15"),
    priority: "Low",
    status: "Completed",
    progress: 100,
  });

  await Task.create([
    {
      title: "Design System Tokens & Color Palette",
      project: project1._id,
      status: "Completed",
      priority: "High",
      dueDate: new Date("2026-09-15"),
      description: "Define semantic colors, typography scale, and dark mode tokens.",
    },
    {
      title: "Interactive Analytics Charts Prototype",
      project: project1._id,
      status: "Completed",
      priority: "High",
      dueDate: new Date("2026-10-05"),
      description: "Figma prototype for revenue and user retention data tables.",
    },
    {
      title: "Responsive Navigation and Mobile Drawers",
      project: project1._id,
      status: "In Progress",
      priority: "Medium",
      dueDate: new Date("2026-11-10"),
      description: "Implement touch gestures and collapsible sidebar responsive layout.",
    },
    {
      title: "User Acceptance Testing & Bug Squashing",
      project: project1._id,
      status: "To Do",
      priority: "Medium",
      dueDate: new Date("2026-11-18"),
      description: "Conduct usability sessions with 5 beta customers.",
    },
    {
      title: "Cart & Checkout Funnel Wireframes",
      project: project2._id,
      status: "Completed",
      priority: "High",
      dueDate: new Date("2026-09-01"),
      description: "Streamline one-click payment and address autocompletion.",
    },
    {
      title: "Payment Gateway Integration QA",
      project: project2._id,
      status: "Completed",
      priority: "High",
      dueDate: new Date("2026-10-20"),
      description: "Test edge cases for failed cards and 3D Secure verification.",
    },
    {
      title: "Primary Logo Variations & Monogram",
      project: project3._id,
      status: "Completed",
      priority: "High",
      dueDate: new Date("2026-10-10"),
      description: "Deliver vector formats (SVG, EPS, PDF, high-res PNG).",
    },
    {
      title: "Keynote & Google Slides Pitch Deck",
      project: project3._id,
      status: "In Progress",
      priority: "Medium",
      dueDate: new Date("2026-11-12"),
      description: "15 investor-ready slides with customized chart templates.",
    },
    {
      title: "Information Architecture & Product Catalog Tree",
      project: project4._id,
      status: "Completed",
      priority: "Medium",
      dueDate: new Date("2026-11-05"),
      description: "Map categories, tags, and product variant taxonomy.",
    },
    {
      title: "Figma Wireframes for Product Detail Page",
      project: project4._id,
      status: "In Progress",
      priority: "High",
      dueDate: new Date("2026-11-25"),
      description: "Include nutritional facts, subscription toggle, and customer reviews.",
    },
  ]);

  await Deliverable.create([
    {
      title: "Figma UI Kit & Component Library",
      description: "Complete design file containing 120+ variants, auto-layout components, and icons.",
      project: project1._id,
      submissionDate: new Date("2026-10-01"),
      fileUrl: "https://figma.com/file/novatech-ui-kit",
      status: "Approved",
    },
    {
      title: "Interactive Prototype v1.2",
      description: "Clickable preview for the client executive review meeting.",
      project: project1._id,
      submissionDate: new Date("2026-10-25"),
      fileUrl: "https://figma.com/proto/novatech-dashboard-v1",
      status: "Submitted",
    },
    {
      title: "Complete Mobile App Asset Pack & Spec",
      description: "Exported iOS 3x and Android xxxhdpi assets plus Zeplin handoff specs.",
      project: project2._id,
      submissionDate: new Date("2026-10-28"),
      fileUrl: "https://dropbox.com/s/apex-app-assets.zip",
      status: "Approved",
    },
    {
      title: "Brand Style Guide Book (PDF)",
      description: "48-page brand guidelines detailing typography, tone of voice, and logo do/donts.",
      project: project3._id,
      submissionDate: new Date("2026-10-20"),
      fileUrl: "https://drive.google.com/starlight-brand-guide.pdf",
      status: "Revision Required",
    },
  ]);

  await Payment.create([
    {
      client: client1._id,
      project: project1._id,
      amount: 4250,
      paymentDate: new Date("2026-09-02"),
      paymentMethod: "Bank Transfer",
      notes: "50% upfront milestone deposit received.",
    },
    {
      client: client2._id,
      project: project2._id,
      amount: 6000,
      paymentDate: new Date("2026-08-16"),
      paymentMethod: "Bank Transfer",
      notes: "Phase 1 initiation deposit.",
    },
    {
      client: client2._id,
      project: project2._id,
      amount: 6000,
      paymentDate: new Date("2026-10-31"),
      paymentMethod: "Bank Transfer",
      notes: "Final sign-off payment received upon completion.",
    },
    {
      client: client2._id,
      project: project5._id,
      amount: 3200,
      paymentDate: new Date("2026-10-16"),
      paymentMethod: "Credit Card",
      notes: "Full payment for campaign microsite.",
    },
    {
      client: client3._id,
      project: project3._id,
      amount: 2250,
      paymentDate: new Date("2026-10-02"),
      paymentMethod: "PayPal",
      notes: "Deposit for brand identity design.",
    },
  ]);

  return {
    clients: 4,
    projects: 5,
    tasks: 10,
    deliverables: 4,
    payments: 5,
  };
}
