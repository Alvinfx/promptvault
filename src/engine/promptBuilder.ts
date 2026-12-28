import type { AIModel } from '../data/aiModels';
import { taskPlans } from './taskPlans';
import { visualPrompt } from './visualPlans';

export interface PromptInput {
  goal: string;
  categoryId: string;
  subcategory: string;
  modelId: string;
  tone?: string;
  length?: 'short' | 'medium' | 'detailed';
  audience?: string;
  extras?: string;
}
export interface GeneratedPrompt {
  prompt: string;
  model: AIModel;
  categoryId: string;
  subcategory: string;
  goal: string;
  timestamp: number;
}

const roles: Record<string, string> = {
  marketing:'marketing strategist and copywriter', sales:'consultative sales specialist',
  business:'business strategist', content:'editor and content strategist',
  code:'senior software engineer', research:'research analyst',
  'ai-agents':'AI systems architect', education:'instructional designer',
  professional:'professional business writer and HR specialist', creative:'creative writer and editor'
};
const review: Record<string, string> = {
  marketing:'Keep messaging specific to the offer, audience and channel. Substantiate claims; do not invent testimonials, figures or urgency.',
  sales:'Align the response with the actual buyer and stage. Never invent relationships, proof, commitments or deadlines.',
  business:'Make recommendations actionable and tied to evidence. Separate assumptions from facts; explain the decision implications.',
  content:'Write polished, usable content in the intended voice. Verify factual details and preserve sourced quotations accurately.',
  code:'Respect the existing stack and authorized scope. Avoid unnecessary changes or dependencies. Distinguish executed checks from suggested checks.',
  research:'Use reliable sources actually available to you, cite material claims and date time-sensitive evidence. State uncertainty and missing information.',
  'ai-agents':'Define capability and permission limits; never assume access. Require confirmation for consequential actions and verify outcomes.',
  education:'Adapt complexity to the learner. Check explanations, examples and answers for accuracy and accessibility.',
  professional:'Preserve supplied facts, dates, names, qualifications and obligations. Use placeholders for missing details.',
  creative:'Maintain consistent voice, narrative perspective, character and style. Use specific, fresh detail and respect the requested form.'
};
const toneGuide: Record<string, string> = {
  professional:'polished, clear and precise', casual:'conversational and natural',
  academic:'formal, precise and evidence-aware', friendly:'approachable and encouraging',
  direct:'direct and economical', creative:'expressive and original',
  persuasive:'compelling, grounded in credible benefits', technical:'technically precise and suited to the reader'
};
const adapt: { categories:string[]; pattern:RegExp; plans:[string,string,string] }[] = [
  {categories:['code','business'],pattern:/\b(?:e-?commerce|online store|shopping cart|checkout)\b/i,plans:[
    'Account for catalog, cart and checkout only where relevant to the requested scope.',
    'For store functionality in scope, account for product variants, inventory, cart state, checkout validation and order outcomes.',
    'Within the requested scope, trace product selection, variants, cart updates, inventory and checkout/order lifecycle. For implementation, validate prices and inventory server-side, handle payment failures and duplicate submissions, and protect customer data. For strategy, assess fulfillment, acquisition and unit economics instead.']},
  {categories:['code'],pattern:/\b(?:auth|authentication|login|sign.?in|password)\b/i,plans:[
    'Protect credentials and handle unauthorized states.',
    'Specify auth boundaries, session behavior, validation and safe failure states for the requested flow.',
    'Address the relevant authentication threat model, credential handling, authorization checks, session lifecycle, account recovery if in scope, rate limits and failure-state tests. Never log secrets or bypass existing safeguards.']},
  {categories:['marketing','business','content','research'],pattern:/\b(?:seo|search engine|keyword rankings|organic search)\b/i,plans:[
    'Focus on search intent and useful, original information.',
    'Distinguish search intent, content relevance and technical constraints; do not invent ranking or traffic data.',
    'Map the intended search queries to relevant content, user intent and evidence. Where technical SEO is within scope, consider crawlability, indexability, metadata, internal linking and measurement; distinguish observed results from recommendations and avoid ranking guarantees.']},
  {categories:['research','business'],pattern:/\b(?:bitcoin|crypto|stock market|trading|forex)\b/i,plans:[
    'Separate historical evidence from forecasts and avoid unsupported guarantees.',
    'State timeframe, comparison method and data source; account for uncertainty, fees and other relevant limitations.',
    'Define dataset, timeframe and methodology, avoid look-ahead or selection bias, and distinguish historical performance from forecasts. Explain sensitivity, downside, transaction costs where relevant and what would invalidate the finding. Do not invent market data.']},
  {categories:['education','content'],pattern:/\b(?:beginner|novice|first.time)\b/i,plans:[
    'Use plain language and define necessary terminology.',
    'Build from familiar examples toward the requested concept; introduce jargon only when useful.',
    'Sequence prerequisites and concepts in manageable steps, define terms at first use, include a relevant worked example and a way to check the reader’s understanding without assuming prior expertise.']},
  {categories:['ai-agents','code'],pattern:/\b(?:automation|workflow|agent|webhook)\b/i,plans:[
    'Define triggers, authorized actions and successful completion.',
    'Specify input/output boundaries, failure states, retries and evidence of completion.',
    'Trace trigger-to-completion behavior, including typed inputs/outputs, authorized side effects, idempotency, retries, logging and human approval boundaries where relevant. Test normal, duplicate and failure paths.']},
];
const has = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object,key);
const xml = (value: string) => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

function textPrompt(i: PromptInput, model: AIModel): string {
  const depth = i.length==='short'?0:i.length==='medium'?1:2;
  const role=has(roles,i.categoryId)?roles[i.categoryId]:'specialist in the requested task';
  const plan=has(taskPlans,i.subcategory)?taskPlans[i.subcategory][depth]:[
    'Deliver the requested result with essential requirements and a usable format.',
    'Create the requested deliverable with a clear approach, key inputs, relevant details and verification.',
    'Develop the requested deliverable with defined scope, a workable structure, concrete methods, relevant edge cases, evidence and quality checks.'
  ][depth];
  const brief=[i.goal,i.extras].filter(Boolean).join(' ');
  const contextual=adapt.filter(a=>a.categories.includes(i.categoryId)&&a.pattern.test(brief)&&!new RegExp('(?:no|without|avoid|exclude)\\s+(?:a |the |any )?'+a.pattern.source.replace(/\\b/g,''),'i').test(brief)).map(a=>a.plans[depth]).join(' ');
  const requirements=[
    i.audience?.trim()&&'Audience: '+i.audience.trim(),
    i.tone?.trim()&&'Tone: '+(has(toneGuide,i.tone)?toneGuide[i.tone]:i.tone.trim()),
    i.extras?.trim()&&'Additional requirements: '+i.extras.trim()
  ].filter(Boolean).join('\n');
  const quality=has(review,i.categoryId)?review[i.categoryId]:'Stay accurate and relevant. Identify material uncertainty.';
  const modelNote=model.type==='search'?'Use direct, relevant sources; do not manufacture URLs or citations.':
    model.type==='code'?'Inspect accessible project files before editing; maintain existing interfaces and report actual changes and verification.':'';
  const constraints=depth===0?'Honor the brief and explicit constraints over suggested defaults; avoid unsupported claims.':
    (i.categoryId==='creative'?'Treat supplied story constraints as controlling; invent fictional details only within the requested premise.':'Treat the brief and explicit requirements as controlling; do not fabricate missing facts. Distinguish required elements from optional suggestions.')+' '+quality;
  const missing=depth===2?(i.categoryId==='creative'?'Resolve ordinary creative choices within the premise; ask only about ambiguity that would fundamentally change the result.':'If a missing fact materially changes the result, ask a focused question or clearly mark a conditional assumption. Do not delay for minor details.'):'';
  const task=i.goal.trim();
  const sections: [string,string][] = depth===0?[
    ['role','Act as a '+role+'.'],['task',task],['deliverable',i.subcategory+': '+plan],['requirements',requirements],['context',contextual],['constraints',[constraints,modelNote].filter(Boolean).join(' ')]
  ]:depth===1?[
    ['role','You are a '+role+' working on a concrete deliverable.'],['task',task],['requirements',requirements],
    ['work_plan',plan],['context',contextual],['output','Return the actual '+i.subcategory.toLowerCase()+' in a ready-to-use format; give supporting explanation only where useful.'],['constraints',[constraints,modelNote].filter(Boolean).join(' ')]
  ]:[
    ['role','Act as an experienced '+role+' responsible for the quality and usability of the final '+i.subcategory.toLowerCase()+'.'],['task',task],['requirements',requirements],
    ['deliverable_and_method',plan],['domain_considerations',contextual],['validation',[quality,modelNote,missing].filter(Boolean).join(' ')],
    ['output','Deliver the completed requested artifact, with logical sections, concrete examples or implementation detail where relevant, and a final check against the brief. Keep the response proportionate to the actual task and any stated output length.'],['constraints',i.categoryId==='creative'?'Preserve every explicit story and format constraint.':'Explicit requirements override optional suggestions, default counts and formatting. Do not manufacture missing evidence.']
  ];
  if(model.promptStyle==='xml') return sections.filter(([,v])=>v).map(([tag,v])=>'<'+tag+'>\n'+xml(v)+'\n</'+tag+'>').join('\n\n');
  return sections.filter(([,v])=>v).map(([tag,v])=>tag==='role'?v:tag==='task'?'Goal: '+v:
    depth===0?v:tag.replace(/_/g,' ').replace(/^./,c=>c.toUpperCase())+':\n'+v).join('\n\n');
}

export function buildPrompt(input: PromptInput, model: AIModel): GeneratedPrompt {
  const i: PromptInput={...input,length:input.length||'detailed'};
  const prompt=i.categoryId==='image'||i.categoryId==='video'?visualPrompt(i,model):textPrompt(i,model);
  return {prompt,model,categoryId:input.categoryId,subcategory:input.subcategory,goal:input.goal,timestamp:Date.now()};
}
