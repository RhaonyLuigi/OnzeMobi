// Accepted range for each technical field of the vehicle form. Every field
// has a limit so the user always knows what is allowed. AC tops out at 22 kW
// (three-phase wallbox); 350 kW covers the fastest public DC chargers.
// DC accepts 0 for vehicles without fast charging.
export const vehicleLimits = {
  capacity: { min: 1, max: 250, unit: "kWh" },
  range: { min: 1, max: 1500, unit: "km" },
  maxAcKw: { min: 1, max: 22, unit: "kW" },
  maxDcKw: { min: 0, max: 350, unit: "kW" },
} as const;

// Editable reference values for the front-end demo, not specifications for a trim/year.
export const vehicleCatalog: Record<
  string,
  Record<
    string,
    {
      capacity: number;
      range: number;
      maxAcKw: number;
      maxDcKw: number;
    }
  >
> = {
  Audi: {
    "e-tron": { capacity: 95, range: 350, maxAcKw: 11, maxDcKw: 150 },
    "Q4 e-tron": { capacity: 82, range: 400, maxAcKw: 11, maxDcKw: 135 },
    "e-tron GT": { capacity: 93.4, range: 400, maxAcKw: 11, maxDcKw: 270 },
  },
  BMW: {
    iX1: { capacity: 64.7, range: 300, maxAcKw: 11, maxDcKw: 130 },
    i4: { capacity: 83.9, range: 400, maxAcKw: 11, maxDcKw: 200 },
    iX: { capacity: 111.5, range: 450, maxAcKw: 11, maxDcKw: 195 },
  },
  BYD: {
    King: { capacity: 18.3, range: 80, maxAcKw: 6.6, maxDcKw: 0 },
    Dolphin: { capacity: 44.9, range: 300, maxAcKw: 7, maxDcKw: 60 },
    Seal: { capacity: 82.5, range: 400, maxAcKw: 7, maxDcKw: 150 },
  },
  "Caoa Chery": {
    iCar: { capacity: 30.8, range: 200, maxAcKw: 6.6, maxDcKw: 0 },
    "Tiggo 7": { capacity: 19.3, range: 60, maxAcKw: 6.6, maxDcKw: 0 },
    "Tiggo 8": { capacity: 19.3, range: 60, maxAcKw: 6.6, maxDcKw: 0 },
  },
};
