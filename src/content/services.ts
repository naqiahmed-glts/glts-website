import type { StaticImageData } from "next/image";
import { solar } from "./solar";
import chiller from "../../public/images/services/chiller-repair-maintenance.png";
import compressor from "../../public/images/services/compressor-overhauling.png";
import descaling from "../../public/images/services/heat-exchanger-descaling.png";
import mep from "../../public/images/services/hvac-mep-projects.png";
import plant from "../../public/images/services/hvac-plant-operation-maintenance.png";
import parts from "../../public/images/services/industrial-chiller-oem-parts.png";

export type Service = {
  slug: string;
  name: string;
  summary: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  image: StaticImageData;
  imageAlt: string;
  scope: { title: string; text: string }[];
  equipmentNote: string;
  equipment: { label: string; value: string }[];
  benefits: string[];
  process: string[];
  tellUs: string[];
  faqs: { q: string; a: string }[];
  relatedServices: string[];
  relatedCategories: string[];
};

export const services: Service[] = [
  {
    slug: "chiller-repair-maintenance",
    name: "Chiller Repair & Maintenance",
    summary: "Fault diagnosis, repair, controls troubleshooting and planned maintenance for air- and water-cooled chillers.",
    metaTitle: "Chiller Repair & Maintenance Karachi | GLTS",
    metaDescription:
      "Explore industrial chiller repair and maintenance, equipment diagnostics and control troubleshooting for supported York, Carrier and Trane systems.",
    h1: "Chiller repair and maintenance",
    lead: "We diagnose and repair industrial and commercial chillers, from refrigerant-side faults to the control panel, and maintain them so problems are found earlier.",
    image: chiller,
    imageAlt: "Air-cooled chiller with its electrical panel open for inspection",
    scope: [
      { title: "Fault diagnosis", text: "Reading alarms and operating data, then checking the refrigerant, electrical and water sides to find the cause rather than the symptom." },
      { title: "Mechanical and refrigerant repair", text: "Repair work on the components identified during diagnosis, agreed with you before it starts." },
      { title: "Control panel troubleshooting", text: "Tracing faults in sensors, transducers, wiring, control cards and operator displays." },
      { title: "Planned maintenance", text: "Regular inspection, cleaning and recording of operating readings, so changes in performance can be seen over time." },
    ],
    equipmentNote: "Series named in GLTS’s service information. Please send your exact model so we can confirm support.",
    equipment: [
      { label: "Carrier", value: "19XR / XV, 30 GTN, GX, HXC, XW" },
      { label: "York", value: "YCAL, YCWL, YVAA, YCIV, YK" },
      { label: "Trane", value: "Enquire with the model number" },
      { label: "Other makes", value: "Enquire with a photo of the nameplate" },
    ],
    benefits: [
      "A clear explanation of the fault before you commit to parts",
      "Mechanical and control-panel checks handled together",
      "Operating records that help you plan shutdowns and spares",
    ],
    process: [
      "Send the model, serial number, alarm code and symptoms.",
      "We review them and arrange an inspection if one is needed.",
      "You receive a quotation listing the proposed work and parts.",
      "Work is scheduled around your cooling load and site access.",
    ],
    tellUs: ["Chiller make, model and serial number", "Alarm code or description of the fault", "Air-cooled or water-cooled", "Whether the unit is running, limited or stopped"],
    faqs: [
      { q: "What should I record before calling about a chiller fault?", a: "Note the alarm code, entering and leaving water temperatures, suction and discharge pressures, and what changed before the fault. A photo of the display and nameplate is often enough to start." },
      { q: "Should I keep resetting a chiller that trips?", a: "No. A safety trip is protecting the machine. Repeated resets can turn a small fault into compressor damage, so record the alarm and have the cause checked." },
      { q: "Can you help if only the control panel is faulty?", a: "Yes. Control panel troubleshooting is part of this service, including sensors, transducers, control cards and displays." },
    ],
    relatedServices: ["compressor-overhauling", "heat-exchanger-descaling"],
    relatedCategories: ["temperature-sensors", "pressure-transducers", "control-boards"],
  },
  {
    slug: "compressor-overhauling",
    name: "Compressor Overhauling",
    summary: "Overhaul and repair of refrigeration compressors, including component and gasket replacement and motor rewinding.",
    metaTitle: "Compressor Overhauling & Repair Pakistan | GLTS",
    metaDescription:
      "Request refrigeration and chiller compressor overhauling, replacement parts, gasket replacement and motor rewinding support from GLTS.",
    h1: "Compressor overhauling and repair",
    lead: "We strip, inspect and rebuild refrigeration and chiller compressors, replacing worn components and gaskets and rewinding motors where required.",
    image: compressor,
    imageAlt: "Dismantled screw compressor showing the rotor, housing and motor windings",
    scope: [
      { title: "Strip-down and inspection", text: "The compressor is opened so that wear, scoring, contamination and motor condition can be assessed." },
      { title: "Component replacement", text: "Worn or damaged internal parts are identified and replaced as agreed in the quotation." },
      { title: "Gasket replacement", text: "Joints disturbed during the overhaul are resealed with suitable gaskets." },
      { title: "Motor rewinding", text: "Damaged compressor motor windings can be rewound when the motor is suitable for repair." },
    ],
    equipmentNote: "Compressor makes named in GLTS’s service information. Coverage of a specific model is confirmed on enquiry.",
    equipment: [
      { label: "Chiller makes", value: "Carrier-Carlyl, Trane, York" },
      { label: "Compressor makes", value: "Bitzer, Copeland, RefComp, Dorin" },
    ],
    benefits: [
      "Findings from the strip-down inform the decision to repair or replace",
      "Mechanical and motor work considered as one job",
      "The original failure is investigated, not only the damage it caused",
    ],
    process: [
      "Send the compressor nameplate details and failure symptoms.",
      "We review the history and arrange inspection of the compressor.",
      "You receive a quotation based on the condition found.",
      "The approved overhaul goes ahead and the return is planned with you.",
    ],
    tellUs: ["Compressor make, model and serial number", "Refrigerant and approximate running hours", "Noise, trip, oil or electrical symptoms", "Whether the compressor has been removed"],
    faqs: [
      { q: "When does a compressor need an overhaul?", a: "Rising noise or vibration, falling oil pressure, metal in the oil, loss of capacity or reaching the manufacturer’s service interval are all reasons to have it assessed." },
      { q: "Is overhauling better than replacing the compressor?", a: "It depends on the condition of the housing, rotors or crankshaft and motor, and on how easily a replacement can be sourced. An inspection gives you the evidence to compare both." },
      { q: "Why check the rest of the refrigerant circuit?", a: "Burnt motor residue, moisture or liquid returning to the compressor can damage a rebuilt unit. The cause should be corrected before the compressor goes back into service." },
    ],
    relatedServices: ["chiller-repair-maintenance", "industrial-chiller-oem-parts"],
    relatedCategories: ["pressure-transducers", "temperature-sensors"],
  },
  {
    slug: "industrial-chiller-oem-parts",
    name: "Industrial Chiller OEM Parts",
    summary: "Sourcing enquiries for sensors, transducers, control cards, controllers, HMI and other chiller components.",
    metaTitle: "Industrial Chiller OEM Parts Pakistan | GLTS",
    metaDescription:
      "Enquire about chiller sensors, pressure transducers, control cards, controllers and HMI components for supported equipment and brands.",
    h1: "Industrial chiller parts sourcing",
    lead: "Send us a part number, a nameplate or a photo of the failed component. We help identify the part and quote for its supply.",
    image: parts,
    imageAlt: "Range of HVAC components including fans, compressors, coils and controls",
    scope: [
      { title: "Sensors and transducers", text: "Temperature sensors and pressure transducers used for chiller control and protection." },
      { title: "Control cards and controllers", text: "Boards, input/output cards and microprocessor controllers." },
      { title: "HMI components", text: "Operator displays, keypads and interface modules." },
      { title: "Other HVAC components", text: "Ask about compressors, motors, valves and accessories that are not listed in the catalog." },
    ],
    equipmentNote: "Brand names describe the equipment the parts are for. The manufacturer and status of each item are confirmed in the quotation.",
    equipment: [
      { label: "York", value: "Chiller sensors, controls and components" },
      { label: "Carrier", value: "Chiller sensors, controls and components" },
      { label: "Trane", value: "Chiller sensors, controls and components" },
    ],
    benefits: [
      "Enquire by part number, nameplate or photo",
      "Superseded numbers and compatibility are raised before you order",
      "The same team can advise on the repair the part is for",
    ],
    process: [
      "Search the catalog or send the part number and quantity.",
      "We check the number against your equipment model and serial.",
      "You receive a quotation with the item and its availability.",
      "After approval, supply is arranged with your procurement team.",
    ],
    tellUs: ["Part number, including any suffix or revision", "Quantity required", "Equipment make, model and serial number", "Photo of the label if the number is unclear"],
    faqs: [
      { q: "What if the part number is worn off?", a: "Send the chiller model and serial number, where the part is fitted, and photos with a ruler for scale. These usually narrow down the options." },
      { q: "What does it mean when a part is superseded?", a: "The manufacturer has replaced the old number with a newer one. The replacement may need different wiring, software or fittings, so it should be checked against your equipment." },
      { q: "Do you show prices and stock online?", a: "No. The catalog is for enquiries. Price and availability are confirmed in a quotation." },
    ],
    relatedServices: ["chiller-repair-maintenance", "compressor-overhauling"],
    relatedCategories: ["temperature-sensors", "pressure-transducers", "control-boards", "controllers", "hmi-displays"],
  },
  {
    slug: "hvac-plant-operation-maintenance",
    name: "HVAC Plant Operation & Maintenance",
    summary: "Operation, preventive and corrective maintenance of A/C and electromechanical plant.",
    metaTitle: "HVAC Plant Operation & Maintenance Karachi | GLTS",
    metaDescription:
      "Request HVAC plant operation and maintenance services for commercial and industrial A/C and electromechanical systems from GLTS in Karachi.",
    h1: "HVAC plant operation and maintenance",
    lead: "We operate and maintain air-conditioning and electromechanical systems with attention to safety, running cost and dependable cooling.",
    image: plant,
    imageAlt: "Technician taking readings beside a water-cooled chiller in a plant room",
    scope: [
      { title: "Plant operation", text: "Routine running of the plant, with readings logged and unusual conditions reported." },
      { title: "Preventive maintenance", text: "Scheduled inspection, cleaning, adjustment and checks based on the equipment and its duty." },
      { title: "Corrective maintenance", text: "Investigation and repair of faults found during operation or inspection." },
      { title: "Electromechanical systems", text: "Care of the pumps, fans, motors and panels that the cooling system depends on." },
    ],
    equipmentNote: "The equipment covered is agreed for each site after reviewing the asset list.",
    equipment: [
      { label: "Cooling plant", value: "Chillers, cooling towers, pumps" },
      { label: "Air side", value: "Air handling units, fan coil units, ventilation" },
      { label: "Electrical", value: "Motors, starters and control panels" },
    ],
    benefits: [
      "Planned work can be scheduled for low-load periods",
      "Regular logs show gradual loss of performance",
      "One maintenance scope for connected mechanical and electrical plant",
    ],
    process: [
      "Share your equipment list, operating hours and site location.",
      "We review the plant, its condition and existing records.",
      "You receive a proposed scope and maintenance schedule.",
      "Work starts to the schedule agreed with your facility team.",
    ],
    tellUs: ["Type and approximate capacity of the plant", "Site location and operating hours", "One-off work or an annual maintenance contract", "Known faults or recent repairs"],
    faqs: [
      { q: "What is the difference between operation and maintenance?", a: "Operation covers running the plant day to day and recording how it performs. Maintenance covers the planned and corrective work that keeps the equipment in good condition." },
      { q: "Can we enquire about an annual maintenance contract?", a: "Yes. Include an equipment list and your preferred visit frequency. The scope and terms are set out in the quotation." },
      { q: "How often should HVAC plant be serviced?", a: "It depends on the manufacturer’s schedule, operating hours, air and water quality, and how critical the cooling is. We review these before suggesting a frequency." },
    ],
    relatedServices: ["chiller-repair-maintenance", "heat-exchanger-descaling"],
    relatedCategories: ["temperature-sensors", "controllers"],
  },
  {
    slug: "heat-exchanger-descaling",
    name: "Heat Exchanger Descaling",
    summary: "Scale removal for shell-and-tube heat exchangers, cooling towers and condensers.",
    metaTitle: "Heat Exchanger & Chiller Descaling Karachi | GLTS",
    metaDescription:
      "GLTS provides heat exchanger descaling services for shell-and-tube systems, cooling towers and condensers. Request a technical consultation.",
    h1: "Heat exchanger and condenser descaling",
    lead: "Scale insulates heat-transfer surfaces and makes a chiller work harder. We inspect and descale the exchangers, towers and condensers in your cooling system.",
    image: descaling,
    imageAlt: "Technician cleaning the tubes of an open shell-and-tube heat exchanger",
    scope: [
      { title: "Condition inspection", text: "The type and extent of fouling are assessed, along with the condition of tubes and accessible surfaces." },
      { title: "Method selection", text: "The cleaning approach is chosen to suit the deposit, the materials and the condition of the equipment." },
      { title: "Descaling", text: "Deposits are removed from the agreed equipment, with isolation and drainage planned with your site team." },
      { title: "Follow-up checks", text: "The equipment is checked after cleaning and findings such as corrosion or water-quality concerns are reported." },
    ],
    equipmentNote: "Tell us the tube material if you know it, because it affects which cleaning methods are suitable.",
    equipment: [
      { label: "Heat exchangers", value: "Shell-and-tube" },
      { label: "Condensers", value: "Water-cooled and air-cooled" },
      { label: "Heat rejection", value: "Cooling towers" },
    ],
    benefits: [
      "Cleaner surfaces restore heat transfer lost to scale",
      "Lower condensing pressure reduces the load on the compressor",
      "Opening the exchanger gives a chance to spot corrosion",
    ],
    process: [
      "Tell us the equipment type, size and current symptoms.",
      "We review operating data and inspect the equipment where needed.",
      "You receive a quotation with the proposed cleaning scope.",
      "Descaling is carried out during an agreed shutdown.",
    ],
    tellUs: ["Type and size of the heat exchanger or tower", "Tube material, if known", "Water source and existing treatment", "Available shutdown window"],
    faqs: [
      { q: "How do I know a condenser is scaled?", a: "Typical signs are a rising condensing pressure and a growing gap between condensing temperature and leaving water temperature at a similar load. Low water flow or trapped air can look the same, so these should be checked too." },
      { q: "Does the chiller have to be shut down?", a: "The equipment being cleaned has to be isolated. Sites with standby capacity may be able to keep cooling during the work." },
      { q: "Will scale come back?", a: "It can if the water conditions that caused it do not change. Water treatment, blowdown and regular monitoring slow it down." },
    ],
    relatedServices: ["chiller-repair-maintenance", "hvac-plant-operation-maintenance"],
    relatedCategories: ["temperature-sensors", "pressure-transducers"],
  },
  {
    slug: "hvac-mep-projects",
    name: "HVAC & MEP Projects",
    summary: "Design and installation of HVAC and MEP systems around each project’s requirements.",
    metaTitle: "HVAC & MEP Design and Installation Karachi | GLTS",
    metaDescription:
      "Explore GLTS HVAC and MEP design and installation services for industrial and commercial projects. Contact the team to discuss your requirements.",
    h1: "HVAC and MEP design and installation",
    lead: "We work with owners and consultants on HVAC and MEP projects, from the first technical discussion through design and installation to handover.",
    image: mep,
    imageAlt: "Rooftop packaged HVAC units connected to insulated ductwork",
    scope: [
      { title: "Engineering consultation", text: "A review of the space, its use, the cooling need and any existing services." },
      { title: "System design", text: "An HVAC design developed around the project’s requirements and constraints." },
      { title: "Installation", text: "Installation of the agreed systems, coordinated with other work on site." },
      { title: "Handover", text: "Completion of the agreed scope and handover to the people who will run the system." },
    ],
    equipmentNote: "Electrical, plumbing and commissioning responsibilities are defined for each project in the quotation.",
    equipment: [
      { label: "Project types", value: "Industrial and commercial" },
      { label: "Work types", value: "New installations, replacements and extensions" },
      { label: "Systems", value: "HVAC and associated MEP services" },
    ],
    benefits: [
      "Design decisions informed by hands-on maintenance experience",
      "One team from concept to handover",
      "Access for future servicing considered at the design stage",
    ],
    process: [
      "Share drawings, a brief or a description of the space.",
      "We discuss the requirements and visit the site if appropriate.",
      "You receive a proposal with a defined scope.",
      "Installation is planned, carried out and handed over.",
    ],
    tellUs: ["Building type, area and location", "Project stage and target dates", "Drawings or a schedule of requirements", "Existing equipment that will stay in use"],
    faqs: [
      { q: "When should an HVAC contractor be involved?", a: "Early, ideally before ceilings, risers and plant areas are fixed. Changes to routes and equipment space are much easier on paper." },
      { q: "Can you work from a consultant’s drawings?", a: "Send the drawings and specification with your enquiry. We review them and raise any questions before quoting." },
      { q: "Can an existing system be extended?", a: "Sometimes. The spare capacity, condition and controls of the existing plant need to be checked first." },
    ],
    relatedServices: ["hvac-plant-operation-maintenance", "industrial-chiller-oem-parts"],
    relatedCategories: ["controllers", "hmi-displays"],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

/** What a visitor can choose in the quote form: the HVAC services and solar, which has its own page. */
export const enquiryServices = [...services, solar].map(({ slug, name }) => ({ slug, name }));
export const getEnquiryService = (slug: string) => enquiryServices.find((s) => s.slug === slug);
