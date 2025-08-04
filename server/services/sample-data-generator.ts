import { LabData } from "@shared/schema";

export class SampleDataGenerator {
  private static readonly PATIENT_NAMES = [
    "John Smith", "Sarah Johnson", "Michael Brown", "Emily Davis", "David Wilson",
    "Jessica Miller", "Christopher Garcia", "Ashley Rodriguez", "Matthew Martinez",
    "Amanda Anderson", "James Taylor", "Jennifer Thomas", "Robert Jackson",
    "Lisa White", "William Harris", "Mary Martin", "Daniel Thompson", "Elizabeth Garcia",
    "Joseph Rodriguez", "Susan Lewis", "Thomas Lee", "Karen Walker", "Charles Hall",
    "Nancy Allen", "Paul Young", "Betty King", "Mark Wright", "Dorothy Lopez",
    "Steven Hill", "Helen Scott", "Kenneth Green", "Sandra Adams", "Brian Baker"
  ];

  private static readonly MEDICAL_CONDITIONS = [
    { condition: "Type 2 Diabetes", hbA1cRange: [7.5, 11.0], eGFRImpact: 0.8 },
    { condition: "Chronic Kidney Disease", hbA1cRange: [5.7, 8.0], eGFRImpact: 0.4 },
    { condition: "Liver Disease", hbA1cRange: [5.5, 7.0], eGFRImpact: 0.9, altRange: [80, 200] },
    { condition: "Hypertension", hbA1cRange: [5.5, 7.5], eGFRImpact: 0.85 },
    { condition: "Pre-diabetes", hbA1cRange: [5.7, 6.4], eGFRImpact: 0.95 }
  ];

  static generateRandomPatientName(): string {
    const randomIndex = Math.floor(Math.random() * this.PATIENT_NAMES.length);
    return this.PATIENT_NAMES[randomIndex];
  }

  static generateRealisticLabData(patientName?: string, yearRange?: [number, number], generateMultiple: boolean = false): {
    patientName: string;
    labData: LabData[];
    clinicalNotes: string;
    age: number;
    geneticPredispositions: string[];
    dateOfBirth: string;
  } {
    const name = patientName || this.generateRandomPatientName();
    const currentYear = new Date().getFullYear();
    const startYear = yearRange ? yearRange[0] : currentYear - 3;
    const endYear = yearRange ? yearRange[1] : currentYear;
    
    // Generate realistic age between 30-80 as requested
    const age = Math.floor(Math.random() * 51) + 30; // Age between 30-80
    const isMale = Math.random() > 0.5;
    
    // Calculate date of birth based on age
    const birthYear = currentYear - age;
    const birthMonth = Math.floor(Math.random() * 12) + 1;
    const birthDay = Math.floor(Math.random() * 28) + 1;
    const dateOfBirth = new Date(birthYear, birthMonth - 1, birthDay);
    
    // Generate genetic predispositions (0-2 conditions)
    const geneticPredispositions: string[] = [];
    const possiblePredispositions = ["ckd", "diabetes", "liver"];
    const numPredispositions = Math.floor(Math.random() * 3); // 0, 1, or 2
    
    for (let i = 0; i < numPredispositions; i++) {
      const predisposition = possiblePredispositions[Math.floor(Math.random() * possiblePredispositions.length)];
      if (!geneticPredispositions.includes(predisposition)) {
        geneticPredispositions.push(predisposition);
      }
    }
    
    // Select a primary condition to influence the lab values, considering genetic predispositions
    let condition = this.MEDICAL_CONDITIONS[Math.floor(Math.random() * this.MEDICAL_CONDITIONS.length)];
    
    // If there are genetic predispositions, bias toward related conditions
    if (geneticPredispositions.includes("diabetes") && Math.random() > 0.3) {
      condition = this.MEDICAL_CONDITIONS.find(c => c.condition.includes("Diabetes")) || condition;
    } else if (geneticPredispositions.includes("ckd") && Math.random() > 0.3) {
      condition = this.MEDICAL_CONDITIONS.find(c => c.condition.includes("Kidney")) || condition;
    } else if (geneticPredispositions.includes("liver") && Math.random() > 0.3) {
      condition = this.MEDICAL_CONDITIONS.find(c => c.condition.includes("Liver")) || condition;
    }
    
    // Generate multiple lab data entries if requested (for historical data)
    const labData: LabData[] = [];
    const numDataPoints = generateMultiple ? Math.floor(Math.random() * 6) + 8 : Math.floor(Math.random() * 3) + 2; // 8-14 points for multiple, 2-5 for single
    
    for (let i = 0; i < numDataPoints; i++) {
      const monthsBack = Math.floor((numDataPoints - i) * (12 / numDataPoints));
      const date = new Date();
      date.setMonth(date.getMonth() - monthsBack);
      date.setFullYear(startYear + Math.floor((endYear - startYear) * (i / numDataPoints)));
      
      // Generate realistic values with progression over time
      const progression = i / (numDataPoints - 1); // 0 to 1
      const deterioration = Math.random() * 0.3 + 0.1; // 0.1 to 0.4 deterioration factor
      
      let baseEGFR = 95 - (age - 35) * 0.5; // Age-related decline
      baseEGFR *= condition.eGFRImpact; // Condition impact
      baseEGFR -= progression * deterioration * 30; // Progressive decline
      const eGFR = Math.max(15, baseEGFR + (Math.random() - 0.5) * 10);
      
      let baseHbA1c = 5.4 + Math.random() * 0.6; // Normal baseline
      if (condition.hbA1cRange) {
        baseHbA1c = condition.hbA1cRange[0] + progression * (condition.hbA1cRange[1] - condition.hbA1cRange[0]);
      }
      const hbA1c = baseHbA1c + (Math.random() - 0.5) * 0.8;
      
      const creatinine = Math.max(0.5, 1.2 - (eGFR - 60) * 0.02 + (Math.random() - 0.5) * 0.4);
      
      let alt = 25 + Math.random() * 15; // Normal baseline
      if (condition.altRange) {
        alt = condition.altRange[0] + progression * (condition.altRange[1] - condition.altRange[0]);
      }
      alt += (Math.random() - 0.5) * 20;
      
      const proteinuria = eGFR < 60 && Math.random() > 0.3 ? 
        (Math.random() > 0.5 ? "2+" : "1+") : "Negative";
      
      labData.push({
        date: date.toISOString().split('T')[0],
        eGFR: Math.round(eGFR * 10) / 10,
        creatinine: Math.round(creatinine * 100) / 100,
        hbA1c: Math.round(hbA1c * 10) / 10,
        alt: Math.round(alt),
        proteinuria,
        bloodPressure: `${120 + Math.floor(Math.random() * 40)}/${80 + Math.floor(Math.random() * 20)}`
      });
    }
    
    // Generate realistic clinical notes
    const symptoms = this.generateRealisticSymptoms(condition, age, isMale);
    const clinicalNotes = this.generateClinicalNotes(name, age, isMale, condition, symptoms, labData, geneticPredispositions);
    
    return {
      patientName: name,
      labData: labData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
      clinicalNotes,
      age,
      geneticPredispositions,
      dateOfBirth
    };
  }

  // Split lab data into time-based chunks for multiple historical entries
  static chunkLabDataByTimeperiod(labData: LabData[]): LabData[][] {
    const sortedData = labData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const chunks: LabData[][] = [];
    
    // Group by 6-month periods
    const sixMonthsMs = 6 * 30 * 24 * 60 * 60 * 1000;
    let currentChunk: LabData[] = [];
    let chunkStartTime: number | null = null;
    
    for (const data of sortedData) {
      const dataTime = new Date(data.date).getTime();
      
      if (chunkStartTime === null) {
        chunkStartTime = dataTime;
        currentChunk = [data];
      } else if (dataTime - chunkStartTime <= sixMonthsMs) {
        currentChunk.push(data);
      } else {
        // Start new chunk
        if (currentChunk.length > 0) {
          chunks.push([...currentChunk]);
        }
        currentChunk = [data];
        chunkStartTime = dataTime;
      }
    }
    
    // Add the last chunk if it has data
    if (currentChunk.length > 0) {
      chunks.push(currentChunk);
    }
    
    return chunks;
  }

  // Generate enhanced clinical notes with more realistic historical context
  static generateEnhancedClinicalNotes(
    name: string,
    age: number,
    isMale: boolean,
    condition: any,
    symptoms: string[],
    labData: LabData[],
    geneticPredispositions: string[],
    visitNumber: number = 1
  ): string {
    const gender = isMale ? "male" : "female";
    const latestLab = labData[labData.length - 1];
    
    const geneticHistory = geneticPredispositions.length > 0 
      ? `Strong family history of ${geneticPredispositions.map(p => {
          switch(p) {
            case 'ckd': return 'chronic kidney disease';
            case 'diabetes': return 'type 2 diabetes';
            case 'liver': return 'liver disease';
            default: return p;
          }
        }).join(', ')}.`
      : 'No significant family history of chronic diseases.';
    
    const visitContext = visitNumber > 1 
      ? `FOLLOW-UP VISIT #${visitNumber} - Progress Evaluation`
      : 'INITIAL CONSULTATION';
    
    const progressNotes = visitNumber > 1 
      ? `\n\nPROGRESS SINCE LAST VISIT:\n${this.generateProgressNotes(condition, labData)}`
      : '';

    return `CLINICAL CONSULTATION NOTE - ${visitContext}

Patient: ${name}
Age: ${age} years old ${gender}
Date: ${new Date().toLocaleDateString()}
Genetic Risk Factors: ${geneticHistory}

CHIEF COMPLAINT:
${visitNumber === 1 ? 'Initial evaluation for' : 'Follow-up management of'} ${condition.condition.toLowerCase()} and routine health maintenance.

HISTORY OF PRESENT ILLNESS:
${symptoms.join(". ")}. Patient has been managing ${condition.condition.toLowerCase()} and reports ${visitNumber === 1 ? 'recent onset of symptoms' : 'variable adherence to prescribed medications and lifestyle modifications'}.

REVIEW OF SYSTEMS:
Constitutional: ${this.generateSymptomVariation(visitNumber)}
Cardiovascular: ${latestLab.eGFR && latestLab.eGFR < 60 ? "Reports mild edema" : "No chest pain or palpitations"}
Genitourinary: ${latestLab.proteinuria && latestLab.proteinuria !== "Negative" ? "Some foamy urine noted" : "No urinary symptoms"}
Endocrine: ${latestLab.hbA1c && latestLab.hbA1c > 7.0 ? "Some polyuria and polydipsia" : "No polyuria or polydipsia"}

PHYSICAL EXAMINATION:
Vital Signs: BP ${latestLab.bloodPressure}, HR 72, Temp 98.6°F
General: Well-appearing ${gender} in no acute distress
${this.generatePhysicalExamFindings(condition, visitNumber)}

ASSESSMENT AND PLAN:
${this.generateAssessmentPlan(condition, labData, visitNumber)}${progressNotes}

Provider: Dr. ${this.generateRandomProviderName()}
Next Follow-up: ${this.generateFollowUpPlan(condition)}`;
  }

  private static generateSymptomVariation(visitNumber: number): string {
    const symptoms = [
      "Denies fever, chills, or night sweats",
      "Reports mild fatigue that varies with activity level",
      "No significant weight changes reported",
      "Sleep quality variable but generally adequate"
    ];
    return symptoms[Math.floor(Math.random() * symptoms.length)];
  }

  private static generatePhysicalExamFindings(condition: any, visitNumber: number): string {
    const baseFindings = "HEENT: Normal\nNeck: No lymphadenopathy\nHeart: Regular rate and rhythm\nLungs: Clear to auscultation";
    
    if (condition.condition.includes("Kidney")) {
      return baseFindings + "\nAbdomen: Soft, no CVA tenderness\nExtremities: Trace pedal edema";
    } else if (condition.condition.includes("Liver")) {
      return baseFindings + "\nAbdomen: Soft, mild RUQ tenderness\nSkin: No jaundice or spider angiomata";
    } else {
      return baseFindings + "\nAbdomen: Soft, non-tender\nExtremities: No edema";
    }
  }

  private static generateAssessmentPlan(condition: any, labData: LabData[], visitNumber: number): string {
    const plans = [
      `1. ${condition.condition} - ${visitNumber === 1 ? 'Newly diagnosed' : 'Stable on current regimen'}`,
      "2. Continue current medications with monitoring",
      "3. Lifestyle counseling regarding diet and exercise",
      "4. Laboratory follow-up in 3-6 months",
      "5. Patient education provided and questions answered"
    ];
    return plans.join("\n");
  }

  private static generateProgressNotes(condition: any, labData: LabData[]): string {
    if (labData.length < 2) return "Baseline measurements established.";
    
    const latest = labData[labData.length - 1];
    const previous = labData[labData.length - 2];
    
    const eGFRTrend = latest.eGFR > previous.eGFR ? "improved" : "declined";
    const hbA1cTrend = latest.hbA1c < previous.hbA1c ? "improved" : "worsened";
    
    return `Lab trends since last visit: eGFR has ${eGFRTrend} from ${previous.eGFR} to ${latest.eGFR}. HbA1c has ${hbA1cTrend} from ${previous.hbA1c}% to ${latest.hbA1c}%. Patient counseled on importance of medication adherence and lifestyle modifications.`;
  }

  private static generateRandomProviderName(): string {
    const providers = [
      "Sarah Chen, MD", "Michael Rodriguez, MD", "Emily Johnson, MD",
      "David Kim, MD", "Lisa Thompson, MD", "James Wilson, MD"
    ];
    return providers[Math.floor(Math.random() * providers.length)];
  }

  private static generateFollowUpPlan(condition: any): string {
    const timeframes = ["3 months", "6 months", "4 months"];
    return timeframes[Math.floor(Math.random() * timeframes.length)];
  }
  private static generateRealisticSymptoms(condition: any, age: number, isMale: boolean): string[] {
    const commonSymptoms = [
      "Patient reports increased fatigue over the past 6 months",
      "Occasional dizziness, especially when standing",
      "Mild shortness of breath on exertion"
    ];
    
    const conditionSymptoms: { [key: string]: string[] } = {
      "Type 2 Diabetes": [
        "Increased thirst and frequent urination",
        "Blurred vision episodes",
        "Slow-healing minor cuts",
        "Tingling in hands and feet"
      ],
      "Chronic Kidney Disease": [
        "Decreased urine output",
        "Swelling in ankles and feet",
        "Nausea and loss of appetite",
        "Metallic taste in mouth"
      ],
      "Liver Disease": [
        "Right upper quadrant discomfort",
        "Loss of appetite and weight loss",
        "Yellowing of skin and eyes",
        "Dark urine and pale stools"
      ],
      "Hypertension": [
        "Occasional headaches",
        "Chest tightness during stress",
        "Visual disturbances"
      ],
      "Pre-diabetes": [
        "Increased hunger between meals",
        "Energy dips in the afternoon",
        "Difficulty concentrating"
      ]
    };
    
    const symptoms = [...commonSymptoms];
    if (conditionSymptoms[condition.condition]) {
      const specificSymptoms = conditionSymptoms[condition.condition];
      symptoms.push(...specificSymptoms.slice(0, Math.floor(Math.random() * 3) + 1));
    }
    
    return symptoms;
  }

  private static generateClinicalNotes(
    name: string, 
    age: number, 
    isMale: boolean, 
    condition: any, 
    symptoms: string[], 
    labData: LabData[],
    geneticPredispositions: string[]
  ): string {
    const latestLab = labData[labData.length - 1];
    const gender = isMale ? "male" : "female";
    
    const geneticHistory = geneticPredispositions.length > 0 
      ? `Strong family history of ${geneticPredispositions.map(p => {
          switch(p) {
            case 'ckd': return 'chronic kidney disease';
            case 'diabetes': return 'type 2 diabetes';
            case 'liver': return 'liver disease';
            default: return p;
          }
        }).join(', ')}.`
      : 'No significant family history of chronic diseases.';
    
    return `CLINICAL CONSULTATION NOTE

Patient: ${name}
Age: ${age} years old ${gender}
Date: ${new Date().toLocaleDateString()}
Genetic Risk Factors: ${geneticHistory}

CHIEF COMPLAINT:
Follow-up visit for ${condition.condition.toLowerCase()} management and routine health maintenance.

HISTORY OF PRESENT ILLNESS:
${symptoms.join(". ")}. Patient has been managing ${condition.condition.toLowerCase()} and reports reasonable adherence to prescribed medications and lifestyle modifications.

REVIEW OF SYSTEMS:
Constitutional: Denies fever, chills, or night sweats
Cardiovascular: ${latestLab.eGFR && latestLab.eGFR < 60 ? "Reports mild edema" : "No chest pain or palpitations"}
Genitourinary: ${latestLab.proteinuria && latestLab.proteinuria !== "Negative" ? "Some foamy urine noted" : "No urinary symptoms"}
Endocrine: ${latestLab.hbA1c && latestLab.hbA1c > 7.0 ? "Some polyuria and polydipsia" : "No polyuria or polydipsia"}

PHYSICAL EXAMINATION:
Vital Signs: BP ${latestLab.bloodPressure}, HR 72, Temp 98.6°F
General: Well-appearing ${gender} in no acute distress
HEENT: No scleral icterus, mucous membranes moist
Cardiovascular: Regular rate and rhythm, no murmurs
Pulmonary: Clear to auscultation bilaterally
Abdomen: Soft, non-tender, no hepatosplenomegaly
Extremities: ${latestLab.eGFR && latestLab.eGFR < 60 ? "Mild bilateral lower extremity edema" : "No edema"}

ASSESSMENT AND PLAN:
${condition.condition} - Current lab values show ${this.getLabInterpretation(latestLab)}. 
${geneticPredispositions.length > 0 ? `Given genetic predisposition to ${geneticPredispositions.join(', ')}, increased monitoring is warranted. ` : ''}Continue current management with close monitoring. Patient counseled on importance of medication compliance and lifestyle modifications.
${geneticPredispositions.length > 0 ? 'Consider genetic counseling consultation. ' : ''}

Next appointment: 3 months for follow-up labs and clinical assessment.

Dr. Sarah Mitchell, MD
Internal Medicine`;
  }

  private static getLabInterpretation(lab: LabData): string {
    const interpretations = [];
    
    if (lab.eGFR && lab.eGFR < 60) {
      interpretations.push(`reduced kidney function (eGFR ${lab.eGFR})`);
    } else if (lab.eGFR && lab.eGFR < 90) {
      interpretations.push(`mildly decreased kidney function (eGFR ${lab.eGFR})`);
    }
    
    if (lab.hbA1c && lab.hbA1c > 7.0) {
      interpretations.push(`suboptimal diabetes control (HbA1c ${lab.hbA1c}%)`);
    } else if (lab.hbA1c && lab.hbA1c > 6.5) {
      interpretations.push(`borderline diabetes control (HbA1c ${lab.hbA1c}%)`);
    }
    
    if (lab.alt && lab.alt > 60) {
      interpretations.push(`elevated liver enzymes (ALT ${lab.alt})`);
    }
    
    if (lab.proteinuria !== "Negative") {
      interpretations.push(`proteinuria (${lab.proteinuria})`);
    }
    
    return interpretations.length > 0 ? interpretations.join(", ") : "stable lab parameters";
  }
}