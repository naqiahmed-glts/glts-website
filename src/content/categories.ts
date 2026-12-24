export type Category = {
  slug: string;
  name: string;
  short: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  identify: string[];
  relatedService: string;
};

export const categories: Category[] = [
  {
    slug: "temperature-sensors",
    name: "Temperature sensors",
    short: "Water, refrigerant, oil and air temperature sensing.",
    metaTitle: "Chiller Temperature Sensors Pakistan | GLTS",
    metaDescription:
      "Enquire about chiller and HVAC temperature sensors by part number. Send the equipment model and sensor position to GLTS in Karachi for a quotation.",
    intro: [
      "A chiller controller relies on its temperature sensors to stage capacity and to protect the machine. A sensor that has drifted can cause poor leaving-water control, nuisance trips or a unit that will not load.",
      "Sensors that look identical can have different resistance curves, probe lengths and connectors, so the part number matters more than the appearance.",
    ],
    identify: [
      "Part number printed on the sensor body, cable tag or old packaging",
      "Position on the machine, such as leaving chilled water or discharge",
      "Chiller model and serial number from the nameplate",
      "Probe length, thread size and connector type if no number is legible",
    ],
    relatedService: "chiller-repair-maintenance",
  },
  {
    slug: "pressure-transducers",
    name: "Pressure transducers",
    short: "Suction, discharge and oil pressure measurement.",
    metaTitle: "Chiller Pressure Transducers Pakistan | GLTS",
    metaDescription:
      "Request a quotation for chiller pressure transducers and HVAC pressure sensors. Share the part number, pressure range and equipment model with GLTS.",
    intro: [
      "Pressure transducers convert suction, discharge and oil pressure into an electrical signal for the controller. Capacity control and several safety cut-outs depend on that reading.",
      "A replacement has to match the original pressure range, output signal and fitting. A transducer with the wrong range can still give a believable reading that is incorrect.",
    ],
    identify: [
      "Part number and pressure range marked on the body",
      "Output signal, for example ratiometric voltage or 4–20 mA",
      "Pressure connection and electrical connector type",
      "Circuit position and the chiller model and serial number",
    ],
    relatedService: "chiller-repair-maintenance",
  },
  {
    slug: "control-boards",
    name: "Control boards and cards",
    short: "Main, input/output, relay and power boards.",
    metaTitle: "Chiller Control Boards & Cards Pakistan | GLTS",
    metaDescription:
      "Looking for a chiller control board or HVAC control card? Send GLTS the board number, revision and equipment serial number to request a quotation.",
    intro: [
      "Control boards handle inputs, outputs, relays and power supplies inside the chiller panel. Before replacing one, it is worth ruling out supply voltage faults, loose terminals and failed sensors that produce the same symptoms.",
      "Boards are often revised during a chiller’s production life. The board number, its revision and any software version all affect whether a replacement will work.",
    ],
    identify: [
      "Board part number and revision, usually on a label or printed on the board",
      "Software or EPROM version, if there is a label",
      "Clear photos of both the board and the panel wiring",
      "Chiller model and serial number, and any fault code displayed",
    ],
    relatedService: "industrial-chiller-oem-parts",
  },
  {
    slug: "controllers",
    name: "Controllers and microprocessors",
    short: "Chiller and HVAC microprocessor controllers.",
    metaTitle: "HVAC Microprocessor Controllers Pakistan | GLTS",
    metaDescription:
      "Enquire about microprocessor controllers for chillers and HVAC equipment. Provide the controller number and chiller model for a GLTS quotation.",
    intro: [
      "The microprocessor controller runs the chiller’s operating sequence, manages capacity and records faults. It is normally configured for one machine, so a replacement may need setup data as well as the hardware.",
      "If the original still powers up, record its setpoints, configuration screens and fault history before it is removed.",
    ],
    identify: [
      "Controller part number and software version",
      "Chiller model, serial number and number of circuits",
      "Photos of the configuration and setpoint screens, if accessible",
      "Any building management system connection in use",
    ],
    relatedService: "industrial-chiller-oem-parts",
  },
  {
    slug: "hmi-displays",
    name: "HMI and displays",
    short: "Operator panels, keypads and display modules.",
    metaTitle: "Chiller HMI Displays & Keypads Pakistan | GLTS",
    metaDescription:
      "Request a chiller HMI, display module or operator keypad from GLTS. Share the panel part number and chiller model to check availability.",
    intro: [
      "The HMI is how operators read temperatures, pressures and alarms and change setpoints. Common faults are faded displays, unresponsive keys and lost communication with the main controller.",
      "A blank screen does not always mean a failed display. Power supply, cable and communication checks can avoid buying a part that is not needed.",
    ],
    identify: [
      "Part number on the rear label of the display or keypad",
      "Connected controller type and software version",
      "Photos of the front, rear label and cable connectors",
      "A short description of the fault",
    ],
    relatedService: "chiller-repair-maintenance",
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
