const dialog=document.querySelector('#studio-dialog'), form=document.querySelector('#studio-form'), pass=document.querySelector('#studio-password'), status=form.querySelector('.studio-status'), submit=form.querySelector('.studio-submit'), session=document.querySelector('#studio-session'), welcome=document.querySelector('#studio-welcome');
const client=globalThis.supabase?.createClient('https://bsmapmixfpiwvoptpbxt.supabase.co','sb_publishable_a51cyBh8tj1kBOiVkgAyKQ_b6ItnHrx',{auth:{storageKey:'artelier-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
let role='owner', active=null;
const names={owner:"The Director's Office",admin:"The Curator's Desk"}, emails={owner:'ammar@artelier.invalid',admin:'admins@artelier.invalid'};
function render(){form.hidden=!!active;session.hidden=!active;welcome.textContent=active?'Welcome to '+names[active]+'.':'';document.querySelectorAll('.studio-login,.nav-cta').forEach(b=>{b.setAttribute('aria-label',active?names[active]:'Studio Login');if(b.classList.contains('studio-login'))b.textContent=active?names[active]:'Enter the studio';});}
async function verify(expected){const {data,error}=await client.auth.getUser();if(error||!data.user)return null;const {data:m,error:e}=await client.from('artelier_members').select('role,status').eq('user_id',data.user.id).maybeSingle();return !e&&m?.status==='active'&&names[m.role]&&(!expected||m.role===expected)?m.role:null;}
document.querySelectorAll('.studio-role').forEach(b=>b.addEventListener('click',()=>{role=b.dataset.role;document.querySelectorAll('.studio-role').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));status.textContent='';}));
document.querySelector('#studio-show').addEventListener('click',e=>{pass.type=pass.type==='password'?'text':'password';e.target.textContent=pass.type==='password'?'Show':'Hide';});
document.querySelectorAll('a[href="#join"],.studio-login').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();if(!dialog.open)dialog.showModal();}));
dialog.querySelector('.studio-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{pass.value='';pass.type='password';document.querySelector('#studio-show').textContent='Show';status.textContent='';});
form.addEventListener('submit',async e=>{e.preventDefault();if(!client){status.textContent='Authentication unavailable. Please reload.';return;}submit.disabled=true;status.textContent='Checking access…';const chosen=role;try{const {error}=await client.auth.signInWithPassword({email:emails[chosen],password:pass.value});if(error)throw error;active=await verify(chosen);if(!active){await client.auth.signOut({scope:'local'});throw Error('Access denied');}pass.value='';status.textContent='';render();}catch{active=null;render();status.textContent='Incorrect passcode or access unavailable.';}finally{submit.disabled=false;}});
document.querySelector('#studio-logout').addEventListener('click',async()=>{const {error}=await client.auth.signOut({scope:'local'});if(error){document.querySelector('#studio-session-status').textContent='Logout failed. Please retry.';return;}active=null;render();});
if(client){client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){active=null;render();}});try{const {data}=await client.auth.getSession();if(data.session){active=await verify();if(!active)await client.auth.signOut({scope:'local'});}}catch{}}
render();

const style=document.createElement('style');style.textContent=`
.concept-card.cms-concept-photo{isolation:isolate;min-height:282px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;background:#1a1a1a;color:white}.concept-card.cms-concept-photo>.cms-custom-image{z-index:-2;pointer-events:none}.concept-card.cms-concept-photo::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.12),rgba(0,0,0,.78));z-index:-1;pointer-events:none}.concept-card.cms-concept-photo .concept-icon{visibility:hidden}.concept-card.cms-concept-photo h3,.concept-card.cms-concept-photo p,.concept-card.cms-concept-photo .mono{color:white!important;text-shadow:0 1px 3px #0008}.concept-card.cms-concept-photo h3{margin-bottom:10px}.concept-card.cms-concept-photo p{max-width:none}.concept-card.cms-target{cursor:pointer}

.cms-has-image > :not(.cms-custom-image){visibility:hidden!important}.cms-has-image::before,.cms-has-image::after{display:none!important}.cms-has-image > .cms-custom-image{z-index:20!important;visibility:visible!important;background:#F9F8F4}

#cms-bar{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9990;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:calc(100% - 24px);padding:10px;background:#F9F8F4;border:1px solid #1a1a1a;box-shadow:4px 4px #13B9D7;color:#1a1a1a;font:13px Arial,sans-serif}
#cms-bar[hidden],#cms-bar button[hidden]{display:none}#cms-bar button,.cms-pencil{border:1px solid #1a1a1a;background:#FBE165;color:#1a1a1a;padding:8px 12px;cursor:pointer;font-weight:bold}#cms-save{background:#13B9D7!important}.cms-target{outline:2px dashed #13B9D7!important;outline-offset:4px;cursor:pointer!important}.cms-target:hover{outline-style:solid!important}.cms-editor{width:min(560px,calc(100% - 24px));max-height:85dvh;overflow:auto;margin:auto;padding:24px;background:#F9F8F4;color:#1a1a1a;border:1px solid #1a1a1a;box-shadow:5px 5px #13B9D7}.cms-editor::backdrop{background:#0008}.cms-editor textarea,.cms-editor input{display:block;width:100%;padding:12px;border:1px solid #aaa;background:white;color:#111;margin:12px 0}.cms-editor button{padding:10px 14px;border:1px solid #111;background:#FBE165;cursor:pointer;margin-right:8px}.cms-editor h2{font:italic 28px Georgia,serif}.cms-custom-image{width:100%;height:100%;object-fit:cover;display:block;position:absolute;inset:0}.cms-image-host{position:relative;overflow:hidden}
`;document.head.append(style);
const bar=document.createElement('div');bar.id='cms-bar';bar.hidden=true;bar.innerHTML='<span id="cms-role"></span><button id="cms-start">Edit Website</button><button id="cms-save" hidden>Save Changes</button><button id="cms-cancel" hidden>Cancel</button><span id="cms-status" role="status"></span>';document.body.append(bar);
const editor=document.createElement('dialog');editor.className='cms-editor';editor.innerHTML='<form><h2>Edit content</h2><label id="cms-field-label" for="cms-value"></label><textarea id="cms-value" rows="5" maxlength="4000"></textarea><p id="cms-field-error" role="alert"></p><button type="submit">Apply preview</button><button type="button" id="cms-field-cancel">Cancel</button><button type="button" id="cms-reset">Restore original</button></form>';document.body.append(editor);
const fields=new Map();
function add(key,selector,label,type='text'){const el=document.querySelector(selector);if(el)fields.set(key,{el,label,type,original:el.textContent,html:el.innerHTML});}
add('hero_kicker','.hero-kicker','Hero tagline');add('hero_sub','.hero-sub','Hero description');add('concept_title','#concept-title','Concept title');add('concept_intro','#concept-title + p','Concept introduction');add('roster_title','#roster-title','Roster heading');add('rules_title','#guidelines-title','Rules heading');add('rules_intro','.guidelines-intro p','Rules introduction');add('footer_title','.footer-intro strong','Footer heading');add('footer_text','.footer-intro p','Footer description');add('studio_heading','#join h2','Studio heading');add('studio_intro','#join p','Studio introduction');
document.querySelectorAll('main h3').forEach((el,i)=>{if(!el.closest('.artist-card')){fields.set('heading_'+i,{el,label:'Section heading',type:'text',original:el.textContent,html:el.innerHTML});const p=el.nextElementSibling;if(p?.tagName==='P')fields.set('description_'+i,{el:p,label:'Section description',type:'text',original:p.textContent,html:p.innerHTML});}});
document.querySelectorAll('.rule-list li').forEach((li,i)=>{for(const tag of ['strong','p']){const el=li.querySelector(tag);if(el)fields.set('rule_'+i+'_'+tag,{el,label:'House rule '+(i+1),type:'text',original:el.textContent,html:el.innerHTML});}});
document.querySelectorAll('#gallery figure').forEach((fig,i)=>{const el=fig.querySelector('.art');if(el)fields.set('gallery_image_'+i,{el,label:'Gallery image '+(i+1)+' (HTTPS image URL)',type:'image',original:''});const cap=fig.querySelector('figcaption span');if(cap)fields.set('gallery_caption_'+i,{el:cap,label:'Gallery caption '+(i+1),type:'text',original:cap.textContent,html:cap.innerHTML});});
document.querySelectorAll('.concept-card').forEach((el,i)=>fields.set('concept_background_'+i,{el,label:'Concept background: '+el.querySelector('h3').textContent,type:'image',original:'',background:true}));
const pendingImages=new Map(); const previewUrls=new Map();
let saved={},draft={},editing=false,selected=null,loaded=false,busy=false,version=null;
function validImage(v){try{return new URL(v).protocol==='https:';}catch{return false;}}
function paint(values){for(const [k,f] of fields){const v=values[k];if(f.type==='image'){f.el.querySelector('.cms-custom-image')?.remove();f.el.classList.remove('cms-has-image','cms-concept-photo');if(typeof v==='string'&&(validImage(v)||previewUrls.get(k)===v)){const img=document.createElement('img');img.className='cms-custom-image';img.alt=f.label.split(' (')[0];img.referrerPolicy='no-referrer';img.src=v;img.style.objectFit=values[k+'_fit']==='contain'?'contain':'cover';f.el.classList.add('cms-image-host',f.background?'cms-concept-photo':'cms-has-image');f.el.append(img);}}else if(typeof v==='string'){f.el.textContent=v;}else{f.el.innerHTML=f.html;}}}
async function loadContent(){if(!client)return;const {data,error}=await client.from('artelier_site_content').select('content,updated_at').eq('key','landing_v1').eq('published',true).maybeSingle();if(error){bar.querySelector('#cms-status').textContent='Could not load content';return;}saved=data?.content&&typeof data.content==='object'?data.content:{};version=data?.updated_at??null;loaded=true;if(!editing)paint(saved);}
function syncBar(){bar.hidden=!active;bar.querySelector('#cms-role').textContent=active?names[active]:'';bar.querySelector('#cms-start').hidden=editing;bar.querySelector('#cms-save').hidden=!editing;bar.querySelector('#cms-cancel').hidden=!editing;for(const f of fields.values())f.el.classList.toggle('cms-target',editing&&!!active);}
function clearPending(){for(const u of previewUrls.values())URL.revokeObjectURL(u);previewUrls.clear();pendingImages.clear();}
function cancelEdit(){clearPending();editing=false;draft={};if(editor.open)editor.close();paint(saved);syncBar();}
bar.querySelector('#cms-start').onclick=async()=>{if(!active||busy)return;busy=true;try{if(!await verify(active)){active=null;render();syncBar();return;}loaded=false;await loadContent();if(!loaded)return;draft={...saved};editing=true;syncBar();bar.querySelector('#cms-status').textContent='Click outlined content to edit';}finally{busy=false;}};
bar.querySelector('#cms-cancel').onclick=()=>{if(!busy){cancelEdit();bar.querySelector('#cms-status').textContent='Changes discarded';}};
for(const [k,f] of fields){f.el.addEventListener('click',e=>{if(!editing||!active||busy)return;e.preventDefault();e.stopPropagation();selected=k;editor.querySelector('#cms-field-label').textContent=f.label;editor.querySelector('#cms-value').value=draft[k]??f.original;editor.querySelector('#cms-field-error').textContent='';imageControls.hidden=f.type!=='image';fileInput.value='';fitInput.value=draft[k+'_fit']||'cover';imagePreview.hidden=true;const src=draft[k];if(f.type==='image'&&src){imagePreview.src=src;imagePreview.hidden=false;}if(previewUrls.has(k))editor.querySelector('#cms-value').value='';editor.showModal();});}
const imageControls=document.createElement('div');imageControls.hidden=true;imageControls.innerHTML='<label>Upload photo (max 5 MiB)<input type="file" accept="image/jpeg,image/png,image/webp,image/gif"></label><img alt="Photo preview" hidden style="max-height:220px;max-width:100%;margin:auto;object-fit:contain"><label>Image fit <select style="display:block;margin:8px 0 16px;padding:8px"><option value="cover">Fill frame (crop)</option><option value="contain">Show entire image</option></select></label><p>Or enter an HTTPS image URL above.</p>';editor.querySelector('#cms-value').after(imageControls);const fileInput=imageControls.querySelector('input'),imagePreview=imageControls.querySelector('img'),fitInput=imageControls.querySelector('select');let tempUrl=null;fileInput.onchange=()=>{if(tempUrl)URL.revokeObjectURL(tempUrl);tempUrl=null;const f=fileInput.files[0];if(!f)return;if(!['image/jpeg','image/png','image/webp','image/gif'].includes(f.type)||f.size>5242880){editor.querySelector('#cms-field-error').textContent='Choose JPG, PNG, WebP or GIF up to 5 MiB.';fileInput.value='';return;}tempUrl=URL.createObjectURL(f);imagePreview.src=tempUrl;imagePreview.hidden=false;editor.querySelector('#cms-field-error').textContent='';};editor.addEventListener('close',()=>{if(tempUrl)URL.revokeObjectURL(tempUrl);tempUrl=null;});
editor.querySelector('form').onsubmit=e=>{e.preventDefault();if(!editing||!selected)return;const f=fields.get(selected),v=editor.querySelector('#cms-value').value.trim();if(f.type==='image'){const file=fileInput.files[0];if(file){if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)||file.size>5242880)return;const old=previewUrls.get(selected);if(old)URL.revokeObjectURL(old);const url=URL.createObjectURL(file);previewUrls.set(selected,url);pendingImages.set(selected,file);draft[selected]=url;draft[selected+'_fit']=fitInput.value;paint(draft);editor.close();return;}if(!v&&pendingImages.has(selected)){draft[selected+'_fit']=fitInput.value;paint(draft);editor.close();return;}draft[selected+'_fit']=fitInput.value;}if(f.type==='image'&&v&&!validImage(v)){editor.querySelector('#cms-field-error').textContent='Use a valid HTTPS image URL.';return;}if(f.type==='image'){pendingImages.delete(selected);if(previewUrls.has(selected))URL.revokeObjectURL(previewUrls.get(selected));previewUrls.delete(selected);}if(f.type==='image'&&!v)delete draft[selected];else draft[selected]=v;paint(draft);editor.close();};
editor.querySelector('#cms-field-cancel').onclick=()=>editor.close();editor.querySelector('#cms-reset').onclick=()=>{pendingImages.delete(selected);if(previewUrls.has(selected))URL.revokeObjectURL(previewUrls.get(selected));previewUrls.delete(selected);delete draft[selected];delete draft[selected+'_fit'];paint(draft);editor.close();};
bar.querySelector('#cms-save').onclick=async()=>{if(!editing||!active||busy)return;busy=true;const b=bar.querySelector('#cms-save'),s=bar.querySelector('#cms-status');b.disabled=true;s.textContent='Saving…';try{if(!await verify(active))throw Error('Access expired');const publish={...draft};const {data:userData}=await client.auth.getUser();for(const [key,file] of pendingImages){const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[file.type];const path=userData.user.id+'/'+crypto.randomUUID()+'.'+ext;const {error}=await client.storage.from('artelier-site-media').upload(path,file,{contentType:file.type,upsert:false});if(error)throw Error('Photo upload failed: '+error.message);publish[key]=client.storage.from('artelier-site-media').getPublicUrl(path).data.publicUrl;}const row={key:'landing_v1',content:publish,published:true,updated_at:new Date().toISOString()};let result=version?await client.from('artelier_site_content').update(row).eq('key','landing_v1').eq('updated_at',version).select('updated_at').maybeSingle():await client.from('artelier_site_content').insert(row).select('updated_at').single();if(result.error||!result.data)throw Error('Save failed or another editor changed this page. Cancel and reopen to reload.');version=result.data.updated_at;saved=publish;clearPending();paint(saved);editing=false;syncBar();s.textContent='Published successfully';}catch(e){s.textContent=e.message;}finally{busy=false;b.disabled=false;}};
const observer=new MutationObserver(()=>{if(!active&&editing)cancelEdit();syncBar();});observer.observe(session,{attributes:true,attributeFilter:['hidden']});syncBar();await loadContent();

const rosterTrack=document.querySelector('#roster-track'), rosterNote=document.querySelector('.roster-note');
const rosterManage=document.createElement('button');rosterManage.type='button';rosterManage.className='pill pill--sun';rosterManage.textContent='+ Add Artist';rosterManage.hidden=true;rosterNote.after(rosterManage);
const rosterDialog=document.createElement('dialog');rosterDialog.className='cms-editor';rosterDialog.innerHTML='<form><h2>Artist profile</h2><label>Artist name<input name="display_name" required maxlength="100"></label><label>Muse<input name="muse" maxlength="100"></label><label>Community Role<select name="display_role"><option value="owner">Director</option><option value="admin">Curator</option><option value="member">Artist</option></select></label><label>Artistic medium (comma separated)<input name="medium" maxlength="200"></label><label>Description<textarea name="bio" maxlength="2000"></textarea></label><label>Portrait URL<input name="image_url" type="url"></label><label>Upload portrait (max 5 MiB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif"></label><label>Order<input name="position" type="number" min="0" max="999999" required></label><label><input name="published" type="checkbox" style="display:inline;width:auto"> Visible to visitors</label><p role="status"></p><button type="submit">Save Artist</button><button type="button" data-cancel>Cancel</button><button type="button" data-delete>Remove Artist</button></form>';document.body.append(rosterDialog);
const rf=rosterDialog.querySelector('form'), rs=rf.querySelector('[role=status]');let rosterRows=[], rosterSelected=null, rosterBusy=false, rosterLoaded=false;
function rosterEl(tag,cls,value){const e=document.createElement(tag);e.className=cls;if(value!=null)e.textContent=value;return e;}
function drawRoster(){if(!rosterLoaded)return;const manage=!!active&&editing;rosterManage.hidden=!manage;rosterTrack.replaceChildren();rosterNote.textContent=manage?'Manage your artists. Changes to each artist are saved separately.':'Meet the artists and muses of ARTELIER.';for(const a of rosterRows){if(!a.published&&!manage)continue;const card=rosterEl('article','artist-card'), art=rosterEl('div','artist-art artist-art--paint'), body=rosterEl('div','artist-body');art.style.position='relative';if(a.image_url&&validImage(a.image_url)){const im=rosterEl('img','');im.src=a.image_url;im.alt=a.display_name;im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';art.append(im);}else art.append(rosterEl('span','initials',a.display_name.slice(0,2).toUpperCase()));const badge=rosterEl('span','status',a.published?({owner:'Director',admin:'Curator',member:'Artist'}[a.display_role]||'Artist'):'Hidden');badge.style.zIndex='2';art.append(badge);body.append(rosterEl('h3','artist-name',a.display_name));if(a.muse)body.append(rosterEl('p','artist-quote','Muse: '+a.muse));body.append(rosterEl('span','medium',(a.medium||[]).join(' · ')),rosterEl('p','artist-quote',a.bio||''));if(manage){const b=rosterEl('button','pill pill--sun','Edit Artist');b.type='button';b.onclick=()=>openRoster(a);body.append(b);}card.dataset.artistId=a.id;card.append(art,body);rosterTrack.append(card);}if(!rosterTrack.children.length)rosterTrack.append(rosterEl('p','roster-empty','The roster is awaiting its first artists.'));rosterTrack.dispatchEvent(new Event('scroll'));}
let rosterRequest=0;async function loadRoster(){if(!client)return;const seq=++rosterRequest;let q=client.from('artelier_roster').select('*').order('position').order('id');if(!active)q=q.eq('published',true);const {data,error}=await q;if(seq!==rosterRequest)return;if(error){rosterNote.textContent='Could not load artist roster. Please refresh.';return;}rosterRows=data||[];rosterLoaded=true;drawRoster();}
function openRoster(a){if(!active||!editing||rosterBusy)return;rosterSelected=a;rf.reset();for(const k of ['display_name','muse','bio','image_url'])rf.elements[k].value=a?.[k]||'';rf.elements.medium.value=(a?.medium||[]).join(', ');rf.elements.position.value=a?.position??Math.max(0,...rosterRows.map(x=>x.position+1));rf.elements.published.checked=a?.published??true;rf.querySelector('[data-delete]').hidden=!a;rs.textContent='';rosterDialog.showModal();}
rosterManage.onclick=()=>openRoster(null);rf.querySelector('[data-cancel]').onclick=()=>{if(!rosterBusy)rosterDialog.close();};rosterDialog.addEventListener('cancel',e=>{if(rosterBusy)e.preventDefault();});
async function rosterAction(fn){if(rosterBusy||!active||!editing)return;rosterBusy=true;rf.querySelectorAll('button').forEach(b=>b.disabled=true);rs.textContent='Saving…';try{if(!await verify(active))throw Error('Access expired');await fn();rosterDialog.close();await loadRoster();}catch(e){rs.textContent=e.message||'Could not save artist.';}finally{rosterBusy=false;rf.querySelectorAll('button').forEach(b=>b.disabled=false);}}
rf.onsubmit=e=>{e.preventDefault();rosterAction(async()=>{const v=rf.elements;let url=v.image_url.value.trim();if(url&&!validImage(url))throw Error('Use an HTTPS portrait URL.');const file=v.photo.files[0];if(file){const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[file.type];if(!ext||file.size>5242880)throw Error('Choose JPG, PNG, WebP or GIF up to 5 MiB.');const {data}=await client.auth.getUser();const path=data.user.id+'/'+crypto.randomUUID()+'.'+ext;const {error}=await client.storage.from('artelier-site-media').upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;url=client.storage.from('artelier-site-media').getPublicUrl(path).data.publicUrl;}const row={display_name:v.display_name.value.trim(),muse:v.muse.value.trim(),bio:v.bio.value.trim(),medium:v.medium.value.split(',').map(x=>x.trim()).filter(Boolean),image_url:url||null,position:Number(v.position.value),published:v.published.checked};if(!row.display_name)throw Error('Artist name is required.');const q=rosterSelected?client.from('artelier_roster').update(row).eq('id',rosterSelected.id):client.from('artelier_roster').insert(row);const {error}=await q.select('id').single();if(error)throw error;});};
rf.querySelector('[data-delete]').onclick=()=>{if(!rosterSelected||!confirm('Remove this artist permanently?'))return;rosterAction(async()=>{const {error}=await client.from('artelier_roster').delete().eq('id',rosterSelected.id).select('id').single();if(error)throw error;});};
new MutationObserver(()=>{if(!active&&rosterDialog.open)rosterDialog.close();loadRoster();}).observe(session,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(drawRoster).observe(bar.querySelector('#cms-start'),{attributes:true,attributeFilter:['hidden']});await loadRoster();

const cropDialog=document.createElement('dialog');cropDialog.className='cms-editor';cropDialog.innerHTML='<h2>Adjust photo</h2><p>Drag to reposition, or use the sliders.</p><canvas style="display:block;width:100%;max-height:45vh;object-fit:contain;touch-action:none;background:#ddd"></canvas><label>Zoom <input type="range" min="1" max="4" step=".01" value="1" data-z></label><label>Horizontal <input type="range" min="-1" max="1" step=".01" value="0" data-x></label><label>Vertical <input type="range" min="-1" max="1" step=".01" value="0" data-y></label><p role="status"></p><button type="button" data-rotate>Rotate 90°</button><button type="button" data-reset>Reset</button><button type="button" data-apply>Apply crop</button><button type="button" data-cancel>Use original</button>';document.body.append(cropDialog);
const cv=cropDialog.querySelector('canvas'),ctx=cv.getContext('2d'),cz=cropDialog.querySelector('[data-z]'),cx=cropDialog.querySelector('[data-x]'),cy=cropDialog.querySelector('[data-y]');let cropImg=null,cropInput=null,cropAngle=0,cropUrl=null,cropBusy=false,cropDispatch=false;
function drawCrop(){if(!cropImg)return;const turn=cropAngle%180!==0,w=turn?cropImg.height:cropImg.width,h=turn?cropImg.width:cropImg.height,s=Math.max(cv.width/w,cv.height/h)*Number(cz.value),dx=(w*s-cv.width)/2*Number(cx.value),dy=(h*s-cv.height)/2*Number(cy.value);ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.save();ctx.translate(cv.width/2+dx,cv.height/2+dy);ctx.rotate(cropAngle*Math.PI/180);ctx.scale(s,s);ctx.drawImage(cropImg,-cropImg.width/2,-cropImg.height/2);ctx.restore();}
function resetCrop(){cz.value=1;cx.value=0;cy.value=0;cropAngle=0;drawCrop();}
async function openCrop(input,ratio){const file=input.files[0];if(cropDispatch||!file||!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)||file.size>5242880)return;if(file.type==='image/gif')return;cropInput=input;cropUrl=URL.createObjectURL(file);const im=new Image();im.src=cropUrl;try{await im.decode();if(!input.files[0]||input.files[0]!==file){URL.revokeObjectURL(cropUrl);return;}cropImg=im;cv.width=Math.round(1000*Math.min(1,ratio));cv.height=Math.round(cv.width/ratio);resetCrop();cropDialog.querySelector('[role=status]').textContent='';cropDialog.showModal();}catch{URL.revokeObjectURL(cropUrl);cropUrl=null;}}
for(const el of [cz,cx,cy])el.oninput=drawCrop;cropDialog.querySelector('[data-rotate]').onclick=()=>{cropAngle=(cropAngle+90)%360;drawCrop();};cropDialog.querySelector('[data-reset]').onclick=resetCrop;cropDialog.querySelector('[data-cancel]').onclick=()=>{if(!cropBusy)cropDialog.close();};cropDialog.addEventListener('cancel',e=>{if(cropBusy)e.preventDefault();});cropDialog.addEventListener('close',()=>{if(cropUrl)URL.revokeObjectURL(cropUrl);cropUrl=null;cropImg=null;});
let drag=null;cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:Number(cx.value),b:Number(cy.value)};cv.setPointerCapture(e.pointerId);};cv.onpointermove=e=>{if(!drag||!cropImg)return;const rect=cv.getBoundingClientRect();cx.value=Math.max(-1,Math.min(1,drag.a+(e.clientX-drag.x)/rect.width*2));cy.value=Math.max(-1,Math.min(1,drag.b+(e.clientY-drag.y)/rect.height*2));drawCrop();};cv.onpointerup=cv.onpointercancel=()=>{drag=null;};
cropDialog.querySelector('[data-apply]').onclick=()=>{if(cropBusy||!cropImg)return;cropBusy=true;const b=cropDialog.querySelector('[data-apply]');b.disabled=true;cv.toBlob(blob=>{try{if(!blob)throw Error('Could not crop image');const dt=new DataTransfer();dt.items.add(new File([blob],'adjusted-photo.jpg',{type:'image/jpeg'}));cropInput.files=dt.files;cropDispatch=true;cropInput.dispatchEvent(new Event('change',{bubbles:true}));cropDialog.close();}catch(e){cropDialog.querySelector('[role=status]').textContent=e.message;}finally{cropDispatch=false;cropBusy=false;b.disabled=false;}},'image/jpeg',.92);};
fileInput.addEventListener('change',()=>{const el=fields.get(selected)?.el;openCrop(fileInput,el?.clientWidth&&el?.clientHeight?el.clientWidth/el.clientHeight:1);});
rf.elements.photo.addEventListener('change',()=>{const el=rosterTrack.querySelector('.artist-art');openCrop(rf.elements.photo,el?.clientWidth&&el?.clientHeight?el.clientWidth/el.clientHeight:1);});


// Anonymous letters and Studio moderation
function mountLetters(client,session,dialog){
 const root=document.createElement('section');
 root.id='letters';
 root.setAttribute('aria-labelledby','mailTitle');
 document.querySelector('main').append(root);
 const link=document.createElement('li');
 link.innerHTML='<a href="#letters">LETTERS</a>';
 document.querySelector('#mobile-menu').append(link);
 link.onclick=()=>{if(link.parentElement.classList.contains('is-open')) document.querySelector('.menu-toggle').click()};
 root.innerHTML=`<style>
 #letters{padding:clamp(48px,7vw,100px) 0;border-block:var(--line);background:#e3f6f9;scroll-margin-top:90px}
 #letters [hidden]{display:none!important}
 .mail-layout,.mail-grid{display:grid;gap:24px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
 #mailTitle{font:500 clamp(42px,5.6vw,86px)/1.06 var(--display);letter-spacing:-.055em;margin:18px 0}
 #mailTitle em{font:400 1.14em/.9 var(--script);color:#00788c}
 #letters p{line-height:1.6;max-width:40ch;margin:10px 0}
 #letters form,.mail-grid article{background:#fffdf4;border:var(--line);padding:clamp(16px,2.6vw,36px);box-shadow:5px 5px var(--ink);overflow-wrap:anywhere}
 #letters form{border-top:7px solid transparent;background:linear-gradient(#fffdf4,#fffdf4) padding-box,repeating-linear-gradient(120deg,var(--ink) 0 1px,var(--cyan) 1px 15px,#fff 15px 25px,var(--sun) 25px 40px,#fff 40px 50px) border-box}
 .mail-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}
 #letters select,#letters textarea{font:16px/1.8 var(--body);color:inherit;min-width:0;border:none;background:transparent}
 #letters select{flex:1;border-bottom:var(--line)}
 #letters textarea{width:100%;margin:16px 0;resize:vertical;background:repeating-linear-gradient(transparent 0 calc(1.8em - 1px),#1a1a1a30 calc(1.8em - 1px) 1.8em)}
 #letters small,.mail-tag{font: bold 11px/1.6 var(--mono);letter-spacing:.06em}
 #letters button:disabled{opacity:.55;cursor:wait}
 .mail-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));align-items:stretch;margin:20px 0}
 .mail-grid article{box-shadow:3px 3px var(--ink);background:white}
 .mail-grid article:nth-child(3n+2){background:#fef8e1}
 .mail-grid p{white-space:pre-wrap;font:18px var(--display)}
 #letters h3{font:500 34px var(--display);margin:0}
 #letters button{font-size:13px;padding:9px 15px}
 #drawingPad{width:100%;max-width:320px;height:auto;touch-action:none;border:1px dashed #079CB9;background:#fff;display:block;margin:12px auto}
 #drawingTools button{border:1px solid #1a1a1a;border-radius:20px;background:#FBE165}
 #wallViewport{overflow:auto;max-height:660px;min-height:300px;border:1px solid #1a1a1a;background-color:#F9F8F4;background-image:radial-gradient(#c6c1b5 1px,transparent 1px);background-size:16px 16px;cursor:grab}
 #letters .mail-grid{display:grid;grid-template-columns:repeat(3,300px);gap:40px;padding:36px;width:1050px;margin:0;transform-origin:top left;align-items:start}
 #letters .mail-grid article{padding:18px;min-height:160px;transform:rotate(var(--tilt,0deg));cursor:auto}
 #letters .mail-grid article.doodle-card{background:transparent;border:0;box-shadow:none;min-height:0;padding:8px;display:flex;flex-direction:column;align-items:center;gap:3px}
 #letters .doodle-card .doodle-signature{font:bold 11px/1.6 var(--mono);letter-spacing:.06em;text-transform:none;margin:0;overflow-wrap:anywhere;text-align:center}
 #letters .doodle-card canvas{margin:0;max-width:100%;height:auto}
 #letters .mail-grid canvas{display:block;max-width:100%;height:auto}
 #letters .mail-grid canvas.stamp{width:76px;height:57px;border:1px dashed #079CB9;margin-left:auto}
 #letters .mail-choice{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 20px}
 #letters .mail-choice label{position:relative;display:flex;flex-direction:column;justify-content:center;gap:3px;min-height:76px;padding:12px;border:1px solid #1a1a1a;border-radius:10px;cursor:pointer;background:#fff}
 #letters .mail-choice label:has(input:checked){background:#FBE165;box-shadow:2px 2px #1a1a1a}
 #letters .mail-choice input{position:absolute;opacity:0;width:1px;height:1px}
 #letters .mail-choice label:focus-within{outline:2px solid #079CB9;outline-offset:3px}
 #letters .mail-choice strong{font-size:15px}
 #letters .mail-choice span{font-size:12px;line-height:1.4}
 #letters .mail-field{margin:16px 0}
 #letters .mail-field select,#letters #mailName{display:block;width:100%;min-height:44px;border:1px solid #aaa;border-radius:8px;padding:8px;background:white}
 #letters .mail-signatures{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
 #letters .mail-signatures label{display:flex;align-items:center;gap:6px;padding:10px;border:1px solid #aaa;border-radius:8px;cursor:pointer;min-height:44px}
 #letters input{accent-color:#079CB9}
 #letters textarea{border:1px solid #aaa;border-radius:8px;padding:12px;background:white;min-height:120px;margin:8px 0}
 #letters .mail-submit{display:flex;flex-direction:column;gap:8px;margin-top:16px}
 #letters .mail-submit button{width:100%;min-height:46px;background:#FBE165}
 #letters #drawingTools{padding:12px;background:#e3f6f9;border:1px solid #b4d9df;border-radius:10px;margin-top:10px}
 #letters #drawingTools .mail-row{justify-content:flex-start;gap:8px}
 #letters #drawingTools button,#letters #drawToggle{min-height:44px}
 #letters #drawingTools label{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 #letters #receipt:not(:empty){padding:10px;background:#e3f6f9;border-radius:6px;margin-top:10px}
 @media(max-width:760px){.mail-layout{grid-template-columns:1fr}#letters form{padding:16px;min-width:0}#letters .mail-choice label{padding:10px}#letters #drawingTools{padding:8px}#letters #drawingTools input[type=range]{max-width:110px}}

 </style>
 <div class="wrap">
 <div class="mail-layout">
 <div><span class="mail-tag">✦ &nbsp; OPEN POST &nbsp; / &nbsp; ARTELIER</span>
 <h2 id="mailTitle">The unfinished<br><em>canvas.</em></h2>
 <p>An empty canvas is an invitation. Leave a little piece of yourself.</p>
 <small>SIGNED OR ANONYMOUS · 5 CONTRIBUTIONS PER HOUR</small></div>
 <form>
 <div class="mail-tag">01 / CHOOSE WHAT TO LEAVE</div><div class="mail-choice"><label><input type="radio" name="kind" value="letter" checked><strong>Leave a letter</strong><span>Write a little note</span></label><label><input type="radio" name="kind" value="doodle"><strong>Leave a doodle</strong><span>Draw something freely</span></label></div>
 <div class="mail-field"><label for="mailTo" class="mail-tag">02 / TO · CHOOSE A RECIPIENT</label><select id="mailTo"><option value="">ARTELIER</option></select>
 </div>
 <fieldset style="margin-top:16px"><legend class="mail-tag">03 / FROM · YOUR SIGNATURE</legend><div class="mail-signatures"><label><input type="radio" name="signature" value="anonymous" checked> Anonymous</label> &nbsp; <label><input type="radio" name="signature" value="named"> Use my name</label></div><input id="mailName" aria-label="Your name" placeholder="Your name or alias" maxlength="60" hidden disabled style="width:100%;padding:8px;border-bottom:1px solid;margin-top:8px;background:transparent"></fieldset><label id="messageLabel" class="mail-tag" for="mailBody">04 / WRITE YOUR LETTER</label><textarea id="mailBody" rows="4" required maxlength="500" aria-label="Your letter" placeholder="Dear Atelier, …"></textarea>
 <div class="mail-row"><button type="button" class="pill pill--sun" id="drawToggle">Add a custom stamp (optional)</button></div>
 <div id="drawingTools" hidden><canvas id="drawingPad" width="320" height="240" aria-label="Drawing pad"></canvas><div class="mail-row"><label>Ink <input type="color" value="#079CB9" id="inkColor"></label><label>Size <input type="range" min="1" max="18" value="4" id="inkSize"></label><button type="button" id="eraseInk">Eraser</button><button type="button" id="undoInk">Undo</button><button type="button" id="redoInk">Redo</button><button type="button" id="clearInk">Clear</button></div></div>
 <div class="mail-submit"><small id="chars">0 / 500</small><button type="submit" class="pill pill--sun" disabled>Send letter</button></div>
 <p style="font-size:13px">Your contribution appears on the canvas immediately. Please be respectful.</p>
 <div role="status" id="receipt"></div></form></div>
 <div style="margin-top:52px;border-top:var(--line);padding-top:24px" class="mail-row">
 <h3>The Living Canvas</h3><div class="mail-row" id="mailActions"></div></div>
 <div role="status" id="mailStatus"></div><div class="mail-row"><label>Zoom <input id="wallZoom" type="range" min="60" max="150" value="100"></label><small>Drag letters and doodles, or drag the empty canvas to explore</small></div><div id="wallViewport"><div class="mail-grid"></div></div>
 <div class="mail-row" id="mailPages"></div></div>`;
 const $=s=>root.querySelector(s);
 const form=$('form'), body=$('textarea'),to=$('select'),send=$('button[type="submit"]'),receipt=$('#receipt'),grid=$('.mail-grid'),status=$('#mailStatus');
 const button=(parent,title,fn,dark=false)=>{
   const b=document.createElement('button');
   b.type='button'; b.className='pill '+(dark?'pill--dark':'pill--sun');
   b.textContent=title; b.onclick=fn; parent.append(b);return b;
 };
 const pad=$('#drawingPad'),ctx=pad.getContext('2d');let strokes=[],redo=[],drawing=false,eraser=false;
 function renderInk(canvas,items){const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);for(const st of Array.isArray(items)?items.slice(0,100):[]){if(!st||!Array.isArray(st.p)||!st.p.length)continue;c.globalCompositeOperation=st.e?'destination-out':'source-over';c.strokeStyle=c.fillStyle=/^#[0-9a-f]{6}$/i.test(st.c)?st.c:'#1a1a1a';c.lineWidth=Math.max(1,Math.min(18,Number(st.w)||4));c.lineCap=c.lineJoin='round';const pts=st.p.slice(0,500).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));if(!pts.length)continue;c.beginPath();c.moveTo(...pts[0]);for(const p of pts)c.lineTo(...p);if(pts.length===1)c.lineTo(pts[0][0]+.1,pts[0][1]);c.stroke();}c.globalCompositeOperation='source-over';}
 const point=e=>{const r=pad.getBoundingClientRect();return [Math.round((e.clientX-r.left)*320/r.width),Math.round((e.clientY-r.top)*240/r.height)]};
 pad.onpointerdown=e=>{if(strokes.length>=100)return;drawing=true;redo=[];pad.setPointerCapture(e.pointerId);strokes.push({c:$('#inkColor').value,w:Number($('#inkSize').value),e:eraser,p:[point(e)]});renderInk(pad,strokes)};
 pad.onpointermove=e=>{if(!drawing)return;const p=strokes.at(-1).p;if(p.length<250)p.push(point(e));renderInk(pad,strokes)};
 pad.onpointerup=pad.onpointercancel=()=>drawing=false;
 $('#eraseInk').onclick=()=>{eraser=!eraser;$('#eraseInk').textContent=eraser?'Pen':'Eraser'};
 $('#undoInk').onclick=()=>{if(strokes.length)redo.push(strokes.pop());renderInk(pad,strokes)};
 $('#redoInk').onclick=()=>{if(redo.length)strokes.push(redo.pop());renderInk(pad,strokes)};
 $('#clearInk').onclick=()=>{strokes=[];redo=[];renderInk(pad,strokes)};
 $('#drawToggle').onclick=()=>$('#drawingTools').hidden=!$('#drawingTools').hidden;
 function syncKind(){const d=form.elements.kind.value==='doodle';body.hidden=d;body.required=!d;$('#messageLabel').textContent=d?'04 / DRAW YOUR DOODLE':'04 / WRITE YOUR LETTER';$('#chars').hidden=d;$('#drawToggle').textContent=d?'Drawing tools':'Add a custom stamp (optional)';if(d)$('#drawingTools').hidden=false;if(open)send.textContent=d?'Send doodle':'Send letter';}
 form.querySelectorAll('[name=kind]').forEach(el=>el.onchange=syncKind);
 const viewport=$('#wallViewport');$('#wallZoom').oninput=()=>{grid.style.zoom=Number($('#wallZoom').value)/100};let pan=null;
 viewport.onpointerdown=e=>{if(e.target.closest('article,button'))return;pan=[e.clientX,e.clientY,viewport.scrollLeft,viewport.scrollTop];viewport.setPointerCapture(e.pointerId)};
 viewport.onpointermove=e=>{if(pan){viewport.scrollLeft=pan[2]+pan[0]-e.clientX;viewport.scrollTop=pan[3]+pan[1]-e.clientY}};
 viewport.onpointerup=viewport.onpointercancel=()=>pan=null;
 const positions=new Map();try{for(const [id,p] of Object.entries(JSON.parse(localStorage.getItem('artelier-canvas-positions')||'{}')))if(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))positions.set(id,p)}catch{}
 let topLayer=1;
 function makeDraggable(card,id){
   let pos=positions.get(id)||[0,0],drag=null;
   const paint=()=>{card.style.translate=pos[0]+'px '+pos[1]+'px'};
   paint();card.style.position='relative';card.style.cursor='grab';card.style.touchAction='none';
   card.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input,a'))return;e.preventDefault();e.stopPropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:[...pos]};card.setPointerCapture(e.pointerId);card.style.zIndex=String(++topLayer);card.style.cursor='grabbing';card.style.userSelect='none'});
   card.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const z=Number($('#wallZoom').value)/100;const g=grid.getBoundingClientRect(),c=card.getBoundingClientRect();const dx=(e.clientX-drag.x)/z+drag.base[0],dy=(e.clientY-drag.y)/z+drag.base[1];pos=[Math.max(pos[0]+(g.left-c.left)/z,Math.min(pos[0]+(g.right-c.right)/z,dx)),Math.max(pos[1]+(g.top-c.top)/z,Math.min(pos[1]+(g.bottom-c.bottom)/z,dy))];paint()});
   const finish=e=>{if(!drag||drag.id!==e.pointerId)return;drag=null;card.style.cursor='grab';card.style.userSelect='';positions.set(id,pos);try{localStorage.setItem('artelier-canvas-positions',JSON.stringify(Object.fromEntries(positions)))}catch{}};
   card.addEventListener('pointerup',finish);card.addEventListener('pointercancel',finish);card.addEventListener('lostpointercapture',finish);
 }
 const nameInput=$('#mailName'); const syncName=()=>{const named=form.elements.signature.value==='named';nameInput.hidden=!named;nameInput.disabled=!named;nameInput.required=named;if(!named)nameInput.value='';};form.querySelectorAll('[name=signature]').forEach(el=>el.onchange=syncName);
 body.oninput=()=>{$('#chars').textContent=body.value.length+' / 500';body.setCustomValidity('')};
 let mode='approved',page=0,version=0,open=false,busy=false;
 const box=()=>client.from('artelier_postbox'), letters=()=>client.from('artelier_letters');
 const studio=button(session,'Manage letters',()=>{dialog.close();show('approved');document.body.classList.remove('entrance-locked');root.scrollIntoView()});
 session.querySelector(".studio-tools").prepend(studio);
 async function show(next=mode,n=0){
   const seq=++version,staff=!session.hidden;
   mode=staff?next:'approved';page=n;
   const actions=$('#mailActions'),pages=$('#mailPages');
   grid.replaceChildren(); actions.replaceChildren();pages.replaceChildren();
   status.textContent='Loading letters…';
   const [settings,result,pending]=await Promise.all([
     box().select('accepting').single(),
     letters().select('id,recipient,body,created_at,sender_name,kind,artwork',{count:'exact'}).eq('status',mode).order('created_at',{ascending:false}).order('id').range(n*6,n*6+5),
     staff?letters().select('id',{head:true,count:'exact'}).eq('status','pending'):null
   ]);
   if(seq!==version||staff===session.hidden)return;
   open=!!settings.data?.accepting;
   send.disabled=!open||busy; send.textContent=open?(form.elements.kind.value==='doodle'?'Send doodle':'Send letter'):'Postbox closed';
   if(settings.error||result.error||pending?.error){
     status.textContent='Could not load letters.';
     button(actions,'Retry',()=>show(mode,page));return;
   }
   const {data,count}=result;
   if(!count&&n)return show(mode);
   status.textContent=count?count+' contributions on the canvas':mode==='approved'?'The first letter will appear here.':'No '+mode+' letters.';
   if(staff){
     studio.textContent='Manage letters';
     button(actions,open?'Pause letters':'Resume letters',()=>change(box().update({accepting:!open}).eq('singleton',true).select('accepting')));
   }
   for(const item of data){
     const card=document.createElement('article');
     card.innerHTML='<small></small><p></p><div class="mail-row"></div>';
     card.firstChild.textContent='TO '+item.recipient+' · '+new Date(item.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
     card.querySelector('p').textContent=item.kind==='doodle'?'':item.body;card.style.setProperty('--tilt',((parseInt(item.id.slice(0,4),16)%13)-6)+'deg');if(item.artwork){const cv=document.createElement('canvas');cv.width=320;cv.height=240;if(item.kind==='letter')cv.className='stamp';else card.classList.add('doodle-card');renderInk(cv,item.artwork);card.querySelector('p').before(cv);} const signature=document.createElement('small');signature.textContent='FROM '+(item.sender_name||'Anonymous');card.querySelector('p').after(signature);if(item.kind==='doodle'){card.firstChild.remove();card.querySelector('p').remove();signature.className='doodle-signature';signature.textContent='- '+(item.sender_name||'Anonymous');const cv=card.querySelector('canvas');if(cv){const pixels=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let l=cv.width,t=cv.height,r=-1,b=-1;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(pixels[(y*cv.width+x)*4+3]>0){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}if(r>=l){const cropped=document.createElement('canvas');cropped.width=r-l+9;cropped.height=b-t+9;cropped.getContext('2d').drawImage(cv,l,t,r-l+1,b-t+1,4,4,r-l+1,b-t+1);cv.replaceWith(cropped);}}if(!staff)card.lastChild.remove();}
     grid.append(card);makeDraggable(card,item.id);
     if(!staff)continue;
     const row=card.lastChild;
     button(row,'Delete',()=>{if(confirm('Delete this letter permanently?'))change(letters().delete().eq('id',item.id).select('id'))},true);
   }
   if(n)button(pages,'Previous',()=>show(mode,n-1));
   if(count>6)pages.append((n+1)+' / '+Math.ceil(count/6));
   if(count>(n+1)*6)button(pages,'Next',()=>show(mode,n+1));
 }
 async function change(query){
   if(session.hidden)return;
   const {data,error}=await query;
   await show(mode,page);
   if(error||!data?.length)status.textContent='Could not save. Check your access and retry.';
 }
 form.onsubmit=async e=>{
   e.preventDefault();
   if(!open||busy)return;
   const doodle=form.elements.kind.value==='doodle';if(doodle&&!strokes.some(x=>!x.e)){receipt.textContent='Draw something first.';return;}if(JSON.stringify(strokes).length>55000){receipt.textContent='Drawing is too complex. Undo a few strokes.';return;}if(!doodle&&!body.value.trim()){body.setCustomValidity('Write a message first.');body.reportValidity();return}
   const sender=form.elements.signature.value==='named'?nameInput.value.trim():null;if(sender===''){nameInput.reportValidity();return;}
   busy=send.disabled=body.disabled=to.disabled=true;
   receipt.textContent='Sending…';
   try{
     const token=localStorage.artelierPostToken ||= crypto.randomUUID();
     const {error}=await letters().insert({body:doodle?'Doodle':body.value.trim(),artist:to.value||null,token,sender_name:sender,kind:doodle?'doodle':'letter',artwork:strokes.length?strokes:null});
     if(error)throw error;
     form.reset();strokes=[];redo=[];renderInk(pad,strokes);syncKind();syncName();body.oninput();receipt.textContent='Letter sent! It is now on the wall.';
     await show('approved',0);
   }catch(err){
     receipt.textContent=({mail_limit:'Five letters sent this hour. Please try again later.',mail_closed:'The postbox is paused.',artist_unavailable:'Please choose another recipient.'})[err.message]||'Could not send. Check browser storage and connection, then retry.';
   }finally{busy=body.disabled=to.disabled=false;send.disabled=!open}
 };
 new MutationObserver(()=>show('approved')).observe(session,{attributes:true,attributeFilter:['hidden']});
 client.from('artelier_roster').select('id,display_name').eq('published',true).order('position').then(({data})=>{
   for(const a of data||[])to.add(new Option(a.display_name,a.id));
 });
 show();
 if(location.hash==='#letters')root.scrollIntoView();
}

if(client)mountLetters(client,session,dialog);

if(client){
const ex=document.createElement('section');ex.id='exhibition';ex.style.cssText='padding:70px 4%;text-align:center;background:#F9F8F4';ex.innerHTML='<p class="mono">ARTELIER / SELECTED WORKS</p><h2 style="font:clamp(38px,6vw,86px)/1.05 Playfair Display,serif;margin:24px 0 36px">The Exhibition <i>Room.</i></h2><div class="ex-track"></div><p class="ex-count" aria-live="polite"></p><div class="ex-nav"><button type="button" aria-label="Previous artwork">Previous</button> <button type="button" aria-label="Next artwork">Next</button></div><button class="pill pill--sun ex-add" hidden>Manage artworks</button>';
document.querySelector('#letters').before(ex);
const css=document.createElement('style');css.textContent='#exhibition .ex-track{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:clamp(8px,3vw,40px);align-items:start;max-width:1200px;margin:auto;touch-action:pan-y}#exhibition .ex-piece{border:0;background:none;color:inherit;padding:0;cursor:pointer;min-width:0}#exhibition .ex-piece img{width:100%;aspect-ratio:1;object-fit:contain;background:#eeeae0}#exhibition .ex-side{opacity:.75}#exhibition .ex-nav button,.ex-gallery button{border:1px solid #1a1a1a;border-radius:24px;padding:10px 18px;background:#FBE165;color:#1a1a1a;cursor:pointer}#exhibition .ex-add{margin:20px auto}.ex-gallery{width:min(900px,92vw);max-height:90dvh;overflow:auto;background:#F9F8F4;color:#1a1a1a;border:1px solid;padding:24px}.ex-gallery::backdrop{background:#0009}.ex-gallery img{max-width:100%;max-height:65vh;object-fit:contain}.ex-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px}.ex-grid button{border-radius:0;background:transparent;text-align:left;padding:8px}.ex-grid img{width:100%;aspect-ratio:1;object-fit:contain}.ex-gallery label{display:block;margin:10px 0}.ex-gallery input:not([type=checkbox]),.ex-gallery select,.ex-gallery textarea{display:block;width:100%;padding:8px;border:1px solid #888;background:white;color:#111}.ex-gallery button{margin:4px}.artist-card .ex-profile{cursor:pointer;text-decoration:underline;text-underline-offset:4px}';document.head.append(css);
const modal=document.createElement('dialog');modal.className='ex-gallery';document.body.append(modal);
const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=fn;return b};
let works=[],idx=0,seq=0;
const staff=()=>!!active&&editing;
const open=()=>{modal.replaceChildren(btn('Close',()=>modal.close()));if(!modal.open)modal.showModal()};
const image=(url,alt)=>{const im=el('img');if(validImage(url))im.src=url;im.alt=alt||'';im.loading='lazy';return im};
function detail(w){open();modal.append(el('h2',w.title),el('p',(rosterRows.find(a=>a.id===w.artist_id)?.display_name||'Artist')+' · '+w.medium+' '+w.artwork_year));if(w.content_warning){modal.append(el('p','Content warning: '+w.content_warning),btn('Reveal artwork',e=>{e.target.remove();showImages()}))}else showImages();function showImages(){for(const url of w.images){const im=image(url,w.alt_text||w.title);const a=el('a');if(validImage(url)){a.href=url;a.target='_blank';a.rel='noopener noreferrer'}a.append(im);modal.append(a)}}modal.append(el('p',w.description));if(staff())modal.append(btn('Edit artwork',()=>edit(w)))}
function collection(a){open();modal.append(el('h2',a.display_name),el('p',a.muse?'Muse: '+a.muse:''),el('p',a.bio),el('h3','Selected works'));const g=el('div');g.className='ex-grid';for(const w of works.filter(w=>w.artist_id===a.id&&(w.published||staff()))){const b=btn('',()=>detail(w));if(!w.content_warning)b.append(image(w.images[0],w.alt_text||w.title));b.append(el('p',w.title));g.append(b)}if(!g.children.length)g.append(el('p','No works yet.'));modal.append(g);if(staff())modal.append(btn('Add artwork',()=>edit(null,a.id)))}
function balancedShuffle(items){const groups=new Map();for(const w of items){if(!groups.has(w.artist_id))groups.set(w.artist_id,[]);groups.get(w.artist_id).push(w)}for(const g of groups.values())for(let i=g.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[g[i],g[j]]=[g[j],g[i]]}const result=[];let last=null;while(result.length<items.length){let options=[...groups].filter(([id,g])=>g.length&&id!==last);if(!options.length)options=[...groups].filter(([id,g])=>g.length);const max=Math.max(...options.map(([,g])=>g.length));options=options.filter(([,g])=>g.length===max);const [id,g]=options[Math.floor(Math.random()*options.length)];result.push(g.pop());last=id}return result}
let shuffleKey=null,shuffleIds=[];
function draw(){const eligible=works.filter(w=>w.published&&w.featured&&rosterRows.some(a=>a.id===w.artist_id&&a.published));const key=eligible.map(w=>w.id+':'+w.artist_id).sort().join('|');if(key!==shuffleKey){shuffleKey=key;shuffleIds=balancedShuffle(eligible).map(w=>w.id);idx=0}const byId=new Map(eligible.map(w=>[w.id,w]));const f=shuffleIds.map(id=>byId.get(id)).filter(Boolean);idx=f.length?((idx%f.length)+f.length)%f.length:0;const track=ex.querySelector('.ex-track');track.replaceChildren();if(!f.length){const p=el('p','The exhibition awaits its first artwork.');p.style.gridColumn='1/-1';track.append(p)}else for(const offset of [-1,0,1]){if(offset&&f.length<3){track.append(el('div'));continue}const w=f[(idx+offset+f.length)%f.length];const b=btn('',()=>{if(offset){idx+=offset;draw()}else detail(w)});b.className='ex-piece'+(offset?' ex-side':'');if(w.content_warning)b.append(el('p','Content warning · Open to view'));else b.append(image(w.images[0],w.alt_text||w.title));if(!offset)b.append(el('h3',w.title),el('p',rosterRows.find(a=>a.id===w.artist_id)?.display_name||''));track.append(b)}ex.querySelector('.ex-count').textContent=f.length?String(idx+1).padStart(2,'0')+' / '+String(f.length).padStart(2,'0'):'';ex.querySelector('.ex-nav').hidden=f.length<2;ex.querySelector('.ex-add').hidden=!staff()}
async function load(){const n=++seq;let q=client.from('artelier_exhibition').select('*').order('position').order('id');if(!staff())q=q.eq('published',true);const {data,error}=await q;if(n!==seq)return;if(error){ex.querySelector('.ex-count').textContent='Could not load exhibition.';return}works=data||[];draw()}
const nav=ex.querySelectorAll('.ex-nav button');nav[0].onclick=()=>{idx--;draw()};nav[1].onclick=()=>{idx++;draw()};let startX;const track=ex.querySelector('.ex-track');track.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});track.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45){idx+=dx<0?1:-1;draw()}},{passive:true});
function manage(){open();modal.append(el('h2','Manage artworks'),btn('Add artwork',()=>edit()));for(const w of works)modal.append(btn(w.title+(w.published?'':' (Draft)'),()=>edit(w)))}
function edit(w,artistId){if(!staff())return;open();modal.append(el('h2',w?'Edit artwork':'Add artwork'));const f=el('form');f.innerHTML='<label>Artist<select name="artist_id" required></select></label><label>Title<input name="title" required maxlength="200"></label><label>Medium<input name="medium"></label><label>Year<input name="artwork_year"></label><label>Artist statement<textarea name="description"></textarea></label><label>Image description (alt text)<textarea name="alt_text"></textarea></label><label>Content warning<input name="content_warning"></label><label>Upload images (up to 8, 5 MiB each)<input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif"></label><label>Order<input name="position" type="number" value="0"></label><label><input name="featured" type="checkbox"> Featured in exhibition</label><label><input name="published" type="checkbox"> Published</label><p role="status"></p><button type="submit">Save artwork</button>';const v=f.elements;for(const a of rosterRows)v.artist_id.add(new Option(a.display_name,a.id));v.artist_id.value=w?.artist_id||artistId||rosterRows[0]?.id||'';for(const k of ['title','medium','artwork_year','description','alt_text','content_warning','position'])v[k].value=w?.[k]??(k==='position'?0:'');v.featured.checked=w?.featured||false;v.published.checked=w?.published||false;const msg=f.querySelector('[role=status]');f.onsubmit=async e=>{e.preventDefault();const submit=f.querySelector('[type=submit]');submit.disabled=true;try{if(!staff()||!await verify(active))throw Error('Access expired');let images=w?.images||[];const files=[...v.files.files];if(files.length){if(files.length>8)throw Error('Maximum 8 images');for(const file of files)if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)||file.size>5242880)throw Error('Invalid image or exceeds 5 MiB');images=[];const {data}=await client.auth.getUser();for(const file of files){const path=data.user.id+'/'+crypto.randomUUID()+'.'+({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[file.type]);const {error}=await client.storage.from('artelier-site-media').upload(path,file,{contentType:file.type});if(error)throw error;images.push(client.storage.from('artelier-site-media').getPublicUrl(path).data.publicUrl)}}if(!images.length)throw Error('Upload at least one image');const row={images,artist_id:v.artist_id.value,position:Number(v.position.value),featured:v.featured.checked,published:v.published.checked};for(const k of ['title','medium','artwork_year','description','alt_text','content_warning'])row[k]=v[k].value.trim();const q=w?client.from('artelier_exhibition').update(row).eq('id',w.id):client.from('artelier_exhibition').insert(row);const {error}=await q.select('id').single();if(error)throw error;await load();manage()}catch(e){msg.textContent=e.message}finally{submit.disabled=false}};modal.append(f);if(w)modal.append(btn('Delete artwork',async()=>{if(!staff()||!confirm('Delete this artwork?')||!await verify(active))return;const {error}=await client.from('artelier_exhibition').delete().eq('id',w.id).select('id').single();if(error){msg.textContent=error.message;return}await load();manage()}))}
ex.querySelector('.ex-add').onclick=manage;
function bindProfiles(){for(const card of rosterTrack.querySelectorAll('.artist-card')){const a=rosterRows.find(x=>x.id===card.dataset.artistId);if(!a||card.dataset.exBound)continue;card.dataset.exBound='1';card.style.cursor='pointer';card.addEventListener('click',e=>{if(!e.target.closest('button,a'))collection(a)});const b=btn('View artworks',()=>collection(a));b.className='ex-profile';card.querySelector('.artist-body').append(b)}draw()}
new MutationObserver(bindProfiles).observe(rosterTrack,{childList:true});new MutationObserver(()=>{if(!active&&modal.open)modal.close();load()}).observe(session,{attributes:true,attributeFilter:['hidden']});new MutationObserver(load).observe(bar.querySelector('#cms-start'),{attributes:true,attributeFilter:['hidden']});bindProfiles();load();
}
