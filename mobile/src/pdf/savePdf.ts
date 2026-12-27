import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

/** On a phone: makes the PDF file and opens the share sheet, to save it or send it. */
export async function savePdf(html: string): Promise<void> {
  const { uri } = await printToFileAsync({ html });
  await shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Save or send the invoice' });
}
