/*
 * LabTrail demo dataset — FICTIONAL data for trying the app.
 *
 * Story: three years, six draws. A borderline-high lipid panel (and slightly
 * high fasting glucose and low vitamin D) at the start, steadily improving
 * after lifestyle changes. Not every draw includes every panel, because real
 * lab histories are patchy.
 *
 * Loaded only when the user presses "Load demo data".
 */

const LT_DEMO = {
  version: 1,
  profile: { sex: "male" },
  draws: [
    {
      id: "demo-1", date: "2023-03-10", lab: "Riverside Medical Lab",
      notes: "Annual physical. First full panel in years.",
      results: {
        hemoglobin: 15.1, hematocrit: 44.6, rbc: 5.02, wbc: 6.8, platelets: 242,
        mcv: 88.8, mch: 30.1, mchc: 33.9, rdw: 12.9,
        glucose: 101, hba1c: 5.8, creatinine: 1.02, egfr: 96, bun: 15,
        sodium: 140, potassium: 4.3, calcium: 9.4, alt: 42, ast: 31, alp: 74,
        bilirubin: 0.7, albumin: 4.5,
        chol_total: 246, ldl: 168, hdl: 41, triglycerides: 196, non_hdl: 205,
        tsh: 2.1, ft4: 1.21, ft3: 3.1,
        vitd: 22, b12: 412, folate: 9.8, ferritin: 148, iron: 92,
        crp: 2.4, uric_acid: 6.4, magnesium: 2.0
      }
    },
    {
      id: "demo-2", date: "2023-09-18", lab: "Riverside Medical Lab",
      notes: "6-month lipid recheck. Started walking daily, cut back sugar.",
      results: {
        glucose: 98, hba1c: 5.7,
        chol_total: 238, ldl: 158, hdl: 43, triglycerides: 178, non_hdl: 195,
        vitd: 24, b12: 455, ferritin: 141,
        testosterone: 455, crp: 2.1
      }
    },
    {
      id: "demo-3", date: "2024-04-02", lab: "Riverside Medical Lab",
      notes: "Annual physical. Down 5 kg since last spring.",
      results: {
        hemoglobin: 15.3, hematocrit: 45.1, rbc: 5.05, wbc: 6.2, platelets: 251,
        mcv: 89.3, mch: 30.3, mchc: 33.9, rdw: 12.8,
        glucose: 96, hba1c: 5.6, creatinine: 1.00, egfr: 98, bun: 14,
        sodium: 141, potassium: 4.2, calcium: 9.5, alt: 34, ast: 27, alp: 70,
        bilirubin: 0.8, albumin: 4.6,
        chol_total: 221, ldl: 141, hdl: 46, triglycerides: 162, non_hdl: 175,
        tsh: 1.9, ft4: 1.18, ft3: 3.2,
        crp: 1.8, uric_acid: 6.1, magnesium: 2.0
      }
    },
    {
      id: "demo-4", date: "2024-11-14", lab: "Hilltop Diagnostics",
      notes: "Mid-cycle check, different lab (insurance change). Started vitamin D.",
      results: {
        glucose: 94, hba1c: 5.5,
        chol_total: 204, ldl: 124, hdl: 49, triglycerides: 140, non_hdl: 155,
        vitd: 31, b12: 470, folate: 11.2, ferritin: 133, iron: 98,
        testosterone: 492, crp: 1.3
      }
    },
    {
      id: "demo-5", date: "2025-06-09", lab: "Hilltop Diagnostics",
      notes: "Annual physical. Strength training twice a week since January.",
      results: {
        hemoglobin: 15.4, hematocrit: 45.4, rbc: 5.08, wbc: 5.9, platelets: 246,
        mcv: 89.4, mch: 30.4, mchc: 34.0, rdw: 12.7,
        glucose: 92, hba1c: 5.4, creatinine: 1.04, egfr: 97, bun: 16,
        sodium: 140, potassium: 4.4, calcium: 9.4, alt: 28, ast: 24, alp: 68,
        bilirubin: 0.7, albumin: 4.7,
        chol_total: 189, ldl: 108, hdl: 52, triglycerides: 121, non_hdl: 137,
        tsh: 2.2, ft4: 1.24, ft3: 3.3,
        vitd: 38, crp: 0.9, uric_acid: 5.8, magnesium: 2.1
      }
    },
    {
      id: "demo-6", date: "2026-02-10", lab: "Hilltop Diagnostics",
      notes: "Lipids finally in range across the board.",
      results: {
        hemoglobin: 15.2, hematocrit: 45.0, rbc: 5.04, wbc: 6.1, platelets: 249,
        mcv: 89.2, mch: 30.2, mchc: 33.8, rdw: 12.8,
        glucose: 90, hba1c: 5.4, creatinine: 1.01, egfr: 98, bun: 15,
        sodium: 141, potassium: 4.3, calcium: 9.5, alt: 26, ast: 23, alp: 69,
        bilirubin: 0.8, albumin: 4.6,
        chol_total: 178, ldl: 96, hdl: 55, triglycerides: 108, non_hdl: 123,
        tsh: 2.0, ft4: 1.22, ft3: 3.2,
        vitd: 41, b12: 488, folate: 12.0, ferritin: 129, iron: 101,
        testosterone: 511, crp: 0.7, uric_acid: 5.6, magnesium: 2.1
      }
    }
  ]
};
