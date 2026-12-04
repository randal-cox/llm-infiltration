import test from 'node:test';
import assert from 'node:assert/strict';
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
