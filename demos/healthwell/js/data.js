/* HealthWell: departments, doctors and clinic hours.
   Every doctor here is made up for this class project. */
window.HW_DATA = {
  departments: [
    { id: "cardio", name: "Cardiology", fee: 1200, color: "#D94A5A", about: "Heart and blood vessel care: chest pain, high blood pressure, palpitations." },
    { id: "neuro", name: "Neurology", fee: 1200, color: "#7B5CD6", about: "Brain and nerve care: headaches, dizziness, numbness, seizures." },
    { id: "peds", name: "Pediatrics", fee: 800, color: "#F29E38", about: "Check-ups, vaccines and sick visits for babies, children and teens." },
    { id: "ortho", name: "Orthopedics", fee: 1000, color: "#2E8BC9", about: "Bones, joints and muscles: sprains, fractures, back and knee pain." },
    { id: "derma", name: "Dermatology", fee: 900, color: "#D46BA8", about: "Skin, hair and nail problems: acne, rashes, allergies." },
    { id: "gen", name: "General Medicine", fee: 600, color: "#4FA33A", about: "Everyday illnesses, annual check-ups and referrals." }
  ],
  // Days: 0 = Sunday … 6 = Saturday. Doctor demo password: doctor-demo
  doctors: [
    { id: "D-1001", name: "Dr. Elena Santos", dept: "cardio", days: [1, 3, 5], bio: "15 years in adult cardiology.", passHash: "f3856c133e8ec0fbd4afb9d5586ae3cf2f8448e6989078cd3adab5913191b283" },
    { id: "D-1002", name: "Dr. Marco Villareal", dept: "neuro", days: [2, 4], bio: "Headache and stroke clinic.", passHash: "bec87e32c815d8b8f4994cea31725590fa24f957028f0868dc7d8df91d248431" },
    { id: "D-1003", name: "Dr. Hannah Cruz", dept: "peds", days: [1, 2, 3, 4, 5, 6], bio: "Newborn care and vaccines.", passHash: "b5b1535eee0f80987d86276f9765dad93052805075a79d56e1a6eec96a774d95" },
    { id: "D-1004", name: "Dr. Joel Rivera", dept: "ortho", days: [1, 2, 4], bio: "Sports injuries and joint pain.", passHash: "7119d34de306f277ed12d2d0394cb28b4c3dde635dde014cfa037bd8f0b92d77" },
    { id: "D-1005", name: "Dr. Bianca Lim", dept: "derma", days: [3, 5, 6], bio: "Acne, eczema and skin allergies.", passHash: "01f24938a0f425ea2ea350a3487d7049c49ea0c350d718ee393f046f9b2f44b1" },
    { id: "D-1006", name: "Dr. Rafael Ortega", dept: "gen", days: [1, 2, 3, 4, 5, 6], bio: "Family medicine and check-ups.", passHash: "d79420c3624c987fbf8ddea53842126700887096e6cde3c6d6f9034940c72680" },
    { id: "D-1007", name: "Dr. Nicole Fajardo", dept: "gen", days: [1, 2, 3, 4, 5], bio: "Adult medicine and diabetes care.", passHash: "ef4e38e7d94f57050b4d4b6cd53424ac1d215128ec8ee2fee1babba8cb544139" }
  ],
  slots: ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"],
  bookAheadDays: 30,
  payments: [
    { id: "cashier", name: "Pay at the cashier", note: "Pay in cash or card when you arrive." },
    { id: "gcash", name: "GCash on arrival", note: "Scan the QR code at the front desk." },
    { id: "hmo", name: "HMO / insurance", note: "Bring your HMO card and a valid ID." }
  ]
};
