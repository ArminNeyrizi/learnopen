import Busboy from 'busboy';
import { execFile } from 'node:child_process';
import path from 'node:path';
import sharp from 'sharp';
import { Problem, requireThat } from './errors.mjs';

const maxFile = 5 * 1024 * 1024;
const maxBody = maxFile + 160 * 1024;
export async function parseBody(req) {
  const type = req.headers['content-type'] || '';
  const multipart = type.startsWith('multipart/form-data;');
  requireThat(multipart || /^application\/json(?:\s*;|$)/i.test(type), 'media', 415);
  const cap = multipart ? maxBody : 140 * 1024;
  requireThat(Number(req.headers['content-length'] || 0) <= cap, 'too_large', 413);
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    requireThat(size <= cap, 'too_large', 413);
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks);
  if (!multipart) {
    let data;
    try {
      data = JSON.parse(body.toString('utf8'));
    } catch {
      throw new Problem('invalid_fields');
    }
    requireThat(data && typeof data === 'object' && !Array.isArray(data), 'invalid_fields');
    return { data, file: null };
  }
  return new Promise((resolve, reject) => {
    let parser;
    try {
      parser = Busboy({
        headers: req.headers,
        limits: {
          files: 1,
          fields: 20,
          parts: 22,
          fileSize: maxFile + 1,
          fieldSize: 2 * 1024 * 1024,
          fieldNameSize: 60,
        },
      });
    } catch {
      reject(new Problem('invalid_fields'));
      return;
    }
    const data = Object.create(null);
    let file = null,
      failure = null;
    const invalid = () => {
      failure = new Problem('invalid_fields');
    };
    parser.on('field', (name, value, info) => {
      if (info.valueTruncated || info.nameTruncated || Object.hasOwn(data, name)) invalid();
      data[name] = value;
    });
    parser.on('file', (name, stream, info) => {
      const pieces = [];
      if (name !== 'attachment') invalid();
      stream.on('limit', () => {
        failure = new Problem('too_large', 413);
      });
      stream.on('error', invalid);
      stream.on('data', (part) => pieces.push(part));
      stream.on('end', () => {
        file = { ...info, bytes: Buffer.concat(pieces) };
      });
    });
    for (const event of ['filesLimit', 'fieldsLimit', 'partsLimit']) parser.on(event, invalid);
    parser.on('error', () => reject(new Problem('invalid_fields')));
    parser.on('close', () => (failure ? reject(failure) : resolve({ data, file })));
    parser.end(body);
  });
}
let activePdfWorkers = 0;
async function cleanPdf(bytes) {
  requireThat(activePdfWorkers < 2, 'rate_limit', 429);
  activePdfWorkers++;
  try {
    return await new Promise((resolve, reject) => {
      const child = execFile(
        process.execPath,
        ['--max-old-space-size=128', path.resolve('server/pdf-worker.mjs')],
        {
          encoding: 'buffer',
          maxBuffer: maxFile + 1024,
          timeout: 8000,
          windowsHide: true,
        },
        (error, stdout) => (error ? reject(new Problem('file_invalid')) : resolve(stdout)),
      );
      child.stdin.on('error', () => reject(new Problem('file_invalid')));
      child.stdin.end(bytes);
    });
  } finally {
    activePdfWorkers--;
  }
}
export async function validatedFile(file) {
  if (!file) return null;
  const name = file.filename || '';
  const bytes = file.bytes;
  requireThat(bytes.length > 0 && bytes.length <= maxFile, 'too_large', 413);
  const ext = name.split('.').pop()?.toLowerCase();
  const expected = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    pdf: 'application/pdf',
  }[ext];
  requireThat(expected && expected === file.mimeType, 'file_type');
  try {
    if (ext === 'pdf') {
      const output = await cleanPdf(bytes);
      return { filename: 'document.pdf', mime: expected, bytes: output };
    }
    const pipeline = sharp(bytes, { limitInputPixels: 16000000, failOn: 'warning' });
    const meta = await pipeline.metadata();
    requireThat(
      meta.format === (ext === 'png' ? 'png' : 'jpeg') && (meta.pages || 1) === 1,
      'file_invalid',
    );
    const output = await (
      ext === 'png' ? pipeline.rotate().png() : pipeline.rotate().jpeg({ quality: 88 })
    ).toBuffer();
    requireThat(output.length <= maxFile, 'too_large', 413);
    return { filename: ext === 'png' ? 'image.png' : 'image.jpg', mime: expected, bytes: output };
  } catch (error) {
    if (error instanceof Problem) throw error;
    throw new Problem('file_invalid');
  }
}
