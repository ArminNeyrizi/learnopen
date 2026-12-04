// Parse uploaded PDFs in a separate process with a parent-enforced deadline.
import { PDFDocument, PDFDict, PDFName, PDFRawStream } from 'pdf-lib';
import { requireThat } from './errors.mjs';
const maxFile = 5 * 1024 * 1024;
const forbiddenKeys = new Set([
  'AA',
  'OpenAction',
  'JS',
  'JavaScript',
  'Launch',
  'EmbeddedFiles',
  'EmbeddedFile',
  'Filespec',
  'RichMedia',
  'AcroForm',
  'XFA',
  'Annots',
  'Action',
  'URI',
  'GoToR',
  'SubmitForm',
  'ImportData',
  'Sound',
  'Movie',
  '3D',
  'Encrypt',
  'F',
  'FFilter',
  'FDecodeParms',
]);
function checkPdfObject(obj, seen) {
  if (!obj || typeof obj !== 'object' || seen.has(obj)) return;
  seen.add(obj);
  if (obj instanceof PDFName) requireThat(!forbiddenKeys.has(obj.decodeText()), 'file_invalid');
  if (obj instanceof PDFRawStream) checkPdfObject(obj.dict, seen);
  else if (obj instanceof PDFDict) {
    for (const [key, value] of obj.entries()) {
      requireThat(!forbiddenKeys.has(key.decodeText()), 'file_invalid');
      checkPdfObject(value, seen);
    }
  } else if (typeof obj.asArray === 'function') {
    for (const value of obj.asArray()) checkPdfObject(value, seen);
  }
}

try {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  requireThat(
    bytes.subarray(0, 5).toString() === '%PDF-' &&
      /%%EOF\s*$/.test(bytes.subarray(-128).toString('latin1')),
    'file_invalid',
  );
  const doc = await PDFDocument.load(bytes, { throwOnInvalidObject: true, updateMetadata: false });
  requireThat(
    !doc.isEncrypted && doc.getPageCount() > 0 && doc.getPageCount() <= 60,
    'file_invalid',
  );
  const seen = new Set();
  for (const [, object] of doc.context.enumerateIndirectObjects()) checkPdfObject(object, seen);
  // Rebuild only the validated pages into a fresh document; omit source catalog and metadata.
  const clean = await PDFDocument.create();
  for (const page of await clean.copyPages(doc, doc.getPageIndices())) clean.addPage(page);
  const output = Buffer.from(await clean.save());
  requireThat(output.length <= maxFile, 'too_large', 413);

  process.stdout.write(output);
} catch {
  process.exitCode = 1;
}
