const FEET = 3.28084
/** "130 m (427 ft)". */
export const withFeet = (metres: number, unit = 'm') => `${metres.toLocaleString('en-IN')} ${unit} (${Math.round(metres * FEET).toLocaleString('en-IN')} ft)`
/** A distance: metres get feet, kilometres stay as they are. */
export const distance = (km: number) => (km < 1 ? withFeet(Math.round(km * 1000)) : `${km} km`)
