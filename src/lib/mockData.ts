export type InstrumentStatus = 'In Use' | 'Idle' | 'Maintenance';

export interface InstrumentComment {
  id: string;
  text: string;
  timestamp: string;
  operator: string;
}

export interface Instrument {
  id: string;
  name: string;
  status: InstrumentStatus;
  operator: string;
  sampleType: string;
  startTime: string | null;
  estimatedEndTime: string | null;
  samples?: number | null;
  expectedTime?: string | null;
  comments?: InstrumentComment[];
  contactPerson?: string | null;
  causeOfProblem?: string | null;
  summaryOfSolution?: string | null;
}

export interface Cylinder {
  id: string;
  name: string;
  type: string;
  currentPressure: number; // in bar
  maxPressure: number;
  threshold: number;
  installDate: string;
  labLocation?: 'E043' | 'E138';
  operatorName?: string;
  updateFrequencyDays?: number;
  lastUpdated?: string;
  comments?: InstrumentComment[];
}

export interface Consumable {
  id: string;
  name: string;
  stockLevel: number;
  unit: string;
  minThreshold: number;
  category: 'Glassware' | 'Chemicals' | 'Other';
  comments?: InstrumentComment[];
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'Instrument' | 'Cylinder' | 'Inventory';
  message: string;
}

export const initialInstruments: Instrument[] = [
  {
    id: 'inst-1',
    name: 'IRMS (Isotope Ratio Mass Spectrometer)',
    status: 'In Use',
    operator: 'Dr. Sanyal',
    sampleType: 'Carbonate',
    startTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    estimatedEndTime: new Date(Date.now() + 1000 * 60 * 90).toISOString(), // 90 mins from now
  },
  {
    id: 'inst-2',
    name: 'GC-MS (Gas Chromatography-Mass Spectrometry)',
    status: 'Idle',
    operator: '',
    sampleType: '',
    startTime: null,
    estimatedEndTime: null,
  },
  {
    id: 'inst-3',
    name: 'EA (Elemental Analyzer)',
    status: 'Maintenance',
    operator: 'Service Tech',
    sampleType: 'N/A',
    startTime: null,
    estimatedEndTime: null,
  },
];

export const initialCylinders: Cylinder[] = [
  {
    id: 'cyl-1',
    name: 'High-Purity Helium (He)',
    type: 'Carrier',
    currentPressure: 450,
    maxPressure: 2000,
    threshold: 200,
    installDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString().split('T')[0],
    labLocation: 'E043',
    operatorName: 'Dr. Smith',
    updateFrequencyDays: 7,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(), // older than 7 days
  },
  {
    id: 'cyl-2',
    name: 'Carrier CO2',
    type: 'Carrier',
    currentPressure: 150,
    maxPressure: 1500,
    threshold: 200,
    installDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 120).toISOString().split('T')[0],
  },
  {
    id: 'cyl-3',
    name: 'Reference N2',
    type: 'Reference',
    currentPressure: 1800,
    maxPressure: 2000,
    threshold: 200,
    installDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString().split('T')[0],
  },
  {
    id: 'cyl-4',
    name: 'Reference O2',
    type: 'Reference',
    currentPressure: 1200,
    maxPressure: 2000,
    threshold: 200,
    installDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString().split('T')[0],
  },
  {
    id: 'cyl-5',
    name: 'Reference Ar',
    type: 'Reference',
    currentPressure: 180,
    maxPressure: 2000,
    threshold: 200,
    installDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString().split('T')[0],
  },
];

export const initialConsumables: Consumable[] = [
  { id: 'cons-1', name: 'Combustion Tubes', stockLevel: 12, unit: 'pcs', minThreshold: 5, category: 'Glassware' },
  { id: 'cons-2', name: 'Reduction Tubes', stockLevel: 4, unit: 'pcs', minThreshold: 5, category: 'Glassware' },
  { id: 'cons-3', name: 'Silver Wool', stockLevel: 25, unit: 'g', minThreshold: 10, category: 'Chemicals' },
  { id: 'cons-4', name: 'Tin Capsules', stockLevel: 450, unit: 'pcs', minThreshold: 100, category: 'Other' },
  { id: 'cons-5', name: 'Glass Sample Vials', stockLevel: 120, unit: 'pcs', minThreshold: 50, category: 'Glassware' },
  { id: 'cons-6', name: 'USGS/IAEA Standards', stockLevel: 8, unit: 'vials', minThreshold: 3, category: 'Chemicals' },
];

export const initialActivityLogs: ActivityLog[] = [
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    type: 'Instrument',
    message: 'Dr. Sanyal started IRMS run for Carbonate samples.',
  }
];
