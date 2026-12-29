import worker from '../src/worker.js';
import assert from 'node:assert/strict';
import {posRoleFor,ownerGate} from '../src/pos-roles.js';
import {createHash} from 'node:crypto';
const session={credential_hash:createHash('sha256').update('test').digest('hex'),session_status:'active',principal_status:'active',role:'writer',pos_role:'empleado',device_id:'demo'};
const DB={prepare(sql){return {bind(){return this},async first(){return sql.includes('auth_sessions')?session:sql.includes('pos_device_roles')?{pos_role:session.pos_role,label:'Caja'}:null}}}};
const me=()=>worker.fetch(new Request('https://example.org/auth/me',{headers:{Authorization:'Bearer test'}}),{DB});
for(const role of ['empleado','owner']){
 session.pos_role=role;
 const data=await (await me()).json();
 assert.equal(data.pos_role,'owner',JSON.stringify(data));
 assert.equal(data.device_id,'demo');
 assert.equal(await posRoleFor(DB,'demo'),'owner');
 assert.equal(await ownerGate(null,{}, {principalId:'demo'},'product.update',null,DB),null);
}
session.pos_role='empleado';
for(const field of ['session_status','principal_status','role']){
 const old=session[field];session[field]='revoked';assert.equal((await me()).status,403);session[field]=old;
}
session.credential_hash='invalid';
assert.equal((await me()).status,401);
