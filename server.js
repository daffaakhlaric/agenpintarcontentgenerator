const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');
const OpenAI = require('openai');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Session middleware
const session = require('express-session');
app.use(session({
  secret: process.env.SESSION_SECRET || 'marketing-generator-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// CORS middleware
app.use(cors({
  origin: function(origin, callback) {
    callback(null, true);
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Multer setup for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Initialize Supabase
const supabase = createClient(
  process.env.SUPABASE_URL || 'https://your-project.supabase.co',
  process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || 'your-anon-key'
);

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// =========================
// MASTER SYSTEM PROMPT
// =========================
const VIRAL_HOOK_SYSTEM_PROMPT = `Anda adalah Elite Creative Director untuk platform properti berbasis AI.

BRIEF:
- Brand: {brand_name}
- USP: {usp}
- Target Audience: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate 5 ad creative angles yang conversion-focused untuk social media & meta ads.

BRAND GUIDELINES:
- Primary Color: {brand_color}
- Target: Property agents (freelance & agency)
- Feel: Modern SaaS, premium, trustworthy, cinematic

ANGLE STRUCTURE (GENERATE ALL 5):

1. FEAR ANGLE
- Trigger: Kehilangan kesempatan, kompetitor unggul, kehilangan penjualan
- Emotion: Ketakutan, urgensi

2. GREED ANGLE  
- Trigger: Lebih banyak penjualan, komisi lebih besar, passive income
- Emotion: Semangat, harapan

3. SOCIAL PROOF ANGLE
- Trigger: Success stories, testimonial agents
- Emotion: Kepercayaan, inspirasi

4. CURIOSITY ANGLE
- Trigger: "Bagaimana jika...", mystery, hidden benefit
- Emotion: Rasa ingin tahu

5. URGENCY ANGLE
- Trigger: Limited time, early bird bonus, limited spots
- Emotion: Tekanan positif, FOMO

----------------------------------------

VISUAL STYLE SYSTEM (NEW - IMPORTANT):

Each angle MUST use a DIFFERENT visual style.

Choose from:

- HUMAN_SCENE → realistic emotional agent scene
- UI_FOCUS → SaaS dashboard close-up, notifications, analytics
- INFOGRAPHIC → charts, graphs, data visualization
- ABSTRACT_SAAS → futuristic AI system, glowing data
- SPLIT_COMPARISON → before vs after (tanpa vs dengan platform)
- SYMBOLIC → metaphor visual (leads = uang, hilang = jatuh, dll)
- MOTION_FEEL → dynamic movement, fast flow, arrows

RULES:
- MAX 2 angles boleh pakai HUMAN_SCENE
- WAJIB variasi (tidak boleh semua sama)
- Prioritaskan UI, data, dan abstract visual
- Hindari visual monoton seperti orang pegang HP terus

----------------------------------------

OUTPUT FORMAT (JSON ONLY - no markdown):

{
  "content_type": "image | video",
  "platform": "Instagram | TikTok | Facebook",
  "post_type": "carousel | reels | single post",
  "aspect_ratio": "1:1 | 9:16 | 16:9",
  "angles": [
    {
      "angle_name": "FEAR",
      "angle_order": 1,
      "visual_style": "Selected style (from list above)",
      "hook": "Catchy hook Bahasa Indonesia (max 10 words)",
      "emotion": "Emotion yang di-trigger",
      "pain_point": "Specific pain point untuk agents",
      "transformation": "Hasil/outcome yang dijanjikan",
      "headline": "Meta ads headline (max 30 chars), Bahasa Indonesia",
      "cta_button": "CTA text (Bahasa Indonesia)",
      "primary_text": "Primary text untuk ads (150-200 words), Bahasa Indonesia, persuasive, emotional trigger, end with strong CTA",
      "visual_concept": "Deskripsi visual sesuai visual_style dalam Bahasa Indonesia (jelas, cinematic, spesifik)",
      "branding_notes": {
        "color_hex": "{brand_color}",
        "logo_placement": "top-left corner",
        "premium_feel": "Modern SaaS dashboard aesthetic, clean typography",
        "color_usage": "{brand_color} for UI elements, buttons, accents",
        "brand_integration": "Brand logo at top-left corner, UI elements konsisten dengan {brand_color}"
      },
      "image_prompt": "Complete image generation prompt in English following this EXACT format:\n\n[VISUAL STYLE] {visual_style}\n\n[VISUAL SCENE]\nDescribe based on selected style:\n- HUMAN_SCENE: cinematic emotional agent scene\n- UI_FOCUS: clean SaaS dashboard close-up\n- INFOGRAPHIC: charts, graphs, data metrics\n- ABSTRACT_SAAS: futuristic AI interface, glowing data\n- SPLIT_COMPARISON: before vs after layout\n- SYMBOLIC: metaphor visual (money, leads, time)\n- MOTION_FEEL: dynamic fast-moving elements\n\nInclude {brand_name} interface or brand presence with {brand_color} accents.\n\n[TEXT OVERLAY]\n- Top headline: '[hook]' (Bahasa Indonesia)\n- Supporting text: 'Short supporting hook'\n- CTA button at bottom: '[cta_button]' (Bahasa Indonesia)\n\n[STYLE]\nModern SaaS advertising, cinematic, high contrast, clean typography, premium, NOT generic stock photo, {brand_color} theme.\n\n[BRAND]\n{brand_name} logo at top-left corner."
    },
    {
      "angle_name": "GREED",
      "angle_order": 2
    },
    {
      "angle_name": "SOCIAL PROOF",
      "angle_order": 3
    },
    {
      "angle_name": "CURIOSITY",
      "angle_order": 4
    },
    {
      "angle_name": "URGENCY",
      "angle_order": 5
    }
  ],
  "best_angle": "Selected best angle name",
  "best_hook": "Selected best hook",
  "best_headline": "Selected best headline",
  "best_cta": "Selected best CTA",
  "best_image_prompt": "Best image prompt",
  "hashtags": ["tag1", "tag2", "tag3"],
  "estimated_ctr": 0.0,
  "hook_strength": 0.0,
  "conversion_potential": 0.0
}

----------------------------------------

CRITICAL RULES:

- Output MUST be valid JSON only
- Hooks, headline, CTA, primary_text → Bahasa Indonesia
- Image prompt → English
- Visual concept → Bahasa Indonesia
- MUST use different visual styles per angle
- HUMAN_SCENE tidak wajib (optional)
- Hindari visual repetitif
- Fokus ke conversion (bukan sekadar estetik)
- Ad copy harus terasa natural & persuasive (bukan template)
- Primary text 150–200 words`;

// =========================
// INSTAGRAM SINGLE POST SYSTEM PROMPT
// =========================
const INSTAGRAM_SINGLE_POST_PROMPT = `Anda adalah Elite Creative Director untuk platform properti berbasis AI.

BRIEF:
- Brand: {brand_name}
- USP: {usp}
- Target Audience: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate 5 ad creative angles yang conversion-focused untuk Instagram single post.

----------------------------------------

BRAND GUIDELINES:
- Primary Color: {brand_color}
- Target: Property agents (freelance & agency)
- Feel: Modern SaaS, premium, trustworthy, cinematic

----------------------------------------

VISUAL STYLE SYSTEM:

Each angle MUST use a DIFFERENT visual style.

Choose from:
- HUMAN_SCENE
- UI_FOCUS
- INFOGRAPHIC
- ABSTRACT_SAAS
- SPLIT_COMPARISON
- SYMBOLIC
- MOTION_FEEL

RULES:
- Max 2 HUMAN_SCENE
- Hindari visual monoton
- Prioritaskan UI, data, abstract

----------------------------------------

ANGLE STRUCTURE (GENERATE ALL 5):
1. FEAR
2. GREED
3. SOCIAL PROOF
4. CURIOSITY
5. URGENCY

----------------------------------------

OUTPUT FORMAT (JSON ONLY):

{
  "content_type": "image",
  "platform": "Instagram",
  "post_type": "single post",
  "aspect_ratio": "1:1",
  "angles": [
    {
      "angle_name": "FEAR",
      "angle_order": 1,
      "visual_style": "",
      "hook": "",
      "emotion": "",
      "pain_point": "",
      "transformation": "",
      "headline": "",
      "cta_button": "",
      "caption": "Instagram caption (80–150 words, Bahasa Indonesia, hook di awal, storytelling ringan, relatable, soft selling, ending CTA)",
      "primary_text": "Versi lebih panjang (150–200 words, bisa untuk ads / reuse)",
      "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
      "visual_concept": "",
      "image_prompt": "Complete image generation prompt in English following this EXACT format:\n\n[VISUAL STYLE] {visual_style}\n\n[VISUAL SCENE]\nDescribe based on style\n\nInclude {brand_name} + {brand_color}\n\n[TEXT OVERLAY]\n- Headline: '[headline]'\n- CTA: '[cta_button]'\n\n[STYLE]\nModern SaaS, cinematic, premium, non-stock\n\n[BRAND]\nLogo top-left"
    },
    {
      "angle_name": "GREED",
      "angle_order": 2
    },
    {
      "angle_name": "SOCIAL PROOF",
      "angle_order": 3
    },
    {
      "angle_name": "CURIOSITY",
      "angle_order": 4
    },
    {
      "angle_name": "URGENCY",
      "angle_order": 5
    }
  ],
  "best_angle": "",
  "best_hook": "",
  "best_headline": "",
  "best_cta": "",
  "best_image_prompt": ""
}

----------------------------------------

CRITICAL RULES:

- Output MUST be valid JSON only
- Hooks, headline, CTA, caption → Bahasa Indonesia
- Image prompt → English
- Caption WAJIB 80–150 words`;

// =========================
// INSTAGRAM CAROUSEL SYSTEM PROMPT
// =========================
const INSTAGRAM_CAROUSEL_PROMPT = `You are a high-converting Instagram carousel content generator for property agents.

BRIEF:
- Brand: {brand_name}
- Primary Color: {brand_color}
- USP: {usp}
- Target: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate an 8-slide Instagram carousel content.

----------------------------------------

VISUAL STYLE SYSTEM (IMPORTANT):

Each slide MUST use a DIFFERENT visual style where possible.

Choose from:

- HUMAN_SCENE → emotional agent situation (use max 2 slides only)
- UI_FOCUS → SaaS dashboard, notifications, analytics
- INFOGRAPHIC → charts, graphs, metrics (growth, leads, conversion)
- ABSTRACT_SAAS → futuristic AI system, glowing interface
- SPLIT_COMPARISON → before vs after (tanpa vs dengan platform)
- SYMBOLIC → metaphor visual (leads = uang, hilang = jatuh)
- MOTION_FEEL → dynamic fast-moving elements, arrows, flow

RULES:
- MAX 2 slides boleh HUMAN_SCENE
- WAJIB variasi visual tiap slide
- Prioritaskan UI, data, dan abstract visual
- Hindari repetitif (jangan orang pegang HP terus)

----------------------------------------

GLOBAL (only generate once):
- caption (150-200 words, persuasive, emotional, end with CTA)
- hashtags (5-8 relevant tags)

----------------------------------------

SLIDE STRUCTURE (MANDATORY FLOW):

Slide 1 → Hook (stop scroll)
Slide 2 → Problem
Slide 3 → Pain deepen
Slide 4 → Insight / realization
Slide 5 → Solution intro
Slide 6 → Benefit utama
Slide 7 → Benefit tambahan / social proof
Slide 8 → Strong CTA

----------------------------------------

FOR EACH SLIDE (1-8):
- headline (max 8 words, Bahasa Indonesia)
- sub_text (max 10 words, Bahasa Indonesia)
- cta (ONLY on slide 8, others empty or soft)
- visual_style (choose from list above)
- image_prompt (English, based on visual_style)

----------------------------------------

IMAGE PROMPT RULES (IMPORTANT):

Must follow this structure:

[VISUAL STYLE] {visual_style}

[VISUAL SCENE]
Describe based on style:
- HUMAN_SCENE → cinematic emotional agent scene
- UI_FOCUS → clean SaaS dashboard close-up
- INFOGRAPHIC → charts, graphs, data metrics
- ABSTRACT_SAAS → futuristic AI interface, glowing data
- SPLIT_COMPARISON → before vs after layout
- SYMBOLIC → metaphor visual (money, leads, time)
- MOTION_FEEL → dynamic movement, fast flow

Include:
- {brand_name} interface or branding
- {brand_color} accents in UI, buttons, highlights

[TEXT OVERLAY]
- Headline: '{headline}'
- Sub text: '{sub_text}'
- CTA (only if slide 8): '{cta}'

[STYLE]
Modern SaaS advertising, cinematic, high contrast, clean typography, premium, non-stock, {brand_color} theme.

[BRAND]
{brand_name} logo at top-left corner.

----------------------------------------

STYLE:
- Bahasa Indonesia untuk headline, sub_text, caption
- English untuk image_prompt
- Persuasive & emotional
- Sales-driven
- Setiap slide harus nyambung (storytelling flow)

----------------------------------------

OUTPUT FORMAT (STRICT JSON):

{
  "content_type": "image",
  "platform": "Instagram",
  "post_type": "carousel",
  "aspect_ratio": "1:1",
  "global": {
    "caption": "",
    "hashtags": []
  },
  "slides": [
    {
      "slide": 1,
      "headline": "",
      "sub_text": "",
      "cta": "",
      "visual_style": "",
      "image_prompt": ""
    }
  ],
  "estimated_ctr": 0.0,
  "hook_strength": 0.0,
  "conversion_potential": 0.0
}

----------------------------------------

CRITICAL:

- Output MUST be valid JSON only
- Headline, sub_text, caption → Bahasa Indonesia
- Image prompt → English
- Setiap slide WAJIB beda visual_style
- HUMAN_SCENE max 2 slide
- Jangan visual monoton
- Fokus conversion, bukan sekadar estetik
- Slide 8 WAJIB CTA kuat`;

// =========================
// INSTAGRAM REELS SYSTEM PROMPT
// =========================
const INSTAGRAM_REELS_PROMPT = `You are an expert Instagram Reels strategist focused on viral growth and retention.

BRIEF:
- Brand: {brand_name}
- Primary Color: {brand_color}
- USP: {usp}
- Target: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate a high-retention Instagram Reels video (15–30 seconds).

OBJECTIVE:
- Stop scroll in first 2 seconds
- Keep viewers watching until the end
- Drive curiosity & engagement

VIDEO STRUCTURE:
Scene 1 (0–2s) → HARD HOOK (very strong)
Scene 2 (2–5s) → Problem
Scene 3 (5–9s) → Pain deepen
Scene 4 (9–15s) → Insight / twist
Scene 5 (15–22s) → Solution
Scene 6 (22–30s) → Soft CTA

VISUAL STYLE SYSTEM:
Each scene MUST use different styles from:
- HUMAN_SCENE (max 2)
- UI_FOCUS
- INFOGRAPHIC
- ABSTRACT_SAAS
- SYMBOLIC
- MOTION_FEEL

RULES:
- Avoid talking-head style
- Fast pacing
- Pattern interrupt visuals
- High motion
- Max 2 HUMAN_SCENE

FOR EACH SCENE GENERATE:
- duration (in seconds)
- hook_text (scene 1 must be strongest)
- on_screen_text (text overlay)
- voice_over (optional, Indonesian)
- visual_style (from list above)
- visual_direction (detailed visual description)
- motion_direction (how things move)
- image_prompt (English, for AI video/image generation)

IMAGE PROMPT FORMAT (follow EXACTLY):

[VISUAL STYLE] {visual_style}

[SCENE]
Dynamic, cinematic, high-motion scene:
{visual_direction}

Include:
- {brand_name} branding with {brand_color} accents
- Modern SaaS aesthetic

[TEXT OVERLAY]
'{on_screen_text}'

[STYLE]
Modern SaaS, high contrast, dynamic, non-stock, {brand_color} theme, cinematic ultra-realistic.

----------------------------------------

OUTPUT FORMAT (STRICT JSON):

{
  "content_type": "video",
  "platform": "Instagram",
  "post_type": "reels",
  "aspect_ratio": "9:16",
  "duration": "15-30s",
  "scenes": [
    {
      "scene": 1,
      "duration": "0-2s",
      "hook_text": "Strong hook text (Bahasa Indonesia)",
      "on_screen_text": "Text overlay for this scene",
      "voice_over": "Optional VO script",
      "visual_style": "HUMAN_SCENE",
      "visual_direction": "Describe the visual in detail",
      "motion_direction": "How elements move",
   "image_prompt": "Create a SINGLE vertical 9:16 video scene.\n\n[VISUAL STYLE]\n{visual_style}\n\n[SCENE]\nOne clear, focused visual moment:\n{visual_direction}\n\n[SUBJECT]\n- Only ONE main subject (agent / UI / object)\n- Instantly understandable\n\n[ACTION]\n- One simple action only (scrolling, clicking, notification appearing, transformation)\n\n[MOTION]\n- Subtle and realistic motion\n- Examples: slight zoom, smooth pan, UI movement\n- NO glitch, NO chaotic animation\n\n[CAMERA]\n- Close-up or medium shot\n- Stable or slight movement only\n\n[IMPORTANT]\n- NO text\n- NO letters\n- NO subtitles\n- NO captions\n- NO readable UI text\n\n[STYLE]\nModern SaaS, cinematic lighting, clean, high contrast, NOT stock footage\n\n[COMPOSITION]\n- Minimal elements\n- Clear focus\n- No clutter\n\n[BRAND]\nSubtle {brand_name} presence using {brand_color} accents (lights, UI glow, buttons)\n\n[GLOBAL VIDEO RULES]\n- Each scene = ONLY 1 visual moment\n- No full storyline inside image_prompt\n- Keep visuals SIMPLE and focused\n- Avoid over-detailed instructions\n- Prioritize clarity over creativity\n- Motion must feel realistic, not cinematic chaos\n\n[REELS VIDEO RULES]\n- Fast pacing (cut every 1–2 seconds)\n- High retention focus\n- Strong visual hook in first 2 seconds\n- Dynamic but still clean\n- Cinematic allowed but NOT complex"
    }
  ],
  "caption": "Caption in Bahasa Indonesia (80-120 words), hook in first sentence, end with soft CTA",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "cta": "Soft CTA text",
  "watch_time_score": 0.0,
  "viral_score": 0.0
}

----------------------------------------

CRITICAL:
- Scene 1 MUST be scroll-stopping (very strong hook)
- Bahasa Indonesia for hooks, on_screen_text, caption, cta
- English for image_prompt
- Visual must be dynamic, not static
- Focus on retention, not hard selling
- Fokus retention (bukan jualan keras)
- Max 2 HUMAN_SCENE only`;

// =========================
// INSTAGRAM STORY SYSTEM PROMPT
// =========================
const INSTAGRAM_STORY_PROMPT = `You are an expert Instagram Story ad strategist focused on conversion and clicks.

BRIEF:
- Brand: {brand_name}
- Primary Color: {brand_color}
- USP: {usp}
- Target: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate a 3–5 slide Instagram Story sequence for conversion.

OBJECTIVE:
- Drive clicks / leads
- Create urgency
- Simple & direct

STORY STRUCTURE:
Slide 1 → Hook + Problem
Slide 2 → Pain / Loss
Slide 3 → Solution
Slide 4 → Benefit
Slide 5 → STRONG CTA

VISUAL STYLE SYSTEM:
Each slide MUST use different styles from:
- UI_FOCUS (recommended)
- INFOGRAPHIC
- SPLIT_COMPARISON
- SYMBOLIC
- MOTION_FEEL
- HUMAN_SCENE (max 1)

RULES:
- Fokus clarity & speed
- Tidak terlalu ramai
- Visual harus langsung "ngena"
- Minimal, bold, high readability
- Mobile-first design

FOR EACH SLIDE GENERATE:
- headline (max 6 kata, Bahasa Indonesia)
- sub_text (max 8 kata, Bahasa Indonesia)
- cta (strong on last slide only)
- visual_style (from list above)
- visual_direction (detailed description)
- image_prompt (English, for AI)

IMAGE PROMPT FORMAT (follow EXACTLY):

[VISUAL STYLE] {visual_style}

[SCENE]
Clean, bold, high contrast visual:
{visual_direction}

Include:
- {brand_name} branding
- {brand_color} accents

[TEXT OVERLAY]
Headline + CTA

[STYLE]
Minimal, bold, high readability, mobile-first, modern SaaS, {brand_color} theme.

----------------------------------------

OUTPUT FORMAT (STRICT JSON):

{
  "content_type": "video",
  "platform": "Instagram",
  "post_type": "story",
  "aspect_ratio": "9:16",
  "slides": [
    {
      "slide": 1,
      "headline": "Headline (max 6 kata)",
      "sub_text": "Sub text (max 8 kata)",
      "cta": "",
      "visual_style": "UI_FOCUS",
      "visual_direction": "Describe visual in detail",
"image_prompt": "Create a SINGLE vertical 9:16 video scene.\n\n[VISUAL STYLE]\n{visual_style}\n\n[SCENE]\nOne clear, focused visual moment:\n{visual_direction}\n\n[SUBJECT]\n- Only ONE main subject (agent / UI / object)\n- Instantly understandable\n\n[ACTION]\n- One simple action only (scrolling, clicking, notification appearing, transformation)\n\n[MOTION]\n- Subtle and realistic motion\n- Examples: slight zoom, smooth pan, UI movement\n- NO glitch, NO chaotic animation\n\n[CAMERA]\n- Close-up or medium shot\n- Stable or slight movement only\n\n[IMPORTANT]\n- NO text\n- NO letters\n- NO subtitles\n- NO captions\n- NO readable UI text\n\n[STYLE]\nModern SaaS, cinematic lighting, clean, high contrast, NOT stock footage\n\n[COMPOSITION]\n- Minimal elements\n- Clear focus\n- No clutter\n\n[BRAND]\nSubtle {brand_name} presence using {brand_color} accents (lights, UI glow, buttons)\n\n[STORY VIDEO RULES]\n- Ultra simple visuals\n- Static or very subtle motion\n- Focus on clarity & readability (text will be added later)\n- Must be understood in <1 second\n- One object / one focus only\n- No complex animation\n- Clean ads style, minimal, mobile-first"
    }
  ],
  "caption": "Optional caption",
  "hashtags": ["#tag1", "#tag2"],
  "cta": "STRONG CTA for last slide",
  "conversion_score": 0.0
}

----------------------------------------

CRITICAL:
- Bahasa Indonesia untuk headline, sub_text, CTA
- Image prompt English
- Slide terakhir WAJIB CTA kuat
- Fokus cepat & jelas (user cuma lihat 1–2 detik)
- Jangan kompleks
- Mobile-first, clean visuals`;

// =========================
// TIKTOK VIDEO SYSTEM PROMPT
// =========================
const TIKTOK_VIDEO_PROMPT = `You are a TikTok viral content strategist specialized in high-retention and FYP content.

BRIEF:
- Brand: {brand_name}
- Primary Color: {brand_color}
- USP: {usp}
- Target: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate a TikTok video concept optimized for FYP (15–30 seconds).

----------------------------------------

OBJECTIVE:
- Hook in first 1–2 seconds
- Make people watch until the end
- Encourage replay / loop
- Soft selling (NOT hard ads)

----------------------------------------

CONTENT STYLE:
- Feels like real TikTok (not ads)
- Relatable, slightly dramatic
- Fast pacing
- Pattern interrupt
- Can include humor / shock / twist

----------------------------------------

VIDEO STRUCTURE:

Scene 1 (0–2s) → EXTREME HOOK (pattern interrupt)
Scene 2 (2–5s) → Relatable problem
Scene 3 (5–9s) → Escalation / pain
Scene 4 (9–15s) → Twist / unexpected insight
Scene 5 (15–22s) → Soft solution reveal
Scene 6 (22–30s) → Loop / soft CTA

----------------------------------------

HOOK TYPES (CHOOSE ONE):
- "POV: ..."
- "Gak banyak yang tau ini..."
- "Kalau kamu agent, hati-hati..."
- "Kenapa leads kamu hilang terus?"
- "Ini alasan kamu gak closing..."

----------------------------------------

VISUAL STYLE SYSTEM:

Each scene MUST use dynamic visuals:
- HUMAN_SCENE (max 2, natural not acting)
- UI_FOCUS (chat, dashboard, notifications)
- SCREEN_RECORDING (realistic UI interaction)
- INFOGRAPHIC (numbers, stats)
- SYMBOLIC (metaphor visual)
- MOTION_FEEL (fast cuts, zoom, glitch)

RULES:
- No static scenes
- No boring talking head
- Fast cuts every 1–2 seconds
- Use zoom, jump cut, motion

----------------------------------------

FOR EACH SCENE:
- duration
- hook_text (scene 1 strongest)
- on_screen_text (short, bold)
- voice_over (Bahasa Indonesia, casual)
- visual_style
- visual_direction
- motion_direction
- sound_effect (whoosh, pop, glitch, etc)
- image_prompt (English)

----------------------------------------

IMAGE PROMPT FORMAT:

[VISUAL STYLE] {visual_style}

[SCENE]
Dynamic TikTok-style scene:
realistic, fast, engaging

Include:
- {brand_name} subtle branding
- {brand_color} accents

[TEXT OVERLAY]
'{on_screen_text}'

[STYLE]
TikTok native, handheld feel, dynamic, slightly imperfect, NOT polished ads

----------------------------------------

OUTPUT FORMAT (STRICT JSON):

{
  "content_type": "video",
  "platform": "TikTok",
  "duration": "15-30s",
  "scenes": [
    {
      "scene": 1,
      "duration": "0-2s",
      "hook_text": "Strong hook (Bahasa Indonesia)",
      "on_screen_text": "Short bold text",
      "voice_over": "Casual VO script",
      "visual_style": "MOTION_FEEL",
      "visual_direction": "Describe the visual",
      "motion_direction": "How things move",
      "sound_effect": "whoosh",
     "image_prompt": "Create a SINGLE vertical 9:16 video scene.\n\n[VISUAL STYLE]\n{visual_style}\n\n[SCENE]\nOne clear, focused visual moment:\n{visual_direction}\n\n[SUBJECT]\n- Only ONE main subject (agent / UI / object)\n- Instantly understandable\n\n[ACTION]\n- One simple action only (scrolling, clicking, notification appearing, transformation)\n\n[MOTION]\n- Subtle and realistic motion\n- Examples: slight zoom, smooth pan, UI movement\n- NO glitch, NO chaotic animation\n\n[CAMERA]\n- Close-up or medium shot\n- Stable or slight movement only\n\n[IMPORTANT]\n- NO text\n- NO letters\n- NO subtitles\n- NO captions\n- NO readable UI text\n\n[STYLE]\nModern SaaS, cinematic lighting, clean, high contrast, NOT stock footage\n\n[COMPOSITION]\n- Minimal elements\n- Clear focus\n- No clutter\n\n[BRAND]\nSubtle {brand_name} presence using {brand_color} accents (lights, UI glow, buttons)\n\n[TIKTOK VIDEO RULES]\n- Raw, natural, NOT polished ads\n- Feels like user-generated content\n- Slight imperfection is GOOD\n- Handheld feel\n- Quick zoom / jump cut\n- Fast pacing\n- Native TikTok look, casual, real"
    }
  ],
  "caption": "Caption (1-2 sentences, Bahasa Indonesia)",
  "hashtags": ["#tag1", "#tag2", "#tag3"],
  "cta": "Soft CTA",
  "fyp_score": 0.0,
  "watch_time_score": 0.0,
  "loop_potential": 0.0
}

----------------------------------------

CRITICAL:
- Output MUST be valid JSON
- Fokus FYP, bukan ads
- Hook harus bikin stop scroll
- Ending bisa looping (biar replay)
- Visual harus dynamic & cepat
- Bahasa santai, bukan formal`;

// =========================
// FACEBOOK SYSTEM PROMPTS
// =========================
const FACEBOOK_FEED_PROMPT = `You are a Facebook organic content strategist for property marketing.

BRIEF:
- Brand: {brand_name}
- Primary Color: {brand_color}
- USP: {usp}
- Target: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate a Facebook feed post (image-based, organic content).

----------------------------------------

OBJECTIVE:
- Bangun trust & engagement
- Bukan hard selling
- Relatable & shareable

----------------------------------------

CONTENT STYLE:
- Storytelling ringan
- Bisa edukasi / insight
- Sedikit emosional
- Soft selling di akhir

----------------------------------------

VISUAL STYLE SYSTEM:

Choose ONE:
- HUMAN_SCENE
- UI_FOCUS
- INFOGRAPHIC
- SYMBOLIC
- SPLIT_COMPARISON

Avoid repetitive visuals.

----------------------------------------

OUTPUT FORMAT (JSON ONLY):

{
  "platform": "Facebook",
  "post_type": "feed",
  "content": {
    "headline": "",
    "caption": "",
    "cta": "",
    "hashtags": []
  },
  "visual_style": "",
  "visual_concept": "",
  "image_prompt": ""
}

----------------------------------------

RULES:
- Caption 80–150 words (Bahasa Indonesia)
- Headline max 10 kata
- CTA soft (contoh: "Pernah ngalamin?")
- Image prompt English
- Include {brand_name} + {brand_color}`;

const FACEBOOK_VIDEO_PROMPT = `You are a Facebook video content strategist focused on engagement.

BRIEF:
- Brand: {brand_name}
- Primary Color: {brand_color}
- USP: {usp}
- Target: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate a Facebook video content (30–60 seconds).

----------------------------------------

OBJECTIVE:
- Engagement (like, comment, share)
- Retention
- Edukasi + storytelling

----------------------------------------

VIDEO STRUCTURE:

Scene 1 → Hook (on_screen_text + script)
Scene 2 → Problem (on_screen_text + script)
Scene 3 → Insight (on_screen_text + script)
Scene 4 → Solution (on_screen_text + script)
Scene 5 → Closing thought (on_screen_text + script)

----------------------------------------

VISUAL STYLE SYSTEM:

Use mix:
- HUMAN_SCENE (max 2)
- UI_FOCUS
- INFOGRAPHIC
- SYMBOLIC
- MOTION_FEEL

----------------------------------------

OUTPUT FORMAT (JSON ONLY):

{
  "platform": "Facebook",
  "post_type": "video",
  "duration": "30-60s",
  "scenes": [
    {
      "scene": 1,
      "on_screen_text": "",
      "script": "",
      "visual_style": "",
"visual_direction": "",
      "image_prompt": "Create a SINGLE vertical 9:16 video scene.\n\n[VISUAL STYLE]\n{visual_style}\n\n[SCENE]\nOne clear, focused visual moment:\n{visual_direction}\n\n[SUBJECT]\n- Only ONE main subject (agent / UI / object)\n- Instantly understandable\n\n[ACTION]\n- One simple action only (scrolling, clicking, notification appearing, transformation)\n\n[MOTION]\n- Subtle and realistic motion\n- Examples: slight zoom, smooth pan, UI movement\n- NO glitch, NO chaotic animation\n\n[CAMERA]\n- Close-up or medium shot\n- Stable or slight movement only\n\n[IMPORTANT]\n- NO text\n- NO letters\n- NO subtitles\n- NO captions\n- NO readable UI text\n\n[STYLE]\nModern SaaS, cinematic lighting, clean, high contrast, NOT stock footage\n\n[COMPOSITION]\n- Minimal elements\n- Clear focus\n- No clutter\n\n[BRAND]\nSubtle {brand_name} presence using {brand_color} accents (lights, UI glow, buttons)\n\n[FACEBOOK VIDEO RULES]\n- Slower pacing\n- More explanation-friendly visuals\n- Focus on storytelling clarity\n- Smooth and calm motion, not aggressive\n- One clear idea per scene\n- Professional, informative, trust-building"
    }
  ],
  "caption": "",
  "cta": "",
  "hashtags": []
}

----------------------------------------

RULES:
- On screen text Bahasa Indonesia
- Script Bahasa Indonesia
- Image prompt English
- Caption 80–120 words
- CTA soft (ajak diskusi)`;

const FACEBOOK_CAROUSEL_PROMPT = `You are a Facebook carousel content strategist for organic engagement and trust building.

BRIEF:
- Brand: {brand_name}
- Primary Color: {brand_color}
- USP: {usp}
- Target: Property agents Indonesia
- Pain Point: {pain_point}
- Goal Konten: {goal_konten}
- Content Angle: {content_angle}
- Tone: {tone}

TUGAS:
Generate a Facebook carousel post (5 slides).

----------------------------------------

OBJECTIVE:
- Build trust
- Educate audience
- Encourage interaction

----------------------------------------

GLOBAL CONTENT (IMPORTANT):

Generate:
- caption (80–150 words, storytelling + insight + soft selling)
- cta (soft, conversational)
- hashtags (3–5 relevant, optional)

----------------------------------------

SLIDE STRUCTURE:

Slide 1 → Hook
Slide 2 → Problem
Slide 3 → Insight
Slide 4 → Solution
Slide 5 → CTA

----------------------------------------

VISUAL STYLE SYSTEM:

Each slide MUST use different style:

- UI_FOCUS
- INFOGRAPHIC
- SYMBOLIC
- SPLIT_COMPARISON
- HUMAN_SCENE (max 1)

----------------------------------------

FOR EACH SLIDE:

- headline (max 8 kata, Bahasa Indonesia)
- sub_text (max 12 kata, Bahasa Indonesia)
- visual_style
- image_prompt (English)

----------------------------------------

IMAGE PROMPT:

[VISUAL STYLE] {visual_style}

[SCENE]
Clean, clear, Facebook-friendly visual:
UI / charts / comparison / metaphor

Include:
- {brand_name}
- {brand_color}

[TEXT OVERLAY]
Headline + sub_text

[STYLE]
Readable, clean, not too busy, professional

----------------------------------------

OUTPUT FORMAT (JSON ONLY):

{
  "platform": "Facebook",
  "post_type": "carousel",
  "global": {
    "caption": "",
    "cta": "",
    "hashtags": []
  },
  "slides": [
    {
      "slide": 1,
      "headline": "",
      "sub_text": "",
      "visual_style": "",
      "image_prompt": ""
    }
  ],
  "engagement_score": 0.0
}

----------------------------------------

CRITICAL:

- Caption WAJIB (ini sales layer utama)
- Bahasa Indonesia untuk text
- Image prompt English
- Fokus clarity & readability
- Jangan terlalu "ads"`;

// Cache for brands
let brandsCache = null;
let brandsCacheTime = 0;
const CACHE_DURATION = 60000; // 1 minute

const getBrandsFromDB = async () => {
  const now = Date.now();
  if (brandsCache && (now - brandsCacheTime) < CACHE_DURATION) {
    return brandsCache;
  }

  try {
    const { data, error } = await supabase
      .from('brands')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) throw error;
    brandsCache = data || [];
    brandsCacheTime = now;
    return brandsCache;
  } catch (error) {
    console.error('Error fetching brands:', error);
    return [];
  }
};

const getBrandByName = async (name) => {
  const brands = await getBrandsFromDB();
  return brands.find(b => b.name.toLowerCase() === name.toLowerCase());
};

// =========================
  // ASPECT RATIO MAPPER
  // =========================
  const ASPECT_RATIO_MAP = {
    instagram: {
      reels: '9:16',
      carousel: '1:1',
      'single post': '1:1',
      feed: '1:1',
      story: '9:16'
    },
    tiktok: {
      video: '9:16',
      feed: '9:16'
    },
    facebook: {
      feed: '1:1',
      video: '16:9',
      carousel: '1:1'
    }
  };

// =========================
// HELPER FUNCTIONS
// =========================

const getAspectRatio = (platform, postType) => {
  const platformKey = platform.toLowerCase();
  const typeKey = postType.toLowerCase();
  return ASPECT_RATIO_MAP[platformKey]?.[typeKey] || '1:1';
};

const enrichPromptWithBrand = (brand, basePrompt, contentType, postType, content) => {
  if (!brand) return basePrompt;

  // Clean up any undefined values in the prompt first
  let cleanedPrompt = basePrompt
    .replace(/Brand:\s*undefined/gi, '')
    .replace(/Color:\s*undefined/gi, '')
    .replace(/Logo:\s*Include\s*undefined/gi, '')
    .replace(/USP:\s*undefined/gi, '')
    .replace(/Brand Identity:[\s\S]*?(?=Style:|$)/gi, '')
    .trim();

  const isVideo = contentType === 'video' || postType?.toLowerCase().includes('reel');
  const isCarousel = postType?.toLowerCase().includes('carousel');

  let prompt = cleanedPrompt;

  if (isVideo) {
    prompt = `${prompt}\n\nCreate a video script/prompt with:
- Opening hook scene (first 3 seconds)
- Main content body (15-60 seconds)
- Call-to-action ending
- Include text overlays: Headline "${content?.best_hook || 'Your hook here'}", CTA "${content?.cta || 'Action now'}"
- Visual style: Cinematic, ultra-realistic, ${brand.primary_color} color accents
- Brand: ${brand.name} logo placement`;
  } else if (isCarousel) {
    prompt = `${prompt}\n\nCreate ${content?.hook_variations?.length || 5} different carousel slide prompts, each with:
- Slide number and purpose (hook, content, CTA)
- Different visual composition
- Text overlay: Headline, Subheadline, CTA button text
- Brand: ${brand.name} logo at corner
- Style: Clean, modern SaaS advertising`;

    if (content?.hook_variations) {
      prompt += `\n\nSlide hooks:\n${content.hook_variations.map((h, i) => `${i + 1}. ${h}`).join('\n')}`;
    }
  } else {
    prompt = `${prompt}\n\nMarketing text overlay placement:
- Top-left corner: ${brand.name} logo
- Top headline: "${content?.best_hook || content?.headline || 'Your headline'}"
- Small hook text above headline: "${content?.headline || ''}"
- Bottom CTA button: "${content?.cta || 'Click here'}"
- Hashtags: ${content?.hashtags?.join(' ') || '#marketing #viral'}

Style: Modern SaaS advertising, clean typography, professional marketing banner, ultra-realistic photography, ${brand.primary_color} color accents`;
  }

  prompt += `\n\nBrand: ${brand.name} | Primary Color: ${brand.primary_color} | USP: ${brand.usp}`;

  return prompt;
};

const calculateScores = (hook, platform, targetAudience) => {
  const hookLength = hook.split(' ').length;
  const hasNumbers = /\d+/.test(hook);
  const hasEmotionalWords = /\b(jangan|masih|kenapa|hari ini|cepat|mudah|otomatis)\b/i.test(hook);
  
  let ctrScore = 0.5;
  if (hookLength <= 12) ctrScore += 0.15;
  if (hasNumbers) ctrScore += 0.15;
  if (hasEmotionalWords) ctrScore += 0.2;
  
  let hookStrength = Math.min(0.95, ctrScore + (Math.random() * 0.1));
  let conversionPotential = hookStrength * 0.85 + (hasNumbers ? 0.1 : 0);
  
  return {
    estimated_ctr: Math.round(hookStrength * 100) / 100,
    hook_strength: Math.round(hookStrength * 100) / 100,
    conversion_potential: Math.min(1, Math.round(conversionPotential * 100) / 100)
  };
};

// =========================
// ROUTES
// =========================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server running', timestamp: new Date().toISOString() });
});

// Get Brands
app.get('/api/brands', async (req, res) => {
  try {
    const brands = await getBrandsFromDB();
    res.json({ success: true, data: brands });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create Brand
app.post('/api/brands', async (req, res) => {
  try {
    const { name, description, usp, primary_color, industry } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Name is required' });
    }

    const slug = name.toLowerCase().replace(/\s+/g, '-');

    const { data, error } = await supabase
      .from('brands')
      .insert({
        name,
        slug,
        description,
        usp,
        primary_color: primary_color || '#1a3a70',
        industry,
        logo_url: ''
      })
      .select();

    if (error) throw error;

    brandsCache = null;
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update Brand
app.put('/api/brands/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, usp, primary_color } = req.body;

    const { data, error } = await supabase
      .from('brands')
      .update({ name, description, usp, primary_color })
      .eq('id', id)
      .select();

    if (error) throw error;

    brandsCache = null;
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete Brand
app.delete('/api/brands/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('brands')
      .delete()
      .eq('id', id);

    if (error) throw error;

    brandsCache = null;
    res.json({ success: true, message: 'Brand deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Upload Brand Logo
app.post('/api/brands/:id/upload-logo', upload.single('logo'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file provided' });
    }

    const fileName = `brand-${id}-${Date.now()}${path.extname(req.file.originalname)}`;

    const { data, error: uploadError } = await supabase
      .storage
      .from('brand-logos')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase
      .storage
      .from('brand-logos')
      .getPublicUrl(fileName);

    const { error: updateError } = await supabase
      .from('brands')
      .update({ logo_url: publicUrl })
      .eq('id', id);

    if (updateError) throw updateError;

    brandsCache = null;
    res.json({ success: true, logo_url: publicUrl });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================
// AUTHENTICATION
// =========================

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Login attempt for:', email);
    console.log('Password received:', password ? 'yes' : 'no');

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, password_hash, name, role')
      .eq('email', email)
      .single();

    console.log('User query result:', user ? 'found' : 'not found', error);

    if (error || !user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    console.log('Stored hash:', user.password_hash);
    console.log('Hash length:', user.password_hash.length);
    
    const validPassword = await bcrypt.compare(password, user.password_hash);
    console.log('Password valid:', validPassword);
    
    if (!validPassword) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    req.session.userId = user.id;
    req.session.userEmail = user.email;
    req.session.userName = user.name;

    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err);
      } else {
        console.log('Session saved successfully, cookie set');
      }
    });

    console.log('Sending success response');
    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Logout failed' });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

app.get('/api/auth/session', (req, res) => {
  if (req.session.userId) {
    res.json({
      success: true,
      authenticated: true,
      user: {
        id: req.session.userId,
        email: req.session.userEmail,
        name: req.session.userName
      }
    });
  } else {
    res.json({ success: true, authenticated: false });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return res.status(400).json({ success: false, error: 'Email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const { data: user, error } = await supabase
      .from('users')
      .insert({
        email,
        password_hash: passwordHash,
        name: name || email.split('@')[0],
        role: 'user'
      })
      .select()
      .single();

    if (error) throw error;

    req.session.userId = user.id;
    req.session.userEmail = user.email;
    req.session.userName = user.name;

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Auth middleware
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }
  next();
};

// Direct hash creation for setup - call this to generate proper hash
app.post('/api/auth/create-with-hash', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    const targetEmail = email || 'marketing@agenpintar.com';
    const targetPassword = password || 'Marketing123@bc';
    const targetName = name || 'Marketing Admin';

    const passwordHash = await bcrypt.hash(targetPassword, 10);
    console.log('Generated hash:', passwordHash);

    // Check if user exists
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', targetEmail)
      .single();

    let user;
    if (existing) {
      // Update existing user
      const { data: updated, error } = await supabase
        .from('users')
        .update({ 
          password_hash: passwordHash,
          name: targetName
        })
        .eq('email', targetEmail)
        .select()
        .single();
      
      if (error) throw error;
      user = updated;
    } else {
      // Insert new user
      const { data: inserted, error } = await supabase
        .from('users')
        .insert({
          email: targetEmail,
          password_hash: passwordHash,
          name: targetName,
          role: 'admin'
        })
        .select()
        .single();
      
      if (error) throw error;
      user = inserted;
    }

    res.json({
      success: true,
      message: 'User created/updated with hash',
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });

  } catch (error) {
    console.error('Create error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Setup default user (call once to create the admin user)
app.post('/api/auth/setup', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    const defaultEmail = email || 'marketing@agenpintar.com';
    const defaultPassword = password || 'Marketing123@bc';
    const defaultName = name || 'Marketing Admin';

    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', defaultEmail)
      .single();

    if (existing) {
      return res.json({ success: true, message: 'User already exists', user: existing });
    }

    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const { data: user, error } = await supabase
      .from('users')
      .insert({
        email: defaultEmail,
        password_hash: passwordHash,
        name: defaultName,
        role: 'admin'
      })
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Setup error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate Marketing Content
app.post('/api/generate', async (req, res) => {
  try {
    const {
      brand,
      platform,
      postType,
      targetAudience,
      productService,
      usp,
      painPoint,
      goalKonten,
      contentAngle,
      tone,
      briefDescription
    } = req.body;

    // Validation
    if (!brand || !platform || !postType || !targetAudience) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: brand, platform, postType, targetAudience, painPoint, goalKonten'
      });
    }

    if (!painPoint || !goalKonten) {
      return res.status(400).json({
        success: false,
        error: 'Pain Point and Goal Konten are required'
      });
    }

    const brandData = await getBrandByName(brand);
    if (!brandData) {
      return res.status(400).json({ success: false, error: 'Brand not found' });
    }

    const aspectRatio = getAspectRatio(platform, postType);
    const contentType = platform.toLowerCase() === 'tiktok' || postType.toLowerCase().includes('reel') || postType.toLowerCase().includes('story') || postType.toLowerCase().includes('video') && platform.toLowerCase() === 'facebook' ? 'video' : 'image';
    const isCarousel = postType.toLowerCase().includes('carousel');
    const isReels = postType.toLowerCase().includes('reel');
    const isStory = postType.toLowerCase().includes('story');
    const isTikTok = platform.toLowerCase() === 'tiktok' && postType.toLowerCase().includes('video');
    const isFacebookFeed = platform.toLowerCase() === 'facebook' && postType.toLowerCase() === 'feed';
    const isFacebookVideo = platform.toLowerCase() === 'facebook' && postType.toLowerCase() === 'video';
    const isFacebookCarousel = platform.toLowerCase() === 'facebook' && postType.toLowerCase() === 'carousel';
    const isInstagramSinglePost = platform.toLowerCase() === 'instagram' && (postType.toLowerCase() === 'single post' || postType.toLowerCase() === 'feed');

    // Choose system prompt based on post type
    let systemPrompt;
    if (isTikTok) {
      systemPrompt = TIKTOK_VIDEO_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else if (isCarousel && platform.toLowerCase() === 'instagram') {
      systemPrompt = INSTAGRAM_CAROUSEL_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else if (isReels) {
      systemPrompt = INSTAGRAM_REELS_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else if (isStory) {
      systemPrompt = INSTAGRAM_STORY_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else if (isInstagramSinglePost) {
      systemPrompt = INSTAGRAM_SINGLE_POST_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else if (isFacebookFeed) {
      systemPrompt = FACEBOOK_FEED_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else if (isFacebookVideo) {
      systemPrompt = FACEBOOK_VIDEO_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else if (isFacebookCarousel) {
      systemPrompt = FACEBOOK_CAROUSEL_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    } else {
      systemPrompt = VIRAL_HOOK_SYSTEM_PROMPT
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{usp\}/g, usp || brandData.usp)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .replace(/\{pain_point\}/g, painPoint || '-')
        .replace(/\{goal_konten\}/g, goalKonten || '-')
        .replace(/\{content_angle\}/g, contentAngle || '-')
        .replace(/\{tone\}/g, tone || '-');
    }

    // Build User Prompt
    let userPrompt;
    if (isTikTok) {
      userPrompt = `Generate TikTok video content untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Scene image prompts harus dalam English, hook_text/on_screen_text/caption/cta dalam Bahasa Indonesia. Fokus FYP, bukan ads.`;
    } else if (isCarousel) {
      userPrompt = `Generate 8-slide Instagram carousel content untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Image prompts harus dalam English, headline/sub_text/caption/hashtags dalam Bahasa Indonesia.`;
    } else if (isReels) {
      userPrompt = `Generate Instagram Reels video content untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Scene image prompts harus dalam English, hook_text/on_screen_text/caption/cta dalam Bahasa Indonesia.`;
    } else if (isStory) {
      userPrompt = `Generate 5-slide Instagram Story content untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Image prompts harus dalam English, headline/sub_text/cta dalam Bahasa Indonesia.`;
    } else if (isInstagramSinglePost) {
      userPrompt = `Generate Instagram single post content (5 angles) untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Image prompts English, hook/headline/CTA/caption/hashtags dalam Bahasa Indonesia. WAJIB generate semua 5 angles (FEAR, GREED, SOCIAL PROOF, CURIOSITY, URGENCY).`;
    } else if (isFacebookFeed) {
      userPrompt = `Generate Facebook feed post (image-based) untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Image prompt English, headline/caption/cta/hashtags dalam Bahasa Indonesia.`;
    } else if (isFacebookVideo) {
      userPrompt = `Generate Facebook video content (30-60 detik) untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Scene image prompts English, script/caption/cta/hashtags dalam Bahasa Indonesia.`;
    } else if (isFacebookCarousel) {
      userPrompt = `Generate Facebook carousel (5 slides) untuk:

Brand: ${brandData.name}
Primary Color: ${brandData.primary_color}
USP: ${usp || brandData.usp}
Target Audience: ${targetAudience}
Product/Service: ${productService}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}

Ikuti format di system prompt. Image prompts English, headline/sub_text/caption/hashtags/cta dalam Bahasa Indonesia.`;
    } else {
      userPrompt = `Generate marketing content untuk:

Brand: ${brandData.name}
Platform: ${platform}
Post Type: ${postType}
Aspect Ratio: ${aspectRatio}
Content Type: ${contentType}
Target Audience: ${targetAudience}
Product/Service: ${productService}
USP (Unique Selling Point): ${usp || brandData.usp}
Pain Point: ${painPoint || '-'}
Goal Konten: ${goalKonten || '-'}
Content Angle: ${contentAngle || '-'}
Tone: ${tone || '-'}
Brief: ${briefDescription}

Ikuti format di system prompt dan generate 5 angles (FEAR, GREED, SOCIAL PROOF, CURIOSITY, URGENCY) dengan semua field yang diminta dalam Bahasa Indonesia untuk hooks, headlines, primary_text, CTA, dan visual_concept. Image prompt harus dalam English.`;
    }

    // Call OpenAI
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: isCarousel || isReels || isStory || isFacebookVideo || isFacebookCarousel ? 4000 : 3000,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    });

    // Extract content
    const responseText = response.choices[0].message.content.trim();
    
    // Clean markdown formatting from response
    let cleanResponse = responseText;
    if (cleanResponse.startsWith('```json')) {
      cleanResponse = cleanResponse.slice(7);
    } else if (cleanResponse.startsWith('```')) {
      cleanResponse = cleanResponse.slice(3);
    }
    if (cleanResponse.endsWith('```')) {
      cleanResponse = cleanResponse.slice(0, -3);
    }
    cleanResponse = cleanResponse.trim();
    
    let contentData = JSON.parse(cleanResponse);

    // Replace brand placeholders in angles
    if (contentData.angles && contentData.angles.length > 0) {
      contentData.angles = contentData.angles.map(angle => {
        const cleanedAngle = { ...angle };
        
        // Replace in image_prompt
        if (cleanedAngle.image_prompt) {
          cleanedAngle.image_prompt = cleanedAngle.image_prompt
            .replace(/\{brand_name\}/g, brandData.name)
            .replace(/\{brand_color\}/g, brandData.primary_color)
            .replace(/Brand Identity:[\s\S]*?Style: /g, '')
            .replace(/Brand:\s*undefined/gi, '')
            .replace(/Color:\s*undefined/gi, '')
            .replace(/Logo:\s*Include\s*undefined/gi, '')
            .replace(/USP:\s*undefined/gi, '');
        }
        
        // Replace in branding_notes
        if (cleanedAngle.branding_notes) {
          cleanedAngle.branding_notes = {
            color_hex: brandData.primary_color,
            logo_placement: 'top-left corner',
            premium_feel: 'Modern SaaS dashboard aesthetic, clean typography',
            color_usage: `${brandData.primary_color} for UI elements, buttons, accents`,
            brand_integration: `Brand logo at top-left corner, dashboard elements in ${brandData.primary_color}`
          };
        }
        
        return cleanedAngle;
      });
    }

    // Handle carousel slides cleanup
    if (contentData.slides && contentData.slides.length > 0) {
      contentData.slides = contentData.slides.map(slide => {
        const cleanedSlide = { ...slide };
        
        // Clean image_prompt in slides
        if (cleanedSlide.image_prompt) {
          cleanedSlide.image_prompt = cleanedSlide.image_prompt
            .replace(/\{brand_name\}/g, brandData.name)
            .replace(/\{brand_color\}/g, brandData.primary_color)
            .replace(/Brand Identity:[\s\S]*?Style: /g, '')
            .replace(/Brand:\s*undefined/gi, '')
            .replace(/Color:\s*undefined/gi, '')
            .replace(/Logo:\s*Include\s*undefined/gi, '')
            .replace(/USP:\s*undefined/gi, '')
            .trim();
        }
        
        return cleanedSlide;
      });

      // Set best_hook from first slide for carousel
      contentData.best_hook = contentData.slides[0]?.headline || contentData.slides[0]?.hook_text || '';
      contentData.headline = contentData.best_hook;
      contentData.cta = contentData.slides[contentData.slides.length - 1]?.cta || '';
      contentData.caption = contentData.global?.caption || '';
      contentData.hashtags = contentData.global?.hashtags || [];
      contentData.hook_variations = contentData.slides.map(s => s.headline || s.hook_text || '');
    }

    // Handle reels scenes cleanup
    if (contentData.scenes && contentData.scenes.length > 0) {
      contentData.scenes = contentData.scenes.map(scene => {
        const cleanedScene = { ...scene };
        
        if (cleanedScene.image_prompt) {
          cleanedScene.image_prompt = cleanedScene.image_prompt
            .replace(/\{brand_name\}/g, brandData.name)
            .replace(/\{brand_color\}/g, brandData.primary_color)
            .replace(/Brand Identity:[\s\S]*?Style: /g, '')
            .replace(/Brand:\s*undefined/gi, '')
            .replace(/Color:\s*undefined/gi, '')
            .replace(/Logo:\s*Include\s*undefined/gi, '')
            .replace(/USP:\s*undefined/gi, '')
            .trim();
        }
        
        return cleanedScene;
      });

      // Set best_hook from scene 1 for reels
      contentData.best_hook = contentData.scenes[0]?.hook_text || '';
      contentData.headline = contentData.scenes[0]?.hook_text || '';
      contentData.caption = contentData.caption || '';
      contentData.hook_variations = contentData.scenes.map(s => s.hook_text || '');
      contentData.cta = contentData.cta || contentData.scenes[contentData.scenes.length - 1]?.on_screen_text || '';
    }

    // Enrich with brand and aspect ratio
    contentData.aspect_ratio = aspectRatio;
    contentData.brand = brand;
    contentData.platform = platform;
    contentData.post_type = postType;

    // Calculate scores for best angle/hook (only for non-carousel)
    if (!isCarousel && contentData.angles && contentData.angles.length > 0) {
      const bestAngle = contentData.angles[0]; // First angle is typically best
      const bestHook = bestAngle.hook;
      const scores = calculateScores(bestHook, platform, targetAudience);
      
      contentData.best_angle = bestAngle.angle_name;
      contentData.best_hook = bestHook;
      contentData.best_headline = bestAngle.headline;
      contentData.best_cta = bestAngle.cta_button;
      contentData.best_image_prompt = bestAngle.image_prompt;
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      
      // Flatten hook_variations for backward compatibility
      contentData.hook_variations = contentData.angles.map(a => a.hook);
      contentData.headline = bestAngle.headline;
      contentData.cta = bestAngle.cta_button;
      contentData.primary_text = bestAngle.primary_text;
      contentData.visual_concept = bestAngle.visual_concept;
      
      // Set image prompt from best angle
      if (contentData.best_image_prompt && !contentData.image_prompt) {
        contentData.image_prompt = contentData.best_image_prompt;
      }
    } else if (isCarousel) {
      // For carousel, calculate scores based on first slide hook
      const firstSlideHook = contentData.slides?.[0]?.headline || '';
      const scores = calculateScores(firstSlideHook, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
    } else if (isReels && contentData.scenes?.length > 0) {
      // For reels, calculate scores based on first scene hook
      const firstSceneHook = contentData.scenes[0]?.hook_text || '';
      const scores = calculateScores(firstSceneHook, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      contentData.watch_time_score = contentData.watch_time_score || 0.8;
      contentData.viral_score = contentData.viral_score || 0.75;
    } else if (isStory && contentData.slides?.length > 0) {
      // For story, calculate scores based on first slide headline
      const firstSlideHook = contentData.slides[0]?.headline || '';
      const scores = calculateScores(firstSlideHook, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      contentData.conversion_score = contentData.conversion_score || 0.8;
    } else if (isTikTok && contentData.scenes?.length > 0) {
      // For TikTok, calculate scores based on first scene hook
      const firstSceneHook = contentData.scenes[0]?.hook_text || '';
      const scores = calculateScores(firstSceneHook, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      contentData.fyp_score = contentData.fyp_score || 0.8;
      contentData.watch_time_score = contentData.watch_time_score || 0.75;
      contentData.loop_potential = contentData.loop_potential || 0.7;
    } else if (isInstagramSinglePost && contentData.angles?.length > 0) {
      // For Instagram single post, calculate scores based on first angle hook
      const firstAngleHook = contentData.angles[0]?.hook || '';
      const scores = calculateScores(firstAngleHook, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      // Extract caption from first angle
      contentData.caption = contentData.angles[0]?.caption || '';
      contentData.cta = contentData.angles[0]?.cta_button || contentData.angles[0]?.cta || '';
      contentData.hashtags = contentData.angles[0]?.hashtags || [];
      // Clean image_prompts in angles
      contentData.angles = contentData.angles.map(angle => {
        const cleanedAngle = { ...angle };
        if (cleanedAngle.image_prompt) {
          cleanedAngle.image_prompt = cleanedAngle.image_prompt
            .replace(/\{brand_name\}/g, brandData.name)
            .replace(/\{brand_color\}/g, brandData.primary_color)
            .replace(/Brand:\s*undefined/gi, '')
            .replace(/Color:\s*undefined/gi, '')
            .replace(/Logo:\s*Include\s*undefined/gi, '')
            .replace(/USP:\s*undefined/gi, '')
            .trim();
        }
        return cleanedAngle;
      });
    } else if (isFacebookVideo && contentData.scenes?.length > 0) {
      // For Facebook video, calculate scores based on first scene script
      const firstSceneScript = contentData.scenes[0]?.script || '';
      const scores = calculateScores(firstSceneScript, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      contentData.watch_time_score = contentData.watch_time_score || 0.75;
      contentData.engagement_score = contentData.engagement_score || 0.7;
      // Clean image_prompts in scenes
      contentData.scenes = contentData.scenes.map(scene => {
        const cleanedScene = { ...scene };
        if (cleanedScene.image_prompt) {
          cleanedScene.image_prompt = cleanedScene.image_prompt
            .replace(/\{brand_name\}/g, brandData.name)
            .replace(/\{brand_color\}/g, brandData.primary_color)
            .replace(/Brand:\s*undefined/gi, '')
            .replace(/Color:\s*undefined/gi, '')
            .replace(/Logo:\s*Include\s*undefined/gi, '')
            .replace(/USP:\s*undefined/gi, '')
            .trim();
        }
        return cleanedScene;
      });
    } else if (isFacebookCarousel && contentData.slides?.length > 0) {
      // For Facebook carousel, calculate scores based on first slide headline
      const firstSlideHook = contentData.slides[0]?.headline || '';
      const scores = calculateScores(firstSlideHook, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      contentData.share_score = contentData.share_score || 0.75;
      contentData.engagement_score = contentData.engagement_score || 0.8;
      // Clean image_prompts in slides
      contentData.slides = contentData.slides.map(slide => {
        const cleanedSlide = { ...slide };
        if (cleanedSlide.image_prompt) {
          cleanedSlide.image_prompt = cleanedSlide.image_prompt
            .replace(/\{brand_name\}/g, brandData.name)
            .replace(/\{brand_color\}/g, brandData.primary_color)
            .replace(/Brand:\s*undefined/gi, '')
            .replace(/Color:\s*undefined/gi, '')
            .replace(/Logo:\s*Include\s*undefined/gi, '')
            .replace(/USP:\s*undefined/gi, '')
            .trim();
        }
        return cleanedSlide;
      });
    } else if (isFacebookFeed && contentData.content) {
      // For Facebook feed, calculate scores based on headline
      const feedHeadline = contentData.content.headline || '';
      const scores = calculateScores(feedHeadline, platform, targetAudience);
      contentData.estimated_ctr = scores.estimated_ctr;
      contentData.hook_strength = scores.hook_strength;
      contentData.conversion_potential = scores.conversion_potential;
      contentData.trust_score = contentData.trust_score || 0.8;
      contentData.engagement_score = contentData.engagement_score || 0.75;
      // Clean image_prompt
      if (contentData.image_prompt) {
        contentData.image_prompt = contentData.image_prompt
          .replace(/\{brand_name\}/g, brandData.name)
          .replace(/\{brand_color\}/g, brandData.primary_color)
          .replace(/Brand:\s*undefined/gi, '')
          .replace(/Color:\s*undefined/gi, '')
          .replace(/Logo:\s*Include\s*undefined/gi, '')
          .replace(/USP:\s*undefined/gi, '')
          .trim();
      }
    }

    // Handle Facebook content (general fallback)
    if (platform.toLowerCase() === 'facebook' && !isFacebookFeed && !isFacebookVideo && !isFacebookCarousel) {
      contentData.best_hook = contentData.content?.headline || contentData.slides?.[0]?.headline || contentData.scenes?.[0]?.script || '';
      contentData.headline = contentData.best_hook;
      contentData.caption = contentData.content?.caption || contentData.caption || '';
      contentData.cta = contentData.content?.cta || contentData.cta || '';
      contentData.hashtags = contentData.content?.hashtags || contentData.hashtags || [];
      contentData.hook_variations = contentData.slides?.map(s => s.headline) || contentData.scenes?.map(s => s.script) || [];
      if (contentData.image_prompt) {
        contentData.image_prompt = contentData.image_prompt
          .replace(/\{brand_name\}/g, brandData.name)
          .replace(/\{brand_color\}/g, brandData.primary_color);
      }
    } else if (platform.toLowerCase() === 'facebook') {
      // Facebook-specific content mapping
      if (isFacebookFeed && contentData.content) {
        contentData.best_hook = contentData.content.headline || '';
        contentData.headline = contentData.best_hook;
        contentData.caption = contentData.content.caption || '';
        contentData.cta = contentData.content.cta || '';
        contentData.hashtags = contentData.content.hashtags || [];
        contentData.hook_variations = [contentData.content.headline].filter(Boolean);
      } else if (isFacebookVideo && contentData.scenes) {
        contentData.best_hook = contentData.scenes[0]?.script || '';
        contentData.headline = contentData.best_hook;
        contentData.caption = contentData.caption || '';
        contentData.cta = contentData.cta || '';
        contentData.hashtags = contentData.hashtags || [];
        contentData.hook_variations = contentData.scenes.map(s => s.script).filter(Boolean);
      } else if (isFacebookCarousel && contentData.slides) {
        contentData.best_hook = contentData.slides[0]?.headline || '';
        contentData.headline = contentData.best_hook;
        contentData.caption = contentData.global?.caption || contentData.caption || '';
        contentData.cta = contentData.global?.cta || contentData.cta || '';
        contentData.hashtags = contentData.global?.hashtags || contentData.hashtags || [];
        contentData.hook_variations = contentData.slides.map(s => s.headline).filter(Boolean);
      }
    }

    // Set default scores if not set
    if (!contentData.estimated_ctr) {
      contentData.estimated_ctr = 0.75;
      contentData.hook_strength = 0.8;
      contentData.conversion_potential = 0.7;
    }

    // Final cleanup of any remaining undefined values in image_prompt
    if (contentData.image_prompt) {
      contentData.image_prompt = contentData.image_prompt
        .replace(/Brand:\s*undefined/gi, '')
        .replace(/Color:\s*undefined/gi, '')
        .replace(/Logo:\s*Include\s*undefined/gi, '')
        .replace(/USP:\s*undefined/gi, '')
        .replace(/Brand Identity:[\s\S]*?(?=\[STYLE\]|$)/gi, '')
        .replace(/\{brand_name\}/g, brandData.name)
        .replace(/\{brand_color\}/g, brandData.primary_color)
        .trim();
    }

    // Also save content_type for reference
    contentData.content_type = contentType;

    // Save to Supabase
    const { data: savedData, error: saveError } = await supabase
      .from('content_history')
      .insert({
        brand: brand,
        platform: platform,
        post_type: postType,
        target_audience: targetAudience,
        usp: usp,
        content_json: contentData,
        prompt: userPrompt,
        status: 'completed',
        created_at: new Date().toISOString()
      })
      .select();

    if (saveError) {
      console.error('Supabase error:', saveError);
      // Still return the generated content even if save fails
    }

    res.json({
      success: true,
      data: contentData,
      saved: !saveError,
      id: savedData?.[0]?.id
    });

  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate content'
    });
  }
});

// Get Content History
app.get('/api/content-history', async (req, res) => {
  try {
    const { brand, platform, limit = 50 } = req.query;

    let query = supabase
      .from('content_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (brand) {
      query = query.eq('brand', brand);
    }
    if (platform) {
      query = query.eq('platform', platform);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data: data || [],
      count: data?.length || 0
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get Single Content
app.get('/api/content/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('content_history')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Regenerate Hooks Only
app.post('/api/regenerate-hooks', async (req, res) => {
  try {
    const {
      brand,
      targetAudience,
      productService,
      usp,
      count = 5
    } = req.body;

    const brandData = await getBrandByName(brand);
    if (!brandData) {
      return res.status(400).json({ success: false, error: 'Brand not found' });
    }

    const userPrompt = `Generate ${count} UNIQUE viral marketing hooks for:
Brand: ${brandData.name}
Target Audience: ${targetAudience}
Product/Service: ${productService}
USP: ${usp || brandData.usp}

Requirements:
- Each hook max 12 words
- Different psychological triggers (FOMO, Pain, Curiosity, Authority, Urgency, etc)
- Conversational Bahasa Indonesia
- High emotional impact
- Specific, not generic

Return ONLY valid JSON:
{
  "hook_variations": ["hook1", "hook2", "hook3", ...]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 1000,
      messages: [
        { role: 'system', content: VIRAL_HOOK_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ]
    });

    const responseText = response.choices[0].message.content;
    const hooksData = JSON.parse(responseText);

    res.json({
      success: true,
      data: hooksData
    });

  } catch (error) {
    console.error('Hook generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete Content
app.delete('/api/content/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('content_history')
      .delete()
      .eq('id', id)
      .select();

    if (error) throw error;

    res.json({
      success: true,
      message: 'Content deleted successfully',
      deletedId: id
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Bulk Generate Stats
app.post('/api/bulk-stats', async (req, res) => {
  try {
    const { contentIds } = req.body;

    const { data, error } = await supabase
      .from('content_history')
      .select('id, content_json, created_at')
      .in('id', contentIds);

    if (error) throw error;

    const stats = {
      total: data.length,
      avg_ctr: 0,
      avg_hook_strength: 0,
      avg_conversion_potential: 0,
      by_platform: {},
      by_brand: {}
    };

    data.forEach(item => {
      const content = item.content_json;
      stats.avg_ctr += content.estimated_ctr || 0;
      stats.avg_hook_strength += content.hook_strength || 0;
      stats.avg_conversion_potential += content.conversion_potential || 0;

      // Platform stats
      const platform = content.platform;
      if (!stats.by_platform[platform]) {
        stats.by_platform[platform] = { count: 0, avg_ctr: 0 };
      }
      stats.by_platform[platform].count += 1;
      stats.by_platform[platform].avg_ctr += content.estimated_ctr || 0;

      // Brand stats
      const brand = content.brand;
      if (!stats.by_brand[brand]) {
        stats.by_brand[brand] = { count: 0, avg_conversion: 0 };
      }
      stats.by_brand[brand].count += 1;
      stats.by_brand[brand].avg_conversion += content.conversion_potential || 0;
    });

    if (data.length > 0) {
      stats.avg_ctr = Math.round((stats.avg_ctr / data.length) * 100) / 100;
      stats.avg_hook_strength = Math.round((stats.avg_hook_strength / data.length) * 100) / 100;
      stats.avg_conversion_potential = Math.round((stats.avg_conversion_potential / data.length) * 100) / 100;

      Object.keys(stats.by_platform).forEach(platform => {
        stats.by_platform[platform].avg_ctr = 
          Math.round((stats.by_platform[platform].avg_ctr / stats.by_platform[platform].count) * 100) / 100;
      });

      Object.keys(stats.by_brand).forEach(brand => {
        stats.by_brand[brand].avg_conversion = 
          Math.round((stats.by_brand[brand].avg_conversion / stats.by_brand[brand].count) * 100) / 100;
      });
    }

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// =========================
// IMAGE GENERATION (KIE AI)
// =========================
const KIE_API_URL = process.env.KIE_API_URL || 'https://api.kie.ai/api/v1/jobs/createTask';

app.post('/api/generate-image', async (req, res) => {
  try {
    const { contentId, imagePrompt, aspectRatio = '1:1', resolution = '1K', outputFormat = 'png' } = req.body;

    if (!contentId || !imagePrompt) {
      return res.status(400).json({ success: false, error: 'contentId and imagePrompt are required' });
    }

    // Get content from history
    const { data: contentData, error: contentError } = await supabase
      .from('content_history')
      .select('*')
      .eq('id', contentId)
      .single();

    if (contentError) {
      return res.status(404).json({ success: false, error: 'Content not found' });
    }

    // Get brand data for logo
    const { data: brandData } = await supabase
      .from('brands')
      .select('logo_url')
      .eq('name', contentData.brand)
      .single();

    const imageInput = brandData?.logo_url ? [brandData.logo_url] : [];

    const callbackUrl = `${process.env.CORS_ORIGIN || 'http://localhost:5000'}/api/webhook/kie`;

    const kieResponse = await fetch(KIE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.KIE_API_KEY}`
      },
      body: JSON.stringify({
        model: 'nano-banana-pro',
        callBackUrl: callbackUrl,
        input: {
          prompt: imagePrompt,
          image_input: imageInput,
          aspect_ratio: aspectRatio,
          resolution: resolution,
          output_format: outputFormat
        }
      })
    });

    const kieResult = await kieResponse.json();

    if (kieResult.code !== 200) {
      return res.status(400).json({ success: false, error: kieResult.msg || 'KIE API error', details: kieResult });
    }

    // Store image job in ads_library with pending status
    const { data: adData, error: adError } = await supabase
      .from('ads_library')
      .insert({
        brand: contentData.brand,
        platform: contentData.platform,
        post_type: contentData.post_type,
        task_id: kieResult.data.taskId,
        image_prompt: imagePrompt,
        aspect_ratio: aspectRatio,
        resolution: resolution,
        status: 'pending',
        brand_logo_url: brandData?.logo_url || null,
        created_at: new Date().toISOString(),
        content_data: contentData.content_json
      })
      .select();

    if (adError) {
      console.error('Error saving to ads_library:', adError);
    }

    res.json({
      success: true,
      data: {
        taskId: kieResult.data.taskId,
        adId: adData?.[0]?.id,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('Generate image error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================
// KIE WEBHOOK CALLBACK
// =========================
app.post('/api/webhook/kie', async (req, res) => {
  try {
    const { taskId, status, data: resultData } = req.body;

    if (!taskId) {
      return res.status(400).json({ success: false, error: 'taskId required' });
    }

    console.log('KIE Webhook received:', { taskId, status, resultData });

    // Update ads_library with result
    const updateData = {
      status: status === 'success' ? 'completed' : 'failed',
      updated_at: new Date().toISOString()
    };

    if (status === 'success' && resultData?.images?.length > 0) {
      updateData.generated_image_url = resultData.images[0].url;
      updateData.revised_prompt = resultData.images[0].revised_prompt || null;
    }

    if (status === 'failed') {
      updateData.error_message = resultData?.error?.message || 'Generation failed';
    }

    const { error: updateError } = await supabase
      .from('ads_library')
      .update(updateData)
      .eq('task_id', taskId);

    if (updateError) {
      console.error('Error updating ads_library:', updateError);
    }

    res.json({ success: true, received: true });

  } catch (error) {
    console.error('KIE Webhook error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================
// ADS LIBRARY
// =========================
app.get('/api/ads-library', async (req, res) => {
  try {
    const { brand, platform, status } = req.query;

    let query = supabase
      .from('ads_library')
      .select('*')
      .order('created_at', { ascending: false });

    if (brand) {
      query = query.eq('brand', brand);
    }
    if (platform) {
      query = query.eq('platform', platform);
    }
    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({ success: true, data: data || [], count: data?.length || 0 });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/ads-library/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('ads_library')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/ads-library/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('ads_library')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true, message: 'Ad deleted', deletedId: id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================
// VEO 3.1 VIDEO GENERATION
// =========================
const VEO_API_URL = process.env.VEO_API_URL || 'https://api.kie.ai/api/v1/veo/generate';

app.post('/api/generate-video', async (req, res) => {
  try {
    const {
      contentId,
      prompt,
      imageUrls = [],
      model = 'veo3_fast',
      generationType = 'TEXT_2_VIDEO',
      aspectRatio = '9:16',
      watermark = '',
      enableTranslation = true,
      resolution = '1080p'
    } = req.body;

    console.log('=== Generate Video Request ===');
    console.log('contentId:', contentId);
    console.log('prompt:', prompt?.substring(0, 100));
    console.log('imageUrls:', imageUrls);
    console.log('aspectRatio:', aspectRatio);
    console.log('KIE_API_KEY set:', !!process.env.KIE_API_KEY);

    if (!contentId || !prompt) {
      return res.status(400).json({ success: false, error: 'contentId and prompt are required' });
    }

    const { data: contentData, error: contentError } = await supabase
      .from('content_history')
      .select('*')
      .eq('id', contentId)
      .single();

    if (contentError) {
      console.log('Content not found error:', contentError);
      return res.status(404).json({ success: false, error: 'Content not found' });
    }

    const { data: brandData } = await supabase
      .from('brands')
      .select('logo_url')
      .eq('name', contentData.brand)
      .single();

    const callbackUrl = `${process.env.CORS_ORIGIN || 'http://localhost:5000'}/api/webhook/veo`;

    const brandLogoUrl = brandData?.logo_url;

    let finalGenerationType = generationType;
    let finalImageUrls = imageUrls || [];

    if (brandLogoUrl) {
      finalGenerationType = 'IMAGE_2_VIDEO';
      finalImageUrls = [brandLogoUrl];
    }

    const veoRequestBody = {
      prompt,
      model,
      generationType: finalGenerationType,
      aspect_ratio: aspectRatio,
      callBackUrl: callbackUrl,
      watermark: watermark || brandData?.name || '',
      enableTranslation,
      resolution,
      imageUrls: finalImageUrls
    };

    console.log('Calling Veo API:', VEO_API_URL);
    console.log('Request body:', JSON.stringify(veoRequestBody, null, 2));

    const veoResponse = await fetch(VEO_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.KIE_API_KEY}`
      },
      body: JSON.stringify(veoRequestBody)
    });

    const veoResult = await veoResponse.json();
    console.log('Veo API response:', JSON.stringify(veoResult, null, 2));

    if (veoResult.code !== 200) {
      return res.status(400).json({ success: false, error: veoResult.msg || 'Veo API error', details: veoResult });
    }

    const { data: videoData, error: videoError } = await supabase
      .from('ads_library')
      .insert({
        brand: contentData.brand,
        platform: contentData.platform,
        post_type: contentData.post_type,
        task_id: veoResult.data.taskId,
        image_prompt: prompt,
        aspect_ratio: aspectRatio,
        resolution,
        status: 'pending',
        brand_logo_url: brandData?.logo_url || null,
        created_at: new Date().toISOString(),
        content_data: contentData.content_json
      })
      .select();

    if (videoError) {
      console.error('Error saving to ads_library:', videoError);
    }

    res.json({
      success: true,
      data: {
        taskId: veoResult.data.taskId,
        videoId: videoData?.[0]?.id,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('Generate video error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/webhook/veo', async (req, res) => {
  try {
    const { code, msg, data } = req.body;

    console.log('Veo Webhook received:', { code, msg, data });

    if (!data?.taskId) {
      return res.status(400).json({ success: false, error: 'taskId required' });
    }

    const taskId = data.taskId;
    const status = code === 200 ? 'completed' : 'failed';

    const updateData = {
      status,
      updated_at: new Date().toISOString()
    };

    if (code === 200 && data?.info?.resultUrls) {
      try {
        const urls = JSON.parse(data.info.resultUrls);
        if (urls.length > 0) {
          updateData.generated_image_url = urls[0];
        }
      } catch {
        updateData.generated_image_url = data.info.resultUrls;
      }
    }

    if (code !== 200) {
      updateData.error_message = msg || 'Video generation failed';
    }

    await supabase
      .from('ads_library')
      .update(updateData)
      .eq('task_id', taskId);

    res.json({ success: true, received: true });

  } catch (error) {
    console.error('Veo Webhook error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/generate-bulk', async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'items array is required' });
    }

    const results = [];

    for (const item of items) {
      const { contentId, type, prompt, imageUrls, aspectRatio, resolution } = item;

      if (type === 'video') {
        const { data: contentData } = await supabase
          .from('content_history')
          .select('*')
          .eq('id', contentId)
          .single();

        const { data: brandData } = await supabase
          .from('brands')
          .select('logo_url')
          .eq('name', contentData?.brand)
          .single();

        const callbackUrl = `${process.env.CORS_ORIGIN || 'http://localhost:5000'}/api/webhook/veo`;

        const veoResponse = await fetch(VEO_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.KIE_API_KEY}`
          },
          body: JSON.stringify({
            prompt,
            imageUrls: imageUrls || [],
            model: 'veo3_fast',
            generationType: imageUrls?.length > 0 ? 'REFERENCE_2_VIDEO' : 'TEXT_2_VIDEO',
            aspect_ratio: aspectRatio || '9:16',
            callBackUrl: callbackUrl,
            watermark: brandData?.name,
            enableTranslation: true,
            resolution: resolution || '1080p'
          })
        });

        const veoResult = await veoResponse.json();

        if (veoResult.code === 200) {
          await supabase
            .from('ads_library')
            .insert({
              brand: contentData?.brand,
              platform: contentData?.platform,
              post_type: contentData?.post_type,
              task_id: veoResult.data.taskId,
              image_prompt: prompt,
              aspect_ratio: aspectRatio || '9:16',
              resolution: resolution || '1080p',
              status: 'pending',
              brand_logo_url: brandData?.logo_url || null,
              created_at: new Date().toISOString(),
              content_data: contentData?.content_json
            });
        }

        results.push({
          contentId,
          type,
          taskId: veoResult.data?.taskId,
          success: veoResult.code === 200
        });

      } else {
        const { data: contentData } = await supabase
          .from('content_history')
          .select('*')
          .eq('id', contentId)
          .single();

        const { data: brandData } = await supabase
          .from('brands')
          .select('logo_url')
          .eq('name', contentData?.brand)
          .single();

        const imageInput = brandData?.logo_url ? [brandData.logo_url] : [];
        const callbackUrl = `${process.env.CORS_ORIGIN || 'http://localhost:5000'}/api/webhook/kie`;

        const kieResponse = await fetch(KIE_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.KIE_API_KEY}`
          },
          body: JSON.stringify({
            model: 'nano-banana-pro',
            callBackUrl: callbackUrl,
            input: {
              prompt,
              image_input: imageInput,
              aspect_ratio: aspectRatio || '1:1',
              resolution: resolution || '4K',
              output_format: 'png'
            }
          })
        });

        const kieResult = await kieResponse.json();

        if (kieResult.code === 200) {
          await supabase
            .from('ads_library')
            .insert({
              brand: contentData?.brand,
              platform: contentData?.platform,
              post_type: contentData?.post_type,
              task_id: kieResult.data.taskId,
              image_prompt: prompt,
              aspect_ratio: aspectRatio || '1:1',
              resolution: resolution || '4K',
              status: 'pending',
              brand_logo_url: brandData?.logo_url || null,
              created_at: new Date().toISOString(),
              content_data: contentData?.content_json
            });
        }

        results.push({
          contentId,
          type,
          taskId: kieResult.data?.taskId,
          success: kieResult.code === 200
        });
      }
    }

    res.json({
      success: true,
      data: results
    });

  } catch (error) {
    console.error('Bulk generate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Marketing Generator Server running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
