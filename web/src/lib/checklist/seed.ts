export type ChecklistSpecSeed = {
  key: string;
  name: string;
  description: string;
  unit: string;
  criteria: string;
  synonyms: string[];
  architectural?: boolean;
};

export type CategorySeed = {
  slug: string;
  name: string;
  specs: ChecklistSpecSeed[];
};

/** Checklist interno Lintel (~45 specs) — seed MVP */
export const CHECKLIST_SEED: CategorySeed[] = [
  {
    slug: "areas",
    name: "Áreas construidas",
    specs: [
      {
        key: "area_total_m2",
        name: "Área total construida",
        description: "Superficie total del edificio o nave",
        unit: "m²",
        criteria: "Busca área total, superficie construida, m2 construidos",
        synonyms: ["superficie total", "área construida", "m2 totales"],
        architectural: true,
      },
      {
        key: "area_oficina_m2",
        name: "Área de oficinas",
        description: "Superficie destinada a oficinas",
        unit: "m²",
        criteria: "Oficinas, área administrativa",
        synonyms: ["oficinas", "área administrativa"],
        architectural: true,
      },
      {
        key: "area_produccion_m2",
        name: "Área de producción / nave",
        description: "Superficie de producción o nave industrial",
        unit: "m²",
        criteria: "Nave, producción, manufactura, warehouse floor",
        synonyms: ["nave", "piso de producción", "área industrial"],
        architectural: true,
      },
      {
        key: "area_almacen_m2",
        name: "Área de almacén",
        description: "Superficie de almacenamiento",
        unit: "m²",
        criteria: "Almacén, storage, bodega",
        synonyms: ["bodega", "storage", "almacén"],
        architectural: true,
      },
      {
        key: "empleados",
        name: "Número de empleados",
        description: "Cantidad de personal prevista",
        unit: "personas",
        criteria: "Empleados, trabajadores, headcount, personal",
        synonyms: ["trabajadores", "personal", "ocupantes"],
      },
    ],
  },
  {
    slug: "alturas",
    name: "Alturas y volumetría",
    specs: [
      {
        key: "altura_libre_m",
        name: "Altura libre",
        description: "Altura libre interior de la nave",
        unit: "m",
        criteria: "Clear height, altura libre, altura al clear",
        synonyms: ["clear height", "altura libre", "altura interior"],
        architectural: true,
      },
      {
        key: "altura_alero_m",
        name: "Altura al alero / cornisa",
        description: "Altura a cornisa o alero",
        unit: "m",
        criteria: "Eave height, cornisa, alero",
        synonyms: ["eave", "cornisa", "alero"],
        architectural: true,
      },
      {
        key: "niveles",
        name: "Número de niveles / pisos",
        description: "Pisos o niveles del edificio",
        unit: "niveles",
        criteria: "Pisos, niveles, stories, plantas",
        synonyms: ["pisos", "plantas", "stories"],
        architectural: true,
      },
    ],
  },
  {
    slug: "estructura",
    name: "Estructura",
    specs: [
      {
        key: "sistema_estructural",
        name: "Sistema estructural",
        description: "Tipo de estructura (acero, concreto, etc.)",
        unit: "",
        criteria: "Estructura de acero, concreto, PEB, rigid frame",
        synonyms: ["estructura metálica", "acero", "concreto"],
        architectural: true,
      },
      {
        key: "carga_piso_kg_m2",
        name: "Capacidad de carga de piso",
        description: "Carga viva o capacidad de piso",
        unit: "kg/m²",
        criteria: "Floor load, carga viva, psf, kg/m2",
        synonyms: ["floor load", "carga de piso", "carga viva"],
      },
      {
        key: "luz_claro_m",
        name: "Claro / luz entre columnas",
        description: "Distancia entre columnas o bay spacing",
        unit: "m",
        criteria: "Bay spacing, claro, entre columnas",
        synonyms: ["bay", "claro", "entre ejes"],
        architectural: true,
      },
      {
        key: "sismo_viento",
        name: "Criterios sísmicos / viento",
        description: "Normas o cargas de sismo y viento",
        unit: "",
        criteria: "Seismic, viento, código de diseño",
        synonyms: ["sismo", "viento", "seismic"],
      },
    ],
  },
  {
    slug: "fachada",
    name: "Fachadas y envolvente",
    specs: [
      {
        key: "tipo_fachada",
        name: "Tipo de fachada / muros",
        description: "Material de fachada o panel",
        unit: "",
        criteria: "Panel metálico, precast, glass, muro cortina",
        synonyms: ["fachada", "panel", "envolvente"],
        architectural: true,
      },
      {
        key: "aislamiento_termico",
        name: "Aislamiento térmico",
        description: "Requerimiento de aislamiento o R-value",
        unit: "",
        criteria: "Insulation, aislamiento, R-value, U-value",
        synonyms: ["aislamiento", "insulation"],
        architectural: true,
      },
      {
        key: "cubierta",
        name: "Tipo de cubierta / techo",
        description: "Sistema de cubierta",
        unit: "",
        criteria: "Roof, cubierta, standing seam, lamina",
        synonyms: ["techo", "cubierta", "roof"],
        architectural: true,
      },
    ],
  },
  {
    slug: "iluminacion",
    name: "Iluminación",
    specs: [
      {
        key: "lux_nave",
        name: "Nivel de iluminación nave",
        description: "Lux o foot-candles en producción",
        unit: "lux",
        criteria: "Lux, foot-candle, iluminación industrial",
        synonyms: ["lux", "iluminación", "footcandle"],
      },
      {
        key: "lux_oficina",
        name: "Nivel de iluminación oficinas",
        description: "Lux en oficinas",
        unit: "lux",
        criteria: "Iluminación oficinas",
        synonyms: ["lux oficina"],
      },
      {
        key: "iluminacion_emergencia",
        name: "Iluminación de emergencia",
        description: "Requisito de emergencia/egress lighting",
        unit: "",
        criteria: "Emergency lighting, emergencia",
        synonyms: ["emergencia", "egress lighting"],
      },
      {
        key: "aprovechamiento_luz_natural",
        name: "Aprovechamiento de luz natural",
        description: "Claraboyas, skylights, daylighting",
        unit: "",
        criteria: "Skylight, claraboya, daylight",
        synonyms: ["skylight", "claraboya"],
        architectural: true,
      },
    ],
  },
  {
    slug: "electrica",
    name: "Instalación eléctrica",
    specs: [
      {
        key: "demanda_electrica_kva",
        name: "Demanda eléctrica",
        description: "kVA o kW requeridos",
        unit: "kVA",
        criteria: "kVA, kW, electrical demand, transformador",
        synonyms: ["kVA", "demanda eléctrica", "transformador"],
      },
      {
        key: "voltaje",
        name: "Voltaje de servicio",
        description: "Voltaje y fases",
        unit: "V",
        criteria: "480V, 220V, trifásico, voltage",
        synonyms: ["voltaje", "voltage", "trifásico"],
      },
      {
        key: "respaldo_energia",
        name: "Respaldo / generador",
        description: "Generador o UPS",
        unit: "",
        criteria: "Generator, generador, UPS, respaldo",
        synonyms: ["generador", "UPS", "backup"],
      },
      {
        key: "sistema_tierra",
        name: "Sistema de tierra",
        description: "Requerimientos de grounding",
        unit: "",
        criteria: "Grounding, tierra física",
        synonyms: ["tierra", "grounding"],
      },
    ],
  },
  {
    slug: "andenes",
    name: "Andenes de carga",
    specs: [
      {
        key: "num_andenes",
        name: "Número de andenes",
        description: "Cantidad de dock doors / andenes",
        unit: "andenes",
        criteria: "Dock doors, andenes, muelles de carga",
        synonyms: ["dock", "andenes", "muelles"],
        architectural: true,
      },
      {
        key: "tipo_anden",
        name: "Tipo de andén",
        description: "Flush, depressed, drive-in, etc.",
        unit: "",
        criteria: "Tipo de dock, niveladores",
        synonyms: ["nivelador", "dock leveler"],
        architectural: true,
      },
      {
        key: "altura_anden_m",
        name: "Altura de andén",
        description: "Altura típica de plataforma",
        unit: "m",
        criteria: "Dock height, altura andén",
        synonyms: ["altura andén", "dock height"],
        architectural: true,
      },
    ],
  },
  {
    slug: "piso",
    name: "Piso",
    specs: [
      {
        key: "tipo_piso",
        name: "Tipo de piso",
        description: "Concreto pulido, epoxy, etc.",
        unit: "",
        criteria: "Floor type, concreto, epoxy, FF/FL",
        synonyms: ["piso", "floor", "epoxy"],
        architectural: true,
      },
      {
        key: "espesor_piso_cm",
        name: "Espesor de losa",
        description: "Espesor de piso industrial",
        unit: "cm",
        criteria: "Slab thickness, espesor losa",
        synonyms: ["espesor", "losa", "slab"],
      },
      {
        key: "acabado_piso",
        name: "Acabado / planicidad",
        description: "FF/FL o acabado especificado",
        unit: "",
        criteria: "FF FL, planicidad, polished",
        synonyms: ["FF", "FL", "planicidad"],
      },
    ],
  },
  {
    slug: "hvac",
    name: "HVAC",
    specs: [
      {
        key: "sistema_hvac",
        name: "Sistema HVAC",
        description: "Tipo de climatización",
        unit: "",
        criteria: "HVAC, aire acondicionado, ventilación, RTU",
        synonyms: ["HVAC", "climatización", "AC"],
      },
      {
        key: "temp_objetivo_c",
        name: "Temperatura objetivo",
        description: "Rango de temperatura interior",
        unit: "°C",
        criteria: "Temperatura, setpoint, °C °F",
        synonyms: ["temperatura", "setpoint"],
      },
      {
        key: "renovaciones_aire",
        name: "Renovaciones de aire",
        description: "ACH o cfm por persona",
        unit: "ACH",
        criteria: "Air changes, ventilación, CFM",
        synonyms: ["ACH", "CFM", "ventilación"],
      },
    ],
  },
  {
    slug: "incendio",
    name: "Protección contra incendio",
    specs: [
      {
        key: "sistema_sprinklers",
        name: "Sistema de sprinklers",
        description: "Tipo ESFR, wet, dry, etc.",
        unit: "",
        criteria: "Sprinkler, ESFR, NFPA",
        synonyms: ["sprinkler", "rociadores", "ESFR"],
      },
      {
        key: "deteccion_incendio",
        name: "Detección de incendio",
        description: "Alarmas, detectores",
        unit: "",
        criteria: "Fire alarm, detección, humo",
        synonyms: ["alarma", "detección", "fire alarm"],
      },
      {
        key: "resistencia_fuego",
        name: "Resistencia al fuego",
        description: "Horas de resistencia requeridas",
        unit: "h",
        criteria: "Fire rating, resistencia al fuego",
        synonyms: ["fire rating", "resistencia"],
        architectural: true,
      },
      {
        key: "hidrantes",
        name: "Hidrantes / toma de agua",
        description: "Requisitos de hidrantes",
        unit: "",
        criteria: "Hydrant, hidrante, fire water",
        synonyms: ["hidrante", "hydrant"],
      },
    ],
  },
  {
    slug: "especiales",
    name: "Requerimientos especiales",
    specs: [
      {
        key: "cuarto_limpio",
        name: "Cuarto limpio / cleanroom",
        description: "Clase ISO u otro estándar",
        unit: "",
        criteria: "Cleanroom, ISO class, cuarto limpio",
        synonyms: ["cleanroom", "cuarto limpio"],
      },
      {
        key: "cuarto_frio",
        name: "Cuarto frío / refrigeración",
        description: "Temperatura de cold storage",
        unit: "°C",
        criteria: "Cold room, refrigeración, freezer",
        synonyms: ["cuarto frío", "cold storage"],
      },
      {
        key: "lab_control_calidad",
        name: "Laboratorio / control de calidad",
        description: "Espacios de laboratorio",
        unit: "",
        criteria: "Lab, QC, laboratorio",
        synonyms: ["laboratorio", "QC"],
        architectural: true,
      },
      {
        key: "seguridad_accesos",
        name: "Seguridad y accesos",
        description: "Control de acceso, CCTV, cercas",
        unit: "",
        criteria: "Access control, CCTV, security",
        synonyms: ["CCTV", "acceso", "seguridad"],
      },
      {
        key: "estacionamiento",
        name: "Estacionamiento",
        description: "Cajones de estacionamiento",
        unit: "cajones",
        criteria: "Parking, cajones, estacionamiento",
        synonyms: ["parking", "cajones"],
        architectural: true,
      },
      {
        key: "normativa_aplicable",
        name: "Normativa aplicable",
        description: "Códigos o normas citadas por el cliente",
        unit: "",
        criteria: "IBC, NFPA, NOM, código local",
        synonyms: ["norma", "código", "NFPA", "NOM"],
      },
      {
        key: "plazo_entrega",
        name: "Plazo de entrega / ocupación",
        description: "Fecha o plazo deseado",
        unit: "",
        criteria: "Schedule, plazo, occupancy date",
        synonyms: ["plazo", "schedule", "entrega"],
      },
      {
        key: "presupuesto_indicativo",
        name: "Presupuesto indicativo",
        description: "Rango de inversión si se menciona",
        unit: "USD",
        criteria: "Budget, presupuesto, CAPEX",
        synonyms: ["presupuesto", "budget", "CAPEX"],
      },
    ],
  },
];

export function flattenSpecs() {
  const out: Array<
    ChecklistSpecSeed & { categorySlug: string; categoryName: string; id: string }
  > = [];
  for (const cat of CHECKLIST_SEED) {
    for (const s of cat.specs) {
      out.push({
        ...s,
        categorySlug: cat.slug,
        categoryName: cat.name,
        id: `${cat.slug}:${s.key}`,
      });
    }
  }
  return out;
}
