import { parse } from 'csv-parse/sync';
import { LabData } from '@shared/schema';

export class FileProcessor {
  static parseCSV(csvContent: string): LabData[] {
    try {
      const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });

      // Group records by date to combine multiple test results
      const groupedByDate: { [date: string]: LabData } = {};
      
      records.forEach((record: any) => {
        const date = record.date || record.Date || new Date().toISOString().split('T')[0];
        const testName = record.test_name || record.Test_Name || record.testName;
        const value = parseFloat(record.value || record.Value || '0');
        
        if (!groupedByDate[date]) {
          groupedByDate[date] = { date };
        }
        
        // Map test names to lab data fields
        if (testName) {
          const testNameLower = testName.toLowerCase();
          if (testNameLower.includes('egfr')) {
            groupedByDate[date].eGFR = value;
          } else if (testNameLower.includes('hba1c')) {
            groupedByDate[date].hbA1c = value;
          } else if (testNameLower.includes('alt')) {
            groupedByDate[date].alt = value;
          } else if (testNameLower.includes('creatinine')) {
            groupedByDate[date].creatinine = value;
          }
        }
        
        // Also handle direct column mapping for backward compatibility
        if (record.eGFR) groupedByDate[date].eGFR = parseFloat(record.eGFR);
        if (record.hbA1c || record.HbA1c) groupedByDate[date].hbA1c = parseFloat(record.hbA1c || record.HbA1c);
        if (record.alt || record.ALT) groupedByDate[date].alt = parseFloat(record.alt || record.ALT);
        if (record.creatinine || record.Creatinine) groupedByDate[date].creatinine = parseFloat(record.creatinine || record.Creatinine);
        if (record.proteinuria || record.Proteinuria) groupedByDate[date].proteinuria = record.proteinuria || record.Proteinuria;
        if (record.bloodPressure || record.BloodPressure) groupedByDate[date].bloodPressure = record.bloodPressure || record.BloodPressure;
      });

      return Object.values(groupedByDate).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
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
