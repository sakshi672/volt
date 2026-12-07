# Engineering references and model assumptions

Reviewed 7 December 2026. This project paraphrases educational principles, not engineering design instructions. Sources are not partners or endorsers of VOLT.

## Primary educational sources

1. U.S. DOE Alternative Fuels Data Center, [How Do All-Electric Cars Work?](https://afdc.energy.gov/vehicles/how-do-all-electric-cars-work.html). Supports component roles, onboard AC-to-DC charging, inverter control, DC-DC auxiliary conversion, motor and reduction relationships, thermal management and regeneration.
2. U.S. DOE AFDC, [Electric Vehicle Charging Stations](https://afdc.energy.gov/fuels/electricity-stations). Distinguishes charging infrastructure and links to charging types. [Developing Infrastructure to Charge Electric Vehicles](https://afdc.energy.gov/fuels/electricity-infrastructure) provides AC/DC equipment context.
3. U.S. DOE Office of Science, [DOE Explains…Batteries](https://www.energy.gov/science/doe-explainsbatteries). Supports chemical potential storage, ion motion through electrolyte and electron motion in external circuits.
4. University of Washington Clean Energy Institute, [Lithium-Ion Battery](https://www.cei.washington.edu/research/energy-storage/lithium-ion-battery/). Supports simplified lithium-ion discharge and porous separator explanation. The UI uses fixed positive/negative electrode names, avoiding mode-dependent anode/cathode terminology.
5. Argonne National Laboratory, [Science 101: Batteries](https://www.anl.gov/sites/www/files/2021-11/Science101_Batteries.pdf). Supplemental educational reference for cells and energy storage; no performance data extracted.

## Established principles

Battery energy is stored electrochemically. Charging reverses the net transfer directions of normal discharge. For the representative lithium-ion illustration, discharge transfers lithium ions from the negative toward the positive electrode through the electrolyte; electrons travel through an external circuit. Charging reverses these directions. Electrons are never depicted traversing the separator. The rendered ion paths are schematic, not molecular dynamics.

AC charging uses onboard conversion to DC; compatible DC charging uses external conversion and bypasses the onboard AC charging converter. An inverter controls the traction motor's electrical input. During regeneration, mechanical energy can be converted to electrical energy, subject to losses and system constraints. BMS voltage/current/temperature measurements inform estimates such as SOC and SOH; SOC and SOH are not directly measured here.

## Equations and units

All energy budgets use kWh, power kW, time hours (or seconds converted by 3600), SOC percent. 1 kWh = 1000 Wh = 3,600,000 J. SOC is bounded to 0–100%.

- Range: `Eavailable = Cusable × max(0, SOCstart − SOCreserve) / 100`; `range_km = Eavailable × 1000 / consumption_Wh_per_km`.
- Charging: `ΔE = Cusable × max(0, SOCtarget − SOCstart) / 100`; `Esource = ΔE / η`; `t_hours = Esource / Psource`. Efficiency input is percent, divided by 100. Power is consistently source-side. No negative charging or discharging estimator is implied.
- Ideal motor speed: `n_RPM = 60 × f_Hz / pole_pairs`. Assumes ideal synchronous steady state and integer positive pole-pair input. Does not solve torque, field weakening, commutation, losses or transients. Rotor animation is deliberately unrelated to actual RPM and labelled as slowed.
- Three phase graphics: `sin(θ)`, `sin(θ − 2π/3)`, `sin(θ − 4π/3)` at equal amplitude. The plot is normalized and static; it does not depict PWM switching or measured voltages.
- Dashboard: `Enew = clamp(Eold − Pbattery × Δt_seconds / 3600, 0, Cusable)`. Positive P depletes energy; negative P adds energy. Adjustable speed multiplies simulated elapsed seconds, not power.
- Kinetic energy utility: `E_J = 0.5 × m_kg × v_m_per_s²`, with `v_m_per_s = speed_km_per_h / 3.6`. Recovery utility `max(0, Ebefore − Eafter) × clamp(η, 0, 1) / 3,600,000`. No interactive braking dynamics is implemented.

## Independent test cases

- 75 kWh, 20% → 80%: 45 kWh battery energy. At 90% efficiency: 50 kWh source energy. At 11 kW source power: 4.54545… hours.
- 75 kWh, 80% start, 10% reserve, 175 Wh/km: 52.5 kWh available, 300 km.
- 80 Hz, 4 pole pairs: 1200 ideal RPM.
- 1800 kg, 72 km/h → 0, 60% recovery: 360,000 J kinetic loss × 0.6 = 216,000 J = 0.06 kWh.
- 50 kWh initial, +18 kW for one hour: 32 kWh remaining.
- 10 kWh initial, 50 kW source at 90% efficiency for one hour: 55 kWh remaining.

## Fictional parameters

Calculator default usable capacity is 75 kWh, entirely adjustable and not derived from rendered cell geometry. Eight visual modules each show 18 cylinders. No series/parallel topology, nominal pack voltage, cell energy, chemistry or usable/gross capacity relationship is specified. Those visual counts cannot establish battery performance.

Dashboard initial energy is 56.25 kWh (75% of 75). Urban +16 kW / 150 Wh/km, highway +27 kW / 200 Wh/km, regen −12 kW / 150 Wh/km, stationary charging default −45 kW battery-side after assumed 90% of 50 kW source, auxiliary +21 kW / 190 Wh/km. Fixed power and independent consumption assumptions are educational presets, not dynamically simulated driving. Range reserves 10% SOC. History samples reflect model updates, without a real-time transport or measurement claim.

Cell voltages use `3.3 + 0.8 × SOCfraction + cell-offset`. Offsets are deterministic `(cellIndex % 7 − 3) × 0.005 V`. This arbitrary display relationship is synthetic, has no real chemistry basis and is not a battery diagnostic. The balancing switch removes offsets for explanatory comparison; it does not calculate resistor dissipation, change energy or predict real balance duration. No SOH prediction is supplied.

## Limitations

No validated vehicle, battery design, safety certification, thermal/structural analysis, high-voltage instructions, real BMS thresholds, automotive firmware, commercial specification or partner claim. Charging has constant power/efficiency with no taper. Range omits route, weather and vehicle dynamics. Thermal colours are artistic. The motor view is conceptual and does not solve Maxwell's equations. The journey conveys system relationships rather than instantaneous electron paths or transport speed. Geometry is not suitable for manufacture or service. No universal chemistry or lifecycle superiority is claimed. Advanced chemistry comparisons and solid-state concepts are not implemented.
