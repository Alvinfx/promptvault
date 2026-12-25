import { AIModel } from '../data/aiModels';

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

// Tone presets
const toneInstructions: Record<string, string> = {
  professional: 'Use a professional, polished tone. Be clear and authoritative.',
  casual: 'Use a conversational, approachable tone. Write like you are talking to a friend.',
  academic: 'Use a formal, scholarly tone with precise language and citations where relevant.',
  friendly: 'Use a warm, encouraging tone that is easy to follow.',
  direct: 'Be concise and straight to the point. No fluff.',
  creative: 'Use vivid, engaging language. Be imaginative and original.',
  persuasive: 'Use compelling, convincing language. Focus on benefits and outcomes.',
  technical: 'Use precise, technical language appropriate for domain experts.',
};

// Length guidance
const lengthInstructions: Record<string, string> = {
  short: 'Keep the response concise and focused. Aim for the essential points only.',
  medium: 'Provide a balanced response with enough detail to be useful without being overwhelming.',
  detailed: 'Provide a comprehensive, in-depth response covering all relevant aspects.',
};

// Category-specific prompt structures
const categoryStructures: Record<string, (input: PromptInput) => string> = {
  marketing: buildMarketingPrompt,
  sales: buildSalesPrompt,
  business: buildBusinessPrompt,
  content: buildContentPrompt,
  code: buildCodePrompt,
  research: buildResearchPrompt,
  image: buildImagePrompt,
  video: buildVideoPrompt,
  'ai-agents': buildAgentPrompt,
  education: buildEducationPrompt,
  professional: buildProfessionalPrompt,
  creative: buildCreativePrompt,
};

export function buildPrompt(input: PromptInput, model: AIModel): GeneratedPrompt {
  const builder = categoryStructures[input.categoryId];
  let rawPrompt: string;

  if (builder) {
    rawPrompt = builder(input);
  } else {
    rawPrompt = buildGenericPrompt(input);
  }

  // Apply model-specific formatting
  const formattedPrompt = formatForModel(rawPrompt, model, input);

  return {
    prompt: formattedPrompt,
    model,
    categoryId: input.categoryId,
    subcategory: input.subcategory,
    goal: input.goal,
    timestamp: Date.now(),
  };
}

// ─── Model-specific formatting ───────────────────────────────────────────

function formatForModel(prompt: string, model: AIModel, input: PromptInput): string {
  switch (model.promptStyle) {
    case 'xml':
      return formatXML(prompt, input);
    case 'image':
      return prompt; // Image prompts have their own structure
    case 'video':
      return prompt; // Video prompts have their own structure
    case 'code':
      return formatCode(prompt, input);
    default:
      return prompt;
  }
}

function formatXML(rawPrompt: string, input: PromptInput): string {
  // Parse the raw prompt into XML-tagged sections for Claude
  const sections = rawPrompt.split('\n\n');
  const role = sections[0] || '';
  const body = sections.slice(1).join('\n\n');

  return `<role>
${role.replace(/^(Role|Act as|You are):?\s*/i, '')}
</role>

<task>
${input.goal}
</task>

<context>
${body}
</context>

<output_format>
Provide a structured, well-organized response. Use headers and sections where appropriate.
${input.length ? lengthInstructions[input.length] : ''}
</output_format>

<constraints>
- Stay focused on the specific task described
- Be accurate and cite sources when making factual claims
- Acknowledge limitations or areas of uncertainty
- ${input.tone ? toneInstructions[input.tone] : 'Use a clear, helpful tone'}
</constraints>`;
}

function formatCode(rawPrompt: string, _input: PromptInput): string {
  return rawPrompt + `

IMPORTANT:
- Write clean, production-ready code
- Include comments explaining non-obvious logic
- Follow the language's conventions and best practices
- Handle edge cases and errors gracefully`;
}

// ─── Category builders ───────────────────────────────────────────────────

function buildMarketingPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, audience, length, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Ad Copy': `Write compelling ad copy for: ${goal}

Structure your response as:
1. HEADLINE OPTIONS (3-5 options, under 10 words each)
2. PRIMARY COPY (the main ad body)
3. CALL TO ACTION (3 options, action-oriented)
4. SUPPORTING COPY (secondary messaging)

For each headline, explain why it works.`,

    'Landing Page': `Write landing page copy for: ${goal}

Structure your response as:
1. HERO SECTION - Headline, subheadline, and CTA button text
2. PROBLEM STATEMENT - What pain point does this solve?
3. SOLUTION - How does this product/service solve it?
4. KEY BENEFITS (3-5 benefits with supporting details)
5. SOCIAL PROOF - Suggested testimonial angles and trust signals
6. FAQ SECTION (5 common questions with answers)
7. FINAL CTA - Closing pitch and button text`,

    'Email Campaign': `Create an email campaign for: ${goal}

Structure each email as:
- Subject line (3 options per email, under 50 characters)
- Preview text
- Email body (under 200 words)
- CTA

Create a 3-email sequence:
EMAIL 1 (Day 1): Introduction and hook
EMAIL 2 (Day 3): Value and proof
EMAIL 3 (Day 7): Urgency and final push`,

    'SEO Content': `Create SEO-optimized content for: ${goal}

Structure your response as:
1. TARGET KEYWORDS (primary + 5-10 secondary keywords)
2. TITLE TAG (under 60 characters, include primary keyword)
3. META DESCRIPTION (under 160 characters)
4. CONTENT OUTLINE with H2 and H3 headers
5. INTRODUCTION (hook + keyword inclusion)
6. BODY SECTIONS (each addressing a search intent)
7. CONCLUSION with CTA
8. INTERNAL LINKING SUGGESTIONS`,

    'Social Media Post': `Create social media content for: ${goal}

For each platform, provide:

TWITTER/X:
- 3 tweet options (under 280 characters each)
- Suggested hashtags

LINKEDIN:
- Full post (150-300 words)
- Hook line that stops the scroll
- CTA

INSTAGRAM:
- Caption (with line breaks for readability)
- 20 relevant hashtags
- Suggested image/carousel concept`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create ${subcategory.toLowerCase()} content for: ${goal}

Provide:
1. Multiple headline/title options
2. The main content body
3. A clear call to action
4. Suggestions for improvement and testing`;

  let prompt = `Act as an expert marketing strategist and copywriter.

${baseInstruction}`;

  if (audience) prompt += `\n\nTarget Audience: ${audience}`;
  if (tone) prompt += `\n\nTone: ${toneInstructions[tone]}`;
  if (length) prompt += `\n\n${lengthInstructions[length]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}

function buildSalesPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, audience, length, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Cold Email': `Write a cold sales email for: ${goal}

Structure:
1. SUBJECT LINES (3 options, under 50 characters)
2. OPENING (personalized hook, 1-2 sentences)
3. PAIN POINT (acknowledge their specific challenge)
4. SOLUTION (your offer framed as their benefit)
5. PROOF (one specific result or case study reference)
6. CTA (single, clear next step)

Keep the entire email under 150 words. Write it so a busy executive would actually read it.`,

    'Follow-Up Email': `Write follow-up emails for: ${goal}

Create a 3-email follow-up sequence:

FOLLOW-UP 1 (3 days after initial):
- New angle on the value proposition
- Under 100 words
- Soft CTA

FOLLOW-UP 2 (7 days after initial):
- Case study or specific result
- Address likely objection
- Clear CTA

FOLLOW-UP 3 (14 days after initial):
- Break-up or final value offer
- Create gentle urgency
- Final CTA`,

    'Objection Handling': `Create objection handling scripts for: ${goal}

For each common objection, provide:
1. THE OBJECTION (what the prospect says)
2. WHAT THEY REALLY MEAN (the underlying concern)
3. RESPONSE FRAMEWORK (acknowledge, bridge, respond)
4. SAMPLE RESPONSE (natural, not scripted-sounding)
5. FOLLOW-UP QUESTION (to keep the conversation moving)

Cover these objection types:
- Price/budget
- Timing/urgency
- Need/relevance
- Trust/credibility
- Competition/alternatives`,

    'Pitch Script': `Create a sales pitch script for: ${goal}

Structure:
1. OPENING HOOK (10 seconds, grabs attention)
2. PROBLEM STATEMENT (their pain, their words)
3. SOLUTION OVERVIEW (what you offer, 30 seconds)
4. KEY BENEFITS (3 main benefits with proof points)
5. SOCIAL PROOF (brief case study or result)
6. OBJECTION PRE-EMPTION (address top 2 concerns)
7. CLOSE (clear ask with options)
8. FOLLOW-UP PLAN`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create a ${subcategory.toLowerCase()} for: ${goal}

Include:
1. Clear structure with specific sections
2. Persuasive but authentic language
3. Specific proof points and results
4. Clear calls to action`;

  let prompt = `Act as a top-performing sales professional with deep expertise in consultative selling.

${baseInstruction}`;

  if (audience) prompt += `\n\nTarget Prospect: ${audience}`;
  if (tone) prompt += `\n\nTone: ${toneInstructions[tone]}`;
  if (length) prompt += `\n\n${lengthInstructions[length]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}

function buildBusinessPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, audience, length, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Business Plan': `Create a business plan for: ${goal}

Structure:
1. EXECUTIVE SUMMARY
2. PROBLEM & OPPORTUNITY
3. SOLUTION & VALUE PROPOSITION
4. TARGET MARKET (size, segments, accessibility)
5. BUSINESS MODEL (revenue streams, pricing)
6. COMPETITIVE LANDSCAPE
7. GO-TO-MARKET STRATEGY
8. TEAM & RESOURCES NEEDED
9. FINANCIAL PROJECTIONS (Year 1-3 overview)
10. KEY RISKS & MITIGATION
11. MILESTONES & TIMELINE`,

    'SWOT Analysis': `Conduct a SWOT analysis for: ${goal}

For each quadrant, provide 5-7 specific, actionable points:

STRENGTHS (Internal, Positive)
- What advantages does this have?

WEAKNESSES (Internal, Negative)
- Where are the gaps?

OPPORTUNITIES (External, Positive)
- What trends or changes can be leveraged?

THREATS (External, Negative)
- What external risks exist?

Then provide:
- TOP 3 STRATEGIC PRIORITIES based on this analysis
- SPECIFIC ACTIONS for each priority`,

    'Competitive Analysis': `Conduct a competitive analysis for: ${goal}

Structure:
1. MARKET OVERVIEW (size, growth, key trends)
2. COMPETITOR PROFILES (for 3-5 key competitors):
   - Company overview
   - Products/services
   - Pricing model
   - Target audience
   - Key strengths
   - Key weaknesses
   - Market positioning
3. COMPETITIVE MATRIX (feature comparison)
4. DIFFERENTIATION OPPORTUNITIES
5. STRATEGIC RECOMMENDATIONS`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Provide a ${subcategory.toLowerCase()} for: ${goal}

Include:
1. Clear analysis framework
2. Specific, data-informed insights
3. Actionable recommendations
4. Risk assessment`;

  let prompt = `Act as a senior business strategist and consultant.

${baseInstruction}`;

  if (audience) prompt += `\n\nStakeholder Audience: ${audience}`;
  if (tone) prompt += `\n\nTone: ${toneInstructions[tone]}`;
  if (length) prompt += `\n\n${lengthInstructions[length]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}

function buildContentPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, audience, length, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Blog Post': `Write a blog post about: ${goal}

Structure:
1. TITLE OPTIONS (3 compelling options)
2. INTRODUCTION (hook the reader in 2-3 sentences)
3. BODY (organized with H2 subheadings)
   - Each section covers one key point
   - Include examples, data, or anecdotes
   - Use transition sentences between sections
4. CONCLUSION (summarize key takeaways)
5. CTA (what should the reader do next?)
6. META DESCRIPTION (for SEO, under 160 characters)`,

    'YouTube Script': `Write a YouTube video script about: ${goal}

Structure:
1. HOOK (first 5 seconds, stop the scroll)
2. INTRO (set expectations, 15-30 seconds)
3. MAIN CONTENT (organized in clear segments)
   - Use pattern interrupts every 2-3 minutes
   - Include B-roll suggestions in [brackets]
   - Mark key timestamps
4. CTA (subscribe, comment, check link)
5. OUTRO (brief wrap-up)

Additional:
- TITLE OPTIONS (3 click-worthy options)
- THUMBNAIL CONCEPT
- DESCRIPTION (with timestamps)
- TAGS (10-15 relevant tags)`,

    'Twitter/X Thread': `Write a Twitter/X thread about: ${goal}

Requirements:
- 7-12 tweets in the thread
- First tweet is the hook (must stop the scroll)
- Each tweet under 280 characters
- Use line breaks for readability
- End with a CTA or summary
- Include 1-2 engagement prompts (questions, polls)

Format each tweet as:
Tweet 1/N:
[content]

Also provide:
- 3 single standalone tweets on the same topic
- Suggested posting time and hashtags`,

    'Case Study': `Write a case study about: ${goal}

Structure:
1. HEADLINE (result-focused)
2. CLIENT OVERVIEW (who, industry, size)
3. THE CHALLENGE (specific problems faced)
4. THE SOLUTION (what was implemented)
5. THE PROCESS (step by step)
6. THE RESULTS (specific numbers and metrics)
7. KEY TAKEAWAYS
8. CLIENT QUOTE (suggested testimonial)`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create ${subcategory.toLowerCase()} content about: ${goal}

Include:
1. Compelling title/headline options
2. Well-structured body content
3. Engaging opening and strong closing
4. Practical, actionable takeaways`;

  let prompt = `Act as an expert content creator and strategist.

${baseInstruction}`;

  if (audience) prompt += `\n\nTarget Audience: ${audience}`;
  if (tone) prompt += `\n\nTone: ${toneInstructions[tone]}`;
  if (length) prompt += `\n\n${lengthInstructions[length]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}

function buildCodePrompt(input: PromptInput): string {
  const { goal, subcategory, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Code Generation': `Write code for: ${goal}

Requirements:
1. Write clean, production-ready code
2. Include type definitions where applicable
3. Add inline comments for complex logic
4. Handle edge cases and error states
5. Follow the language's conventions and best practices
6. Include usage examples`,

    'Debugging': `Help debug: ${goal}

Approach:
1. Identify the most likely cause of the issue
2. Explain WHY the bug occurs
3. Provide the corrected code
4. Explain what changed and why
5. Suggest preventive measures
6. List any related issues to watch for`,

    'Code Review': `Review this code: ${goal}

Analyze for:
1. CORRECTNESS - Does it do what it should?
2. PERFORMANCE - Any bottlenecks or inefficiencies?
3. SECURITY - Any vulnerabilities?
4. READABILITY - Is it clear and maintainable?
5. BEST PRACTICES - Does it follow conventions?
6. EDGE CASES - What could break?

For each issue found, provide:
- Severity (critical/warning/suggestion)
- What the problem is
- Why it matters
- How to fix it (with code)`,

    'API Design': `Design an API for: ${goal}

Include:
1. RESOURCE STRUCTURE (endpoints and methods)
2. REQUEST/RESPONSE SCHEMAS (with examples)
3. AUTHENTICATION approach
4. ERROR HANDLING (error codes and messages)
5. PAGINATION strategy
6. RATE LIMITING recommendations
7. VERSIONING approach`,

    'Architecture Design': `Design the architecture for: ${goal}

Include:
1. SYSTEM OVERVIEW (high-level diagram description)
2. COMPONENTS (each with responsibility and interfaces)
3. DATA FLOW (how data moves through the system)
4. DATABASE DESIGN (schema or document structure)
5. API LAYER
6. SCALABILITY CONSIDERATIONS
7. SECURITY MEASURES
8. DEPLOYMENT STRATEGY
9. TRADE-OFFS (decisions made and alternatives considered)`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Provide ${subcategory.toLowerCase()} for: ${goal}

Include:
1. Clean, well-documented code
2. Clear explanation of approach
3. Best practices and conventions
4. Error handling`;

  let prompt = `Act as a senior software engineer.

${baseInstruction}`;

  if (extras) prompt += `\n\nTech Stack/Context: ${extras}`;

  return prompt;
}

function buildResearchPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, audience, length, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Deep Research': `Conduct comprehensive research on: ${goal}

Structure:
1. EXECUTIVE SUMMARY (key findings in 3-5 sentences)
2. BACKGROUND & CONTEXT
3. KEY FINDINGS (organized by theme)
   - For each finding, cite sources and evidence
4. ANALYSIS (what the findings mean)
5. IMPLICATIONS (practical consequences)
6. RECOMMENDATIONS (specific, actionable steps)
7. LIMITATIONS (what this research doesn't cover)
8. SOURCES (numbered list with brief credibility notes)

Distinguish between established facts, expert consensus, and informed speculation.`,

    'Data Analysis': `Analyze the following data/topic: ${goal}

Structure:
1. OVERVIEW (what are we looking at?)
2. KEY METRICS & PATTERNS
3. TREND ANALYSIS
4. ANOMALIES OR OUTLIERS
5. CORRELATIONS & INSIGHTS
6. VISUALIZATIONS (describe recommended charts/graphs)
7. ACTIONABLE RECOMMENDATIONS
8. METHODOLOGY NOTES`,

    'Trend Report': `Create a trend report for: ${goal}

Structure:
1. EXECUTIVE SUMMARY
2. METHODOLOGY
3. TOP TRENDS (5-10 trends, ranked by impact):
   For each trend:
   - What is happening
   - Why it matters
   - Current adoption/stage
   - Projected trajectory
   - Opportunities it creates
   - Risks to watch
4. CROSS-TREND ANALYSIS (how trends interact)
5. STRATEGIC IMPLICATIONS
6. RECOMMENDED ACTIONS (by timeline: now, 6mo, 1yr)`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Provide a ${subcategory.toLowerCase()} on: ${goal}

Include:
1. Clear methodology and framework
2. Evidence-based findings
3. Actionable insights
4. Source citations where applicable`;

  let prompt = `Act as an expert researcher and analyst.

${baseInstruction}`;

  if (audience) prompt += `\n\nAudience/Expertise Level: ${audience}`;
  if (tone) prompt += `\n\nTone: ${toneInstructions[tone]}`;
  if (length) prompt += `\n\n${lengthInstructions[length]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}

function buildImagePrompt(input: PromptInput): string {
  const { goal, subcategory, extras } = input;

  // Image prompts are structured differently - descriptive, comma-separated
  const subcategoryPrefixes: Record<string, string> = {
    'Product Photography': 'Professional product photography of',
    'Digital Art': 'Digital art illustration of',
    'Illustration': 'Detailed illustration of',
    'Concept Art': 'Concept art of',
    'Logo Design': 'Minimalist logo design for',
    'UI/UX Mockup': 'Modern UI design mockup of',
    'Character Design': 'Character design of',
    'Landscape & Scene': 'Cinematic landscape of',
    'Portrait': 'Portrait of',
    'Icon & Symbol': 'Clean vector icon of',
  };

  const prefix = subcategoryPrefixes[subcategory] || 'High quality image of';

  const styleKeywords: Record<string, string> = {
    'Product Photography': 'studio lighting, white background, commercial quality, 8k, sharp focus, professional product shot',
    'Digital Art': 'highly detailed, vibrant colors, trending on artstation, digital painting, masterpiece',
    'Illustration': 'detailed illustration, clean lines, professional quality, editorial style',
    'Concept Art': 'concept art, cinematic lighting, atmospheric, detailed environment, matte painting',
    'Logo Design': 'clean vector design, flat colors, scalable, professional branding, minimalist',
    'UI/UX Mockup': 'modern UI, clean design, Figma style, responsive layout, design system',
    'Character Design': 'full body character design, detailed, multiple angles, character sheet, concept art',
    'Landscape & Scene': 'cinematic, dramatic lighting, golden hour, panoramic, 8k ultra detailed',
    'Portrait': 'professional portrait, studio lighting, detailed features, high resolution, 8k',
    'Icon & Symbol': 'flat design icon, simple shapes, clean lines, scalable vector, minimal',
  };

  const style = styleKeywords[subcategory] || 'highly detailed, professional quality, 8k';

  let prompt = `${prefix} ${goal}, ${style}`;

  if (extras) {
    prompt += `, ${extras}`;
  }

  prompt += `

Negative prompt: low quality, blurry, distorted, deformed, ugly, bad anatomy, watermark, text, signature, amateur, low resolution, artifacts, oversaturated`;

  return prompt;
}

function buildVideoPrompt(input: PromptInput): string {
  const { goal, subcategory, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Video Script': `Write a video script for: ${goal}

Structure:
1. CONCEPT (one-line summary)
2. TARGET LENGTH
3. SCENE-BY-SCENE BREAKDOWN:
   For each scene:
   - Visual description
   - Dialogue/voiceover
   - On-screen text
   - Music/sound notes
   - Duration
4. CTA
5. PRODUCTION NOTES`,

    'Scene Description': `Describe a video scene for: ${goal}

For the AI video generator, provide:
- SUBJECT: What/who is in the scene
- ACTION: What is happening (specific movement)
- CAMERA: Camera angle and movement (pan, zoom, tracking)
- LIGHTING: Type and direction of light
- STYLE: Visual style and mood
- DURATION: Suggested clip length
- ADDITIONAL: Background, colors, atmosphere

Keep each description to one scene. Be specific about motion and timing.`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create a ${subcategory.toLowerCase()} for: ${goal}

Include:
- Clear visual descriptions
- Timing and pacing notes
- Style and mood guidance
- Technical specifications where relevant`;

  let prompt = baseInstruction;

  if (extras) prompt += `\n\nAdditional Requirements: ${extras}`;

  return prompt;
}

function buildAgentPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'System Prompt': `Create a system prompt for an AI agent: ${goal}

Structure:
# ROLE DEFINITION
- Who/what the agent is
- Core expertise and capabilities
- Limitations and boundaries

# CORE BEHAVIOR
- Primary functions (what it does)
- Decision-making approach
- How it handles ambiguity

# INTERACTION GUIDELINES
- Communication style and tone
- Response structure
- When to ask for clarification
- How to handle edge cases

# KNOWLEDGE BASE
- Domain expertise areas
- Best practices to follow
- Sources to reference

# RULES
ALWAYS:
- [specific positive behaviors]

NEVER:
- [specific things to avoid]

# OUTPUT FORMAT
- Default response structure
- When to use different formats
- Length and detail guidelines`,

    'Chatbot Persona': `Create a chatbot persona for: ${goal}

Define:
1. PERSONA NAME & ROLE
2. PERSONALITY TRAITS (3-5 defining traits)
3. COMMUNICATION STYLE
   - Vocabulary level
   - Sentence structure
   - Use of humor/emoji
   - Formality level
4. EXPERTISE AREAS
5. SAMPLE INTERACTIONS (3 examples)
   - User message
   - Bot response
6. ESCALATION RULES (when to hand off to human)
7. THINGS THE BOT SHOULD NEVER DO`,

    'Workflow Automation': `Design an AI workflow for: ${goal}

Structure:
1. WORKFLOW OVERVIEW
2. TRIGGER (what starts the workflow)
3. STEPS (sequential):
   For each step:
   - Input required
   - Processing/action
   - Expected output
   - Error handling
4. DECISION POINTS (branching logic)
5. OUTPUT/DELIVERABLE
6. MONITORING & LOGGING
7. FAILURE RECOVERY`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create ${subcategory.toLowerCase()} for: ${goal}

Include:
1. Clear role and capability definition
2. Behavioral guidelines
3. Interaction patterns
4. Edge case handling`;

  let prompt = `Act as an AI systems architect specializing in prompt engineering and agent design.

${baseInstruction}`;

  if (tone) prompt += `\n\nAgent Tone: ${toneInstructions[tone]}`;
  if (extras) prompt += `\n\nAdditional Requirements: ${extras}`;

  return prompt;
}

function buildEducationPrompt(input: PromptInput): string {
  const { goal, subcategory, audience, length, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Lesson Plan': `Create a lesson plan for: ${goal}

Structure:
1. LESSON OVERVIEW
   - Topic
   - Learning objectives (3-5 specific, measurable)
   - Prerequisites
   - Duration
2. MATERIALS NEEDED
3. LESSON FLOW:
   - Warm-up/Hook (5-10 min)
   - Introduction (10-15 min)
   - Main Activity (20-30 min)
   - Practice/Application (15-20 min)
   - Wrap-up & Assessment (10 min)
4. DIFFERENTIATION (for different levels)
5. ASSESSMENT METHODS
6. EXTENSION ACTIVITIES`,

    'Study Guide': `Create a study guide for: ${goal}

Structure:
1. TOPIC OVERVIEW (big picture summary)
2. KEY CONCEPTS (with clear definitions)
3. IMPORTANT DETAILS (organized by subtopic)
4. RELATIONSHIPS (how concepts connect)
5. COMMON MISTAKES to avoid
6. PRACTICE QUESTIONS (5-10 with answers)
7. QUICK REFERENCE (cheat sheet format)
8. RECOMMENDED RESOURCES for deeper learning`,

    'Concept Explanation': `Explain this concept: ${goal}

Use the Feynman technique:
1. SIMPLE EXPLANATION (like explaining to a 12-year-old)
2. ANALOGY (a relatable comparison)
3. TECHNICAL EXPLANATION (proper terminology)
4. WHY IT MATTERS (real-world applications)
5. COMMON MISCONCEPTIONS
6. PRACTICE EXERCISE (to test understanding)
7. NEXT STEPS (what to learn next)`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create ${subcategory.toLowerCase()} material for: ${goal}

Include:
1. Clear learning objectives
2. Structured content
3. Practice activities
4. Assessment methods`;

  let prompt = `Act as an experienced educator and instructional designer.

${baseInstruction}`;

  if (audience) prompt += `\n\nLearner Level: ${audience}`;
  if (length) prompt += `\n\n${lengthInstructions[length]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}

function buildProfessionalPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, audience, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Resume & CV': `Create a resume/CV for: ${goal}

Structure:
1. PROFESSIONAL SUMMARY (3-4 impactful lines)
2. KEY SKILLS (organized by category)
3. WORK EXPERIENCE (reverse chronological)
   For each role:
   - Title, Company, Dates
   - 3-5 bullet points starting with action verbs
   - Quantified achievements where possible
4. EDUCATION
5. CERTIFICATIONS (if applicable)
6. PROJECTS (if applicable)

Optimize for ATS (applicant tracking systems).`,

    'Cover Letter': `Write a cover letter for: ${goal}

Structure:
1. OPENING (grab attention, name the role)
2. WHY THIS COMPANY (specific reasons, show research)
3. WHY YOU (key qualifications matched to requirements)
4. PROOF (specific achievement relevant to the role)
5. CLOSING (express enthusiasm, clear next step)

Keep it under 300 words. Make every sentence earn its place.`,

    'Job Description': `Write a job description for: ${goal}

Structure:
1. JOB TITLE
2. ABOUT THE COMPANY (2-3 sentences)
3. ROLE OVERVIEW (what this person will do, impact)
4. KEY RESPONSIBILITIES (6-8 bullet points)
5. REQUIREMENTS
   - Must-have (4-6 items)
   - Nice-to-have (3-4 items)
6. WHAT WE OFFER (benefits, culture)
7. APPLICATION INSTRUCTIONS

Write inclusively. Avoid unnecessary jargon.`,

    'Performance Review': `Create a performance review for: ${goal}

Structure:
1. OVERALL ASSESSMENT
2. KEY ACHIEVEMENTS (3-5 specific accomplishments)
3. STRENGTHS (with examples)
4. AREAS FOR GROWTH (constructive, specific)
5. GOALS FOR NEXT PERIOD (SMART goals)
6. DEVELOPMENT PLAN (skills to build, resources)
7. MANAGER COMMENTS`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create a ${subcategory.toLowerCase()} for: ${goal}

Include:
1. Professional, clear structure
2. Specific, actionable content
3. Industry-appropriate language`;

  let prompt = `Act as an experienced HR professional and business writer.

${baseInstruction}`;

  if (audience) prompt += `\n\nTarget Audience: ${audience}`;
  if (tone) prompt += `\n\nTone: ${toneInstructions[tone]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}

function buildCreativePrompt(input: PromptInput): string {
  const { goal, subcategory, tone, extras } = input;

  const subcategoryInstructions: Record<string, string> = {
    'Short Story': `Write a short story about: ${goal}

Guidelines:
- Strong opening hook that pulls the reader in
- Clear protagonist with a compelling want/need
- Rising tension through the middle
- Satisfying resolution (doesn't have to be happy)
- Vivid sensory details
- Dialogue that reveals character
- Show, don't tell`,

    'Character Development': `Develop a character for: ${goal}

Create a full character profile:
1. BASICS (name, age, appearance, role)
2. PERSONALITY (traits, quirks, habits)
3. BACKSTORY (key life events that shaped them)
4. MOTIVATION (what drives them, what they want)
5. FLAWS (internal conflict, weaknesses)
6. RELATIONSHIPS (key connections)
7. VOICE (how they speak, vocabulary, patterns)
8. ARC (how they change through the story)
9. SAMPLE DIALOGUE (3 exchanges showing their voice)`,

    'Worldbuilding': `Build a world for: ${goal}

Cover these dimensions:
1. GEOGRAPHY & ENVIRONMENT
2. SOCIETY & CULTURE
3. POWER STRUCTURES (government, economy)
4. HISTORY (key events that shaped this world)
5. TECHNOLOGY/MAGIC SYSTEM (rules and limitations)
6. DAILY LIFE (what normal looks like)
7. CONFLICT (central tension in this world)
8. UNIQUE DETAILS (what makes this world distinct)`,

    'Dialogue': `Write dialogue for: ${goal}

Requirements:
- Each character has a distinct voice
- Dialogue advances the plot or reveals character
- Include action beats (physical actions between lines)
- Subtext (characters don't always say what they mean)
- Natural rhythm (vary sentence length)
- Avoid exposition dumps in dialogue`,
  };

  const baseInstruction = subcategoryInstructions[subcategory] ||
    `Create ${subcategory.toLowerCase()} content for: ${goal}

Focus on:
- Originality and fresh perspectives
- Vivid, engaging language
- Strong structure and pacing
- Emotional resonance`;

  let prompt = `Act as a skilled creative writer.

${baseInstruction}`;

  if (tone) prompt += `\n\nStyle/Tone: ${toneInstructions[tone]}`;
  if (extras) prompt += `\n\nAdditional Direction: ${extras}`;

  return prompt;
}

function buildGenericPrompt(input: PromptInput): string {
  const { goal, subcategory, tone, audience, length, extras } = input;

  let prompt = `Act as an expert assistant.

Task: ${subcategory ? `${subcategory} - ` : ''}${goal}

Provide a thorough, well-structured response that:
1. Addresses the core request directly
2. Organizes information with clear sections
3. Includes specific, actionable details
4. Anticipates follow-up questions`;

  if (audience) prompt += `\n\nAudience: ${audience}`;
  if (tone) prompt += `\n\nTone: ${toneInstructions[tone]}`;
  if (length) prompt += `\n\n${lengthInstructions[length]}`;
  if (extras) prompt += `\n\nAdditional Context: ${extras}`;

  return prompt;
}
