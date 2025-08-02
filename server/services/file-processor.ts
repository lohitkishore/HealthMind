import { parse } from 'csv-parse/sync';

export interface LabData {
  date: string;
  eGFR?: number;
  creatinine?: number;
  hbA1c?: number;
  alt?: number;
  proteinuria?: string;
  bloodPressure?: string;
  [key: string]: any;
}

export class FileProcessor {
  static parseCSV(csvContent: string): LabData[] {
    try {
      const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });

      return records.map((record: any) => ({
        date: record.date || record.Date || new Date().toISOString().split('T')[0],
        eGFR: record.eGFR ? parseFloat(record.eGFR) : undefined,
        creatinine: record.creatinine || record.Creatinine ? parseFloat(record.creatinine || record.Creatinine) : undefined,
        hbA1c: record.hbA1c || record.HbA1c ? parseFloat(record.hbA1c || record.HbA1c) : undefined,
        alt: record.alt || record.ALT ? parseFloat(record.alt || record.ALT) : undefined,
        proteinuria: record.proteinuria || record.Proteinuria,
        bloodPressure: record.bloodPressure || record.BloodPressure,
        ...record,
      }));
    } catch (error) {
      throw new Error(`Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static parseClinicalNotes(txtContent: string): string {
    // Basic text cleaning and validation
    if (!txtContent || txtContent.trim().length === 0) {
      throw new Error('Clinical notes cannot be empty');
    }

    // Remove excessive whitespace and normalize line endings
    return txtContent
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  static validateLabData(labData: LabData[]): void {
    if (!labData || labData.length === 0) {
      throw new Error('No valid lab data found');
    }

    const requiredFields = ['eGFR', 'creatinine', 'hbA1c'];
    const hasRequiredData = labData.some(record => 
      requiredFields.some(field => record[field] !== undefined && record[field] !== null)
    );

    if (!hasRequiredData) {
      throw new Error('Lab data must contain at least one of: eGFR, creatinine, or HbA1c values');
    }
  }
}
