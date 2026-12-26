import { readFile, writeFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { students } from './students.js';
const data = Buffer.from(JSON.stringify(students,null,2));
const file = new URL('./students-output.json',import.meta.url);
await writeFile(file,data);
console.log('File bytes', (await readFile(file)).length);
for await (const chunk of Readable.from([data])) console.log('Stream chunk',chunk.toString());
