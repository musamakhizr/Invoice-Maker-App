import { File } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

/** On a phone: makes the PDF file and opens the share sheet, to save it or send it. The client sees the name of the file. */
export async function savePdf(html: string, name: string): Promise<void> {
  const { uri } = await printToFileAsync({ html });
  const printed = new File(uri);
  const named = new File(printed.parentDirectory, `${name}.pdf`);
  await printed.copy(named, { overwrite: true });
  await shareAsync(named.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Save or send the invoice' });
}
