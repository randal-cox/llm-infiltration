// model.mjs is prepended by the build; this worker is embedded in the HTML.
self.onmessage=event=>{
  try {
    const p=validate(event.data), cache=new Map();
    for(let i=0;i<=50;i++) self.postMessage({type:'point',point:simulatePoint(p,i/50,cache),index:i});
    self.postMessage({type:'done'});
  } catch(error) { self.postMessage({type:'error',message:error.message}); }
};
