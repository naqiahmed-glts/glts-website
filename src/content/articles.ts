export type Article = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  published: string;
  updated: string;
  sections: { heading: string; paragraphs?: string[]; list?: string[]; table?: { head: string[]; rows: string[][] } }[];
  links: { href: string; label: string }[];
};

const date = "2026-12-24";

export const articles: Article[] = [
  {
    slug: "chiller-maintenance-checklist",
    title: "Chiller maintenance checklist for facility teams",
    metaTitle: "Chiller Maintenance Checklist for Facility Teams | GLTS",
    metaDescription:
      "A practical chiller maintenance checklist: the readings to log each day, the checks to plan through the year and the changes that need a technician.",
    summary: "What to log every day, what to plan through the year, and which changes should prompt a call.",
    published: date,
    updated: date,
    sections: [
      { heading: "Start with a baseline", paragraphs: ["A reading means little without something to compare it with. Record a full set of readings when the chiller is clean and working well, and note the load and outdoor conditions. Later readings taken at a similar load will show what has changed.", "The manufacturer’s manual takes priority over any general checklist, including this one."] },
      { heading: "Daily or per-shift log", list: ["Entering and leaving chilled-water temperatures", "Entering and leaving condenser-water temperatures, or outdoor air temperature for air-cooled units", "Suction and discharge pressures", "Oil pressure and level, where the machine shows them", "Motor current and percentage load", "Active alarms, unusual noise, vibration or oil stains"] },
      { heading: "Periodic checks", table: { head: ["Area", "What to check"], rows: [["Refrigerant circuit", "Signs of leakage, sight glass condition, filter-drier temperature drop"], ["Compressor", "Oil condition, vibration, crankcase heater operation"], ["Electrical", "Terminal tightness, contactor wear, motor insulation, carried out with the supply isolated"], ["Heat exchangers", "Approach temperature trend, tube fouling, coil cleanliness"], ["Controls", "Sensor readings against a calibrated instrument, safety cut-out settings"], ["Water side", "Flow, strainers, water treatment records"]] } },
      { heading: "Changes that need attention", paragraphs: ["Have the unit checked if the condenser approach keeps rising at a similar load, if oil has to be added repeatedly, or if the same alarm returns after a reset. Each points to a cause that will not clear by itself.", "Refrigerant and electrical work should only be carried out by trained people with the correct isolation in place."] },
    ],
    links: [
      { href: "/services/chiller-repair-maintenance", label: "Chiller repair and maintenance" },
      { href: "/services/hvac-plant-operation-maintenance", label: "HVAC plant operation and maintenance" },
    ],
  },
  {
    slug: "air-cooled-vs-water-cooled-chillers",
    title: "Air-cooled vs water-cooled chillers",
    metaTitle: "Air-Cooled vs Water-Cooled Chillers Compared | GLTS",
    metaDescription:
      "Compare air-cooled and water-cooled chillers on energy use, water, space and maintenance, with the questions to settle before choosing a system.",
    summary: "How the two types differ in energy, water, space and upkeep, and what to settle before choosing.",
    published: date,
    updated: date,
    sections: [
      { heading: "The basic difference", paragraphs: ["Both types make chilled water in the same way. They differ in how they get rid of heat. An air-cooled chiller blows outdoor air over a condenser coil. A water-cooled chiller passes heat to condenser water, which is usually cooled in a cooling tower."] },
      { heading: "Side by side", table: { head: ["Factor", "Air-cooled", "Water-cooled"], rows: [["Energy use", "Usually higher, especially in hot weather", "Usually lower at larger capacities, but tower fans and pumps must be counted"], ["Water", "No condenser water", "Continuous make-up water and treatment"], ["Space", "Outdoor space with free airflow", "Plant room plus space for a cooling tower"], ["Maintenance", "Coil cleaning and fan checks", "Tube cleaning, tower care and water treatment"], ["Installation", "Fewer components", "More pipework, pumps and controls"]] } },
      { heading: "Points that matter in Karachi", paragraphs: ["High summer temperatures raise the condensing pressure of air-cooled machines, so check capacity at your real design temperature and not only at the catalogue rating.", "Salt-laden coastal air can corrode condenser coils, which makes coil protection and regular washing worth discussing. For water-cooled systems, the hardness, cost and reliability of the water supply need the same attention."] },
      { heading: "Before you decide", list: ["What is the cooling load through the day and the year?", "Is a dependable supply of suitable water available?", "Where can equipment go, and is noise a concern?", "Who will look after tower and water treatment?", "What do energy, water and maintenance cost over the life of the plant?"] },
    ],
    links: [
      { href: "/services/hvac-mep-projects", label: "HVAC and MEP projects" },
      { href: "/services/chiller-repair-maintenance", label: "Chiller repair and maintenance" },
    ],
  },
  {
    slug: "when-to-descale-heat-exchangers",
    title: "When to descale a heat exchanger or condenser",
    metaTitle: "When to Descale a Heat Exchanger or Condenser | GLTS",
    metaDescription:
      "Learn how scale affects a condenser, how to track approach temperature, what else causes the same symptoms and how to plan a safe descaling job.",
    summary: "Use approach temperature to spot scale, and rule out the faults that look like it.",
    published: date,
    updated: date,
    sections: [
      { heading: "Why scale matters", paragraphs: ["Minerals dissolved in water settle on warm surfaces as a hard layer that conducts heat poorly. In a condenser, the refrigerant then has to run at a higher temperature and pressure to reject the same heat, and the compressor uses more power to do it."] },
      { heading: "The number to watch", paragraphs: ["Condenser approach is the condensing temperature minus the leaving condenser-water temperature. It should be compared at a similar load and water flow. A steady rise from your own clean baseline is more useful than any single target figure."] },
      { heading: "Rule these out first", list: ["Low condenser-water flow or a blocked strainer", "Air or other non-condensable gas in the refrigerant circuit", "Refrigerant overcharge", "Faulty temperature sensor or pressure transducer", "Poor cooling tower performance, which raises the entering water temperature"] },
      { heading: "Planning the work", paragraphs: ["The cleaning method has to suit both the deposit and the metal. An unsuitable chemical or excessive contact time can damage tubes, so the material and condition should be established first.", "Plan the isolation, drainage, ventilation and disposal of waste liquid before the shutdown. Afterwards, record a new set of readings as the next baseline and review the water treatment, or the scale will return."] },
    ],
    links: [
      { href: "/services/heat-exchanger-descaling", label: "Heat exchanger descaling" },
      { href: "/products/category/temperature-sensors", label: "Temperature sensors" },
    ],
  },
  {
    slug: "how-to-identify-hvac-part-number",
    title: "How to identify an HVAC part number",
    metaTitle: "How to Identify an HVAC or Chiller Part Number | GLTS",
    metaDescription:
      "Find the right HVAC or chiller part number: where to look, how to read suffixes and superseded numbers, and what to send when the label is missing.",
    summary: "Where to look, why suffixes matter, and what to send if the label has gone.",
    published: date,
    updated: date,
    sections: [
      { heading: "Know which number you are reading", table: { head: ["Number", "What it identifies"], rows: [["Equipment model", "The type and configuration of the chiller or unit"], ["Serial number", "That individual machine and its build"], ["Part number", "The component itself, often with a revision or suffix"], ["Component maker’s number", "The number used by the sensor, valve or motor manufacturer"]] } },
      { heading: "Where to look", list: ["Label, stamp or cable tag on the component", "The parts list or wiring diagram inside the panel door", "The service manual for the equipment model", "Old packaging, invoices or maintenance records"] },
      { heading: "Copy it exactly", paragraphs: ["Write down every group of digits, letter and suffix. A final digit can mean a different voltage, connector or range. Spaces and hyphens matter less: our catalog search ignores them, so 025-52739-000 and 02552739000 are treated as the same number.", "Similar characters cause mistakes. Check 0 against O, 1 against I and 8 against B, and send a photo when in doubt."] },
      { heading: "If the number has been superseded", paragraphs: ["Manufacturers replace part numbers over time. A newer number can be a direct replacement, or it can need a kit, different wiring or new software. Always check it against the equipment serial number."] },
      { heading: "If there is no number at all", list: ["Photograph the part from several sides with a ruler in view", "Show where it is fitted and how it is connected", "Photograph the equipment nameplate", "Note measurements, voltage and any other markings"] },
    ],
    links: [
      { href: "/products", label: "Search the parts catalog" },
      { href: "/services/industrial-chiller-oem-parts", label: "Industrial chiller parts sourcing" },
    ],
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
