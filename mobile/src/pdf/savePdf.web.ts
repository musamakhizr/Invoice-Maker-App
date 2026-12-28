/**
 * In a browser: opens the print window, where "Save as PDF" is one of the printers.
 * expo-print would print the whole page there, so the invoice gets its own hidden frame.
 */
export async function savePdf(html: string, _name: string): Promise<void> {
  const frame = document.createElement('iframe');
  frame.title = 'Invoice to print';
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  frame.srcdoc = html;
  const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
  document.body.append(frame);
  await loaded;
  const page = frame.contentWindow;
  if (!page) throw new Error('The browser did not open the print page');
  page.addEventListener('afterprint', () => frame.remove(), { once: true });
  page.print();
}
