// US Nuclear Power Plants and Military Nuclear Facilities
// Coordinates sourced from NRC and public DOD data

export const NUCLEAR_FACILITIES = [
  // === ACTIVE COMMERCIAL NUCLEAR POWER PLANTS ===
  { id: 'npp-1',  name: 'Beaver Valley', state: 'PA', lat: 40.6219, lng: -80.4322, type: 'power_plant', status: 'active' },
  { id: 'npp-2',  name: 'Braidwood', state: 'IL', lat: 41.2381, lng: -88.2311, type: 'power_plant', status: 'active' },
  { id: 'npp-3',  name: 'Browns Ferry', state: 'AL', lat: 34.7039, lng: -87.1194, type: 'power_plant', status: 'active' },
  { id: 'npp-4',  name: 'Brunswick', state: 'NC', lat: 33.9558, lng: -78.0278, type: 'power_plant', status: 'active' },
  { id: 'npp-5',  name: 'Byron', state: 'IL', lat: 42.0769, lng: -89.2806, type: 'power_plant', status: 'active' },
  { id: 'npp-6',  name: 'Callaway', state: 'MO', lat: 38.7675, lng: -91.7828, type: 'power_plant', status: 'active' },
  { id: 'npp-7',  name: 'Calvert Cliffs', state: 'MD', lat: 38.4353, lng: -76.4428, type: 'power_plant', status: 'active' },
  { id: 'npp-8',  name: 'Clinton', state: 'IL', lat: 40.1567, lng: -88.8378, type: 'power_plant', status: 'active' },
  { id: 'npp-9',  name: 'Columbia Generating Station', state: 'WA', lat: 46.4725, lng: -119.3211, type: 'power_plant', status: 'active' },
  { id: 'npp-10', name: 'Comanche Peak', state: 'TX', lat: 32.2983, lng: -97.7869, type: 'power_plant', status: 'active' },
  { id: 'npp-11', name: 'Cooper', state: 'NE', lat: 40.3617, lng: -95.6428, type: 'power_plant', status: 'active' },
  { id: 'npp-12', name: 'Davis-Besse', state: 'OH', lat: 41.5969, lng: -83.0864, type: 'power_plant', status: 'active' },
  { id: 'npp-13', name: 'Diablo Canyon', state: 'CA', lat: 35.2111, lng: -120.8561, type: 'power_plant', status: 'active' },
  { id: 'npp-14', name: 'Donald C. Cook', state: 'MI', lat: 41.9697, lng: -86.5647, type: 'power_plant', status: 'active' },
  { id: 'npp-15', name: 'Dresden', state: 'IL', lat: 41.3886, lng: -88.2669, type: 'power_plant', status: 'active' },
  { id: 'npp-16', name: 'Farley', state: 'AL', lat: 31.2239, lng: -85.1117, type: 'power_plant', status: 'active' },
  { id: 'npp-17', name: 'Fermi 2', state: 'MI', lat: 41.9614, lng: -83.2589, type: 'power_plant', status: 'active' },
  { id: 'npp-18', name: 'Ginna', state: 'NY', lat: 43.2769, lng: -77.3078, type: 'power_plant', status: 'active' },
  { id: 'npp-19', name: 'Grand Gulf', state: 'MS', lat: 32.0072, lng: -91.0478, type: 'power_plant', status: 'active' },
  { id: 'npp-20', name: 'Harris', state: 'NC', lat: 35.6325, lng: -79.0978, type: 'power_plant', status: 'active' },
  { id: 'npp-21', name: 'Hatch', state: 'GA', lat: 31.9317, lng: -82.3461, type: 'power_plant', status: 'active' },
  { id: 'npp-22', name: 'Hope Creek', state: 'NJ', lat: 39.4628, lng: -75.5411, type: 'power_plant', status: 'active' },
  { id: 'npp-23', name: 'LaSalle', state: 'IL', lat: 41.2267, lng: -88.6722, type: 'power_plant', status: 'active' },
  { id: 'npp-24', name: 'Limerick', state: 'PA', lat: 40.2247, lng: -75.5814, type: 'power_plant', status: 'active' },
  { id: 'npp-25', name: 'McGuire', state: 'NC', lat: 35.4308, lng: -80.9436, type: 'power_plant', status: 'active' },
  { id: 'npp-26', name: 'Millstone', state: 'CT', lat: 41.3083, lng: -72.1689, type: 'power_plant', status: 'active' },
  { id: 'npp-27', name: 'Monticello', state: 'MN', lat: 45.3369, lng: -93.8450, type: 'power_plant', status: 'active' },
  { id: 'npp-28', name: 'Nine Mile Point', state: 'NY', lat: 43.5219, lng: -76.4125, type: 'power_plant', status: 'active' },
  { id: 'npp-29', name: 'North Anna', state: 'VA', lat: 38.0636, lng: -77.7914, type: 'power_plant', status: 'active' },
  { id: 'npp-30', name: 'Oconee', state: 'SC', lat: 34.7917, lng: -82.8981, type: 'power_plant', status: 'active' },
  { id: 'npp-31', name: 'Palo Verde', state: 'AZ', lat: 33.3881, lng: -112.8650, type: 'power_plant', status: 'active' },
  { id: 'npp-32', name: 'Peach Bottom', state: 'PA', lat: 39.7561, lng: -76.2692, type: 'power_plant', status: 'active' },
  { id: 'npp-33', name: 'Perry', state: 'OH', lat: 41.7917, lng: -81.1481, type: 'power_plant', status: 'active' },
  { id: 'npp-34', name: 'Point Beach', state: 'WI', lat: 44.2806, lng: -87.5353, type: 'power_plant', status: 'active' },
  { id: 'npp-35', name: 'Prairie Island', state: 'MN', lat: 44.6225, lng: -92.6311, type: 'power_plant', status: 'active' },
  { id: 'npp-36', name: 'Quad Cities', state: 'IL', lat: 41.7264, lng: -90.3381, type: 'power_plant', status: 'active' },
  { id: 'npp-37', name: 'River Bend', state: 'LA', lat: 30.7553, lng: -91.3317, type: 'power_plant', status: 'active' },
  { id: 'npp-38', name: 'Robinson', state: 'SC', lat: 34.4017, lng: -80.1583, type: 'power_plant', status: 'active' },
  { id: 'npp-39', name: 'Salem', state: 'NJ', lat: 39.4628, lng: -75.5100, type: 'power_plant', status: 'active' },
  { id: 'npp-40', name: 'Seabrook', state: 'NH', lat: 42.8964, lng: -70.8528, type: 'power_plant', status: 'active' },
  { id: 'npp-41', name: 'Sequoyah', state: 'TN', lat: 35.2244, lng: -85.0903, type: 'power_plant', status: 'active' },
  { id: 'npp-42', name: 'South Texas Project', state: 'TX', lat: 28.7942, lng: -96.0478, type: 'power_plant', status: 'active' },
  { id: 'npp-43', name: 'St. Lucie', state: 'FL', lat: 27.3483, lng: -80.2458, type: 'power_plant', status: 'active' },
  { id: 'npp-44', name: 'Summer', state: 'SC', lat: 34.2967, lng: -81.3228, type: 'power_plant', status: 'active' },
  { id: 'npp-45', name: 'Surry', state: 'VA', lat: 37.1653, lng: -76.6986, type: 'power_plant', status: 'active' },
  { id: 'npp-46', name: 'Susquehanna', state: 'PA', lat: 41.0956, lng: -76.1464, type: 'power_plant', status: 'active' },
  { id: 'npp-47', name: 'Turkey Point', state: 'FL', lat: 25.4342, lng: -80.3300, type: 'power_plant', status: 'active' },
  { id: 'npp-48', name: 'Vogtle', state: 'GA', lat: 33.1417, lng: -81.7594, type: 'power_plant', status: 'active' },
  { id: 'npp-49', name: 'Waterford 3', state: 'LA', lat: 29.9942, lng: -90.4733, type: 'power_plant', status: 'active' },
  { id: 'npp-50', name: 'Watts Bar', state: 'TN', lat: 35.6039, lng: -84.7844, type: 'power_plant', status: 'active' },
  { id: 'npp-51', name: 'Wolf Creek', state: 'KS', lat: 38.2375, lng: -95.6911, type: 'power_plant', status: 'active' },
  { id: 'npp-52', name: 'Three Mile Island', state: 'PA', lat: 40.1536, lng: -76.7253, type: 'power_plant', status: 'historical' },
  { id: 'npp-53', name: 'Indian Point', state: 'NY', lat: 41.2700, lng: -73.9528, type: 'power_plant', status: 'decommissioned' },

  // === MILITARY NUCLEAR BASES ===
  { id: 'mil-1',  name: 'Kirtland AFB', state: 'NM', lat: 35.0406, lng: -106.6050, type: 'military', status: 'active', note: 'Nuclear Weapons Storage Area' },
  { id: 'mil-2',  name: 'Minot AFB', state: 'ND', lat: 48.4156, lng: -101.3581, type: 'military', status: 'active', note: 'ICBM & B-52 Nuclear Bombers' },
  { id: 'mil-3',  name: 'Whiteman AFB', state: 'MO', lat: 38.7228, lng: -93.5481, type: 'military', status: 'active', note: 'B-2 Spirit Nuclear Bombers' },
  { id: 'mil-4',  name: 'Barksdale AFB', state: 'LA', lat: 32.5017, lng: -93.6650, type: 'military', status: 'active', note: 'B-52H Nuclear Bombers' },
  { id: 'mil-5',  name: 'FE Warren AFB', state: 'WY', lat: 41.1253, lng: -104.8558, type: 'military', status: 'active', note: 'Minuteman III ICBM Wing' },
  { id: 'mil-6',  name: 'Malmstrom AFB', state: 'MT', lat: 47.5075, lng: -111.1878, type: 'military', status: 'active', note: 'Minuteman III ICBM Wing' },
  { id: 'mil-7',  name: 'Naval Sub Base Kings Bay', state: 'GA', lat: 30.7961, lng: -81.5628, type: 'military', status: 'active', note: 'Trident II SLBM Submarines' },
  { id: 'mil-8',  name: 'Naval Sub Base Bangor', state: 'WA', lat: 47.7242, lng: -122.7261, type: 'military', status: 'active', note: 'Trident II SLBM Submarines' },
  { id: 'mil-9',  name: 'Pantex Plant', state: 'TX', lat: 35.2417, lng: -101.5036, type: 'military', status: 'active', note: 'Nuclear Weapons Assembly/Disassembly' },
  { id: 'mil-10', name: 'Nellis AFB / Nevada Test Site', state: 'NV', lat: 36.2361, lng: -115.0344, type: 'military', status: 'active', note: 'Former Nuclear Test Site Area' },
  { id: 'mil-11', name: 'Dyess AFB', state: 'TX', lat: 32.4208, lng: -99.8539, type: 'military', status: 'active', note: 'B-1B Bomber Wing' },
  { id: 'mil-12', name: 'Ellsworth AFB', state: 'SD', lat: 44.1450, lng: -103.0836, type: 'military', status: 'active', note: 'B-21 Raider Base' },

  // === FRANCE (56 reactors) ===
  { id: 'fr-1',  name: 'Flamanville',       state: 'FR', lat: 49.536,  lng: -1.884,  type: 'power_plant', status: 'active' },
  { id: 'fr-2',  name: 'Paluel',            state: 'FR', lat: 49.866,  lng: 0.629,   type: 'power_plant', status: 'active' },
  { id: 'fr-3',  name: 'Gravelines',        state: 'FR', lat: 51.015,  lng: 2.135,   type: 'power_plant', status: 'active' },
  { id: 'fr-4',  name: 'Chinon',            state: 'FR', lat: 47.233,  lng: 0.170,   type: 'power_plant', status: 'active' },
  { id: 'fr-5',  name: 'Bugey',             state: 'FR', lat: 45.799,  lng: 5.269,   type: 'power_plant', status: 'active' },
  { id: 'fr-6',  name: 'Blayais',           state: 'FR', lat: 45.255,  lng: -0.697,  type: 'power_plant', status: 'active' },
  { id: 'fr-7',  name: 'Civaux',            state: 'FR', lat: 46.459,  lng: 0.651,   type: 'power_plant', status: 'active' },
  { id: 'fr-8',  name: 'Cattenom',          state: 'FR', lat: 49.403,  lng: 6.218,   type: 'power_plant', status: 'active' },
  { id: 'fr-9',  name: 'Fessenheim',        state: 'FR', lat: 47.903,  lng: 7.563,   type: 'power_plant', status: 'decommissioned' },
  { id: 'fr-10', name: 'Golfech',           state: 'FR', lat: 44.106,  lng: 0.842,   type: 'power_plant', status: 'active' },
  { id: 'fr-11', name: 'Tricastin',         state: 'FR', lat: 44.328,  lng: 4.731,   type: 'power_plant', status: 'active' },
  { id: 'fr-12', name: 'Cruas',             state: 'FR', lat: 44.633,  lng: 4.758,   type: 'power_plant', status: 'active' },
  { id: 'fr-mil-1', name: 'Île Longue (SSBN Base)', state: 'FR', lat: 48.310, lng: -4.492, type: 'military', status: 'active', note: 'French SSBN Submarine Base — Trident du Triomphe missiles' },
  { id: 'fr-mil-2', name: 'Istres Air Base', state: 'FR', lat: 43.517, lng: 4.922, type: 'military', status: 'active', note: 'ASMP-A nuclear air-launched cruise missiles' },

  // === CHINA (55+ reactors) ===
  { id: 'cn-1',  name: 'Daya Bay',          state: 'CN', lat: 22.600,  lng: 114.544, type: 'power_plant', status: 'active' },
  { id: 'cn-2',  name: 'Ling Ao',           state: 'CN', lat: 22.611,  lng: 114.554, type: 'power_plant', status: 'active' },
  { id: 'cn-3',  name: 'Qinshan',           state: 'CN', lat: 30.434,  lng: 120.957, type: 'power_plant', status: 'active' },
  { id: 'cn-4',  name: 'Tianwan',           state: 'CN', lat: 34.260,  lng: 119.455, type: 'power_plant', status: 'active' },
  { id: 'cn-5',  name: 'Fuqing',            state: 'CN', lat: 25.440,  lng: 119.437, type: 'power_plant', status: 'active' },
  { id: 'cn-6',  name: 'Hongyanhe',         state: 'CN', lat: 39.799,  lng: 121.498, type: 'power_plant', status: 'active' },
  { id: 'cn-7',  name: 'Ningde',            state: 'CN', lat: 27.066,  lng: 120.147, type: 'power_plant', status: 'active' },
  { id: 'cn-8',  name: 'Yangjiang',         state: 'CN', lat: 21.741,  lng: 111.614, type: 'power_plant', status: 'active' },
  { id: 'cn-9',  name: 'Changjiang',        state: 'CN', lat: 19.428,  lng: 109.143, type: 'power_plant', status: 'active' },
  { id: 'cn-10', name: 'Haiyang',           state: 'CN', lat: 36.758,  lng: 121.064, type: 'power_plant', status: 'active' },
  { id: 'cn-11', name: 'Sanmen',            state: 'CN', lat: 29.082,  lng: 121.586, type: 'power_plant', status: 'active' },
  { id: 'cn-12', name: 'Fangchenggang',     state: 'CN', lat: 21.677,  lng: 108.426, type: 'power_plant', status: 'active' },
  { id: 'cn-13', name: 'Taishan',           state: 'CN', lat: 21.937,  lng: 112.826, type: 'power_plant', status: 'active' },
  { id: 'cn-14', name: 'Shidaowan (HTGR)',  state: 'CN', lat: 36.773,  lng: 120.879, type: 'power_plant', status: 'active' },
  { id: 'cn-mil-1', name: 'Sundian (DF-5 ICBM)', state: 'CN', lat: 36.024, lng: 111.421, type: 'military', status: 'active', note: 'DF-5 ICBM silo complex' },
  { id: 'cn-mil-2', name: 'Luoning (DF-41 ICBM)', state: 'CN', lat: 34.378, lng: 111.676, type: 'military', status: 'active', note: 'DF-41 road-mobile ICBM base' },
  { id: 'cn-mil-3', name: 'Jiangjunmao Sub Base', state: 'CN', lat: 22.447, lng: 114.310, type: 'military', status: 'active', note: 'PLAN nuclear submarine base' },
  { id: 'cn-mil-4', name: 'Yalong Bay Sub Base', state: 'CN', lat: 18.228, lng: 109.589, type: 'military', status: 'active', note: 'PLAN Type 094 SSBN base' },

  // === JAPAN (33 reactors) ===
  { id: 'jp-1',  name: 'Fukushima Daiichi', state: 'JP', lat: 37.421,  lng: 141.033, type: 'power_plant', status: 'decommissioned', note: '2011 disaster site' },
  { id: 'jp-2',  name: 'Kashiwazaki-Kariwa',state: 'JP', lat: 37.426,  lng: 138.605, type: 'power_plant', status: 'active' },
  { id: 'jp-3',  name: 'Ohi',               state: 'JP', lat: 35.545,  lng: 135.655, type: 'power_plant', status: 'active' },
  { id: 'jp-4',  name: 'Takahama',          state: 'JP', lat: 35.524,  lng: 135.511, type: 'power_plant', status: 'active' },
  { id: 'jp-5',  name: 'Hamaoka',           state: 'JP', lat: 34.624,  lng: 138.140, type: 'power_plant', status: 'active' },
  { id: 'jp-6',  name: 'Ikata',             state: 'JP', lat: 33.492,  lng: 132.311, type: 'power_plant', status: 'active' },
  { id: 'jp-7',  name: 'Genkai',            state: 'JP', lat: 33.516,  lng: 129.836, type: 'power_plant', status: 'active' },
  { id: 'jp-8',  name: 'Sendai',            state: 'JP', lat: 31.838,  lng: 130.190, type: 'power_plant', status: 'active' },
  { id: 'jp-9',  name: 'Tomari',            state: 'JP', lat: 43.016,  lng: 140.518, type: 'power_plant', status: 'active' },
  { id: 'jp-10', name: 'Shimane',           state: 'JP', lat: 35.527,  lng: 133.002, type: 'power_plant', status: 'active' },
  { id: 'jp-11', name: 'Onagawa',           state: 'JP', lat: 38.401,  lng: 141.506, type: 'power_plant', status: 'active' },

  // === RUSSIA (37 reactors) ===
  { id: 'ru-1',  name: 'Leningrad (Sosnovy Bor)', state: 'RU', lat: 59.839, lng: 29.072,  type: 'power_plant', status: 'active' },
  { id: 'ru-2',  name: 'Smolensk',          state: 'RU', lat: 54.168,  lng: 33.223,  type: 'power_plant', status: 'active' },
  { id: 'ru-3',  name: 'Novovoronezh',      state: 'RU', lat: 51.296,  lng: 39.193,  type: 'power_plant', status: 'active' },
  { id: 'ru-4',  name: 'Kalinin',           state: 'RU', lat: 57.915,  lng: 35.063,  type: 'power_plant', status: 'active' },
  { id: 'ru-5',  name: 'Kola',              state: 'RU', lat: 67.456,  lng: 32.491,  type: 'power_plant', status: 'active' },
  { id: 'ru-6',  name: 'Balakovo',          state: 'RU', lat: 52.091,  lng: 47.954,  type: 'power_plant', status: 'active' },
  { id: 'ru-7',  name: 'Beloyarsk',         state: 'RU', lat: 56.843,  lng: 61.326,  type: 'power_plant', status: 'active' },
  { id: 'ru-8',  name: 'Bilibino',          state: 'RU', lat: 68.053,  lng: 166.465, type: 'power_plant', status: 'active' },
  { id: 'ru-9',  name: 'Kursk',             state: 'RU', lat: 51.672,  lng: 35.601,  type: 'power_plant', status: 'active' },
  { id: 'ru-10', name: 'Rostov',            state: 'RU', lat: 47.594,  lng: 42.250,  type: 'power_plant', status: 'active' },
  { id: 'ru-11', name: 'Akademik Lomonosov (Floating)', state: 'RU', lat: 64.731, lng: 177.495, type: 'power_plant', status: 'active', note: 'World\'s first floating nuclear power plant' },
  { id: 'ru-mil-1', name: 'Severodvinsk (SSBN Base)', state: 'RU', lat: 64.553, lng: 39.828,  type: 'military', status: 'active', note: 'Russian Northern Fleet nuclear submarine base' },
  { id: 'ru-mil-2', name: 'Gadzhiyevo Sub Base',      state: 'RU', lat: 69.235, lng: 33.321,  type: 'military', status: 'active', note: 'Typhoon & Borei SSBN home port' },
  { id: 'ru-mil-3', name: 'Rybachiy (Vilyuchinsk)',   state: 'RU', lat: 52.934, lng: 158.435, type: 'military', status: 'active', note: 'Pacific Fleet SSBN base — Delta IV submarines' },
  { id: 'ru-mil-4', name: 'Olenya Air Base',           state: 'RU', lat: 68.152, lng: 33.464,  type: 'military', status: 'active', note: 'Tu-22M3 Backfire nuclear bombers' },
  { id: 'ru-mil-5', name: 'Ukrainka Air Base (Seryshevo)', state: 'RU', lat: 51.699, lng: 128.462, type: 'military', status: 'active', note: 'Tu-95MS Bear nuclear bombers' },
  { id: 'ru-mil-6', name: 'Engels Air Base',           state: 'RU', lat: 51.422, lng: 46.173,  type: 'military', status: 'active', note: 'Tu-160 Blackjack & Tu-95 nuclear bombers' },

  // === SOUTH KOREA (25 reactors) ===
  { id: 'kr-1',  name: 'Kori',              state: 'KR', lat: 35.311,  lng: 129.310, type: 'power_plant', status: 'active' },
  { id: 'kr-2',  name: 'Wolsong',           state: 'KR', lat: 35.714,  lng: 129.473, type: 'power_plant', status: 'active' },
  { id: 'kr-3',  name: 'Hanbit (Yonggwang)',state: 'KR', lat: 35.414,  lng: 126.430, type: 'power_plant', status: 'active' },
  { id: 'kr-4',  name: 'Hanul (Ulchin)',    state: 'KR', lat: 37.090,  lng: 129.381, type: 'power_plant', status: 'active' },
  { id: 'kr-5',  name: 'Shin Kori',         state: 'KR', lat: 35.313,  lng: 129.291, type: 'power_plant', status: 'active' },
  { id: 'kr-6',  name: 'Shin Hanul',        state: 'KR', lat: 37.097,  lng: 129.383, type: 'power_plant', status: 'active' },

  // === INDIA (22 reactors) ===
  { id: 'in-1',  name: 'Tarapur',           state: 'IN', lat: 19.832,  lng: 72.654,  type: 'power_plant', status: 'active' },
  { id: 'in-2',  name: 'Rawatbhata (RAPS)', state: 'IN', lat: 24.862,  lng: 75.595,  type: 'power_plant', status: 'active' },
  { id: 'in-3',  name: 'Narora',            state: 'IN', lat: 28.176,  lng: 78.394,  type: 'power_plant', status: 'active' },
  { id: 'in-4',  name: 'Kakrapar',          state: 'IN', lat: 21.228,  lng: 73.031,  type: 'power_plant', status: 'active' },
  { id: 'in-5',  name: 'Kaiga',             state: 'IN', lat: 14.862,  lng: 74.443,  type: 'power_plant', status: 'active' },
  { id: 'in-6',  name: 'Kudankulam',        state: 'IN', lat: 8.168,   lng: 77.713,  type: 'power_plant', status: 'active' },
  { id: 'in-7',  name: 'Madras (Kalpakkam)',state: 'IN', lat: 12.550,  lng: 80.168,  type: 'power_plant', status: 'active' },
  { id: 'in-mil-1', name: 'INS Kadamba (Nuclear Sub Base)', state: 'IN', lat: 14.800, lng: 74.100, type: 'military', status: 'active', note: 'INS Arihant class SSBN base' },

  // === UNITED KINGDOM (9 reactors) ===
  { id: 'uk-1',  name: 'Hinkley Point',     state: 'UK', lat: 51.208,  lng: -3.136,  type: 'power_plant', status: 'active' },
  { id: 'uk-2',  name: 'Sizewell',          state: 'UK', lat: 52.206,  lng: 1.620,   type: 'power_plant', status: 'active' },
  { id: 'uk-3',  name: 'Torness',           state: 'UK', lat: 55.969,  lng: -2.444,  type: 'power_plant', status: 'active' },
  { id: 'uk-4',  name: 'Heysham',           state: 'UK', lat: 54.029,  lng: -2.911,  type: 'power_plant', status: 'active' },
  { id: 'uk-5',  name: 'Hartlepool',        state: 'UK', lat: 54.635,  lng: -1.184,  type: 'power_plant', status: 'active' },
  { id: 'uk-6',  name: 'Dungeness',         state: 'UK', lat: 50.913,  lng: 0.960,   type: 'power_plant', status: 'active' },
  { id: 'uk-7',  name: 'Wylfa',             state: 'UK', lat: 53.415,  lng: -4.465,  type: 'power_plant', status: 'decommissioned' },
  { id: 'uk-mil-1', name: 'RNAD Coulport (Trident Base)', state: 'UK', lat: 56.053, lng: -4.793, type: 'military', status: 'active', note: 'Royal Navy Trident II SLBM nuclear warhead storage' },
  { id: 'uk-mil-2', name: 'RAF Lakenheath (US B61 Nukes)', state: 'UK', lat: 52.409, lng: 0.562, type: 'military', status: 'active', note: 'USAF B61 gravity bombs — NATO nuclear sharing' },
  { id: 'uk-mil-3', name: 'HM Naval Base Clyde (Faslane)', state: 'UK', lat: 56.072, lng: -4.813, type: 'military', status: 'active', note: 'UK nuclear submarine home port — Vanguard class' },

  // === PAKISTAN ===
  { id: 'pk-1',  name: 'Chashma NPP',       state: 'PK', lat: 32.388,  lng: 71.459,  type: 'power_plant', status: 'active' },
  { id: 'pk-2',  name: 'Karachi NPP (KANUPP)', state: 'PK', lat: 24.850, lng: 66.800, type: 'power_plant', status: 'active' },
  { id: 'pk-mil-1', name: 'Sargodha Air Base', state: 'PK', lat: 32.048, lng: 72.665, type: 'military', status: 'active', note: 'F-16 nuclear delivery — Ra\'ad cruise missiles' },
  { id: 'pk-mil-2', name: 'Masroor Air Base',  state: 'PK', lat: 24.894, lng: 66.938, type: 'military', status: 'active', note: 'Mirage III/V nuclear strike squadron' },
  { id: 'pk-mil-3', name: 'Kamra (PAC)',       state: 'PK', lat: 33.853, lng: 72.402, type: 'military', status: 'active', note: 'Nuclear-capable aircraft maintenance' },

  // === NORTH KOREA ===
  { id: 'nk-1',  name: 'Yongbyon Nuclear Complex', state: 'KP', lat: 39.797, lng: 125.754, type: 'power_plant', status: 'active', note: 'Primary plutonium & uranium production facility' },
  { id: 'nk-mil-1', name: 'Punggye-ri Test Site', state: 'KP', lat: 41.294, lng: 129.085, type: 'military', status: 'active', note: 'Underground nuclear weapons test site — 6 tests conducted' },
  { id: 'nk-mil-2', name: 'Sohae Launch Facility',state: 'KP', lat: 39.660, lng: 124.705, type: 'military', status: 'active', note: 'Long-range missile & satellite launch site' },

  // === ISRAEL (undeclared) ===
  { id: 'il-1',  name: 'Negev Nuclear Research Center (Dimona)', state: 'IL', lat: 30.996, lng: 34.997, type: 'power_plant', status: 'active', note: 'Undeclared — estimated 80-400 nuclear warheads' },
  { id: 'il-mil-1', name: 'Palmachim Air Base', state: 'IL', lat: 31.897, lng: 34.691, type: 'military', status: 'active', note: 'Jericho III ICBM launch facility' },
  { id: 'il-mil-2', name: 'Sdot Micha (Jericho silos)', state: 'IL', lat: 31.698, lng: 34.989, type: 'military', status: 'active', note: 'Jericho II/III hardened ICBM silo complex' },

  // === CANADA ===
  { id: 'ca-1',  name: 'Bruce Nuclear',     state: 'CA', lat: 44.323,  lng: -81.598, type: 'power_plant', status: 'active' },
  { id: 'ca-2',  name: 'Darlington',        state: 'CA', lat: 43.868,  lng: -78.720, type: 'power_plant', status: 'active' },
  { id: 'ca-3',  name: 'Pickering',         state: 'CA', lat: 43.810,  lng: -79.070, type: 'power_plant', status: 'active' },

  // === BELGIUM ===
  { id: 'be-1',  name: 'Doel',              state: 'BE', lat: 51.325,  lng: 4.259,   type: 'power_plant', status: 'active' },
  { id: 'be-2',  name: 'Tihange',           state: 'BE', lat: 50.527,  lng: 5.271,   type: 'be-mil-1', status: 'active' },
  { id: 'be-mil-1', name: 'Kleine Brogel (NATO B61 Nukes)', state: 'BE', lat: 51.167, lng: 5.469, type: 'military', status: 'active', note: 'NATO nuclear sharing — US B61 gravity bombs' },

  // === GERMANY ===
  { id: 'de-mil-1', name: 'Büchel Air Base (NATO B61 Nukes)', state: 'DE', lat: 50.173, lng: 7.063, type: 'military', status: 'active', note: 'NATO nuclear sharing — ~20 US B61 gravity bombs' },

  // === NETHERLANDS ===
  { id: 'nl-1',  name: 'Borssele',          state: 'NL', lat: 51.409,  lng: 3.720,   type: 'power_plant', status: 'active' },
  { id: 'nl-mil-1', name: 'Volkel AB (NATO B61 Nukes)', state: 'NL', lat: 51.657, lng: 5.708, type: 'military', status: 'active', note: 'NATO nuclear sharing — US B61 gravity bombs' },

  // === TURKEY ===
  { id: 'tr-mil-1', name: 'Incirlik Air Base (NATO B61)', state: 'TR', lat: 37.002, lng: 35.426, type: 'military', status: 'active', note: 'NATO nuclear sharing — ~50 US B61 gravity bombs' },

  // === ITALY ===
  { id: 'it-mil-1', name: 'Aviano Air Base (NATO B61)', state: 'IT', lat: 46.032, lng: 12.596, type: 'military', status: 'active', note: 'NATO nuclear sharing — US B61 gravity bombs' },
  { id: 'it-mil-2', name: 'Ghedi Air Base (NATO B61)',  state: 'IT', lat: 45.432, lng: 10.268, type: 'military', status: 'active', note: 'NATO nuclear sharing — Italy Tornado IDS nuclear delivery' },

  // === SWEDEN ===
  { id: 'se-1',  name: 'Forsmark',          state: 'SE', lat: 60.408,  lng: 18.172,  type: 'power_plant', status: 'active' },
  { id: 'se-2',  name: 'Oskarshamn',        state: 'SE', lat: 57.416,  lng: 16.672,  type: 'power_plant', status: 'active' },
  { id: 'se-3',  name: 'Ringhals',          state: 'SE', lat: 57.267,  lng: 12.101,  type: 'power_plant', status: 'active' },

  // === FINLAND ===
  { id: 'fi-1',  name: 'Loviisa',           state: 'FI', lat: 60.402,  lng: 26.363,  type: 'power_plant', status: 'active' },
  { id: 'fi-2',  name: 'Olkiluoto',         state: 'FI', lat: 61.234,  lng: 21.445,  type: 'power_plant', status: 'active' },

  // === UKRAINE ===
  { id: 'ua-1',  name: 'Zaporizhzhia NPP',  state: 'UA', lat: 47.508,  lng: 34.586,  type: 'power_plant', status: 'active', note: 'Largest nuclear plant in Europe — occupied by Russia since 2022' },
  { id: 'ua-2',  name: 'Chernobyl (ChNPP)', state: 'UA', lat: 51.389,  lng: 30.099,  type: 'power_plant', status: 'decommissioned', note: '1986 nuclear disaster site' },
  { id: 'ua-3',  name: 'Rivne NPP',         state: 'UA', lat: 51.377,  lng: 25.889,  type: 'power_plant', status: 'active' },
  { id: 'ua-4',  name: 'South Ukraine NPP', state: 'UA', lat: 47.833,  lng: 31.239,  type: 'power_plant', status: 'active' },
  { id: 'ua-5',  name: 'Khmelnytskyi NPP',  state: 'UA', lat: 50.304,  lng: 26.654,  type: 'power_plant', status: 'active' },

  // === TAIWAN ===
  { id: 'tw-1',  name: 'Chinshan (Shimen)', state: 'TW', lat: 25.292,  lng: 121.575, type: 'power_plant', status: 'active' },
  { id: 'tw-2',  name: 'Kuosheng',          state: 'TW', lat: 25.208,  lng: 121.658, type: 'power_plant', status: 'active' },
  { id: 'tw-3',  name: 'Maanshan',          state: 'TW', lat: 21.953,  lng: 120.744, type: 'power_plant', status: 'active' },

  // === SWITZERLAND ===
  { id: 'ch-1',  name: 'Beznau',            state: 'CH', lat: 47.523,  lng: 8.116,   type: 'power_plant', status: 'active' },
  { id: 'ch-2',  name: 'Gösgen',            state: 'CH', lat: 47.366,  lng: 7.967,   type: 'power_plant', status: 'active' },
  { id: 'ch-3',  name: 'Leibstadt',         state: 'CH', lat: 47.600,  lng: 8.182,   type: 'power_plant', status: 'active' },

  // === ARGENTINA & BRAZIL ===
  { id: 'ar-1',  name: 'Embalse',           state: 'AR', lat: -32.208, lng: -64.431, type: 'power_plant', status: 'active' },
  { id: 'ar-2',  name: 'Atucha I & II',     state: 'AR', lat: -33.967, lng: -59.209, type: 'power_plant', status: 'active' },
  { id: 'br-1',  name: 'Angra',             state: 'BR', lat: -23.010, lng: -44.458, type: 'power_plant', status: 'active' },
]

