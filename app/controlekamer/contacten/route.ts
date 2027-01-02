import { createClient } from '@supabase/supabase-js'
import { controlRoomAccess } from '../../lib/controlRoomAccess'

export const dynamic = 'force-dynamic'

// Business contacts: the public contact details of listed venues, read from each venue's own
// website and kept in Supabase (table business_contacts: RLS on, no policies, service role only).
// Role addresses only, never a person's name. Nothing here is in the repo or reachable without
// control-room access.

const STATUSES = ['not contacted', 'contacted', 'replied', 'agreed', 'declined', 'do not contact'] as const

function admin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

const LOCKED = `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta name=robots content="noindex,nofollow"><title>Business contacts · Control Room</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#191930;color:#fff;font:16px/1.5 system-ui,sans-serif"><main style="max-width:420px;padding:28px;text-align:center">
<h1 style="font-size:24px;margin:0 0 10px">Business contacts</h1><p style="color:#c6c6dc;margin:0 0 22px">This list is part of the Control Room. Sign in as an admin to open it.</p>
<p><a style="display:inline-block;background:#713ac8;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:600" href="/login?next=%2Fcontrolekamer%2Fcontacten">Sign in</a></p>
<p><a style="color:#c6c6dc" href="/controlekamer">Open the Control Room</a></p></main></body></html>`

const PAGE = (json: string) => `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta name=robots content="noindex,nofollow"><title>Business contacts · Control Room</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#12121f;color:#f2f2fa;font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
main{max-width:1100px;margin:0 auto;padding:20px 14px 60px}
a{color:#c9a8ff}h1{font-size:22px;margin:6px 0 4px}.sub{color:#b5b5cc;margin:0 0 16px;font-size:14px}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.bar input,.bar select,.bar button,.row select{background:#1e1e33;color:#fff;border:1px solid #37375a;border-radius:9px;padding:10px 11px;font:inherit;min-height:42px}
.bar input{flex:1 1 200px;min-width:0}.bar button{background:#713ac8;border-color:#713ac8;font-weight:600;cursor:pointer}
.bar label{display:flex;align-items:center;gap:6px;color:#c6c6dc;font-size:14px}
.count{color:#b5b5cc;font-size:14px;margin:0 0 10px}
.row{background:#1a1a2c;border:1px solid #2b2b47;border-radius:12px;padding:12px 13px;margin:0 0 9px;display:grid;grid-template-columns:1fr auto;gap:6px 12px}
.row h2{font-size:16px;margin:0}.meta{color:#a9a9c4;font-size:13px}
.links{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}
.links a,.links span{background:#242440;border-radius:8px;padding:6px 9px;font-size:13.5px;text-decoration:none;color:#e9e2ff;overflow-wrap:anywhere}
.links span{color:#a9a9c4}.row select{min-height:38px;padding:6px 8px;font-size:13.5px}
.note{background:#1e1e33;border-left:3px solid #c9a8ff;padding:10px 12px;border-radius:6px;color:#d6d6e8;font-size:13.5px;margin:0 0 14px}
@media(max-width:560px){.row{grid-template-columns:1fr}}
</style>
<main>
<p><a href="/controlekamer">← Control Room</a></p>
<h1>Business contacts</h1>
<p class=sub>Public contact details of listed venues, clubs, saunas, salons, rentals and expos, read from their own websites. Role addresses only.</p>
<p class=note>Before emailing: say who you are, why you are writing and how to opt out, and set anyone who objects to “do not contact”. Unsolicited commercial email to businesses is restricted in several EU countries (Germany and Austria ask for prior consent), so a short personal introduction works better than a bulk mailing.</p>
<div class=bar>
<input id=q type=search placeholder="Search name or city" aria-label="Search name or city">
<select id=country aria-label="Country"><option value="">All countries</option></select>
<select id=cat aria-label="Category"><option value="">All categories</option></select>
<select id=st aria-label="Status"><option value="">Any status</option></select>
<label><input id=em type=checkbox> With email</label>
<button id=csv type=button>Download CSV</button>
<button id=copy type=button>Copy emails</button>
</div>
<p class=count id=count aria-live=polite></p>
<div id=list></div>
</main>
<script>
const ROWS=${json};const STATUSES=${JSON.stringify(STATUSES)};
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const http=u=>/^https?:\\/\\//i.test(u||'')?u:'';
const group=c=>(c||'Other').split(' / ')[0].split(' · ')[0];
function fill(sel,vals){[...new Set(vals)].filter(Boolean).sort().forEach(v=>{const o=document.createElement('option');o.value=o.textContent=v;sel.appendChild(o)})}
fill($('country'),ROWS.map(r=>r.country));fill($('cat'),ROWS.map(r=>group(r.category)));STATUSES.forEach(s=>{const o=document.createElement('option');o.value=o.textContent=s;$('st').appendChild(o)});
function shown(){const q=$('q').value.trim().toLowerCase(),c=$('country').value,k=$('cat').value,s=$('st').value,e=$('em').checked;
return ROWS.filter(r=>(!q||(r.name+' '+(r.city||'')).toLowerCase().includes(q))&&(!c||r.country===c)&&(!k||group(r.category)===k)&&(!s||r.outreach_status===s)&&(!e||r.email))}
function draw(){const rows=shown();$('count').textContent=rows.length+' of '+ROWS.length+' businesses · '+rows.filter(r=>r.email).length+' with email';
$('list').innerHTML=rows.map(r=>{const L=[];
if(r.email)L.push('<a href="mailto:'+esc(r.email)+'">'+esc(r.email)+'</a>');
if(r.email_alt)L.push('<a href="mailto:'+esc(r.email_alt)+'">'+esc(r.email_alt)+'</a>');
if(r.phone)L.push('<a href="tel:'+esc(r.phone.replace(/[^+\\d]/g,''))+'">'+esc(r.phone)+'</a>');
if(r.whatsapp)L.push('<a rel="noopener noreferrer" target=_blank href="https://wa.me/'+esc(r.whatsapp.replace(/\\D/g,''))+'">WhatsApp</a>');
if(r.instagram)L.push('<a rel="noopener noreferrer" target=_blank href="https://www.instagram.com/'+encodeURIComponent(r.instagram)+'/">Instagram @'+esc(r.instagram)+'</a>');
if(r.facebook)L.push('<a rel="noopener noreferrer" target=_blank href="https://www.facebook.com/'+encodeURIComponent(r.facebook)+'">Facebook</a>');
if(http(r.contact_page))L.push('<a rel="noopener noreferrer" target=_blank href="'+esc(r.contact_page)+'">Contact page</a>');
if(http(r.website))L.push('<a rel="noopener noreferrer" target=_blank href="'+esc(r.website)+'">Website</a>');
if(r.address)L.push('<span>'+esc(r.address)+'</span>');
return '<div class=row><div><h2>'+esc(r.name)+'</h2><div class=meta>'+esc([r.city,r.country].filter(Boolean).join(', '))+' · '+esc(r.category||'')+'</div></div>'
+'<select data-id="'+esc(r.id)+'" aria-label="Status for '+esc(r.name)+'">'+STATUSES.map(s=>'<option'+(s===r.outreach_status?' selected':'')+'>'+s+'</option>').join('')+'</select>'
+'<div class=links>'+L.join('')+'</div></div>'}).join('')}
['q','country','cat','st','em'].forEach(i=>$(i).addEventListener('input',draw));
$('list').addEventListener('change',async e=>{const t=e.target;if(!t.dataset||!t.dataset.id)return;const r=ROWS.find(x=>x.id===t.dataset.id),old=r.outreach_status;t.disabled=true;
try{const res=await fetch(location.pathname,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:r.id,status:t.value})});if(!res.ok)throw 0;r.outreach_status=t.value}
catch(_){t.value=old;alert('Could not save the status. Check your connection and try again.')}t.disabled=false});
$('csv').addEventListener('click',()=>{const H=['name','city','country','category','email','email_alt','phone','whatsapp','instagram','facebook','contact_page','website','address','outreach_status'];
const cell=v=>{v=String(v==null?'':v);if(/^[=+\\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const csv='\\ufeff'+[H.join(',')].concat(shown().map(r=>H.map(h=>cell(r[h])).join(','))).join('\\r\\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='sx-business-contacts.csv';a.click();URL.revokeObjectURL(a.href)});
$('copy').addEventListener('click',async()=>{const list=[...new Set(shown().filter(r=>r.email&&r.outreach_status!=='do not contact'&&r.outreach_status!=='declined').map(r=>r.email))];
try{await navigator.clipboard.writeText(list.join(', '));$('copy').textContent=list.length+' copied'}catch(_){prompt('Copy these addresses',list.join(', '))}
setTimeout(()=>{$('copy').textContent='Copy emails'},2500)});
draw();
</script></html>`

const HEADERS = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' }

export async function GET() {
  if (!(await controlRoomAccess())) return new Response(LOCKED, { status: 401, headers: HEADERS })

  const { data, error } = await admin()
    .from('business_contacts')
    .select('id,name,city,country,category,website,email,email_alt,phone,whatsapp,instagram,facebook,contact_page,address,outreach_status')
    .order('country').order('name')
  if (error) return new Response('Could not load the contact list.', { status: 500, headers: { ...HEADERS, 'content-type': 'text/plain; charset=utf-8' } })

  // Escaped so a stored value can never close the script element or start markup.
  const json = JSON.stringify(data ?? []).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
  const csp = [
    `default-src 'none'`, `script-src 'unsafe-inline'`, `style-src 'unsafe-inline'`,
    `connect-src 'self'`, `form-action 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`,
  ].join('; ')
  return new Response(PAGE(json), { headers: { ...HEADERS, 'content-security-policy': csp } })
}

export async function POST(req: Request) {
  if (!(await controlRoomAccess())) return Response.json({ error: 'locked' }, { status: 401 })
  // Same-origin only: the grant cookie must not be usable from another site's page.
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== req.headers.get('host')) return Response.json({ error: 'forbidden' }, { status: 403 })

  const body = await req.json().catch(() => null) as { id?: unknown; status?: unknown } | null
  const id = typeof body?.id === 'string' ? body.id : ''
  const status = typeof body?.status === 'string' ? body.status : ''
  if (!/^[0-9a-f-]{36}$/i.test(id) || !(STATUSES as readonly string[]).includes(status)) {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }
  const patch: Record<string, unknown> = { outreach_status: status }
  if (status === 'contacted') patch.last_contacted_at = new Date().toISOString()
  const { error } = await admin().from('business_contacts').update(patch).eq('id', id)
  if (error) return Response.json({ error: 'save failed' }, { status: 500 })
  return Response.json({ ok: true })
}
