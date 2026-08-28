/*
 * LabTrail biomarker reference catalog.
 *
 * Ranges are TYPICAL ADULT REFERENCE RANGES compiled from commonly published
 * lab reference intervals. Individual labs calibrate their own intervals and
 * they genuinely differ — always compare against the range printed on YOUR
 * lab report, and talk to your clinician about anything flagged.
 *
 * Shape of an entry:
 *   id        stable key results are stored under (never rename)
 *   name      display name
 *   panel     one of LT_PANELS ids
 *   unit      canonical unit — all stored values use this unit
 *   decimals  suggested display precision
 *   range     { low, high }  (null = open-ended on that side)
 *   sexRanges { male: {low,high}, female: {low,high} }  when sex-specific
 *   rangeNote extra context about the range
 *   desc      one-line plain-English "what this measures"
 *
 * Contributions welcome — see README.md ("Improving the biomarker catalog").
 */

const LT_PANELS = [
  { id: "cbc",      name: "Complete blood count" },
  { id: "metabolic", name: "Metabolic & liver" },
  { id: "lipids",   name: "Lipid panel" },
  { id: "thyroid",  name: "Thyroid" },
  { id: "vitamins", name: "Vitamins & iron" },
  { id: "other",    name: "Hormones & inflammation" }
];

const LT_CATALOG = [
  /* ---------------- Complete blood count ---------------- */
  { id: "hemoglobin", name: "Hemoglobin", panel: "cbc", unit: "g/dL", decimals: 1,
    sexRanges: { male: { low: 13.5, high: 17.5 }, female: { low: 12.0, high: 15.5 } },
    desc: "The oxygen-carrying protein in red blood cells; low values are the hallmark of anemia." },
  { id: "hematocrit", name: "Hematocrit", panel: "cbc", unit: "%", decimals: 1,
    sexRanges: { male: { low: 41, high: 50 }, female: { low: 36, high: 46 } },
    desc: "The fraction of your blood volume made up of red blood cells." },
  { id: "rbc", name: "Red blood cells (RBC)", panel: "cbc", unit: "×10⁶/µL", decimals: 2,
    sexRanges: { male: { low: 4.5, high: 5.9 }, female: { low: 4.0, high: 5.2 } },
    desc: "How many red blood cells are circulating per microliter of blood." },
  { id: "wbc", name: "White blood cells (WBC)", panel: "cbc", unit: "×10³/µL", decimals: 1,
    range: { low: 4.0, high: 11.0 },
    desc: "Immune cells; counts rise with infection or inflammation and fall with some medications." },
  { id: "platelets", name: "Platelets", panel: "cbc", unit: "×10³/µL", decimals: 0,
    range: { low: 150, high: 450 },
    desc: "Cell fragments that form clots and stop bleeding." },
  { id: "mcv", name: "MCV", panel: "cbc", unit: "fL", decimals: 1,
    range: { low: 80, high: 100 },
    desc: "The average size of your red blood cells; helps sort out causes of anemia." },
  { id: "mch", name: "MCH", panel: "cbc", unit: "pg", decimals: 1,
    range: { low: 27, high: 33 },
    desc: "The average amount of hemoglobin inside each red blood cell." },
  { id: "mchc", name: "MCHC", panel: "cbc", unit: "g/dL", decimals: 1,
    range: { low: 32, high: 36 },
    desc: "How concentrated the hemoglobin is inside your red blood cells." },
  { id: "rdw", name: "RDW", panel: "cbc", unit: "%", decimals: 1,
    range: { low: 11.5, high: 14.5 },
    desc: "How much your red blood cells vary in size; high variation can be an early anemia clue." },

  /* ---------------- Metabolic & liver ---------------- */
  { id: "glucose", name: "Glucose (fasting)", panel: "metabolic", unit: "mg/dL", decimals: 0,
    range: { low: 70, high: 99 },
    rangeNote: "Fasting sample; a non-fasting draw reads higher.",
    desc: "The amount of sugar in your blood after an overnight fast." },
  { id: "hba1c", name: "HbA1c", panel: "metabolic", unit: "%", decimals: 1,
    range: { low: 4.0, high: 5.6 },
    desc: "Your average blood sugar over the past ~3 months, read from sugar-coated hemoglobin." },
  { id: "creatinine", name: "Creatinine", panel: "metabolic", unit: "mg/dL", decimals: 2,
    sexRanges: { male: { low: 0.74, high: 1.35 }, female: { low: 0.59, high: 1.04 } },
    desc: "A muscle waste product cleared by the kidneys; a core kidney-function marker." },
  { id: "egfr", name: "eGFR", panel: "metabolic", unit: "mL/min/1.73m²", decimals: 0,
    range: { low: 90, high: null },
    rangeNote: "≥90 is typical for healthy adults; values decline gradually with age.",
    desc: "An estimate of how much blood your kidneys filter each minute." },
  { id: "bun", name: "BUN", panel: "metabolic", unit: "mg/dL", decimals: 0,
    range: { low: 7, high: 20 },
    desc: "Blood urea nitrogen, a protein waste product that tracks kidney function and hydration." },
  { id: "sodium", name: "Sodium", panel: "metabolic", unit: "mmol/L", decimals: 0,
    range: { low: 135, high: 145 },
    desc: "The main electrolyte governing your body's fluid balance." },
  { id: "potassium", name: "Potassium", panel: "metabolic", unit: "mmol/L", decimals: 1,
    range: { low: 3.5, high: 5.2 },
    desc: "An electrolyte critical for heart rhythm and muscle function." },
  { id: "calcium", name: "Calcium", panel: "metabolic", unit: "mg/dL", decimals: 1,
    range: { low: 8.6, high: 10.3 },
    desc: "Blood calcium, tightly regulated for nerves, muscle, and bone." },
  { id: "alt", name: "ALT", panel: "metabolic", unit: "U/L", decimals: 0,
    range: { low: 7, high: 56 },
    rangeNote: "Some labs use lower upper limits, especially for women.",
    desc: "A liver enzyme that leaks into blood when liver cells are stressed or injured." },
  { id: "ast", name: "AST", panel: "metabolic", unit: "U/L", decimals: 0,
    range: { low: 10, high: 40 },
    desc: "An enzyme from liver and muscle; usually read alongside ALT." },
  { id: "alp", name: "Alkaline phosphatase", panel: "metabolic", unit: "U/L", decimals: 0,
    range: { low: 40, high: 129 },
    desc: "An enzyme from liver, bile ducts, and bone." },
  { id: "bilirubin", name: "Bilirubin (total)", panel: "metabolic", unit: "mg/dL", decimals: 1,
    range: { low: 0.2, high: 1.2 },
    rangeNote: "Mildly high values are common and often benign (Gilbert syndrome).",
    desc: "A pigment from recycled red blood cells that the liver clears." },
  { id: "albumin", name: "Albumin", panel: "metabolic", unit: "g/dL", decimals: 1,
    range: { low: 3.5, high: 5.0 },
    desc: "The main protein in blood, made by the liver; reflects liver function and nutrition." },

  /* ---------------- Lipid panel ---------------- */
  { id: "chol_total", name: "Total cholesterol", panel: "lipids", unit: "mg/dL", decimals: 0,
    range: { low: null, high: 199 },
    desc: "All cholesterol in your blood combined — the headline lipid number." },
  { id: "ldl", name: "LDL cholesterol", panel: "lipids", unit: "mg/dL", decimals: 0,
    range: { low: null, high: 99 },
    rangeNote: "Individual targets vary widely with cardiovascular risk.",
    desc: "“Bad” cholesterol that can build up in artery walls over time." },
  { id: "hdl", name: "HDL cholesterol", panel: "lipids", unit: "mg/dL", decimals: 0,
    sexRanges: { male: { low: 40, high: null }, female: { low: 50, high: null } },
    desc: "“Good” cholesterol that carries cholesterol away from arteries; higher is generally better." },
  { id: "triglycerides", name: "Triglycerides", panel: "lipids", unit: "mg/dL", decimals: 0,
    range: { low: null, high: 149 },
    rangeNote: "Fasting sample; recent meals raise this substantially.",
    desc: "Fat circulating in your blood, influenced by diet, alcohol, and metabolism." },
  { id: "non_hdl", name: "Non-HDL cholesterol", panel: "lipids", unit: "mg/dL", decimals: 0,
    range: { low: null, high: 129 },
    desc: "Total cholesterol minus HDL — all the potentially artery-clogging particles in one number." },

  /* ---------------- Thyroid ---------------- */
  { id: "tsh", name: "TSH", panel: "thyroid", unit: "mIU/L", decimals: 2,
    range: { low: 0.4, high: 4.0 },
    desc: "The pituitary's signal to the thyroid; high TSH suggests an underactive thyroid, low an overactive one." },
  { id: "ft4", name: "Free T4", panel: "thyroid", unit: "ng/dL", decimals: 2,
    range: { low: 0.8, high: 1.8 },
    desc: "The thyroid's main storage hormone, measured in its active unbound form." },
  { id: "ft3", name: "Free T3", panel: "thyroid", unit: "pg/mL", decimals: 1,
    range: { low: 2.3, high: 4.2 },
    desc: "The most active thyroid hormone, driving metabolism cell by cell." },

  /* ---------------- Vitamins & iron ---------------- */
  { id: "vitd", name: "Vitamin D (25-OH)", panel: "vitamins", unit: "ng/mL", decimals: 0,
    range: { low: 30, high: 100 },
    rangeNote: "Experts disagree on the ideal lower bound; 20–30 is often called “insufficient”.",
    desc: "Your body's vitamin D store, made in skin from sunlight and absorbed from food." },
  { id: "b12", name: "Vitamin B12", panel: "vitamins", unit: "pg/mL", decimals: 0,
    range: { low: 200, high: 900 },
    desc: "A vitamin essential for nerves and blood cells; low levels cause fatigue and numbness." },
  { id: "folate", name: "Folate", panel: "vitamins", unit: "ng/mL", decimals: 1,
    range: { low: 3.0, high: null },
    desc: "A B-vitamin needed to build DNA and red blood cells." },
  { id: "ferritin", name: "Ferritin", panel: "vitamins", unit: "ng/mL", decimals: 0,
    sexRanges: { male: { low: 24, high: 336 }, female: { low: 11, high: 307 } },
    rangeNote: "Also rises with inflammation, which can mask low iron stores.",
    desc: "Your body's iron storage protein — the best single marker of iron reserves." },
  { id: "iron", name: "Iron (serum)", panel: "vitamins", unit: "µg/dL", decimals: 0,
    sexRanges: { male: { low: 65, high: 175 }, female: { low: 50, high: 170 } },
    desc: "Iron currently circulating in your blood; swings during the day and with meals." },

  /* ---------------- Hormones & inflammation ---------------- */
  { id: "testosterone", name: "Testosterone (total)", panel: "other", unit: "ng/dL", decimals: 0,
    sexRanges: { male: { low: 300, high: 1000 }, female: { low: 15, high: 70 } },
    rangeNote: "Strongly sex-specific; also varies with time of day (morning draws read highest).",
    desc: "The primary androgen hormone, affecting muscle, mood, bone, and libido." },
  { id: "cortisol", name: "Cortisol (morning)", panel: "other", unit: "µg/dL", decimals: 1,
    range: { low: 6, high: 23 },
    rangeNote: "Range applies to ≈08:00 draws — cortisol falls steeply through the day.",
    desc: "The main stress hormone, naturally highest in the early morning." },
  { id: "crp", name: "hs-CRP", panel: "other", unit: "mg/L", decimals: 1,
    range: { low: null, high: 3.0 },
    rangeNote: "<1 is often described as low cardiovascular-risk territory.",
    desc: "A sensitive marker of inflammation anywhere in the body." },
  { id: "uric_acid", name: "Uric acid", panel: "other", unit: "mg/dL", decimals: 1,
    sexRanges: { male: { low: 3.4, high: 7.0 }, female: { low: 2.4, high: 6.0 } },
    desc: "A purine waste product; high levels can crystallize into gout." },
  { id: "magnesium", name: "Magnesium", panel: "other", unit: "mg/dL", decimals: 1,
    range: { low: 1.7, high: 2.2 },
    desc: "An electrolyte behind hundreds of enzyme reactions, muscles, and nerves." }
];

/* Fast lookup by id. */
const LT_BY_ID = Object.fromEntries(LT_CATALOG.map(function (m) { return [m.id, m]; }));

/*
 * Resolve the reference range for a marker given the profile sex
 * ("male" | "female" | "" for not set).
 * When sex is not set and the marker is sex-specific, returns the combined
 * (widest) span and marks it so the UI can say so.
 */
function ltRangeFor(marker, sex) {
  if (marker.sexRanges) {
    if (sex === "male" || sex === "female") {
      var r = marker.sexRanges[sex];
      return { low: r.low, high: r.high, sexSpecific: true, combined: false };
    }
    var m = marker.sexRanges.male, f = marker.sexRanges.female;
    var lows = [m.low, f.low].filter(function (v) { return v != null; });
    var highs = [m.high, f.high].filter(function (v) { return v != null; });
    return {
      low: (m.low == null || f.low == null) ? null : Math.min.apply(null, lows),
      high: (m.high == null || f.high == null) ? null : Math.max.apply(null, highs),
      sexSpecific: true, combined: true
    };
  }
  return { low: marker.range.low, high: marker.range.high, sexSpecific: false, combined: false };
}

/* Classify a value against a resolved range: "low" | "high" | "in". */
function ltClassify(value, range) {
  if (range.low != null && value < range.low) return "low";
  if (range.high != null && value > range.high) return "high";
  return "in";
}

/* Human-readable range text, e.g. "0.4–4.0 mIU/L" / "< 200 mg/dL" / "≥ 90". */
function ltRangeText(range, unit) {
  var span;
  if (range.low != null && range.high != null) span = range.low + "–" + range.high;
  else if (range.low != null) span = "≥ " + range.low;
  else if (range.high != null) span = "≤ " + range.high;
  else span = "—";
  return unit ? span + " " + unit : span;
}
