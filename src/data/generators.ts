export interface Guide {
  name: string;
  model: string;
  intro: string;
  tip: string;
  examples: [string, string, string][];
}

export const guides: Record<string, Guide> = {
  '/chatgpt-prompt-generator': {
    name: 'ChatGPT', model: 'chatgpt',
    intro: 'Turn a writing brief into a ChatGPT prompt. Start with the reader, the task and the result you want.',
    tip: 'Give ChatGPT a way to check its draft. For an email, specify a word limit and the one action the reader should take. For a tutorial, describe what the reader should be able to do by the end.',
    examples: [
      ['marketing', 'Email Campaign', 'Write a reminder for people who booked a pottery class this Saturday. Ask them to bring an apron and arrive ten minutes early. Keep it under 80 words and include a subject line.'],
      ['content', 'Tutorial', 'Teach a first-time spreadsheet user to track monthly expenses. Use three sample purchases, show the formula for the total and give the expected result so the reader can check it.'],
      ['sales', 'Follow-Up Email', 'Follow up with a café owner who requested a sample box of tea last week. Ask which blend they preferred and offer a 15-minute tasting. Leave out discounts and sales claims.'],
    ],
  },
  '/claude-prompt-generator': {
    name: 'Claude', model: 'claude',
    intro: 'Build a Claude prompt to review documents, compare proposals or turn interview notes into findings.',
    tip: 'Label each source before pasting it into Claude. Ask for a short quote or section reference beside each finding. If a source leaves a question unanswered, have Claude mark it as an open question.',
    examples: [
      ['research', 'User Research', 'Read the interview notes I provide. Group checkout problems by step, count distinct participants and quote one participant per problem. Separate observations from proposed fixes.'],
      ['business', 'Partnership Proposal', 'Compare the two supplier proposals I will paste. Make a table of delivery dates, minimum orders and cancellation terms with a section reference for each entry. Flag missing terms.'],
      ['content', 'Case Study', 'Turn my launch notes into a case study for a product team. Organize it by problem, decision and outcome. Preserve the recorded metrics and list any claims that still need evidence.'],
    ],
  },
  '/gemini-prompt-generator': {
    name: 'Gemini', model: 'gemini',
    intro: 'Plan a Gemini prompt for a chart, a set of photos or a presentation. Describe the files you’ll attach in Gemini.',
    tip: 'Name each attachment in the order you plan to provide it. Specify what Gemini should extract from each one and how to handle details that are hard to read. Attach the original files when you use the finished prompt.',
    examples: [
      ['research', 'Data Analysis', 'Read the attached bar chart of weekly orders. Put each week and its order count in a table, flag unreadable labels and identify the largest week-to-week change using only legible values.'],
      ['marketing', 'Product Description', 'Compare the front and side photos of this travel bag. Write three bullets about visible pockets, straps and closures. List any features that need confirmation, including capacity and material.'],
      ['content', 'YouTube Script', 'Use the five attached slides to write a two-minute video script for new volunteers. Match each paragraph to a slide number and include one cue for when to advance.'],
    ],
  },
  '/ai-image-prompt-generator': {
    name: 'AI Image', model: 'midjourney',
    intro: 'Describe a subject, composition and lighting for Midjourney, DALL-E, Flux or Ideogram.',
    tip: 'Choose the framing first. A close crop tells the model to prioritize surface detail, while a wide shot gives the setting more room. Change just the lighting between attempts to see what it adds.',
    examples: [
      ['image', 'Product Photography', 'A matte amber perfume bottle on a pale limestone shelf. Eye-level close-up, soft window light from the left, a clear shadow on the right and empty space above the cap for a headline.'],
      ['image', 'Landscape & Scene', 'A wide coastal road at dawn seen from the dunes. Place a single yellow bus in the lower left, with the road curving toward a misty headland. Muted greens and silver morning light.'],
      ['image', 'Illustration', 'A square book cover showing a tiny red canoe crossing a dark pond. Overhead view, layered paper cutouts, broad lily pads and a narrow white wake. Keep the upper third clear.'],
    ],
  },
  '/ai-coding-prompt-generator': {
    name: 'AI Coding', model: 'cursor',
    intro: 'Write a coding prompt for Cursor or Claude Code with a reproducible problem and a clear test for success.',
    tip: 'Include the language, the smallest input that reproduces the problem and the expected output. Tell the assistant which public interfaces must stay stable and ask for a regression test before accepting a fix.',
    examples: [
      ['code', 'Debugging', 'In TypeScript, my cart total displays 0.30000000000000004 when I add 0.10 and 0.20. Explain the cause, fix the calculation for two-decimal currency and add a test expecting 0.30. Keep the public API unchanged.'],
      ['code', 'Test Writing', 'Write pytest cases for a Python function that merges overlapping time ranges. Cover empty input, nested ranges and ranges that touch at one endpoint. Touching ranges should remain separate.'],
      ['code', 'Refactoring', 'Extract the duplicate filtering logic in the two React components I provide into one pure function. Preserve item order and case-insensitive matching. Show the minimal diff and tests for empty searches.'],
    ],
  },
  '/ai-video-prompt-generator': {
    name: 'AI Video', model: 'runway',
    intro: 'Build a video prompt for Runway or Kling. Define your opening frame, camera movement and final shot.',
    tip: 'For a short clip, give the subject one action and the camera one movement. Specify what stays fixed. If the scene needs a new location or a different lens, make that a separate shot.',
    examples: [
      ['video', 'Scene Description', 'A six-second shot of a cyclist on a quiet bridge at sunrise. Track alongside at wheel height as the cyclist passes through a stripe of sunlight. End on the rear wheel with the skyline still in soft focus.'],
      ['video', 'Product Demo Video', 'Start overhead on a closed sketchbook on a blue desk. Over five seconds a hand opens it to a watercolor of the same desk. Hold the final frame for one second. Keep the camera locked.'],
      ['video', 'Storyboard', 'Plan three four-second shots of a bakery opening. Show the shutters rising, flour falling on a table and bread going into the oven. Give each shot an opening frame, one action and a cut point.'],
    ],
  },
};
