import {expect,test} from 'vitest';
import * as v from 'valibot';
// oxlint-disable-next-line import/no-nodejs-modules -- Pin the original complete file's wire bytes.
import {createHash} from 'node:crypto';
import {EnemyPlacementsSchema} from '@wildshard/format/populationProjection';
import {platformFileFamily,validatePlatformFile} from '@wildshard/format/platformFileFamilies';
import {registeredJsonSchema} from '@wildshard/sdk/internal/engine/host/formatJsonSchema';
import {encodeCanonicalJson} from '@wildshard/sdk/immutable';
import {loadHeadlessFolder} from '@wildshard/sdk/headless/host/headlessFolder';
import {EnemyPlacementsSchema as originalPlacement} from '../fixtures/driftwoodLegacySections';
import {builtProduct} from '../fixtures/builtProduct';
import fixture from '../fixtures/approved-enemy-placement.json' with {type:'json'};

// HOST-AUDIT HA15 (`unplace`, format 0.119): the file's family and registered name are gone; its enemies stand as the
// registered `actors/creatures` section's camp points and spawns, each at its original place, yaw and kind.
const name='sim/enemy-placement.json',source='@wildshard/format/populationProjection#EnemyPlacementsSchema';
const at=v.tuple([v.number(),v.number(),v.number()]);
const body=v.object({id:v.string(),at,yaw:v.number()});
const creatures=v.object({creatures:v.object({spawns:v.array(v.object({...body.entries,species:v.string()})),
 camps:v.array(v.object({species:v.string(),points:v.array(body)}))})});
const species=v.object({rows:v.object({species:v.array(v.object({id:v.string(),kind:v.string()}))})});
test('approved enemy placement retains the entire original page/native file and exact wire bytes',async()=>{
 const input:unknown=JSON.parse(fixture.body),before=JSON.stringify(input);
 expect(createHash('sha256').update(fixture.body).digest('hex')).toBe(fixture.sha256);
 expect(new TextEncoder().encode(fixture.body)).toHaveLength(8572);
 expect(v.parse(EnemyPlacementsSchema,input)).toEqual(input);
 expect(encodeCanonicalJson(v.parse(originalPlacement,input))).toBe(fixture.body);
 expect(encodeCanonicalJson(v.parse(EnemyPlacementsSchema,input))).toBe(fixture.body);
 expect(registeredJsonSchema(name)).toBeUndefined();
 expect(platformFileFamily(name,source)).toBeUndefined();
 expect(validatePlatformFile(name,source,input)).toBeUndefined();
 const product=await loadHeadlessFolder(builtProduct('driftwood-isle'));
 expect(product.hasFile(name)).toBe(false);
 const kinds=new Map(v.parse(species,product.section('actors/species')).rows.species.map(row=>[row.id,row.kind]));
 const rows=v.parse(creatures,product.section('actors/creatures')).creatures;
 const bodies=[...rows.spawns,...rows.camps.flatMap(camp=>camp.points.map(point=>({...point,species:camp.species})))];
 const enemies=v.parse(EnemyPlacementsSchema,input).native.enemies;
 expect(enemies).toHaveLength(21);
 for(const enemy of enemies){
  const stood=bodies.filter(row=>row.at[0]===enemy.x&&row.at[2]===enemy.z);
  expect(stood,JSON.stringify(enemy)).toHaveLength(1);
  expect(stood[0]?.yaw).toBe(enemy.yaw);
  expect(kinds.get(stood[0]?.species??'')).toBe(enemy.kind);
 }
 expect(JSON.stringify(input)).toBe(before);
},30000);
test('complete enemy placement retains native RNG, population, kind and root refusals',()=>{
 const input=v.parse(EnemyPlacementsSchema,JSON.parse(fixture.body));
 const enemy=input.native.enemies[0];if(enemy===undefined)throw new Error('Missing original native enemy');
 for(const bad of [
  {...input,foreign:true},
  {...input,seed:-1},
  {...input,native:{...input.native,herds:-1}},
  {...input,native:{...input.native,stream:{...input.native.stream,version:2}}},
  {...input,page:{...input.page,phone:{...input.page.phone,kinds:['foreign']}}},
  {...input,page:{...input.page,desktop:{...input.page.desktop,enemies:Array.from({length:65},()=>enemy)}}},
 ]){
  expect(()=>v.parse(originalPlacement,bad)).toThrow();
  expect(()=>v.parse(EnemyPlacementsSchema,bad)).toThrow();
 }
});
