import { Zap, Eye, Atom, Footprints, Satellite, Plane, Ship, Radio } from 'lucide-react'

export const LAYER_CONFIG = [
  { key: 'earthquakes', label: 'Earthquakes',       color: '#FF3B3B', icon: Zap,       defaultOn: true },
  { key: 'uap',         label: 'UAP Sightings',     color: '#39FF14', icon: Eye,       defaultOn: true },
  { key: 'nuclear',     label: 'Nuclear Facilities', color: '#FFD700', icon: Atom,      defaultOn: true },
  { key: 'satellites',  label: 'Satellites',         color: '#AADDFF', icon: Satellite, defaultOn: true },
  { key: 'bigfoot',     label: 'Bigfoot Sightings',  color: '#A0522D', icon: Footprints,defaultOn: false },
  { key: 'tsunami',     label: 'Tsunami Warnings',   color: '#FFD700', icon: Radio,     defaultOn: false },
  { key: 'flights',     label: 'Live Flights',       color: '#4488FF', icon: Plane,     defaultOn: false, external: 'https://globe.adsbexchange.com/' },
  { key: 'ships',       label: 'Live Ships',         color: '#FF6B35', icon: Ship,      defaultOn: false, external: 'https://www.marinetraffic.com/en/ais/home/' },
]

export const getInitialLayers = () => {
  const state = {}
  LAYER_CONFIG.forEach(l => { state[l.key] = l.defaultOn })
  return state
}
