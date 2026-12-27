import charger from "../../public/images/solar/home-car-charger.jpg";
import cleaning from "../../public/images/solar/panel-cleaning.jpg";
import installation from "../../public/images/solar/solar-battery-installation.jpg";
import review from "../../public/images/solar/solar-client-review.jpg";

/** Everything the solar page says. GLTS must confirm the scope; see docs/launch-checklist.md. */
export const solar = {
  slug: "solar-services",
  path: "/solar-services",
  name: "GreenLeaf Solar Services",
  metaTitle: "GreenLeaf Solar Services Karachi | GLTS",
  metaDescription: "Solar power for homes, businesses and farms from GLTS in Karachi. Compare on-grid, hybrid and off-grid systems, estimate a size and request a site survey.",
  lead: "Solar systems for homes, businesses and farms, from the first site survey to installation and maintenance.",
  places: [
    { title: "Homes", text: "Rooftop systems planned around your bill, your roof and how much load-shedding you get." },
    { title: "Shops, offices and factories", text: "Daytime loads such as cooling, motors and lighting suit solar well. We look at your load pattern before suggesting a size." },
    { title: "Farms and tube wells", text: "Solar pumping for water supply and irrigation, sized from the pump, the depth and the water you need each day." },
    { title: "Street and area lighting", text: "Solar lights for roads, yards, parking and boundary walls, with no cable to lay between poles." },
  ],
  work: [
    { title: "Site survey and design", text: "We check the roof, shading, wiring and your electricity bills, then propose a system with its main components listed." },
    { title: "Supply and installation", text: "Mounting structure, panels, inverter, protection, earthing and cabling, installed and tested as one job." },
    { title: "Batteries and hybrid upgrades", text: "Backup added to a new system, or to an existing one if its inverter and wiring allow it." },
    { title: "Net billing paperwork", text: "Help with preparing the application to your electricity company, so that you can sell surplus units." },
    { title: "Checking a weak system", text: "If your plant makes less than it used to, we look for shading, dirt, wiring faults and wrong settings before anyone suggests new parts." },
    { title: "Cleaning and maintenance", text: "Panel cleaning, tightening of connections, and inverter and earthing checks, on a schedule that suits the site." },
  ],
  /** Videos of GLTS's own work on its public Facebook page. Add one entry for each video. A tall cover picture means an upright video. */
  projects: [
    {
      title: "Rooftop panel cleaning",
      text: "Dust had covered the panels on this roof. Our team washed them down, and the video shows them before, during and after.",
      url: "https://www.facebook.com/reel/1010214008403129",
      poster: cleaning,
      alt: "Two technicians washing rooftop solar panels, with cleaned panels beside dusty ones",
    },
    {
      title: "Solar and battery installation",
      text: "Panels on a raised steel frame, with the inverter and protection boards indoors. The video also shows the system’s live readings.",
      url: "https://www.facebook.com/reel/2032704117685761",
      poster: installation,
      alt: "Solar panels on a raised steel frame above a rooftop",
    },
    {
      title: "A client on their new solar system",
      text: "A client talks about their new solar installation and how the work went.",
      url: "https://www.facebook.com/reel/1196640199911908",
      poster: review,
      alt: "A client speaking to the camera beside a ladder",
    },
    {
      title: "Client review at home",
      text: "A client talks about our work. The video shows the car charger on the wall and its protection board.",
      url: "https://www.facebook.com/reel/29611797988508121",
      poster: charger,
      alt: "A protection board with breakers and a meter on a wall, wired to a car charger",
    },
  ],
  steps: [
    { title: "Send your details", text: "Share a recent electricity bill, your location and what you want to run." },
    { title: "Site survey", text: "We look at the roof or ground, the shading and your main electrical panel." },
    { title: "Design and quotation", text: "You receive the system size, the components and the price in writing." },
    { title: "Installation and handover", text: "We install and test the system, then show you how to read it and look after it." },
  ],
  tellUs: ["A recent electricity bill, or your monthly units", "City and type of building", "Roof type and rough open area", "What must keep running during load-shedding"],
  faqs: [
    { q: "On-grid, hybrid or off-grid: which one do I need?", a: "On-grid has no batteries and suits places with a steady supply and most use in the daytime. Hybrid adds batteries, so chosen circuits keep running during load-shedding. Off-grid is for places with no grid connection. We suggest one after looking at your load and supply." },
    { q: "Will solar work during load-shedding?", a: "A standard on-grid system switches off when the grid does, to protect people working on the lines. To keep running you need a hybrid or off-grid system with batteries sized for the load." },
    { q: "Is net metering still available?", a: "For new connections, NEPRA’s 2026 Prosumer Regulations replaced net metering with net billing. The units you buy and the units you sell are priced separately, so using your own solar power during the day matters more than before. The rules and rates can change, so check the current position with your electricity company before you decide." },
    { q: "How much roof space do I need?", a: "As a rough guide, each kilowatt needs about two modern panels, or around 50 square feet of panel, plus space to walk and to avoid shading. The survey gives the real figure." },
    { q: "How should the panels be looked after?", a: "Dust is the usual cause of lost output in Karachi, so regular cleaning helps. Connections, earthing and inverter alarms should also be checked from time to time." },
  ],
};

/** How each system behaves. Links name the lines that light up in the diagram. */
export type Link = "solar" | "home" | "charge" | "discharge" | "import" | "export";
export const systems = {
  hybrid: { label: "Hybrid", about: "Solar, batteries and the grid together." },
  ongrid: { label: "On-grid", about: "Solar and the grid, without batteries." },
  offgrid: { label: "Off-grid", about: "Solar and batteries, with no grid connection." },
} as const;
export const moments = { day: "Daytime", night: "Night", outage: "Load-shedding" } as const;
export type System = keyof typeof systems;
export type Moment = keyof typeof moments;

export const behaviour: Record<System, Record<Moment, { on: Link[]; text: string }>> = {
  hybrid: {
    day: { on: ["solar", "home", "charge", "export"], text: "Panels run the building first, then charge the batteries. What is left can go to the grid." },
    night: { on: ["discharge", "home", "import"], text: "The batteries supply the building until they reach their set limit. The grid covers the rest." },
    outage: { on: ["solar", "discharge", "home"], text: "The system separates from the grid. Panels, when there is sun, and batteries keep the chosen circuits running." },
  },
  ongrid: {
    day: { on: ["solar", "home", "export"], text: "Panels run the building first. Surplus goes to the grid." },
    night: { on: ["import", "home"], text: "All power comes from the grid, as it does today." },
    outage: { on: [], text: "The inverter switches off, even in full sun, to protect people working on the lines. The building has no power." },
  },
  offgrid: {
    day: { on: ["solar", "home", "charge"], text: "Panels run the building and charge the batteries for the night." },
    night: { on: ["discharge", "home"], text: "The batteries carry the whole load, so they must be sized for it." },
    outage: { on: ["solar", "discharge", "home"], text: "Nothing changes, because the system does not use the grid." },
  },
};
