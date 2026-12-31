import { PDFDict, PDFHexString, PDFName, PDFString, type PDFDocument } from 'pdf-lib';

export interface OutlineHeading {
  /** The heading's text on the page. */
  text: string;
  /** The text its bookmark shows. */
  label: string;
}

const withoutSpaces = (text: string) => text.replace(/\s+/g, '');

/** The document's bookmarks in reading order. */
function outlineItems(pdfDoc: PDFDocument): PDFDict[] {
  const items: PDFDict[] = [];
  const visit = (parent: PDFDict | undefined) => {
    let item = parent?.lookupMaybe(PDFName.of('First'), PDFDict);
    while (item) {
      items.push(item);
      visit(item);
      item = item.lookupMaybe(PDFName.of('Next'), PDFDict);
    }
  };
  visit(pdfDoc.catalog.lookupMaybe(PDFName.of('Outlines'), PDFDict));
  return items;
}

// Chromium drops the space at each line break of a heading from its bookmark
// ("Severalwords"). A bookmark that matches no heading keeps its title.
export function restoreOutlineTitles(
  pdfDoc: PDFDocument,
  headings: OutlineHeading[],
): void {
  let next = 0;
  for (const item of outlineItems(pdfDoc)) {
    const title = item.lookup(PDFName.of('Title'));
    if (!(title instanceof PDFString || title instanceof PDFHexString)) continue;
    const key = withoutSpaces(title.decodeText());
    const index = headings.findIndex(
      (heading, i) => i >= next && withoutSpaces(heading.text) === key,
    );
    if (index === -1) continue;
    item.set(PDFName.of('Title'), PDFHexString.fromText(headings[index].label));
    next = index + 1;
  }
}
