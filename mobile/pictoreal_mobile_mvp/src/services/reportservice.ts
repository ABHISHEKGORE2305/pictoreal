import { localDB } from '../db/pouch';

export interface Report {
  _id: string;
  _rev?: string;
  type: 'report';
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export async function createReportWithImage(
  title: string,
  description: string,
  base64Image: string
) {
  const reportId = `report_${Date.now()}`;

  const reportDoc = {
    _id: reportId,
    type: 'report',
    title,
    description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),

    // 👇 Attachments go INSIDE the document
    _attachments: {
      'photo.jpg': {
        content_type: 'image/jpeg',
        data: base64Image
      }
    }
  };

  await localDB.put(reportDoc);
}

export async function createReport(title: string, description: string) {
  const reportId = `report_${Date.now()}`;
  const reportDoc = {
    _id: reportId,
    type: 'report',
    title,
    description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await localDB.put(reportDoc);
}

export async function getAllReports(): Promise<Report[]> {
  try {
    const result = await localDB.allDocs({
      include_docs: true,
      descending: true, // Most recent first
    });

    return result.rows
      .filter(row => row.doc && (row.doc as any).type === 'report')
      .map(row => row.doc as Report);
  } catch (error) {
    console.error('Error fetching reports:', error);
    return [];
  }
}

export async function deleteReport(reportId: string) {
  try {
    const doc = await localDB.get(reportId);
    await localDB.remove(doc);
  } catch (error) {
    console.error('Error deleting report:', error);
    throw error;
  }
}

