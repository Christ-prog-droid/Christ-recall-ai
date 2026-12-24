export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    const language = form.get('language') || 'en';
    const key = process.env.PLOTWEAVER_API_KEY;
    if (!key) return Response.json({error:'Missing PLOTWEAVER_API_KEY in Vercel'}, {status:500});

    const up = new FormData();
    up.append('file', file, 'audio.webm');
    up.append('language', language);

    const tr = await fetch('https://api.plotweaver.app/v1/transcriptions', {
      method:'POST',
      headers:{'X-API-Key':key},
      body:up
    });
    const td = await tr.json();
    if (!tr.ok) return Response.json({error:JSON.stringify(td)}, {status:tr.status});

    const original = td.text || td.transcript || '';
    let english = original;

    if (language !== 'en' && original) {
      const tl = await fetch('https://api.plotweaver.app/v1/translations', {
        method:'POST',
        headers:{'X-API-Key':key,'Content-Type':'application/json'},
        body:JSON.stringify({text:original, source_language:language, target_language:'en', source:language, target:'en'})
      });
      const ld = await tl.json();
      english = ld.text || ld.translation || ld.translated_text || original;
    }
    return Response.json({original, english});
  } catch(e) {
    return Response.json({error:e.message}, {status:500});
  }
}
