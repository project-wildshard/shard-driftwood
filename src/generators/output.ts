import { driftwoodPlacementPages } from './placementPages';
import { questPageCompositionRows, coverCompositionRows, questHintRows as parseQuestHintRows, questServiceRows as parseQuestServiceActions, questPageInteractionRows as parseQuestPageInteractions, achievementCounterRows as parseAchievementCounterData } from '@wildshard/sdk/rows';
import { driftwoodFixedModelOutput } from './fixedModels';
import { driftwoodSceneModelOutput } from './sceneModelProgram';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { driftwoodIslandProtoOutput } from './islandProtoProgram';
import { driftwoodPhoneRockOutput } from './rockPhoneProgram';
import { driftwoodPageFileOutput } from './pageFiles';
import { driftwoodCatalogueFeatures } from './catalogueEconomy';
import { driftwoodWorldStages } from './worldAssembly';
import { haPort } from './haPorts';
import { FLOCK_IO_BYTES, FLOCK_PAGES, driftwoodFlockModule, flockViewRows, withFishStage } from './flockViews';
import { driftwoodWorldUpdates } from './worldUpdates';
import { GULL_DRAW } from './gullDraw';
import { FISH_DRAW } from './fishDraw';
import pageComposition from '../data/questPageComposition.json' with { type: 'json' };
import { driftwoodQuestContinuation } from './lootBag';
import { driftwoodQuestWorld } from './questWorld';
import questFrames from '../data/questFrames.json' with { type: 'json' };
import questEvents from '../data/questEvents.json' with { type: 'json' };
import questDeaths from '../data/questDeaths.json' with { type: 'json' };
import mixedPopulation from '../data/mixedPopulation.json' with { type: 'json' };
import { driftwoodJsonBlob as nameBlob } from './namedSchemas';
import { driftwoodPhysicsFloor, driftwoodPhysicsSources, driftwoodPhysicsOwnedSources, driftwoodProofLateRoots } from './physics';
import { WAKE_ENCOUNTER } from './wakeEncounter';
import { EXPLORER_CATALOGUE } from './explorerCatalogue';
import authoredSpots from '../data/spotsRows.json' with { type: 'json' };
import { CHAPTER_DIRECTOR } from './chapterDirector';
import { PAGE_LIFE } from './pageLife';
import coverComposition from '../data/coverComposition.json' with { type: 'json' };
import { worldSceneRecipe as parseWorldScene } from '@wildshard/sdk/worldScenes';
import { driftwoodPierScenes } from './pierScenesBank';
import { driftwoodFoliageSceneOutput } from './foliageScenesBank';
import { FIGURE_CATALOGUE } from './figureCatalogue';
import { driftwoodQuestFigures } from './questFigures';
import { driftwoodBridgeSway } from './bridgeSway';
import { scriptV2Revisions } from '@wildshard/sdk/decisionScripts';
import { driftwoodMoverOwners, withMoverViews } from './moverOwners';
import { driftwoodKitFigureCards } from './kitFigureCards';
import { QUEST_SERVICES } from './questServiceEffects';
import { TOON_LOOK, TOON_SECTION } from './toonPresentation'; // HA7 (switch `looks`): no look/toon with the look rows
import { returnModuleOptions, returnProjectionRow } from './returnProgram';
import { DRIFTWOOD_DIRECTOR_PAGES, driftwoodGuestFiles, driftwoodGuestRows, type DriftwoodGuestRows } from './guestPrograms';
import { numericContract } from '@wildshard/format/numericFrameV2';
import ecology from '../data/ecology.json' with { type: 'json' };
import { DECLARED_SEA } from './sea';
import { siteCatalogue } from './siteCatalogue';
import wreckScene from '../data/wreckScene.json' with { type: 'json' };
import trailScene from '../data/trailScene.json' with { type: 'json' };
import clientPlan from '../data/clientPlan.json' with { type: 'json' };
import { driftwoodBakedCove } from './bakedCove';
import type { DriftwoodIslandFacts } from './islandFacts';
import buildingLife from '../data/buildingLife.json' with { type: 'json' };
import coveScene from '../data/coveScene.json' with { type: 'json' };
import { worldScenes } from './worldScenes';
import { driftwoodSceneBankOutput, driftwoodSceneBanksCached, type DriftwoodSceneBanks } from './sceneBanks';
import cascadeScene from '../data/cascadeScene.json' with { type: 'json' };
import { driftwoodHeldArms } from './heldArms';
import type { DriftwoodFixedLayouts } from './fixedLayouts';
import questHints from '../data/questHints.json' with { type: 'json' };
import fixedInventory from '../data/fixedGeometry.json' with { type: 'json' };
import strings from '../data/strings.json' with { type: 'json' };
import directorData from '../data/director.json' with { type: 'json' };
import directorStages from '../data/finaleStages.json' with { type: 'json' };
import { MONKEY_CLIPS as monkeyClips } from './monkeyClips';
import { TRADER_STALL as traderStall } from './questShop';
import { PAGE_STORY } from './pageStory';
import { BARREL_DECISION, BARREL_BODIES } from './barrelDecision';
import { CAPTAIN_DECISION, CAPTAIN_MOVES, CAPTAIN_STRIKES, CAPTAIN_TARGETS } from './captainDecision';
import { driftwoodPosts } from './declaredCaptain';
import { completionRows, placeSetRows } from './completion';
import { TRADER_PAGE } from './traderPage';
import { DRIFTWOOD_PLACES, GUIDE } from './discovery';
import { DRIFTWOOD_INTERACT, SEA_GLASS_COUNT, SHARD_FLAGS } from './interactables';
import { DRIFTWOOD_MODES } from './modes';
import { captureDriftwoodMovers } from './movers';

import { emitPlatformSections, type PlatformSectionName as PlatformDataSectionName } from '@wildshard/sdk/platformSections';
import {FixedGeometryGroupsSchema} from './sections';
import { emitNamedBlobs, nameBlob as nameGuestBlob, type NamedBlob, type ServerBlob } from '@wildshard/sdk/blobs';
import { driftwoodQuestServer, driftwoodServerFiles, driftwoodServerWorld } from './nativeServer';
import { encodeCanonicalJson, hashImmutableBytes } from '@wildshard/format/immutable';
import { DRIFTWOOD_FEAT_COUNTERS } from './questInventory';
import { enemyPlacements } from './enemyPlacement';
import { parseSectionValue } from '@wildshard/sdk/sections';
import { registeredJsonSchema } from '@wildshard/sdk/formatJsonSchema';
import { DRIFTWOOD_OUTPUT } from './assets';
import { DRIFTWOOD_CLIENT_SECTIONS, driftwoodOceanWaterRow } from './clientSections';
import { driftwoodMap } from './mapProgram';
import { driftwoodGroundDeclaration } from './groundDeclaration';
import { driftwoodNavigation } from './navigation';
import { driftwoodBootProgram } from './bootProgram';
import swords from '../data/nativeSwords.json' with { type: 'json' };
import { BOOK_FILES, namedFigureFiles } from './bookFiles';
import { SCENE_FILES, sceneBaked, sceneBinding } from './sceneFiles';


const placed = enemyPlacements();

/** CLI-only: runtime config imports cannot reach section emission or Node services. */
const counterRows = { ...DRIFTWOOD_FEAT_COUNTERS, feats: DRIFTWOOD_FEAT_COUNTERS.feats.map(row => Object.fromEntries(Object.entries(row).filter(([key]) => ['id', 'count', 'kind', 'event', 'variant'].includes(key)))) };
const sceneBytes = (value: unknown): Uint8Array => new TextEncoder().encode(encodeCanonicalJson(parseWorldScene(value)));
const SCRIPT_V2_REVISIONS = scriptV2Revisions();
const BRIDGE_SWAY_SCRIPT = { abi: 2 as const, lane: 'view' as const, pages: 1, ioBytes: 4096,
  compilerRevision: SCRIPT_V2_REVISIONS.compiler, admissionRevision: SCRIPT_V2_REVISIONS.admission };

// HOST-AUDIT HA16 (switch `views`): the flocks move in the shard's own view module, so page life and its fish draw go
const VIEWS = haPort('views'), PAGE_LIFE_FILES: ReadonlySet<string> = new Set(VIEWS ? ['actors/page-life.json', 'look/fish-draw.json'] : []);
const FLOCK_SCRIPT = { abi: 2 as const, lane: 'view' as const, pages: FLOCK_PAGES, ioBytes: FLOCK_IO_BYTES,
  compilerRevision: SCRIPT_V2_REVISIONS.compiler, admissionRevision: SCRIPT_V2_REVISIONS.admission };
/** The plan's rows with page life's flocks off: no `world.ambient-life`, and the quest page names no ambient flock. */
function viewPlanFeatures(all: readonly Record<string, unknown>[]): Record<string, unknown>[] {
  // HOST-AUDIT S52 (switch `debug`): the deprecated `debug.expose` row goes
  const features = haPort('debug') ? all.filter(row => row['kind'] !== 'debug.expose') : all;
  if (!VIEWS) return [...features];
  return features.filter(row => row['kind'] !== 'world.ambient-life').map(row => {
    if (row['kind'] !== 'quest.world') return row;
    const { ambient: _ambient, ...rest } = row; return rest;
  });
}
const placements = emitNamedBlobs([nameBlob('actors/page-life.json', 'json', new TextEncoder().encode(encodeCanonicalJson(PAGE_LIFE))),

  nameBlob(SCENE_FILES.cover, 'json', new TextEncoder().encode(JSON.stringify(coverCompositionRows(coverComposition)))),

  nameBlob('scenes/zipline.json', 'json', sceneBytes(driftwoodPierScenes().zipScene)),
  nameBlob('scenes/moorings.json', 'json', sceneBytes({ scene: { version: 1, root: 'root', nodes: [{ kind: 'group', id: 'root', children: ['lines'] }, { kind: 'mesh', id: 'lines', geometry: 'lines', material: 'still', missing: 'empty', castShadow: true }], materials: [{ kind: 'port', id: 'still', source: 'still' }] }, imports: [] })),
  ...['palms', 'hibiscus', 'reef', 'logs'].map(kind => nameBlob(`scenes/${kind}.json`, 'json', sceneBytes({ scene: { version: 1, root: 'root', nodes: [{ kind: 'group', id: 'root', children: ['mesh'] }, { kind: 'mesh', id: 'mesh', name: kind === 'reef' ? 'seabed' : kind === 'logs' ? 'ground-cover-driftwood' : kind, geometry: 'plant', material: 'plant', missing: 'empty', castShadow: kind !== 'reef', receiveShadow: true }], materials: [{ kind: 'port', id: 'plant', source: 'plant' }] }, imports: [] }))),


  nameBlob(BOOK_FILES.catalogue, 'json', new TextEncoder().encode(encodeCanonicalJson(FIGURE_CATALOGUE))),
  nameBlob(SCENE_FILES.buildingLife, 'json', new TextEncoder().encode(encodeCanonicalJson(buildingLife))),
  nameBlob('scenes/wreck.json', 'json', new TextEncoder().encode(encodeCanonicalJson(wreckScene))),
  nameBlob('scenes/trail.json', 'json', new TextEncoder().encode(encodeCanonicalJson(trailScene))),
  nameBlob('scenes/cove.json', 'json', new TextEncoder().encode(encodeCanonicalJson(coveScene))),
  nameBlob('scenes/cascade.json', 'json', new TextEncoder().encode(encodeCanonicalJson(cascadeScene))),
  nameBlob(BOOK_FILES.groups, 'json', new TextEncoder().encode(encodeCanonicalJson(parseSectionValue(FixedGeometryGroupsSchema, fixedInventory.groups)))),
  nameGuestBlob('quests/interaction-source.json', 'json', new TextEncoder().encode(encodeCanonicalJson({ constants: { interact: DRIFTWOOD_INTERACT, interactSpots: authoredSpots.rows } })), { jsonSchema: registeredJsonSchema('quests/interaction-source.json') }),
  nameBlob('quests/chapter-director.json', 'json', new TextEncoder().encode(encodeCanonicalJson(CHAPTER_DIRECTOR))),
  ...(haPort('unwake') ? [] : [nameBlob('quests/wake-boss.json', 'json', new TextEncoder().encode(encodeCanonicalJson(WAKE_ENCOUNTER)))]),
  nameBlob('look/gull-draw.json', 'json', new TextEncoder().encode(encodeCanonicalJson(GULL_DRAW))),
  nameBlob('look/fish-draw.json', 'json', new TextEncoder().encode(encodeCanonicalJson(FISH_DRAW))),
  nameBlob('quests/stall.json', 'json', new TextEncoder().encode(encodeCanonicalJson(traderStall))),
  nameBlob(BOOK_FILES.cards, 'json', new TextEncoder().encode(encodeCanonicalJson(driftwoodKitFigureCards()))),
  nameBlob('quests/trader.json', 'json', new TextEncoder().encode(encodeCanonicalJson(parseQuestPageInteractions(TRADER_PAGE)))),
  nameBlob('quests/hints.json', 'json', new TextEncoder().encode(encodeCanonicalJson(parseQuestHintRows(questHints)))),
  nameBlob('quests/services.json', 'json', new TextEncoder().encode(encodeCanonicalJson(parseQuestServiceActions(QUEST_SERVICES)))),
  nameBlob('quests/story.json', 'json', new TextEncoder().encode(encodeCanonicalJson(PAGE_STORY))),
  nameBlob('quests/achievements.json', 'json', new TextEncoder().encode(encodeCanonicalJson(parseAchievementCounterData(counterRows)))),nameBlob('quests/discovery.json', 'json', new TextEncoder().encode(encodeCanonicalJson({ places: DRIFTWOOD_PLACES, ...(haPort('gulls') ? {} : { guide: GUIDE }), glassCount: SEA_GLASS_COUNT, shardFlags: SHARD_FLAGS }))),
  ...(haPort('unplace') ? [] : [nameBlob('sim/enemy-placement.json', 'json', new TextEncoder().encode(encodeCanonicalJson(placed)))]),
  ].filter(row => !PAGE_LIFE_FILES.has(row.file.name ?? '')));
/** HOST-AUDIT HA19: the quest page's rows with the Wave 3 switches. `panel`: the page runs the chapter director itself
 *  (`files.director`) and reads no wake file (the fight's `ui` panel draws the bar and says its moments); `gulls`: the
 *  gull guide is the quest table's place guide, so the page names no guide system or height. */
function haPagePorts(rows: typeof pageComposition): Record<string, unknown> {
  const { encounter: _encounter, ...files } = rows.files, { guide: _guide, ...systems } = rows.systems, { guideHeight: _height, ...rest } = rows;
  return { ...(haPort('gulls') ? { ...rest, systems } : rows), ...(haPort('panel') ? { files: { ...files, director: 'quests/chapter-director.json' } } : {}) };
}
function questComposition(layouts: DriftwoodFixedLayouts) {
  return nameBlob('quests/page-composition.json', 'json', new TextEncoder().encode(encodeCanonicalJson(questPageCompositionRows({ ...haPagePorts(pageComposition), frames: questFrames, events: questEvents, deaths: questDeaths.page, entryResources: { world: driftwoodQuestWorld(layouts), figures: driftwoodQuestFigures(), continuation: driftwoodQuestContinuation() } }))));
}
/** The JSON files that write the return program (WASM-HOST H13: each carries its v2 projection). */
export function returnComposition(guests: DriftwoodGuestRows): NamedBlob[] {
  return [nameBlob('sim/returns.json', 'json', new TextEncoder().encode(encodeCanonicalJson({ ...ecology, program: guests.returnProgram, water: DECLARED_SEA.level, fixed: ['sailor'], step: 'shard.driftwood-isle.installEcology' }))),
    nameBlob('poses/monkey.json', 'json', new TextEncoder().encode(encodeCanonicalJson({ clips: monkeyClips, program: guests.returnProgram, perch: mixedPopulation.perch })))];
}
function directorComposition(guests: DriftwoodGuestRows) {
  return nameBlob('directors/main.json', 'json', new TextEncoder().encode(encodeCanonicalJson({ declaration: directorData, module: { module: guests.director.module, bytes: '', file: 'behaviour/director.wasm' }, stages: directorStages, bindings: null, seed: 357 })));
}
function guestModuleFiles(files: ReadonlyMap<string, Uint8Array>, guests: DriftwoodGuestRows) {
  const returns = files.get(guests.returns.compiled.source), bridge = files.get(guests.bridge.compiled.source), director = files.get(`assets/${guests.director.module}`);
  if (returns === undefined || bridge === undefined || director === undefined) throw new Error('Missing owned guest executable');
  return emitNamedBlobs([nameGuestBlob('behaviour/driftwood.returns.wasm', 'wasm', returns, returnModuleOptions(guests.returnProgram)),
    nameGuestBlob('views/bridge-sway.wasm', 'wasm', bridge, { critical: true, script: BRIDGE_SWAY_SCRIPT }),
    nameGuestBlob('behaviour/director.wasm', 'wasm', director, { script: numericContract(DRIFTWOOD_DIRECTOR_PAGES) })]);
}
/** WASM-HOST H13: the finale director's ABI v2 numeric contract, declared in `sim/modules` as pastel-plain's behaviour is. */
function directorModuleRow(hash: string) {
  return { id: 'driftwood.finale', module: `blobs/wasm/${hash}.wasm`, side: 'sim' as const, ...numericContract(DRIFTWOOD_DIRECTOR_PAGES) };
}
/** The platform sections in their declared order; `world/scenes` joins once the scene banks are built (prepareOutput). */
function platformRows(scenes: ReturnType<typeof worldScenes> | undefined, layouts?: DriftwoodFixedLayouts, facts?: DriftwoodIslandFacts, guests?: DriftwoodGuestRows, flockHash?: string): Map<PlatformDataSectionName, unknown> {
  const baked = sceneBaked(facts === undefined ? [] : [driftwoodBakedCove(facts)], scenes);
  const bound = sceneBinding(clientPlan.features, { kind: 'world.sets', rows: placeSetRows() });
  return new Map<PlatformDataSectionName, unknown>([...DRIFTWOOD_CLIENT_SECTIONS.map(({name,value}) => [name as PlatformDataSectionName /* `names` on: format 0.117's generic sections */,value] as const), ['explore/catalogue', EXPLORER_CATALOGUE], ...(haPort('swept') ? [] : [['held/melee', swords] as const]), ['server/quest', driftwoodQuestServer()], ['server/world', driftwoodServerWorld()], ...(TOON_SECTION ? [['look/toon', TOON_LOOK] as const] : []), ...(guests === undefined ? [] : [['view/modules', [{ id: 'driftwood.bridge-sway', module: `blobs/wasm/${guests.bridge.compiled.hash}.wasm`, side: 'view', ...BRIDGE_SWAY_SCRIPT }, ...(flockHash === undefined ? [] : [{ id: 'driftwood.flocks', module: `blobs/wasm/${flockHash}.wasm`, side: 'view', ...FLOCK_SCRIPT }])]] as const]), ['client/plan', { ...clientPlan, features: [...driftwoodCatalogueFeatures(viewPlanFeatures(namedFigureFiles(bound.features))), ...(layouts === undefined ? [] : [{kind:'world.assembly',library:'driftwood.island',catalogue:BOOK_FILES.models,farStandIn:true,rows:VIEWS ? withFishStage(driftwoodWorldStages(layouts)) : driftwoodWorldStages(layouts)}]), { kind: 'world.updates', rows: driftwoodWorldUpdates() }, { kind: 'view.program', id: 'bridge-sway', rows: driftwoodBridgeSway(), module: 'views/bridge-sway.wasm' }, ...(flockHash === undefined ? [] : [{ kind: 'view.program', id: 'flocks', rows: flockViewRows(), module: 'views/flocks.wasm' }]), ...(haPort('movers') ? [] : [{ kind: 'world.movers', ...driftwoodMoverOwners() }]), ...baked.plan, ...(layouts === undefined ? [] : [{ kind: 'world.water', rows: [driftwoodOceanWaterRow(layouts)] }]), bound.sets] }], ...(baked.scenes === undefined ? [] : [['world/scenes', baked.scenes] as const]), ...(layouts === undefined ? [] : [['held/arms', driftwoodHeldArms(layouts.wreck)] as const]), ['ui/strings', strings], ['ui/completion', completionRows()], ...(guests === undefined ? [] : [['actors/return-scripts', [returnProjectionRow(guests.returnProgram)]] as const, ['sim/modules', [directorModuleRow(guests.director.module)]] as const]), ['sim/scripts', [...CAPTAIN_DECISION, ...BARREL_DECISION]], ['sim/bodies', BARREL_BODIES], ['actors/moves', CAPTAIN_MOVES], ['actors/strikes', CAPTAIN_STRIKES], ['world/targets',CAPTAIN_TARGETS], ...(haPort('posts') ? [['world/waypoints', driftwoodPosts()] as const] : [])]);
}
export const output: { blobs: { name: string; kind: string; source: string; }[]; platform: ReturnType<typeof emitPlatformSections>; namedFiles: readonly { path: string; kind: "audio" | "glb" | "ktx2" | "json" | "wasm" | "image" | "tile" | "bin"; name?: string; commons?: true; jsonSchema?: Record<string, unknown>; critical: boolean; hash: string; compressed: number; decoded: number; gpu: number; triangles: number; draws: number; dependencies: ReturnType<typeof emitNamedBlobs>["files"][number]["dependencies"]; }[]; assets: ReadonlyMap<string, Uint8Array>; } = { ...DRIFTWOOD_OUTPUT, blobs: [...DRIFTWOOD_OUTPUT.blobs, ...driftwoodPhysicsSources()], platform: emitPlatformSections(platformRows(undefined)), namedFiles: placements.files, assets: placements.assets };

/** Complete layout-dependent rows from the owned fixed facts, before binary banks join. */
export function driftwoodOutputRows(layouts: DriftwoodFixedLayouts, facts: DriftwoodIslandFacts, guests: DriftwoodGuestRows): typeof output {
  const questFiles = emitNamedBlobs([questComposition(layouts), ...driftwoodPlacementPages(layouts).files]);
  const directorFiles = emitNamedBlobs([directorComposition(guests), ...returnComposition(guests)]);
  const placedFiles = [...output.namedFiles, ...directorFiles.files].sort((a, b) => (a.name ?? '') < (b.name ?? '') ? -1 : (a.name ?? '') > (b.name ?? '') ? 1 : 0);
  const placedAssets = new Map([...output.assets, ...directorFiles.assets].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  return { ...output, platform: emitPlatformSections(platformRows(undefined, layouts, facts, guests)),
    namedFiles: [...questFiles.files, ...placedFiles], assets: new Map([...questFiles.assets, ...placedAssets]) };
}

/** Root-mapped platform data is admitted before the canonical output writer. */
const MOVERS = captureDriftwoodMovers();
export const sections: { 'world/movers': { movers: ReturnType<typeof captureDriftwoodMovers> }; 'state/modes': { modes: typeof DRIFTWOOD_MODES } } = { 'world/movers': { movers: haPort('movers') ? withMoverViews(MOVERS) : MOVERS }, 'state/modes': { modes: DRIFTWOOD_MODES } };


/** The scene banks' own named JSON: the rock scene and the site catalogue. */
export function driftwoodCatalogueFiles(banks: DriftwoodSceneBanks): ReturnType<typeof emitNamedBlobs> {
  return emitNamedBlobs([nameBlob('scenes/rocks.json', 'json', new TextEncoder().encode(encodeCanonicalJson(banks.rocks.scene))),
    nameBlob(BOOK_FILES.models, 'json', new TextEncoder().encode(encodeCanonicalJson(siteCatalogue(banks))))]);
}

/** Prototype geometry and the cove's and sea's page files (I8) belong to the owned-byte cache, never a generated asset
 *  under src. */
export async function prepareOutput(ctx: Pick<ProjectGenerationContext, 'cached' | 'inputFiles' | 'compileNumericScript' | 'compileScriptV2' | 'compileDecisionRows' | 'compileReturnProjection'>): Promise<typeof output & { late: { hash: string }[]; server: ServerBlob[] }> {
  const banks = await driftwoodSceneBanksCached(ctx), bankFiles = await driftwoodSceneBankOutput(banks), foliageFiles = await driftwoodFoliageSceneOutput(ctx);
  const guestFiles = await driftwoodGuestFiles(ctx), guests = driftwoodGuestRows(guestFiles), guestModules = guestModuleFiles(guestFiles, guests);
  // HOST-AUDIT HA16 (switch `views`): the flocks' view module
  const flockBytes = VIEWS ? await driftwoodFlockModule(ctx) : undefined;
  const flocks = emitNamedBlobs(flockBytes === undefined ? [] : [nameGuestBlob('views/flocks.wasm', 'wasm', flockBytes, { critical: true, script: FLOCK_SCRIPT })]);
  const flockHash = flockBytes === undefined ? undefined : hashImmutableBytes(flockBytes);
  const floor = emitNamedBlobs([driftwoodPhysicsFloor()]);
  const hulls = await driftwoodPhysicsOwnedSources(ctx), hullNames = new Set(hulls.files.map(row => row.name));
  const rows = driftwoodOutputRows(banks.layouts, banks.facts, guests);
  const catalogue = driftwoodCatalogueFiles(banks);
  const fixed = await driftwoodFixedModelOutput(ctx), protos = await driftwoodIslandProtoOutput(ctx), pages = await driftwoodPageFileOutput(ctx), phoneRocks = await driftwoodPhoneRockOutput(banks.rocks.glbs), scenes = await driftwoodSceneModelOutput(ctx);
  return { ...rows, server: driftwoodServerFiles(), platform: emitPlatformSections(platformRows(worldScenes(banks), banks.layouts, banks.facts, guests, flockHash)),
    blobs: rows.blobs.filter(row => !hullNames.has(row.name)), late: driftwoodProofLateRoots([...rows.namedFiles, ...floor.files, ...hulls.files]),
    namedFiles: [...rows.namedFiles, ...floor.files, ...hulls.files, ...guestModules.files, ...flocks.files, ...catalogue.files, ...protos.files, ...pages.files, ...phoneRocks.files, ...fixed.files, ...scenes.files, ...bankFiles.files, ...foliageFiles.files],
    assets: new Map([...rows.assets, ...floor.assets, ...hulls.assets, ...guestModules.assets, ...flocks.assets, ...catalogue.assets, ...protos.assets, ...pages.assets, ...phoneRocks.assets, ...fixed.assets, ...scenes.assets, ...bankFiles.assets, ...foliageFiles.assets]) };
}

/** GR7: the map lattice (the source-owned map: the SDK publishes it as `ui/images/map` and the public alias). */
export async function prepareMap(ctx: Pick<ProjectGenerationContext, 'cached'>): Promise<{ pixels: Uint8Array; name: string }> {
  return { pixels: await driftwoodMap(ctx), name: 'ui/images/map' };
}

/** Bounded discovery data from defining source producers, admitted by the SDK. */
export async function prepareDiscovery(ctx: ProjectGenerationContext): Promise<{ 'ground.rows': ReturnType<typeof driftwoodGroundDeclaration>; navigation: Awaited<ReturnType<typeof driftwoodNavigation>> } & ReturnType<typeof driftwoodBootProgram>> {
  return { 'ground.rows': driftwoodGroundDeclaration(), navigation: await driftwoodNavigation(ctx), ...driftwoodBootProgram(ctx) };
}
