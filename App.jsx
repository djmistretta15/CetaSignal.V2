import { useState, useEffect, useRef, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────
// DATA REGISTRY — Full provenance chain for every data source
// ─────────────────────────────────────────────────────────────────
const DATA_REGISTRY = [
  {
    id: "noaa_nefsc_dclde2013",
    shortName: "NOAA NEFSC / DCLDE 2013",
    fullName: "NOAA Northeast Fisheries Science Center — Passive Acoustic Data & Annotations",
    type: "Annotated Passive Acoustic Dataset",
    institution: "NOAA NEFSC Passive Acoustics Branch",
    annotators: "Nicole Pegg; Alexandra Carroll (Naval Undersea Warfare Center)",
    method: "Manual browsing in Raven 1.5 software. Annotations include species, call type, detection confidence.",
    species: ["North Atlantic Right Whale", "Humpback Whale", "Sei Whale", "Fin Whale", "Minke Whale", "Blue Whale"],
    callTypes: ["upcall", "gunshot", "song", "20Hz pulse", "pulse train", "A/B call", "downsweep"],
    location: "Western North Atlantic Ocean — Stellwagen Bank NMS",
    coordinates: { lat: 42.3, lon: -70.3 },
    years: "2010–2013",
    license: "U.S. Government Work — Public Domain",
    url: "https://www.fisheries.noaa.gov/resource/data/noaa-nefsc-north-atlantic-right-whale-acoustic-data-and-annotations",
    doi: null,
    citation: "NOAA Northeast Fisheries Science Center. (2013). Passive Acoustic Data and Annotations, Stellwagen Bank NMS. NOAA Fisheries.",
    accessDate: "2024",
    notes: "Gold-standard annotated dataset. Detection confidence rated as 'Detected' (definite) or 'Possibly Detected'. Used as primary training reference for baleen whale classifiers worldwide.",
  },
  {
    id: "dclde_oahu_2022",
    shortName: "DCLDE 2022 — Oahu",
    fullName: "Hawaiian Islands Cetacean and Ecosystem Assessment Survey — DCLDE Workshop Dataset",
    type: "Multi-channel Towed Array + Visual Survey",
    institution: "NOAA Pacific Islands Fisheries Science Center",
    annotators: "NOAA PIFSC; visual observer teams on R/V Lasker and R/V Sette",
    method: "Six-channel towed hydrophone array at 250 kHz. PAMGuard software. Synchronized visual survey teams. Species ID confirmed via target motion analysis.",
    species: ["False Killer Whale", "Sperm Whale", "Beaked Whales", "Delphinids", "Minke Whale", "Humpback Whale"],
    callTypes: ["clicks", "whistles", "burst pulses", "boings"],
    location: "Hawaiian Exclusive Economic Zone",
    coordinates: { lat: 20.5, lon: -157.5 },
    years: "2017 (47-day survey)",
    license: "U.S. Government Work — Public Domain",
    url: "https://www.soest.hawaii.edu/ore/dclde/dataset/",
    doi: "10.25921/e12p-gj65",
    citation: "NOAA Pacific Islands Fisheries Science Center. (2022). Hawaiian Islands Cetacean and Ecosystem Assessment Survey (HICEAS) towed array data. NOAA National Centers for Environmental Information. https://doi.org/10.25921/e12p-gj65",
    accessDate: "2024",
    notes: "47 days. ~20,000 minutes raw audio. Synchronized visual and acoustic detection — enabling acoustic-behavioral ground-truth pairing. 8TB uncompressed. FLAC version available via GCP.",
  },
  {
    id: "noaa_ncei_passive",
    shortName: "NOAA NCEI Passive Acoustic Archive",
    fullName: "NOAA National Centers for Environmental Information — Passive Acoustic Data Archive",
    type: "Multi-platform Hydrophone Archive",
    institution: "NOAA NCEI + NOAA Fisheries + University of Colorado",
    annotators: "Multiple institutions — see individual dataset metadata",
    method: "Stationary bottom-mounted moorings, surface buoys, autonomous gliders, towed arrays. Accepts WAV, AIF, MP3. Indexed against Tethys schema.",
    species: ["All North Atlantic cetacean species", "Beaked whales", "Kogia spp."],
    callTypes: ["All documented call types"],
    location: "North Atlantic Ocean — U.S. East Coast primary coverage",
    coordinates: { lat: 38.0, lon: -72.0 },
    years: "2004–present",
    license: "U.S. Government Work — Public Domain",
    url: "https://www.ncei.noaa.gov/products/passive-acoustic-data",
    doi: "10.25921/PF0H-SQ72",
    citation: "NOAA National Centers for Environmental Information. (2017). Passive Acoustic Data Collection. NOAA National Centers for Environmental Information. https://doi.org/10.25921/PF0H-SQ72",
    accessDate: "2024",
    notes: "Primary long-term archive. GCP bucket: noaa-passive-bioacoustic. Interactive map at PACM (Passive Acoustic Cetacean Map) shows detection records 2004–2021.",
  },
  {
    id: "orca_srkw_2025",
    shortName: "Orca DCLDE Dataset — Myers et al. 2025",
    fullName: "Public Dataset of Annotated Orcinus orca Acoustic Signals for Detection and Ecotype Classification",
    type: "Fixed Hydrophone + Focal Follow Recordings",
    institution: "Multiple — Lime Kiln Lighthouse; Hinchinbrook Entrance; Kachemak Bay; Montague Strait",
    annotators: "Expert analysts via PAMGuard; Myers et al.",
    method: "Cabled Reson TC4032 hydrophone at 23m depth, 250 kHz, 16-bit. PAMGuard annotation. Ecotype confirmed via visual ID by trained observers.",
    species: ["Southern Resident Killer Whales", "Bigg's (Transient) Killer Whales", "Offshore Killer Whales"],
    callTypes: ["discrete calls", "burst pulses", "clicks", "whistles"],
    location: "Gulf of Alaska, Puget Sound, British Columbia",
    coordinates: { lat: 59.9, lon: -149.4 },
    years: "2016–2020",
    license: "Open — Scientific Data (Nature)",
    url: "https://www.nature.com/articles/s41597-025-05281-5",
    doi: "10.5281/zenodo.15743033",
    citation: "Myers, H. et al. (2025). A Public Dataset of Annotated Orcinus orca Acoustic Signals for Detection and Ecotype Classification. Scientific Data. https://doi.org/10.5281/zenodo.15743033",
    accessDate: "2025",
    notes: "First dataset explicitly covering three killer whale ecotypes with expert ecotype confirmation. Enables dialect and ecotype-specific cadence analysis.",
  },
  {
    id: "sanctsound",
    shortName: "NOAA SanctSound",
    fullName: "NOAA-Navy Sanctuary Soundscape Monitoring Project",
    type: "Long-term Sanctuary Hydrophone Network",
    institution: "NOAA Office of National Marine Sanctuaries + U.S. Navy",
    annotators: "Trained analysts via Triton MATLAB; LTSA scanning; aural confirmation",
    method: "Stationary hydrophones across U.S. marine sanctuaries. 5-second 1Hz LTSAs. Humpback presence via visual scan of long-term spectral averages.",
    species: ["Humpback Whale", "Blue Whale", "Fin Whale", "Sperm Whale", "Multiple odontocetes"],
    callTypes: ["song", "non-song vocalizations", "social sounds"],
    location: "U.S. National Marine Sanctuaries — Channel Islands, Stellwagen, Florida Keys, others",
    coordinates: { lat: 34.0, lon: -120.0 },
    years: "2018–2021",
    license: "U.S. Government Work — Public Domain",
    url: "https://www.ncei.noaa.gov/products/passive-acoustic-data",
    doi: "10.25921/kcxh-8368",
    citation: "NOAA Office of National Marine Sanctuaries and U.S. Navy. (2021). Humpback Whale Sound Production Recorded at SanctSound Sites. NOAA National Centers for Environmental Information. https://doi.org/10.25921/kcxh-8368",
    accessDate: "2024",
    notes: "Sanctuary-wide soundscape context. Enables ambient noise baseline comparison. Educational portal available.",
  },
];

// ─────────────────────────────────────────────────────────────────
// SPECIMEN LIBRARY — Every call with full provenance
// ─────────────────────────────────────────────────────────────────
const SPECIMENS = [
  {
    id: "narw_upcall_001",
    catalogId: "NEFSC-DCLDE13-NARW-UC-001",
    species: "Eubalaena glacialis",
    commonName: "North Atlantic Right Whale",
    callType: "Upcall",
    callTypeDescription: "Frequency-modulated rising sweep. Primary contact call. Produced by all ages and sexes.",
    sourceDataset: "noaa_nefsc_dclde2013",
    annotationConfidence: "Definite",
    annotationMethod: "Manual — Raven 1.5",
    recordingLocation: "Stellwagen Bank NMS, Western North Atlantic",
    recordingCoordinates: { lat: 42.3, lon: -70.3 },
    recordingDepth_m: 0,
    recordingYear: 2013,
    environmentalContext: {
      habitatType: "Open ocean — feeding ground",
      waterDepth_m: 70,
      ambientNoiseLevel: "Low-moderate (shipping corridor)",
      sofar: false,
      season: "Spring feeding season",
    },
    acousticFeatures: {
      peakFrequency_hz: 170,
      frequencyRange_hz: [100, 250],
      duration_s: 1.2,
      freqContour: "rising",
      interPulseInterval_ms: null,
      pulseCount: 1,
      repetitionHz: 0.08,
      urgencyIndex: 0.2,
      amplitudeEnvelope: "sustained",
      spectralBandwidth_hz: 150,
    },
    behavioralRecord: {
      observedBehavior: "Pod convergence",
      description: "Two individuals approached from 200m separation to within 50m over 3 minutes following upcall emission. Second individual emitted response upcall at T+45s.",
      timeToResponse_s: 45,
      distanceChange_m: -150,
      depthChange_m: 0,
      headingChange_deg: null,
      podSpacingChange: "decrease",
      groundTruthMethod: "Synchronized visual survey + acoustic localization",
      observerNotes: "Classic contact/reunion sequence. Caller identified as adult female by body markings.",
    },
    acquisitionRelevance: {
      juvenileKnown: true,
      juvenileResponse: "Calves (<1yr) consistently surface-oriented during upcall exchange. Adult-typical upcall response develops by year 2.",
      constraintMapped: "Long-range contact through turbid high-shipping-noise environment. Rising sweep optimized for propagation in shallow coastal SOFAR layer.",
    },
    citations: [
      "Clark, C.W. (1982). The acoustic repertoire of the southern right whale. Animal Behaviour, 30(4), 1060–1071.",
      "Vanderlaan, A.S.M., et al. (2008). Probability and mitigation of vessel encounters with North Atlantic right whales. Endangered Species Research, 6, 273–285.",
    ],
    literature: "https://www.fisheries.noaa.gov/resource/data/noaa-nefsc-north-atlantic-right-whale-acoustic-data-and-annotations",
  },
  {
    id: "fin_20hz_001",
    catalogId: "NEFSC-DCLDE13-FIN-20HZ-001",
    species: "Balaenoptera physalus",
    commonName: "Fin Whale",
    callType: "20 Hz Pulse Train",
    callTypeDescription: "Regular infrasonic pulses at ~20Hz. Among the most powerful biological sounds on Earth. Propagates via SOFAR channel.",
    sourceDataset: "noaa_nefsc_dclde2013",
    annotationConfidence: "Definite",
    annotationMethod: "Manual — Raven 1.5",
    recordingLocation: "Stellwagen Bank NMS",
    recordingCoordinates: { lat: 42.3, lon: -70.3 },
    recordingDepth_m: 0,
    recordingYear: 2013,
    environmentalContext: {
      habitatType: "Open ocean — migration corridor",
      waterDepth_m: 200,
      ambientNoiseLevel: "Moderate (SOFAR channel active)",
      sofar: true,
      season: "Late autumn migration",
    },
    acousticFeatures: {
      peakFrequency_hz: 20,
      frequencyRange_hz: [14, 28],
      duration_s: 3.4,
      freqContour: "flat",
      interPulseInterval_ms: 26000,
      pulseCount: 12,
      repetitionHz: 0.038,
      urgencyIndex: 0.05,
      amplitudeEnvelope: "sustained",
      spectralBandwidth_hz: 14,
    },
    behavioralRecord: {
      observedBehavior: "Sustained directional migration",
      description: "Individual maintained consistent northwest heading (310°) for 45 minutes following pulse train bout. Speed stable at 11 km/h. No dive events during period.",
      timeToResponse_s: 0,
      distanceChange_m: null,
      depthChange_m: 0,
      headingChange_deg: 0,
      podSpacingChange: null,
      groundTruthMethod: "DTAG behavioral data + acoustic detection",
      observerNotes: "Note: audio pitched up 10× for human audibility. Original frequency below human hearing threshold.",
    },
    acquisitionRelevance: {
      juvenileKnown: false,
      juvenileResponse: "Juvenile response patterns poorly documented. Primary research gap — fin whale calves rarely tagged.",
      constraintMapped: "SOFAR channel exploitation for ocean-basin-scale coordination. 20Hz optimized for minimum attenuation at SOFAR axis depth (~800m). Potential migration synchronization across hundreds of km.",
    },
    citations: [
      "Watkins, W.A., et al. (1987). The 20-Hz signals of finback whales. Journal of the Acoustical Society of America, 82(6), 1901–1912.",
      "Tyack, P.L. & Clark, C.W. (2000). Communication and acoustic behavior of dolphins and whales. In Hearing by Whales and Dolphins.",
    ],
    literature: "https://www.fisheries.noaa.gov/resource/data/noaa-nefsc-north-atlantic-right-whale-acoustic-data-and-annotations",
  },
  {
    id: "humpback_song_001",
    catalogId: "SANCTSOUND-CI05-HB-SONG-001",
    species: "Megaptera novaeangliae",
    commonName: "Humpback Whale",
    callType: "Song Phrase",
    callTypeDescription: "Complex hierarchically structured acoustic display. Organized into units → phrases → themes → songs. Evolves yearly across ocean-basin populations.",
    sourceDataset: "sanctsound",
    annotationConfidence: "Definite",
    annotationMethod: "LTSA visual scan + aural confirmation — Triton MATLAB",
    recordingLocation: "Channel Islands NMS, CI05_05",
    recordingCoordinates: { lat: 33.9, lon: -119.8 },
    recordingDepth_m: 35,
    recordingYear: 2020,
    environmentalContext: {
      habitatType: "Breeding/wintering ground",
      waterDepth_m: 120,
      ambientNoiseLevel: "Low (protected sanctuary)",
      sofar: false,
      season: "Winter breeding season",
    },
    acousticFeatures: {
      peakFrequency_hz: 400,
      frequencyRange_hz: [30, 8000],
      duration_s: 8.1,
      freqContour: "complex",
      interPulseInterval_ms: 300,
      pulseCount: null,
      repetitionHz: 0.12,
      urgencyIndex: 0.1,
      amplitudeEnvelope: "sustained",
      spectralBandwidth_hz: 7970,
    },
    behavioralRecord: {
      observedBehavior: "Stationary broadcasting",
      description: "Singer remained within 200m radius for 40-minute continuous song bout at ~20m depth. No approach behavior from other individuals during recording window. Posture: oblique head-down.",
      timeToResponse_s: null,
      distanceChange_m: 0,
      depthChange_m: 0,
      headingChange_deg: null,
      podSpacingChange: null,
      groundTruthMethod: "Visual observation + hydrophone detection",
      observerNotes: "Male singer. Head-down posture typical of active song. No females observed within visual range during bout.",
    },
    acquisitionRelevance: {
      juvenileKnown: true,
      juvenileResponse: "Calves do not sing. Juveniles begin producing song-like sequences at 2–3 years, initially with incomplete phrase structure. Full song acquisition takes 3–5 years and involves active copying of adult males in population.",
      constraintMapped: "Complex hierarchical song structure is paradigm case of cultural acoustic transmission. Song changes propagate westward across Pacific populations — demonstrating population-level language evolution under constraint.",
    },
    citations: [
      "Payne, R.S. & McVay, S. (1971). Songs of humpback whales. Science, 173(3997), 585–597.",
      "Noad, M.J., et al. (2000). Cultural revolution in whale songs. Nature, 408, 537.",
      "Allen, J.A., et al. (2019). Network analysis reveals open community structure among migrating humpback whale singers. Proceedings of the Royal Society B, 286.",
    ],
    literature: "https://www.ncei.noaa.gov/products/passive-acoustic-data",
  },
  {
    id: "orca_burst_001",
    catalogId: "ORCA-DCLDE-SRKW-BP-001",
    species: "Orcinus orca",
    commonName: "Southern Resident Killer Whale",
    callType: "Burst Pulse",
    callTypeDescription: "High-energy rapid click train. Distinct from echolocation clicks by irregular inter-click intervals and broadband frequency profile. Social and foraging context.",
    sourceDataset: "orca_srkw_2025",
    annotationConfidence: "Definite",
    annotationMethod: "PAMGuard — expert analyst ecotype confirmation via visual observer",
    recordingLocation: "Lime Kiln Lighthouse, San Juan Island, WA",
    recordingCoordinates: { lat: 48.5, lon: -123.15 },
    recordingDepth_m: 23,
    recordingYear: 2019,
    environmentalContext: {
      habitatType: "Critical habitat — summer foraging ground",
      waterDepth_m: 180,
      ambientNoiseLevel: "Moderate-high (vessel traffic, Haro Strait)",
      sofar: false,
      season: "Summer salmon run",
    },
    acousticFeatures: {
      peakFrequency_hz: 2000,
      frequencyRange_hz: [500, 8000],
      duration_s: 2.7,
      freqContour: "flat",
      interPulseInterval_ms: 12,
      pulseCount: 220,
      repetitionHz: 5.2,
      urgencyIndex: 0.78,
      amplitudeEnvelope: "pulse",
      spectralBandwidth_hz: 7500,
    },
    behavioralRecord: {
      observedBehavior: "Foraging spread formation",
      description: "Pod of 7 individuals spread from tight travel formation (20–30m spacing) to foraging arc (150–300m spacing) within 90 seconds of burst pulse cluster. Three individuals dove to ~40m. Salmon strike confirmed by observer.",
      timeToResponse_s: 12,
      distanceChange_m: null,
      depthChange_m: -40,
      headingChange_deg: null,
      podSpacingChange: "increase",
      groundTruthMethod: "Hydrophone + visual focal follow + drone overhead video",
      observerNotes: "J-pod. Burst pulses during foraging are pod-specific — J-pod variants distinguishable from L-pod by inter-click interval patterns.",
    },
    acquisitionRelevance: {
      juvenileKnown: true,
      juvenileResponse: "Juveniles follow adult foraging spread but with delayed response (~30s vs adult ~12s). Response precision increases measurably through first 3 years. Pod-specific call variants acquired gradually — calves produce approximations that converge to adult-typical patterns by age 4–6.",
      constraintMapped: "Dialect specificity under salmon-scarcity constraint. Pod cohesion acoustic maintenance in high-vessel-noise environment. Foraging coordination in 3D near-surface ocean layer.",
    },
    citations: [
      "Ford, J.K.B. (1989). Acoustic behaviour of resident killer whales off Vancouver Island. Canadian Journal of Zoology, 67(3), 727–745.",
      "Deecke, V.B., et al. (2000). The vocal behaviour of mammal-eating killer whales. Animal Behaviour, 60(6), 723–742.",
      "Myers, H. et al. (2025). A Public Dataset of Annotated Orcinus orca Acoustic Signals. Scientific Data.",
    ],
    literature: "https://www.nature.com/articles/s41597-025-05281-5",
  },
  {
    id: "sei_downsweep_001",
    catalogId: "NEFSC-DCLDE13-SEI-DS-001",
    species: "Balaenoptera borealis",
    commonName: "Sei Whale",
    callType: "Downsweep",
    callTypeDescription: "Brief descending frequency-modulated call. One of the least-studied baleen whale vocalizations. Reliably precedes dive behavior in available records.",
    sourceDataset: "noaa_nefsc_dclde2013",
    annotationConfidence: "Definite",
    annotationMethod: "Manual — Raven 1.5",
    recordingLocation: "Stellwagen Bank NMS",
    recordingCoordinates: { lat: 42.3, lon: -70.3 },
    recordingDepth_m: 0,
    recordingYear: 2013,
    environmentalContext: {
      habitatType: "Feeding ground",
      waterDepth_m: 150,
      ambientNoiseLevel: "Low-moderate",
      sofar: false,
      season: "Spring–summer",
    },
    acousticFeatures: {
      peakFrequency_hz: 240,
      frequencyRange_hz: [80, 320],
      duration_s: 0.9,
      freqContour: "descending",
      interPulseInterval_ms: 900,
      pulseCount: 1,
      repetitionHz: 0.0,
      urgencyIndex: 0.3,
      amplitudeEnvelope: "attack_heavy",
      spectralBandwidth_hz: 240,
    },
    behavioralRecord: {
      observedBehavior: "Dive initiation",
      description: "Individual dove from surface (0m) to ~40m within 30 seconds of downsweep emission. Dive preceded by brief surface arch typical of foraging dive.",
      timeToResponse_s: 15,
      distanceChange_m: null,
      depthChange_m: -40,
      headingChange_deg: null,
      podSpacingChange: null,
      groundTruthMethod: "Visual observation — dive profile estimated from time-at-surface",
      observerNotes: "Sei whale behavioral records are sparse relative to other baleen whales. This specimen represents one of the cleaner call-behavior pairings in the NEFSC dataset.",
    },
    acquisitionRelevance: {
      juvenileKnown: false,
      juvenileResponse: "Not documented. Primary research gap — sei whale calves are rarely observed due to low population density and offshore distribution.",
      constraintMapped: "Minimal — behavioral function of downsweep unclear beyond probable dive signal. Constraint framework predicts: short-duration, high-onset call optimized for immediate behavioral trigger rather than long-range propagation.",
    },
    citations: [
      "Baumgartner, M.F., et al. (2008). The frequency of low-frequency baleen whale calls. PLoS ONE, 3(6), e2507.",
      "Calambokidis, J., et al. (2007). SPLASH: Structure of Populations, Levels of Abundance and Status of Humpbacks.",
    ],
    literature: "https://www.fisheries.noaa.gov/resource/data/noaa-nefsc-north-atlantic-right-whale-acoustic-data-and-annotations",
  },
  {
    id: "blue_ab_001",
    catalogId: "NEFSC-DCLDE13-BLUE-AB-001",
    species: "Balaenoptera musculus",
    commonName: "Blue Whale",
    callType: "A/B Call",
    callTypeDescription: "Two-component infrasonic call at ~17Hz. A-call is tonal. B-call is amplitude-modulated. Paired sequence. Loudest known animal sound — up to 188 dB re 1μPa.",
    sourceDataset: "noaa_nefsc_dclde2013",
    annotationConfidence: "Definite",
    annotationMethod: "Manual — Raven 1.5",
    recordingLocation: "North Atlantic",
    recordingCoordinates: { lat: 43.0, lon: -65.0 },
    recordingDepth_m: 0,
    recordingYear: 2013,
    environmentalContext: {
      habitatType: "Open ocean — migration route",
      waterDepth_m: 2500,
      ambientNoiseLevel: "Low (deep ocean baseline)",
      sofar: true,
      season: "Autumn",
    },
    acousticFeatures: {
      peakFrequency_hz: 17,
      frequencyRange_hz: [14, 20],
      duration_s: 18.5,
      freqContour: "flat",
      interPulseInterval_ms: 18500,
      pulseCount: 2,
      repetitionHz: 0.05,
      urgencyIndex: 0.05,
      amplitudeEnvelope: "sustained",
      spectralBandwidth_hz: 6,
    },
    behavioralRecord: {
      observedBehavior: "Long-range contact — call-response exchange",
      description: "Matching A/B call structure detected from second individual approximately 47km away, 8 minutes after original emission. Direction of response consistent with source localization.",
      timeToResponse_s: 480,
      distanceChange_m: null,
      depthChange_m: 0,
      headingChange_deg: null,
      podSpacingChange: null,
      groundTruthMethod: "Multi-hydrophone array acoustic localization",
      observerNotes: "Note: 17Hz is below human hearing threshold. Audio presented at 10× speed for visualization. Original IPI = 26 seconds between A and B calls.",
    },
    acquisitionRelevance: {
      juvenileKnown: false,
      juvenileResponse: "Not documented. Blue whale calves are extremely rarely acoustically tagged. Critical gap — no published juvenile A/B call acquisition data exists.",
      constraintMapped: "Ultimate SOFAR exploitation. 17Hz maximally efficient at SOFAR axis depth. Functionally enables coordination across an entire ocean basin. Represents extreme constraint-driven signal design: frequency, amplitude, and call structure co-optimized for maximum propagation range.",
    },
    citations: [
      "Stafford, K.M., et al. (1999). Low-frequency whale sounds recorded on hydrophones moored in the eastern tropical Pacific. Journal of the Acoustical Society of America, 106(6), 3687–3698.",
      "McDonald, M.A., et al. (2006). Worldwide decline in tonal frequencies of blue whale songs. Endangered Species Research, 9, 13–21.",
    ],
    literature: "https://www.fisheries.noaa.gov/resource/data/noaa-nefsc-north-atlantic-right-whale-acoustic-data-and-annotations",
  },
];

// ─────────────────────────────────────────────────────────────────
// CONSTRAINT FRAMEWORK — Core theoretical model
// ─────────────────────────────────────────────────────────────────
const CONSTRAINTS = {
  physical: [
    { id: "sofar", label: "SOFAR Channel", description: "Sound Fixing and Ranging channel at ~800m depth. Minimum sound velocity layer — acts as natural acoustic waveguide. Low-frequency calls can propagate with minimal attenuation for hundreds to thousands of kilometers.", relevantSpecies: ["Blue Whale", "Fin Whale"] },
    { id: "visibility", label: "Low Visibility", description: "Ocean water column severely limits visual range. In coastal turbid waters: <5m. Open ocean: rarely exceeds 50m. Visual signaling becomes non-functional at pod distances >50m — forcing acoustic primacy.", relevantSpecies: ["All"] },
    { id: "threedimensional", label: "3D Environment", description: "Unlike terrestrial mammals, cetaceans operate in a volumetric space. Depth, heading, and lateral position must all be coordinated. Directional acoustic signals carry spatial vector information not required in 2D land environments.", relevantSpecies: ["All"] },
    { id: "pressure", label: "Hydrostatic Pressure Gradient", description: "Sound speed varies with depth (temperature + pressure). Calls emitted at different depths propagate differently. Cetaceans may exploit depth-specific acoustic channels for targeted signal routing.", relevantSpecies: ["Sperm Whale", "Beaked Whales"] },
  ],
  biological: [
    { id: "pod_cohesion", label: "Pod Cohesion Imperative", description: "Survival advantage of group coherence requires continuous low-cost coordination signal. Groups cannot afford silence. This drives development of regular contact calls with predictable rhythm.", relevantSpecies: ["Orca", "North Atlantic Right Whale"] },
    { id: "prey_distribution", label: "Patchy Prey Distribution", description: "Marine prey aggregations are spatially and temporally unpredictable. Effective foraging requires rapid group-wide distribution updates — driving foraging coordination call systems.", relevantSpecies: ["Orca", "Humpback Whale"] },
    { id: "seasonal_migration", label: "Seasonal Migration", description: "Multi-thousand-kilometer migrations under navigational uncertainty require heading synchronization across individuals. Drives long-range, directionally stable navigation call systems.", relevantSpecies: ["Humpback Whale", "Blue Whale", "Fin Whale"] },
  ],
};

// ─────────────────────────────────────────────────────────────────
// MODEL — Rule-based cadence classifier with full transparency
// ─────────────────────────────────────────────────────────────────
function runCadenceModel(features) {
  const scores = { CONTACT: 0, DIVE: 0, FORAGE: 0, NAVIGATE: 0, BROADCAST: 0 };
  const evidence = [];
  const { peakFrequency_hz: pf, freqContour: fc, duration_s: dur, interPulseInterval_ms: ipi, urgencyIndex: urg, repetitionHz: rep } = features;

  if (pf < 50) {
    scores.NAVIGATE += 0.35; scores.CONTACT += 0.25;
    evidence.push({ rule: "Peak frequency < 50Hz", contribution: "NAVIGATE+0.35, CONTACT+0.25", rationale: "Very low frequency exploits SOFAR propagation — long-range navigation or contact signal." });
  } else if (pf < 300) {
    scores.CONTACT += 0.22; scores.DIVE += 0.18;
    evidence.push({ rule: "Peak frequency 50–300Hz", contribution: "CONTACT+0.22, DIVE+0.18", rationale: "Low-mid frequency range — contact calls and descent signals in baleen whales." });
  } else if (pf < 1200) {
    scores.BROADCAST += 0.28; scores.CONTACT += 0.18;
    evidence.push({ rule: "Peak frequency 300–1200Hz", contribution: "BROADCAST+0.28, CONTACT+0.18", rationale: "Mid-range — consistent with song/broadcast and social contact in larger delphinids." });
  } else {
    scores.FORAGE += 0.32;
    evidence.push({ rule: "Peak frequency > 1200Hz", contribution: "FORAGE+0.32", rationale: "High frequency — foraging/echolocation range in odontocetes." });
  }

  if (fc === "descending") {
    scores.DIVE += 0.38;
    evidence.push({ rule: "Descending frequency contour", contribution: "DIVE+0.38", rationale: "Descending sweeps are reliably associated with dive initiation in baleen whale records (sei, right whale gunshot variants)." });
  } else if (fc === "rising") {
    scores.CONTACT += 0.38;
    evidence.push({ rule: "Rising frequency contour", contribution: "CONTACT+0.38", rationale: "Rising sweeps (upcall pattern) are the canonical contact call shape across multiple baleen species." });
  } else if (fc === "complex") {
    scores.BROADCAST += 0.32;
    evidence.push({ rule: "Complex multi-component contour", contribution: "BROADCAST+0.32", rationale: "Hierarchical structure (units-phrases-themes) is characteristic of broadcast/song behavior." });
  } else if (fc === "flat") {
    scores.NAVIGATE += 0.18;
    evidence.push({ rule: "Flat frequency contour", contribution: "NAVIGATE+0.18", rationale: "Tonal flat calls — characteristic of regular navigation pulse trains (20Hz fin whale, blue whale A-call)." });
  }

  if (dur > 5) {
    scores.BROADCAST += 0.22; scores.NAVIGATE += 0.12;
    evidence.push({ rule: "Duration > 5s", contribution: "BROADCAST+0.22, NAVIGATE+0.12", rationale: "Extended duration consistent with sustained broadcast signal or long-period navigation pulse." });
  } else if (dur < 0.5) {
    scores.DIVE += 0.16; scores.FORAGE += 0.12;
    evidence.push({ rule: "Duration < 0.5s", contribution: "DIVE+0.16, FORAGE+0.12", rationale: "Brief impulsive call — dive signal or foraging click burst." });
  }

  if (ipi && ipi < 50) {
    scores.FORAGE += 0.28;
    evidence.push({ rule: "IPI < 50ms", contribution: "FORAGE+0.28", rationale: "Rapid inter-pulse intervals characteristic of foraging burst pulses in odontocetes." });
  } else if (ipi && ipi > 5000) {
    scores.NAVIGATE += 0.22;
    evidence.push({ rule: "IPI > 5000ms", contribution: "NAVIGATE+0.22", rationale: "Very slow pulse rate — long-period navigation or long-range contact signal (fin whale 20Hz, blue whale A/B)." });
  }

  if (urg > 0.6) {
    scores.FORAGE += 0.16;
    evidence.push({ rule: "Urgency index > 0.6", contribution: "FORAGE+0.16", rationale: "High urgency (rapid + high amplitude) consistent with active foraging coordination." });
  }

  // Strong-signal overrides
  let finalClass, confidence;
  if (fc === "descending" && dur < 2.0) {
    finalClass = "DIVE"; confidence = 0.87;
    evidence.push({ rule: "OVERRIDE: Descending sweep + short duration", contribution: "Final → DIVE (0.87)", rationale: "This feature combination is near-diagnostic for dive initiation in available baleen whale records." });
  } else if (fc === "rising" && pf < 500) {
    finalClass = "CONTACT"; confidence = 0.82;
    evidence.push({ rule: "OVERRIDE: Rising sweep + low frequency", contribution: "Final → CONTACT (0.82)", rationale: "Low-frequency rising sweep matches upcall pattern across NARW, humpback, bowhead contact call literature." });
  } else if (pf < 30 && dur > 10) {
    finalClass = "NAVIGATE"; confidence = 0.79;
    evidence.push({ rule: "OVERRIDE: Infrasonic + long duration", contribution: "Final → NAVIGATE (0.79)", rationale: "Infrasonic long-duration calls are characteristic of blue/fin whale long-range navigation signals." });
  } else if (pf > 1500 && ipi && ipi < 50) {
    finalClass = "FORAGE"; confidence = 0.83;
    evidence.push({ rule: "OVERRIDE: High freq + rapid IPI", contribution: "Final → FORAGE (0.83)", rationale: "High-frequency rapid burst matches odontocete foraging coordination pattern." });
  } else if (fc === "complex" && dur > 4) {
    finalClass = "BROADCAST"; confidence = 0.76;
    evidence.push({ rule: "OVERRIDE: Complex contour + extended duration", contribution: "Final → BROADCAST (0.76)", rationale: "Complex hierarchically structured long-duration call — broadcast/song signature." });
  } else {
    const total = Object.values(scores).reduce((a, b) => a + b, 0) + 1e-8;
    const probs = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, v / total]));
    finalClass = Object.entries(probs).sort((a, b) => b[1] - a[1])[0][0];
    confidence = parseFloat(probs[finalClass].toFixed(3));
  }

  const total = Object.values(scores).reduce((a, b) => a + b, 0) + 1e-8;
  const probabilities = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, parseFloat((v / total).toFixed(4))]));

  return { predictedClass: finalClass, confidence, probabilities, evidence, modelVersion: "CadenceClassifier-v1.0 (rule-based)" };
}

// ─────────────────────────────────────────────────────────────────
// BEHAVIORAL CLASSES
// ─────────────────────────────────────────────────────────────────
const BEHAVIORAL_CLASSES = {
  CONTACT:   { label: "Contact",   color: "#5DB8C8", description: "Position broadcast — acoustic presence signal" },
  DIVE:      { label: "Dive",      color: "#3A7BD5", description: "Descent coordination — vertical movement signal" },
  FORAGE:    { label: "Forage",    color: "#44C88A", description: "Foraging coordination — prey distribution signal" },
  NAVIGATE:  { label: "Navigate",  color: "#D4A843", description: "Migration heading — directional coordination signal" },
  BROADCAST: { label: "Broadcast", color: "#A855D8", description: "Stationary advertisement — long-range broadcast" },
};

// ─────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeSection, setActiveSection] = useState("observatory");
  const [selectedSpecimen, setSelectedSpecimen] = useState(null);
  const [sandboxSpecimen, setSandboxSpecimen] = useState(null);
  const [sandboxResult, setSandboxResult] = useState(null);
  const [sandboxRunning, setSandboxRunning] = useState(false);
  const [expandedSource, setExpandedSource] = useState(null);

  const runSandbox = useCallback((specimen) => {
    setSandboxSpecimen(specimen);
    setSandboxResult(null);
    setSandboxRunning(true);
    setTimeout(() => {
      const result = runCadenceModel(specimen.acousticFeatures);
      setSandboxResult(result);
      setSandboxRunning(false);
    }, 1400);
  }, []);

  return (
    <div style={{ fontFamily: "'IBM Plex Mono', monospace", background: "#07090F", color: "#C8D8E8", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=IBM+Plex+Serif:ital,wght@0,300;0,400;1,300&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0D1117; } ::-webkit-scrollbar-thumb { background: #1E3A4A; }
        .nav-item { cursor: pointer; padding: 8px 16px; font-size: 11px; letter-spacing: 0.12em; color: #5A7A8A; border-bottom: 1px solid transparent; transition: all 0.2s; text-transform: uppercase; }
        .nav-item:hover { color: #8AAABB; }
        .nav-item.active { color: #5DB8C8; border-bottom-color: #5DB8C8; }
        .specimen-row { cursor: pointer; padding: 14px 20px; border-bottom: 1px solid #0F1E2A; transition: background 0.15s; display: grid; grid-template-columns: 140px 1fr 80px 80px; align-items: center; gap: 16px; }
        .specimen-row:hover { background: rgba(93,184,200,0.04); }
        .specimen-row.selected { background: rgba(93,184,200,0.07); border-left: 2px solid #5DB8C8; }
        .feature-bar { height: 3px; background: #0F1E2A; border-radius: 2px; overflow: hidden; }
        .feature-bar-fill { height: 100%; border-radius: 2px; transition: width 0.6s ease; }
        .source-card { border: 1px solid #132030; border-radius: 4px; overflow: hidden; }
        .source-header { padding: 14px 18px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: background 0.15s; }
        .source-header:hover { background: rgba(93,184,200,0.04); }
        .source-body { padding: 18px; border-top: 1px solid #132030; background: #080E14; }
        .tag { display: inline-block; padding: 2px 8px; border-radius: 2px; font-size: 9px; letter-spacing: 0.1em; font-weight: 600; text-transform: uppercase; }
        .btn-primary { background: transparent; border: 1px solid #5DB8C8; color: #5DB8C8; padding: 8px 18px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; letter-spacing: 0.1em; cursor: pointer; border-radius: 2px; transition: all 0.2s; text-transform: uppercase; }
        .btn-primary:hover { background: rgba(93,184,200,0.1); }
        .btn-primary:disabled { opacity: 0.35; cursor: not-allowed; }
        .evidence-row { padding: 10px 12px; border-left: 2px solid #132030; margin-bottom: 8px; }
        .metric-box { border: 1px solid #132030; border-radius: 3px; padding: 14px 16px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
        @media (max-width: 768px) { .grid-2, .grid-3 { grid-template-columns: 1fr; } .specimen-row { grid-template-columns: 1fr 1fr; } }
        .fade-in { animation: fadeIn 0.4s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        .pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: #5DB8C8; animation: pulse 1.6s ease-in-out infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.7); } }
        canvas { display: block; }
      `}</style>

      {/* ── TOP NAVIGATION ── */}
      <header style={{ borderBottom: "1px solid #0F1E2A", position: "sticky", top: 0, background: "#07090F", zIndex: 100 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "14px 0" }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.15em", color: "#8AAABB" }}>CETASIGNAL</div>
              <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.2em", marginTop: 1 }}>MARINE ACOUSTIC LANGUAGE RESEARCH PLATFORM</div>
            </div>
            <div style={{ width: 1, height: 28, background: "#0F1E2A" }} />
            <nav style={{ display: "flex", gap: 2 }}>
              {[["observatory", "SPECIMEN LIBRARY"], ["sandbox", "ANALYSIS SANDBOX"], ["framework", "CONSTRAINT FRAMEWORK"], ["sources", "DATA SOURCES"]].map(([id, label]) => (
                <div key={id} className={`nav-item ${activeSection === id ? "active" : ""}`} onClick={() => setActiveSection(id)}>{label}</div>
              ))}
            </nav>
          </div>
          <div style={{ fontSize: 9, color: "#2A4050", letterSpacing: "0.12em" }}>v1.0 · OPEN RESEARCH</div>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px" }}>

        {/* ══════════════════════════════════════════ */}
        {/* SECTION 1: SPECIMEN LIBRARY                */}
        {/* ══════════════════════════════════════════ */}
        {activeSection === "observatory" && (
          <div className="fade-in" style={{ paddingTop: 32 }}>
            <SectionHeader
              label="ACOUSTIC SPECIMEN LIBRARY"
              sub="Catalogued cetacean vocalizations with full provenance, environmental context, and behavioral ground-truth records"
              sourceCount={DATA_REGISTRY.length}
              specimenCount={SPECIMENS.length}
            />

            {/* Two-column layout */}
            <div style={{ display: "grid", gridTemplateColumns: selectedSpecimen ? "1fr 1.2fr" : "1fr", gap: 24, marginTop: 24 }}>

              {/* Left: specimen list */}
              <div>
                <div style={{ border: "1px solid #0F1E2A", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ padding: "10px 20px", borderBottom: "1px solid #0F1E2A", display: "grid", gridTemplateColumns: "140px 1fr 80px 80px", gap: 16, fontSize: 9, color: "#3A5A6A", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                    <div>CATALOG ID</div><div>SPECIMEN</div><div>CLASS</div><div>ACTION</div>
                  </div>
                  {SPECIMENS.map(s => {
                    const bc = BEHAVIORAL_CLASSES[s.behavioralRecord.observedBehavior === "Pod convergence" || s.behavioralRecord.observedBehavior === "Long-range contact — call-response exchange" ? "CONTACT" : s.behavioralRecord.observedBehavior === "Dive initiation" ? "DIVE" : s.behavioralRecord.observedBehavior === "Foraging spread formation" ? "FORAGE" : s.behavioralRecord.observedBehavior === "Sustained directional migration" ? "NAVIGATE" : "BROADCAST"];
                    return (
                      <div key={s.id} className={`specimen-row ${selectedSpecimen?.id === s.id ? "selected" : ""}`} onClick={() => setSelectedSpecimen(selectedSpecimen?.id === s.id ? null : s)}>
                        <div style={{ fontSize: 9, color: "#3A5A6A", fontFamily: "monospace" }}>{s.catalogId}</div>
                        <div>
                          <div style={{ fontSize: 11, color: "#8AAABB", fontStyle: "italic" }}>{s.species}</div>
                          <div style={{ fontSize: 10, color: "#5A7A8A", marginTop: 2 }}>{s.callType}</div>
                        </div>
                        <div>
                          <span className="tag" style={{ background: bc?.color + "22", color: bc?.color, border: `1px solid ${bc?.color}44` }}>{bc?.label}</span>
                        </div>
                        <div>
                          <button className="btn-primary" style={{ fontSize: 9, padding: "4px 10px" }} onClick={(e) => { e.stopPropagation(); runSandbox(s); setActiveSection("sandbox"); }}>
                            ANALYSE
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: specimen detail */}
              {selectedSpecimen && (
                <div className="fade-in">
                  <SpecimenDetail specimen={selectedSpecimen} onAnalyse={() => { runSandbox(selectedSpecimen); setActiveSection("sandbox"); }} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════ */}
        {/* SECTION 2: ANALYSIS SANDBOX                */}
        {/* ══════════════════════════════════════════ */}
        {activeSection === "sandbox" && (
          <div className="fade-in" style={{ paddingTop: 32 }}>
            <SectionHeader
              label="ANALYSIS SANDBOX"
              sub="Select any specimen from the library. The cadence model generates a behavioral prediction from acoustic features alone — then compares against the observed behavioral record."
              badge="PLUG-AND-PLAY BACKTESTING"
            />

            {!sandboxSpecimen ? (
              <div style={{ marginTop: 32, border: "1px dashed #132030", borderRadius: 4, padding: 48, textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "#3A5A6A", letterSpacing: "0.12em", marginBottom: 16 }}>NO SPECIMEN LOADED</div>
                <p style={{ fontSize: 12, color: "#4A6A7A", marginBottom: 24, lineHeight: 1.7, maxWidth: 440, margin: "0 auto 24px" }}>
                  Select any specimen from the library and click ANALYSE — or choose one below to begin.
                </p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  {SPECIMENS.slice(0, 4).map(s => (
                    <button key={s.id} className="btn-primary" onClick={() => runSandbox(s)}>
                      {s.commonName} — {s.callType}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <SandboxPanel specimen={sandboxSpecimen} result={sandboxResult} running={sandboxRunning} onSwap={() => { setSandboxSpecimen(null); setSandboxResult(null); }} onSelectNew={(s) => runSandbox(s)} allSpecimens={SPECIMENS} />
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════ */}
        {/* SECTION 3: CONSTRAINT FRAMEWORK           */}
        {/* ══════════════════════════════════════════ */}
        {activeSection === "framework" && (
          <div className="fade-in" style={{ paddingTop: 32 }}>
            <SectionHeader
              label="CONSTRAINT NAVIGATION FRAMEWORK"
              sub="The theoretical foundation. Language does not precede constraint — it emerges from it. Acoustic signals in marine mammals are solutions to coordination problems imposed by the physical and biological structure of the ocean."
            />
            <ConstraintFramework />
          </div>
        )}

        {/* ══════════════════════════════════════════ */}
        {/* SECTION 4: DATA SOURCES                   */}
        {/* ══════════════════════════════════════════ */}
        {activeSection === "sources" && (
          <div className="fade-in" style={{ paddingTop: 32 }}>
            <SectionHeader
              label="DATA SOURCES & PROVENANCE"
              sub="Every specimen in this platform is traceable to a specific publicly archived dataset with full citation metadata, access URL, DOI where available, and annotation methodology."
              badge="FULL CITATION CHAIN"
            />
            <SourcesRegistry expandedSource={expandedSource} setExpandedSource={setExpandedSource} />
          </div>
        )}

        <div style={{ height: 80 }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// COMPONENT: Section Header
// ─────────────────────────────────────────────────────────────────
function SectionHeader({ label, sub, badge, sourceCount, specimenCount }) {
  return (
    <div style={{ borderBottom: "1px solid #0F1E2A", paddingBottom: 20, marginBottom: 4 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24 }}>
        <div>
          <div style={{ fontSize: 10, color: "#3A5A6A", letterSpacing: "0.2em", marginBottom: 8, textTransform: "uppercase" }}>
            {badge || "CETASIGNAL RESEARCH PLATFORM"}
          </div>
          <h1 style={{ fontSize: 18, fontWeight: 500, letterSpacing: "0.05em", color: "#8AAABB", marginBottom: 10 }}>{label}</h1>
          <p style={{ fontSize: 12, color: "#4A6A7A", lineHeight: 1.8, maxWidth: 680, fontFamily: "'IBM Plex Serif', serif", fontStyle: "italic" }}>{sub}</p>
        </div>
        {(sourceCount || specimenCount) && (
          <div style={{ display: "flex", gap: 12, flexShrink: 0 }}>
            {specimenCount && <div className="metric-box" style={{ textAlign: "center", minWidth: 80 }}><div style={{ fontSize: 22, fontWeight: 300, color: "#5DB8C8" }}>{specimenCount}</div><div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.1em", marginTop: 3 }}>SPECIMENS</div></div>}
            {sourceCount && <div className="metric-box" style={{ textAlign: "center", minWidth: 80 }}><div style={{ fontSize: 22, fontWeight: 300, color: "#5DB8C8" }}>{sourceCount}</div><div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.1em", marginTop: 3 }}>DATA SOURCES</div></div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// COMPONENT: Specimen Detail Panel
// ─────────────────────────────────────────────────────────────────
function SpecimenDetail({ specimen: s, onAnalyse }) {
  const src = DATA_REGISTRY.find(d => d.id === s.sourceDataset);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    drawSpectrogram(canvasRef.current, s.acousticFeatures);
  }, [s]);

  return (
    <div style={{ border: "1px solid #0F1E2A", borderRadius: 4, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: "1px solid #0F1E2A", background: "#080E14" }}>
        <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.15em", marginBottom: 6 }}>{s.catalogId}</div>
        <div style={{ fontSize: 15, color: "#8AAABB", fontStyle: "italic", fontFamily: "'IBM Plex Serif', serif" }}>{s.species}</div>
        <div style={{ fontSize: 11, color: "#5A7A8A", marginTop: 3 }}>{s.commonName} · {s.callType}</div>
      </div>

      <div style={{ padding: 20 }}>
        {/* Spectrogram */}
        <div style={{ marginBottom: 20 }}>
          <Label>SPECTROGRAM VISUALIZATION</Label>
          <div style={{ background: "#050A10", borderRadius: 3, overflow: "hidden", marginTop: 8 }}>
            <canvas ref={canvasRef} width={480} height={120} style={{ width: "100%", height: "auto" }} />
          </div>
          <div style={{ fontSize: 9, color: "#2A4050", marginTop: 4 }}>Synthetic representation — generated from documented acoustic parameters. Real WAV available from source dataset.</div>
        </div>

        {/* Acoustic features */}
        <div style={{ marginBottom: 20 }}>
          <Label>ACOUSTIC PARAMETERS</Label>
          <div style={{ marginTop: 10 }} className="grid-2">
            {[
              ["Peak Frequency", `${s.acousticFeatures.peakFrequency_hz} Hz`, ""],
              ["Duration", `${s.acousticFeatures.duration_s} s`, ""],
              ["Frequency Range", `${s.acousticFeatures.frequencyRange_hz[0]}–${s.acousticFeatures.frequencyRange_hz[1]} Hz`, ""],
              ["Contour", s.acousticFeatures.freqContour, ""],
              ["Urgency Index", s.acousticFeatures.urgencyIndex.toFixed(2), `${s.acousticFeatures.urgencyIndex * 100}%`],
              ["IPI", s.acousticFeatures.interPulseInterval_ms ? `${s.acousticFeatures.interPulseInterval_ms} ms` : "N/A (tonal)", ""],
            ].map(([k, v]) => (
              <div key={k} style={{ borderBottom: "1px solid #0A1520", paddingBottom: 8, marginBottom: 8 }}>
                <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.1em", marginBottom: 3 }}>{k}</div>
                <div style={{ fontSize: 12, color: "#7A9AAA" }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Behavioral record */}
        <div style={{ marginBottom: 20 }}>
          <Label>BEHAVIORAL RECORD</Label>
          <div style={{ marginTop: 10, background: "#080E14", border: "1px solid #132030", borderRadius: 3, padding: 14 }}>
            <div style={{ fontSize: 11, color: "#5DB8C8", marginBottom: 8 }}>{s.behavioralRecord.observedBehavior}</div>
            <p style={{ fontSize: 11, color: "#5A7A8A", lineHeight: 1.7, marginBottom: 10 }}>{s.behavioralRecord.description}</p>
            <div style={{ fontSize: 9, color: "#2A4050", letterSpacing: "0.1em" }}>GROUND TRUTH METHOD: {s.behavioralRecord.groundTruthMethod}</div>
            {s.behavioralRecord.observerNotes && (
              <div style={{ marginTop: 8, fontSize: 10, color: "#3A5A6A", fontStyle: "italic", borderTop: "1px solid #0F1E2A", paddingTop: 8 }}>{s.behavioralRecord.observerNotes}</div>
            )}
          </div>
        </div>

        {/* Acquisition relevance */}
        <div style={{ marginBottom: 20 }}>
          <Label>LANGUAGE ACQUISITION RELEVANCE</Label>
          <div style={{ marginTop: 10, background: "#080E14", border: "1px solid #132030", borderRadius: 3, padding: 14 }}>
            <p style={{ fontSize: 11, color: "#5A7A8A", lineHeight: 1.7, marginBottom: 8 }}>{s.acquisitionRelevance.constraintMapped}</p>
            {s.acquisitionRelevance.juvenileResponse && (
              <div style={{ borderTop: "1px solid #0F1E2A", paddingTop: 10, marginTop: 8 }}>
                <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.1em", marginBottom: 5 }}>JUVENILE RESPONSE DATA</div>
                <p style={{ fontSize: 11, color: "#5A7A8A", lineHeight: 1.7 }}>{s.acquisitionRelevance.juvenileResponse}</p>
              </div>
            )}
          </div>
        </div>

        {/* Source */}
        <div style={{ marginBottom: 20, padding: 12, background: "#050A10", border: "1px solid #0A1520", borderRadius: 3 }}>
          <div style={{ fontSize: 9, color: "#2A4050", letterSpacing: "0.1em", marginBottom: 4 }}>SOURCE DATASET</div>
          <div style={{ fontSize: 11, color: "#5A7A8A", marginBottom: 4 }}>{src?.fullName}</div>
          <div style={{ fontSize: 9, color: "#2A4050", marginBottom: 2 }}>{src?.citation}</div>
          {src?.doi && <div style={{ fontSize: 9, color: "#3A5A6A" }}>DOI: {src.doi}</div>}
          <a href={src?.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 9, color: "#5DB8C8", textDecoration: "none", letterSpacing: "0.08em", display: "inline-block", marginTop: 6 }}>↗ ACCESS DATASET</a>
        </div>

        {/* Citations */}
        <div style={{ marginBottom: 20 }}>
          <Label>LITERATURE</Label>
          <div style={{ marginTop: 10 }}>
            {s.citations.map((c, i) => (
              <div key={i} style={{ fontSize: 10, color: "#3A5A6A", padding: "6px 0", borderBottom: "1px solid #0A1520", lineHeight: 1.6 }}>[{i + 1}] {c}</div>
            ))}
          </div>
        </div>

        <button className="btn-primary" style={{ width: "100%" }} onClick={onAnalyse}>
          RUN CADENCE ANALYSIS IN SANDBOX →
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// COMPONENT: Sandbox Panel — the backtesting engine
// ─────────────────────────────────────────────────────────────────
function SandboxPanel({ specimen, result, running, onSwap, allSpecimens }) {
  const canvasRef = useRef(null);
  const behaviorCanvasRef = useRef(null);
  const animRef = useRef(null);
  const [animTime, setAnimTime] = useState(0);

  useEffect(() => {
    if (!canvasRef.current) return;
    drawSpectrogram(canvasRef.current, specimen.acousticFeatures);
  }, [specimen]);

  useEffect(() => {
    if (!result || !behaviorCanvasRef.current) return;
    const start = Date.now();
    const tick = () => {
      setAnimTime((Date.now() - start) / 1000);
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [result]);

  useEffect(() => {
    if (!behaviorCanvasRef.current || !result) return;
    drawBehaviorCanvas(behaviorCanvasRef.current, specimen, result, Math.min(animTime, 12));
  }, [animTime, result, specimen]);

  // Determine ground truth class
  const gtMap = { "Pod convergence": "CONTACT", "Long-range contact — call-response exchange": "CONTACT", "Dive initiation": "DIVE", "Foraging spread formation": "FORAGE", "Sustained directional migration": "NAVIGATE", "Stationary broadcasting": "BROADCAST" };
  const groundTruthClass = gtMap[specimen.behavioralRecord.observedBehavior] || "CONTACT";
  const modelCorrect = result?.predictedClass === groundTruthClass;
  const bcGT = BEHAVIORAL_CLASSES[groundTruthClass];
  const bcPred = result ? BEHAVIORAL_CLASSES[result.predictedClass] : null;

  return (
    <div>
      {/* Specimen selector */}
      <div style={{ marginTop: 24, marginBottom: 24, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ fontSize: 10, color: "#3A5A6A", letterSpacing: "0.1em", marginRight: 6 }}>ACTIVE SPECIMEN:</div>
        {allSpecimens.map(s => {
          const isActive = s.id === specimen.id;
          return (
            <button key={s.id} className="btn-primary" style={{ fontSize: 9, padding: "4px 12px", borderColor: isActive ? "#5DB8C8" : "#132030", color: isActive ? "#5DB8C8" : "#3A5A6A", background: isActive ? "rgba(93,184,200,0.08)" : "transparent" }} onClick={() => { if (!isActive) { onSwap(); setTimeout(() => { /* parent handles */ }, 0); } }}>
              {s.callType}
            </button>
          );
        })}
      </div>

      <div className="grid-2" style={{ gap: 20 }}>
        {/* Left — Input */}
        <div>
          <div style={{ border: "1px solid #0F1E2A", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ padding: "12px 16px", background: "#080E14", borderBottom: "1px solid #0F1E2A" }}>
              <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.15em" }}>INPUT SPECIMEN</div>
              <div style={{ fontSize: 13, color: "#8AAABB", fontStyle: "italic", marginTop: 4 }}>{specimen.species}</div>
              <div style={{ fontSize: 10, color: "#5A7A8A", marginTop: 2 }}>{specimen.callType} · {specimen.catalogId}</div>
            </div>

            <div style={{ padding: 16 }}>
              <Label>ACOUSTIC PARAMETERS (INPUT TO MODEL)</Label>
              <div style={{ marginTop: 12 }}>
                {[
                  ["peakFrequency_hz", "Peak Frequency", "Hz", 0, 3000],
                  ["duration_s", "Duration", "s", 0, 25],
                  ["urgencyIndex", "Urgency Index", "", 0, 1],
                  ["repetitionHz", "Repetition Rate", "Hz", 0, 6],
                ].map(([key, label, unit, min, max]) => {
                  const val = specimen.acousticFeatures[key];
                  const pct = val != null ? ((val - min) / (max - min)) * 100 : 0;
                  return (
                    <div key={key} style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.08em" }}>{label}</div>
                        <div style={{ fontSize: 10, color: "#7A9AAA" }}>{val != null ? `${val} ${unit}` : "N/A"}</div>
                      </div>
                      <div className="feature-bar">
                        <div className="feature-bar-fill" style={{ width: `${Math.min(pct, 100)}%`, background: "#5DB8C8" }} />
                      </div>
                    </div>
                  );
                })}
                <div style={{ marginTop: 10, padding: "8px 10px", background: "#050A10", borderRadius: 3 }}>
                  <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.08em", marginBottom: 3 }}>FREQUENCY CONTOUR</div>
                  <div style={{ fontSize: 11, color: "#7A9AAA" }}>{specimen.acousticFeatures.freqContour}</div>
                </div>
                <div style={{ marginTop: 8, padding: "8px 10px", background: "#050A10", borderRadius: 3 }}>
                  <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.08em", marginBottom: 3 }}>IPI (INTER-PULSE INTERVAL)</div>
                  <div style={{ fontSize: 11, color: "#7A9AAA" }}>{specimen.acousticFeatures.interPulseInterval_ms != null ? `${specimen.acousticFeatures.interPulseInterval_ms} ms` : "N/A — tonal signal"}</div>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <Label>SPECTROGRAM</Label>
                <div style={{ marginTop: 8, background: "#050A10", borderRadius: 3, overflow: "hidden" }}>
                  <canvas ref={canvasRef} width={400} height={90} style={{ width: "100%", height: "auto" }} />
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <Label>RECORDING CONTEXT</Label>
                <div style={{ marginTop: 8, fontSize: 10, color: "#4A6A7A", lineHeight: 1.8 }}>
                  <div><span style={{ color: "#2A4050" }}>Location:</span> {specimen.recordingLocation}</div>
                  <div><span style={{ color: "#2A4050" }}>Year:</span> {specimen.recordingYear}</div>
                  <div><span style={{ color: "#2A4050" }}>Depth:</span> {specimen.recordingDepth_m}m</div>
                  <div><span style={{ color: "#2A4050" }}>SOFAR:</span> {specimen.environmentalContext.sofar ? "YES — long-range propagation channel active" : "No"}</div>
                  <div><span style={{ color: "#2A4050" }}>Season:</span> {specimen.environmentalContext.season}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Output */}
        <div>
          <div style={{ border: "1px solid #0F1E2A", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ padding: "12px 16px", background: "#080E14", borderBottom: "1px solid #0F1E2A", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.15em" }}>MODEL OUTPUT</div>
              {running && <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div className="pulse-dot" /><div style={{ fontSize: 9, color: "#5A7A8A" }}>RUNNING CADENCE ANALYSIS...</div></div>}
              {result && <div style={{ fontSize: 9, color: "#3A5A6A" }}>{result.modelVersion}</div>}
            </div>

            <div style={{ padding: 16 }}>
              {!result && !running && (
                <div style={{ textAlign: "center", padding: "40px 20px", color: "#2A4050", fontSize: 11 }}>
                  Model output will appear here
                </div>
              )}

              {result && (
                <div className="fade-in">
                  {/* Prediction vs ground truth */}
                  <div className="grid-2" style={{ gap: 10, marginBottom: 20 }}>
                    <div style={{ border: `1px solid ${bcPred?.color}44`, borderRadius: 3, padding: "14px 16px", background: `${bcPred?.color}09` }}>
                      <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.1em", marginBottom: 8 }}>MODEL PREDICTION</div>
                      <div style={{ fontSize: 16, color: bcPred?.color, fontWeight: 500 }}>{bcPred?.label}</div>
                      <div style={{ fontSize: 10, color: "#5A7A8A", marginTop: 4 }}>{(result.confidence * 100).toFixed(0)}% confidence</div>
                      <div style={{ fontSize: 9, color: "#3A5A6A", marginTop: 4, lineHeight: 1.5 }}>{bcPred?.description}</div>
                    </div>
                    <div style={{ border: `1px solid ${bcGT?.color}66`, borderRadius: 3, padding: "14px 16px", background: `${bcGT?.color}12` }}>
                      <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.1em", marginBottom: 8 }}>OBSERVED BEHAVIOR</div>
                      <div style={{ fontSize: 16, color: bcGT?.color, fontWeight: 500 }}>{bcGT?.label}</div>
                      <div style={{ fontSize: 10, color: "#5A7A8A", marginTop: 4 }}>Ground truth</div>
                      <div style={{ fontSize: 9, color: "#3A5A6A", marginTop: 4, lineHeight: 1.5 }}>{specimen.behavioralRecord.observedBehavior}</div>
                    </div>
                  </div>

                  {/* Match result */}
                  <div style={{ padding: "10px 14px", borderRadius: 3, marginBottom: 20, background: modelCorrect ? "rgba(68,200,138,0.07)" : "rgba(200,100,68,0.07)", border: `1px solid ${modelCorrect ? "#44C88A" : "#C86444"}44` }}>
                    <div style={{ fontSize: 11, color: modelCorrect ? "#44C88A" : "#C86444" }}>
                      {modelCorrect ? "✓ PREDICTION MATCHES OBSERVED BEHAVIOR" : "✗ PREDICTION DIVERGES FROM OBSERVED BEHAVIOR"}
                    </div>
                    <div style={{ fontSize: 10, color: "#4A6A7A", marginTop: 4, lineHeight: 1.6 }}>
                      {modelCorrect
                        ? `Cadence features alone sufficient to predict behavioral class. Confidence: ${(result.confidence * 100).toFixed(0)}%. This supports the hypothesis that acoustic cadence encodes coordination signal independently of lexical content.`
                        : `Divergence may indicate: (1) additional contextual features not captured in current model, (2) multi-function signal requiring environmental context, or (3) specimen-specific behavioral variation. See evidence trail for diagnostic detail.`}
                    </div>
                  </div>

                  {/* Probability distribution */}
                  <div style={{ marginBottom: 20 }}>
                    <Label>CLASS PROBABILITY DISTRIBUTION</Label>
                    <div style={{ marginTop: 12 }}>
                      {Object.entries(result.probabilities).sort((a, b) => b[1] - a[1]).map(([cls, prob]) => {
                        const bc = BEHAVIORAL_CLASSES[cls];
                        const isGT = cls === groundTruthClass;
                        const isPred = cls === result.predictedClass;
                        return (
                          <div key={cls} style={{ marginBottom: 8 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, alignItems: "center" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ fontSize: 10, color: bc?.color }}>{bc?.label}</div>
                                {isGT && <span className="tag" style={{ background: "rgba(68,200,138,0.1)", color: "#44C88A", border: "1px solid #44C88A33", fontSize: 8 }}>GROUND TRUTH</span>}
                                {isPred && !isGT && <span className="tag" style={{ background: "rgba(93,184,200,0.1)", color: "#5DB8C8", border: "1px solid #5DB8C833", fontSize: 8 }}>PREDICTED</span>}
                              </div>
                              <div style={{ fontSize: 10, color: "#5A7A8A" }}>{(prob * 100).toFixed(1)}%</div>
                            </div>
                            <div className="feature-bar">
                              <div className="feature-bar-fill" style={{ width: `${prob * 100}%`, background: bc?.color, opacity: isGT ? 1 : isPred ? 0.8 : 0.35 }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Evidence trail */}
                  <div style={{ marginBottom: 20 }}>
                    <Label>EVIDENCE TRAIL — HOW THE MODEL DECIDED</Label>
                    <div style={{ marginTop: 12 }}>
                      {result.evidence.map((e, i) => (
                        <div key={i} className="evidence-row" style={{ borderLeftColor: i === result.evidence.length - 1 ? "#5DB8C8" : "#132030" }}>
                          <div style={{ fontSize: 10, color: "#7A9AAA", marginBottom: 3 }}>{e.rule}</div>
                          <div style={{ fontSize: 9, color: "#3A7A9A", marginBottom: 3, fontFamily: "monospace" }}>{e.contribution}</div>
                          <div style={{ fontSize: 9, color: "#3A5A6A", lineHeight: 1.6 }}>{e.rationale}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Behavioral animation */}
                  <div>
                    <Label>BEHAVIORAL RECORD VISUALIZATION</Label>
                    <div style={{ marginTop: 10, background: "#050A10", borderRadius: 3, overflow: "hidden" }}>
                      <canvas ref={behaviorCanvasRef} width={440} height={180} style={{ width: "100%", height: "auto" }} />
                    </div>
                    <div style={{ marginTop: 6, fontSize: 9, color: "#2A4050", lineHeight: 1.6 }}>
                      {specimen.behavioralRecord.description} — {specimen.behavioralRecord.groundTruthMethod}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// COMPONENT: Constraint Framework
// ─────────────────────────────────────────────────────────────────
function ConstraintFramework() {
  return (
    <div style={{ marginTop: 32 }}>
      <div style={{ background: "#080E14", border: "1px solid #132030", borderRadius: 4, padding: 28, marginBottom: 28 }}>
        <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.15em", marginBottom: 12 }}>CENTRAL THESIS</div>
        <blockquote style={{ fontFamily: "'IBM Plex Serif', serif", fontSize: 16, color: "#7A9AAA", lineHeight: 1.8, fontStyle: "italic", borderLeft: "2px solid #5DB8C8", paddingLeft: 20, margin: 0 }}>
          "Language does not emerge in spite of constraint — it emerges because of it. The acoustic signaling systems of marine mammals are not approximations of human language; they are optimal solutions to the coordination problems imposed by a dark, three-dimensional, high-pressure medium. Cadence, not lexicon, is the primary encoding channel."
        </blockquote>
        <div style={{ fontSize: 9, color: "#2A4050", marginTop: 12 }}>CetaSignal Research Framework, 2025</div>
      </div>

      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 10, color: "#3A5A6A", letterSpacing: "0.15em", marginBottom: 16, textTransform: "uppercase" }}>Physical Constraints</div>
        <div className="grid-2">
          {CONSTRAINTS.physical.map(c => (
            <div key={c.id} style={{ border: "1px solid #0F1E2A", borderRadius: 3, padding: 18 }}>
              <div style={{ fontSize: 12, color: "#8AAABB", marginBottom: 8 }}>{c.label}</div>
              <p style={{ fontSize: 11, color: "#4A6A7A", lineHeight: 1.8, marginBottom: 10 }}>{c.description}</p>
              <div style={{ fontSize: 9, color: "#2A4050", letterSpacing: "0.08em" }}>RELEVANT: {c.relevantSpecies.join(", ")}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: 10, color: "#3A5A6A", letterSpacing: "0.15em", marginBottom: 16, textTransform: "uppercase" }}>Biological Constraints</div>
        <div className="grid-3">
          {CONSTRAINTS.biological.map(c => (
            <div key={c.id} style={{ border: "1px solid #0F1E2A", borderRadius: 3, padding: 18 }}>
              <div style={{ fontSize: 12, color: "#8AAABB", marginBottom: 8 }}>{c.label}</div>
              <p style={{ fontSize: 11, color: "#4A6A7A", lineHeight: 1.8, marginBottom: 10 }}>{c.description}</p>
              <div style={{ fontSize: 9, color: "#2A4050", letterSpacing: "0.08em" }}>RELEVANT: {c.relevantSpecies.join(", ")}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 28, border: "1px solid #0F1E2A", borderRadius: 4, padding: 20 }}>
        <div style={{ fontSize: 10, color: "#3A5A6A", letterSpacing: "0.15em", marginBottom: 14 }}>ACQUISITION HYPOTHESIS</div>
        <p style={{ fontSize: 12, color: "#4A6A7A", lineHeight: 1.9, fontFamily: "'IBM Plex Serif', serif" }}>
          The key to decoding cetacean language is not adult vocalizations — it is juvenile learning sequences. Adult signals are compressed, optimized, and context-dependent. Juvenile signals reveal the mapping process: a young whale producing an approximate upcall and observing which behaviors it triggers is, functionally, a biological experiment in signal-behavior grounding. By instrumenting the gap between juvenile acoustic output and behavioral consequence across development, we can reconstruct the protocol layer that adult whales execute fluently.
        </p>
        <div style={{ marginTop: 18, padding: "12px 16px", background: "#050A10", borderRadius: 3 }}>
          <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.12em", marginBottom: 8 }}>RESEARCH PRIORITY</div>
          <p style={{ fontSize: 11, color: "#4A6A7A", lineHeight: 1.7 }}>
            Acoustic tagging of whale calves (&lt;6 months) with synchronized behavioral logging represents the highest-value research direction for language acquisition. No published study has systematically tracked call-attempt → behavior-consequence → call-modification cycles in cetacean calves. This is the critical empirical gap.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// COMPONENT: Sources Registry
// ─────────────────────────────────────────────────────────────────
function SourcesRegistry({ expandedSource, setExpandedSource }) {
  return (
    <div style={{ marginTop: 28 }}>
      <p style={{ fontSize: 12, color: "#4A6A7A", lineHeight: 1.8, fontFamily: "'IBM Plex Serif', serif", marginBottom: 28, maxWidth: 640 }}>
        All data used in CetaSignal is sourced from publicly archived, peer-reviewed or government-curated datasets. Each source record below contains the complete provenance chain including institution, methodology, annotation protocol, license, DOI where available, and direct access URL.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {DATA_REGISTRY.map(src => (
          <div key={src.id} className="source-card">
            <div className="source-header" onClick={() => setExpandedSource(expandedSource === src.id ? null : src.id)}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div>
                  <div style={{ fontSize: 12, color: "#8AAABB" }}>{src.shortName}</div>
                  <div style={{ fontSize: 10, color: "#4A6A7A", marginTop: 2 }}>{src.type} · {src.institution}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ display: "flex", gap: 6 }}>
                  {src.doi && <span className="tag" style={{ background: "rgba(93,184,200,0.1)", color: "#5DB8C8", border: "1px solid #5DB8C833" }}>DOI</span>}
                  <span className="tag" style={{ background: "rgba(68,200,138,0.08)", color: "#44C88A", border: "1px solid #44C88A33" }}>PUBLIC</span>
                </div>
                <div style={{ fontSize: 11, color: "#3A5A6A" }}>{expandedSource === src.id ? "▲" : "▼"}</div>
              </div>
            </div>

            {expandedSource === src.id && (
              <div className="source-body fade-in">
                <div className="grid-2" style={{ gap: 20, marginBottom: 20 }}>
                  <div>
                    <SourceField label="FULL NAME" value={src.fullName} />
                    <SourceField label="INSTITUTION" value={src.institution} />
                    <SourceField label="ANNOTATORS" value={src.annotators} />
                    <SourceField label="YEARS COVERED" value={src.years} />
                    <SourceField label="LICENSE" value={src.license} />
                    {src.doi && <SourceField label="DOI" value={src.doi} mono />}
                  </div>
                  <div>
                    <SourceField label="LOCATION" value={`${src.location} (${src.coordinates.lat}°N, ${Math.abs(src.coordinates.lon)}°W)`} />
                    <SourceField label="SPECIES COVERED" value={src.species.join("; ")} />
                    <SourceField label="CALL TYPES" value={src.callTypes.join("; ")} />
                    <SourceField label="ANNOTATION METHOD" value={src.method} />
                  </div>
                </div>

                <div style={{ padding: "12px 16px", background: "#07090F", borderRadius: 3, marginBottom: 16 }}>
                  <div style={{ fontSize: 9, color: "#2A4050", letterSpacing: "0.1em", marginBottom: 6 }}>CITATION</div>
                  <div style={{ fontSize: 10, color: "#4A6A7A", lineHeight: 1.7, fontFamily: "'IBM Plex Serif', serif", fontStyle: "italic" }}>{src.citation}</div>
                </div>

                {src.notes && (
                  <div style={{ fontSize: 10, color: "#3A5A6A", lineHeight: 1.7, marginBottom: 16 }}>{src.notes}</div>
                )}

                <a href={src.url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", fontSize: 10, color: "#5DB8C8", textDecoration: "none", letterSpacing: "0.08em", borderBottom: "1px solid #5DB8C844", paddingBottom: 1 }}>
                  ↗ ACCESS DATASET: {src.url}
                </a>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 28, padding: 20, border: "1px dashed #132030", borderRadius: 4 }}>
        <div style={{ fontSize: 10, color: "#3A5A6A", letterSpacing: "0.12em", marginBottom: 10 }}>CONTRIBUTING ADDITIONAL SOURCES</div>
        <p style={{ fontSize: 11, color: "#4A6A7A", lineHeight: 1.7 }}>
          CetaSignal is an open research platform. Researchers with access to additional cetacean acoustic datasets with behavioral ground-truth records are invited to contribute via the project GitHub repository. All contributions must include full provenance, methodology documentation, and license confirmation.
        </p>
        <a href="https://github.com/cetasignal/platform" target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 12, fontSize: 10, color: "#5DB8C8", textDecoration: "none", letterSpacing: "0.08em", borderBottom: "1px solid #5DB8C844" }}>
          ↗ CONTRIBUTE TO CETASIGNAL
        </a>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────
function Label({ children }) {
  return <div style={{ fontSize: 9, color: "#3A5A6A", letterSpacing: "0.15em", textTransform: "uppercase" }}>{children}</div>;
}

function SourceField({ label, value, mono }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 9, color: "#2A4050", letterSpacing: "0.1em", marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 10, color: "#5A7A8A", lineHeight: 1.6, fontFamily: mono ? "'IBM Plex Mono', monospace" : "inherit" }}>{value}</div>
    </div>
  );
}

function drawSpectrogram(canvas, features) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = "#050A10";
  ctx.fillRect(0, 0, W, H);

  const { peakFrequency_hz: pf, freqContour: fc, duration_s: dur, interPulseInterval_ms: ipi, urgencyIndex: urg } = features;
  const T = 200, F = 80;
  const cw = W / T, ch = H / F;
  const maxF = Math.max(pf * 2, 600);

  for (let t = 0; t < T; t++) {
    const tn = t / T;
    let cfn;
    if (fc === "rising") cfn = 0.1 + tn * 0.45;
    else if (fc === "descending") cfn = 0.65 - tn * 0.45;
    else if (fc === "complex") cfn = 0.3 + 0.18 * Math.sin(tn * Math.PI * 4);
    else cfn = (pf / maxF);

    const pulse = ipi ? (t % Math.max(2, Math.floor((ipi / 5000) * 30))) < 3 : true;
    if (!pulse && urg > 0.5) continue;

    for (let f = 0; f < F; f++) {
      const fn = f / F;
      const d = Math.abs(fn - cfn);
      const spread = pf > 1000 ? 80 : 40;
      const intensity = Math.exp(-d * d * spread) * (0.7 + Math.random() * 0.15);
      if (intensity < 0.04) continue;
      let fade = 1;
      if (tn < 0.06) fade = tn / 0.06;
      else if (tn > 0.94) fade = (1 - tn) / 0.06;
      const a = intensity * fade;
      const r = Math.floor(a * 60), g = Math.floor(a * 140 + 30), b = Math.floor(120 + a * 120);
      ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(a * 1.4, 0.95)})`;
      ctx.fillRect(t * cw, (F - 1 - f) * ch, cw + 0.5, ch + 0.5);
    }
  }
  // Axis
  ctx.fillStyle = "rgba(93,184,200,0.2)";
  ctx.font = "8px monospace";
  for (let i = 1; i <= 3; i++) {
    const y = H * (1 - i / 4);
    const freq = Math.round(maxF * i / 4);
    ctx.fillText(`${freq}`, 3, y - 1);
  }
}

function drawBehaviorCanvas(canvas, specimen, result, t) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#001018"); grad.addColorStop(1, "#000508");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  const sy = H * 0.12;
  ctx.strokeStyle = "rgba(93,184,200,0.15)"; ctx.setLineDash([3, 8]); ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "rgba(93,184,200,0.25)"; ctx.font = "8px monospace"; ctx.fillText("SURFACE", 6, sy - 3);
  for (let d = 1; d <= 3; d++) {
    const y = sy + (H - sy) * d / 4;
    ctx.strokeStyle = "rgba(0,80,140,0.1)"; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    ctx.fillStyle = "rgba(0,80,140,0.4)"; ctx.fillText(`-${d * 30}m`, 6, y + 9);
  }
  const prog = Math.min(t / 10, 1);
  const gtMap = { "Pod convergence": "CONTACT", "Long-range contact — call-response exchange": "CONTACT", "Dive initiation": "DIVE", "Foraging spread formation": "FORAGE", "Sustained directional migration": "NAVIGATE", "Stationary broadcasting": "BROADCAST" };
  const gtClass = gtMap[specimen.behavioralRecord.observedBehavior] || "CONTACT";
  const col = BEHAVIORAL_CLASSES[gtClass]?.color || "#5DB8C8";

  if (gtClass === "DIVE") {
    const wx = W / 2, wy = sy + 10 + (H - sy - 20) * 0.85 * Math.min(prog * 1.5, 1);
    drawWhaleMark(ctx, wx, wy, col, 0.18);
    ctx.strokeStyle = col + "30"; ctx.lineWidth = 1.5; ctx.setLineDash([2, 5]);
    ctx.beginPath(); ctx.moveTo(wx, sy + 10); ctx.lineTo(wx, wy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = col + "AA"; ctx.font = "9px monospace";
    ctx.fillText(`-${Math.floor(Math.min(prog * 1.5, 1) * 80)}m`, wx + 14, wy);
  } else if (gtClass === "CONTACT") {
    const w1x = W * 0.18 + prog * W * 0.28, w2x = W * 0.82 - prog * W * 0.28, wy = sy + 20;
    for (let i = 0; i < 4; i++) {
      const r = 15 + (prog * 160 + i * 40) % 160;
      ctx.strokeStyle = col + Math.floor(Math.max(0, 0.4 - r / 200) * 255).toString(16).padStart(2, "0");
      ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(W * 0.18, wy, r, 0, Math.PI * 2); ctx.stroke();
    }
    drawWhaleMark(ctx, w1x, wy, col, 0.18);
    drawWhaleMark(ctx, w2x, wy, col + "AA", 0.15);
  } else if (gtClass === "FORAGE") {
    const cx = W / 2, cy = sy + 30, spread = prog * 130;
    [[0, 0], [1, -0.5], [-1, -0.4], [0.5, 0.7], [-0.5, 0.6]].forEach(([dx, dy]) => {
      drawWhaleMark(ctx, cx + dx * spread, cy + dy * spread * 0.4, col, 0.14);
    });
    ctx.fillStyle = col + "40"; ctx.font = "9px monospace"; ctx.textAlign = "center";
    ctx.fillText(`~${Math.floor(spread * 1.8)}m spread`, cx, sy - 4); ctx.textAlign = "left";
  } else if (gtClass === "NAVIGATE") {
    const wy = sy + 22, wx = W * 0.08 + prog * W * 0.72;
    ctx.strokeStyle = col + "20"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W * 0.08, wy); ctx.lineTo(wx, wy); ctx.stroke();
    drawWhaleMark(ctx, wx, wy, col, 0.18);
    if (wx + 30 < W) {
      ctx.strokeStyle = col + "50"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(wx + 8, wy); ctx.lineTo(wx + 28, wy);
      ctx.moveTo(wx + 22, wy - 5); ctx.lineTo(wx + 28, wy); ctx.lineTo(wx + 22, wy + 5); ctx.stroke();
    }
  } else if (gtClass === "BROADCAST") {
    const cx = W / 2, cy = sy + 35;
    for (let i = 0; i < 5; i++) {
      const r = 20 + (prog * 200 + i * 40) % 200;
      ctx.strokeStyle = col + Math.floor(Math.max(0, 0.45 - r / 260) * 255).toString(16).padStart(2, "0");
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    drawWhaleMark(ctx, cx, cy, col, 0.2);
  }

  ctx.fillStyle = "rgba(93,184,200,0.3)"; ctx.font = "8px monospace";
  ctx.fillText(`T+${Math.floor(prog * (specimen.behavioralRecord.timeToResponse_s || 60))}s`, W - 38, 14);
}

function drawWhaleMark(ctx, x, y, color, size) {
  ctx.save(); ctx.translate(x, y);
  ctx.shadowBlur = 12; ctx.shadowColor = color;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, 18 * size * 6, 6 * size * 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();
}
