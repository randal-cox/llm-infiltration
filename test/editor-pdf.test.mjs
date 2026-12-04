import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createPDF} from '../editor/pdf.mjs';

test('native PDF failures retain their internal cause without changing the reader-facing error',async()=>{
  const previous=process.env.WRITING_DESK_CHROMIUM;
  // Node is executable but rejects Chrome flags, giving a deterministic real
  // subprocess failure without opening a browser or reading a manuscript.
  process.env.WRITING_DESK_CHROMIUM=process.execPath;
  try{
    await assert.rejects(createPDF('<!doctype html><html><head></head><body>Synthetic PDF failure fixture.</body></html>'),error=>{
      assert.equal(error.message,'The PDF could not be created. Try Print / PDF instead.');
      assert.ok(error.cause instanceof Error);
      assert.notEqual(error.cause.code,0);
      assert.match(error.cause.stderr,/--headless/);
      return true;
    });
  }finally{
    if(previous===undefined)delete process.env.WRITING_DESK_CHROMIUM;
    else process.env.WRITING_DESK_CHROMIUM=previous;
  }
});

test('a successful browser exit without a PDF retains stdout and stderr for internal diagnosis',{skip:process.platform==='win32'},async()=>{
  const previous=process.env.WRITING_DESK_CHROMIUM,directory=await fs.mkdtemp(path.join(os.tmpdir(),'pdf-missing-output-test-'));
  const browser=path.join(directory,'browser');
  await fs.writeFile(browser,'#!'+process.execPath+'\nprocess.stdout.write("Synthetic browser stdout");process.stderr.write("Synthetic browser stderr");\n',{mode:0o700});
  process.env.WRITING_DESK_CHROMIUM=browser;
  try{
    await assert.rejects(createPDF('<!doctype html><html><head></head><body>Synthetic missing PDF fixture.</body></html>'),error=>{
      assert.equal(error.message,'The PDF could not be created. Try Print / PDF instead.');
      assert.equal(error.cause.code,'ENOENT');
      assert.equal(error.stdout,'Synthetic browser stdout');
      assert.equal(error.stderr,'Synthetic browser stderr');
      return true;
    });
  }finally{
    if(previous===undefined)delete process.env.WRITING_DESK_CHROMIUM;
    else process.env.WRITING_DESK_CHROMIUM=previous;
    await fs.rm(directory,{recursive:true,force:true});
  }
});
