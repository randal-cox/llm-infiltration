import {deflateRawSync} from 'node:zlib';

const table=Uint32Array.from({length:256},(_,n)=>{
  for(let bit=0;bit<8;bit++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;
  return n>>>0;
});
export function crc32(bytes){
  let crc=0xffffffff;
  for(const byte of bytes)crc=table[(crc^byte)&255]^(crc>>>8);
  return (crc^0xffffffff)>>>0;
}

// Small, deterministic ZIP32 archives; no external executable or runtime package.
export function zipFiles(files){
  const entries=Array.isArray(files)?files:Object.entries(files).map(([name,content])=>({name,content}));
  if(entries.length>65535)throw new RangeError('Too many files for this archive.');
  const local=[],central=[];let offset=0;
  for(const {name,content} of entries){
    if(typeof name!=='string'||!name||name.startsWith('/')||name.includes('\\')||name.includes('\0')||name.split('/').some(part=>!part||part==='.'||part==='..'))throw new TypeError('Archive filenames must be relative and safe.');
    const filename=Buffer.from(name),bytes=Buffer.isBuffer(content)?content:Buffer.from(content,'utf8'),compressed=deflateRawSync(bytes),crc=crc32(bytes);
    if(filename.length>65535||bytes.length>0xffffffff||compressed.length>0xffffffff||offset>0xffffffff)throw new RangeError('Archive is too large.');
    const header=Buffer.alloc(30);header.writeUInt32LE(0x04034b50,0);header.writeUInt16LE(20,4);header.writeUInt16LE(0x800,6);header.writeUInt16LE(8,8);header.writeUInt16LE(33,12);header.writeUInt32LE(crc,14);header.writeUInt32LE(compressed.length,18);header.writeUInt32LE(bytes.length,22);header.writeUInt16LE(filename.length,26);
    local.push(header,filename,compressed);
    const directory=Buffer.alloc(46);directory.writeUInt32LE(0x02014b50,0);directory.writeUInt16LE(20,4);directory.writeUInt16LE(20,6);directory.writeUInt16LE(0x800,8);directory.writeUInt16LE(8,10);directory.writeUInt16LE(33,14);directory.writeUInt32LE(crc,16);directory.writeUInt32LE(compressed.length,20);directory.writeUInt32LE(bytes.length,24);directory.writeUInt16LE(filename.length,28);directory.writeUInt32LE(offset,42);
    central.push(directory,filename);offset+=header.length+filename.length+compressed.length;
  }
  const centralSize=central.reduce((sum,part)=>sum+part.length,0),end=Buffer.alloc(22);
  if(offset+centralSize>0xffffffff)throw new RangeError('Archive is too large.');
  end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(centralSize,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...local,...central,end]);
}
