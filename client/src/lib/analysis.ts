import type { PersonalityScores, PersonalityType } from "@shared/schema";
import { getDominantType, getSecondaryType } from "./scoring";

const typeDescriptions: Record<PersonalityType, string> = {
  Pioneer: "Pioneers value possibilities and spark energy and imagination in those around them. They are outgoing, spontaneous, and adaptable. They gravitate toward risk-taking and big-picture thinking, preferring creative exploration over rigid structure.",
  Driver: "Drivers value challenge and momentum. They are quantitative, analytical, and logical in their approach. Competitive by nature, they experiment freely and move at a fast pace. They are direct communicators who prioritize results over consensus.",
  Integrator: "Integrators value connection and draw teams together. They are empathetic, diplomatic, and relationship-focused. Natural team players, they build consensus and create harmony within groups. They are attuned to social dynamics and prioritize people.",
  Guardian: "Guardians value stability and bring rigor and structure. They are practical, detail-oriented, and methodical in their approach. Reserved by nature, they prefer proven approaches and carefully assess risks before proceeding.",
};

const typeStrengths: Record<PersonalityType, string[]> = {
  Pioneer: [
    "Generates innovative ideas and sees connections others miss",
    "Energizes and inspires teams with contagious enthusiasm",
    "Adapts quickly to changing circumstances and thrives in ambiguity",
    "Champions new technologies, approaches, and creative solutions",
    "Thinks at a strategic, big-picture level and envisions future possibilities",
    "Creates an environment where experimentation and bold thinking flourish",
    "Reframes problems in novel ways that unlock new solutions",
    "Brings optimism and forward momentum to stalled initiatives",
  ],
  Driver: [
    "Makes decisive, data-driven decisions under pressure",
    "Drives results and maintains relentless momentum toward goals",
    "Excels at quantitative analysis, logic, and evidence-based reasoning",
    "Challenges assumptions constructively and raises the bar for performance",
    "Communicates directly and efficiently, minimizing ambiguity",
    "Sets ambitious targets and holds themselves and others accountable",
    "Cuts through complexity to identify the most efficient path forward",
    "Thrives in competitive environments and translates pressure into output",
  ],
  Integrator: [
    "Builds authentic, trust-based relationships across all levels",
    "Creates inclusive environments where every voice feels valued",
    "Reads emotional undercurrents and responds with empathy",
    "Facilitates consensus and aligns diverse stakeholders around shared goals",
    "Resolves interpersonal conflicts with diplomacy and tact",
    "Strengthens team morale, cohesion, and psychological safety",
    "Bridges communication gaps between people with different working styles",
    "Ensures decisions account for human impact and team well-being",
  ],
  Guardian: [
    "Provides rigorous, detail-oriented analysis that minimizes errors",
    "Manages risk through systematic assessment and contingency planning",
    "Creates reliable processes, systems, and documentation",
    "Maintains high quality standards and ensures compliance",
    "Plans methodically with realistic timelines and resource allocation",
    "Brings stability and groundedness during periods of uncertainty",
    "Identifies potential pitfalls and practical constraints early",
    "Preserves institutional knowledge and organizational memory",
  ],
};

const typeWeaknesses: Record<PersonalityType, string[]> = {
  Pioneer: [
    "May overlook critical details and practical constraints in pursuit of the big picture",
    "Can lose interest and disengage once initial excitement fades, leaving projects unfinished",
    "Risk of overcommitting to too many initiatives simultaneously, spreading focus thin",
    "May underestimate implementation complexity and resource requirements",
    "Can appear dismissive of process, structure, and incremental progress",
    "May inadvertently steamroll quieter team members with high energy",
    "Tendency to move on to the next idea before fully extracting value from current ones",
  ],
  Driver: [
    "Directness can feel abrupt or dismissive to relationship-oriented colleagues",
    "May push too hard and burn out team members by prioritizing pace over sustainability",
    "Can skip consensus-building steps that are important for buy-in and adoption",
    "Impatience with slower-paced processes may cause friction with detail-oriented colleagues",
    "Risk of prioritizing speed and efficiency over thoroughness and quality",
    "May view questions and concerns as obstacles rather than valuable input",
    "Competitive drive can inadvertently create adversarial dynamics within teams",
  ],
  Integrator: [
    "May avoid necessary confrontation, allowing problems to fester",
    "Can prioritize group harmony over making tough but necessary decisions",
    "Risk of decision paralysis from seeking universal consensus",
    "May take criticism too personally, impacting resilience and recovery",
    "Tendency to overextend themselves trying to accommodate everyone's needs",
    "Can struggle to deliver difficult feedback directly and clearly",
    "May defer to louder voices rather than asserting their own strong positions",
  ],
  Guardian: [
    "Can appear resistant to change, even when innovation is needed",
    "May over-analyze situations, causing delays when action is required",
    "Risk of missing the strategic big picture by focusing too heavily on details",
    "Cautious approach can slow team momentum and frustrate action-oriented colleagues",
    "May be perceived as inflexible or overly attached to established procedures",
    "Tendency to focus on what could go wrong rather than what could go right",
    "Can undervalue creative or unconventional approaches that lack proven track records",
  ],
};

export interface ToolkitSection {
  heading: string;
  items: string[];
}

export interface RecommendationToolkit {
  title: string;
  buttonLabel: string;
  framework: string;
  sections: ToolkitSection[];
}

export interface Recommendation {
  text: string;
  toolkit?: RecommendationToolkit;
}

const typeRecommendations: Record<PersonalityType, Recommendation[]> = {
  Pioneer: [
    {
      text: "Create a personal 'idea pipeline' system: capture ideas freely, then evaluate them weekly using a simple impact-vs-effort matrix before committing resources",
      toolkit: {
        title: "Idea Pipeline & Impact-Effort Matrix",
        buttonLabel: "Build Idea Pipeline",
        framework: "Based on the Eisenhower Matrix adapted for innovation management, combined with Lean Startup's build-measure-learn cycle.",
        sections: [
          {
            heading: "Step 1: Capture (Daily)",
            items: [
              "Keep a running list of every idea, no filtering. Use a notes app, voice memo, or physical notebook.",
              "For each idea, write one sentence: 'This would help [who] do [what] by [how].'",
              "Don't evaluate yet. The goal is volume and freedom.",
            ],
          },
          {
            heading: "Step 2: Evaluate Weekly (Impact vs. Effort Matrix)",
            items: [
              "Draw a 2x2 grid: X-axis = Effort (Low to High), Y-axis = Impact (Low to High).",
              "Top-Left (High Impact, Low Effort): 'Quick Wins' - do these first.",
              "Top-Right (High Impact, High Effort): 'Big Bets' - plan these carefully with a partner.",
              "Bottom-Left (Low Impact, Low Effort): 'Fill-ins' - delegate or do when time allows.",
              "Bottom-Right (Low Impact, High Effort): 'Avoid' - drop or revisit later.",
              "Place each captured idea into a quadrant. Be honest about effort.",
            ],
          },
          {
            heading: "Step 3: Commit (Weekly)",
            items: [
              "Select a maximum of 2 ideas to actively pursue this week.",
              "For each selected idea, define: one concrete next action, one success metric, and one deadline.",
              "Move remaining ideas to a 'parking lot' list for future review.",
              "At the end of the week, review: Did you complete your next actions? What did you learn?",
            ],
          },
          {
            heading: "Monthly Review Questions",
            items: [
              "How many ideas moved from capture to completion this month?",
              "Which quadrant do most of your ideas fall into? What does that tell you?",
              "Are you consistently selecting 'Quick Wins' over 'Big Bets'? If so, are you playing it safe?",
              "What's one idea from the parking lot that deserves fresh consideration?",
            ],
          },
        ],
      },
    },
    {
      text: "Partner with a Guardian or Driver to build implementation roadmaps for your strongest concepts, translating vision into concrete milestones",
    },
    {
      text: "Practice the '3-minute rule': before sharing a new idea in meetings, spend 3 minutes outlining at least one practical first step and one potential risk",
      toolkit: {
        title: "3-Minute Idea Brief Template",
        buttonLabel: "Get Idea Brief Template",
        framework: "Adapted from Amazon's 'Working Backwards' methodology and the Lean Canvas model for rapid idea structuring.",
        sections: [
          {
            heading: "The 3-Minute Brief (Complete Before Sharing Any Idea)",
            items: [
              "The Idea (1 sentence): What are you proposing, in plain language?",
              "Who Benefits: Who specifically will this help, and how will their experience improve?",
              "First Practical Step: What is the single next action to test or start this? (Must be doable this week.)",
              "One Key Risk: What's the biggest thing that could go wrong or block progress?",
              "Evidence: Is there any data, example, or precedent that supports this idea?",
            ],
          },
          {
            heading: "Quick Readiness Check",
            items: [
              "Can you explain this in 30 seconds without jargon? If not, simplify further.",
              "Would a skeptical Guardian find at least one concrete element to engage with?",
              "Does the first step require anyone else's approval? If so, identify who before the meeting.",
              "Is this genuinely new, or a variation of something you've proposed before?",
            ],
          },
          {
            heading: "After the Meeting",
            items: [
              "Record the feedback you received in 3 bullet points.",
              "Identify one person who showed interest and follow up within 24 hours.",
              "If the idea was well-received, schedule a 30-minute working session to develop it further.",
              "If it wasn't, note why and decide: iterate, park, or drop.",
            ],
          },
        ],
      },
    },
    {
      text: "Set up a weekly accountability check-in with a trusted colleague to track progress on your top 2-3 priorities and resist scope creep",
      toolkit: {
        title: "Weekly Accountability Check-in Framework",
        buttonLabel: "Set Up Accountability System",
        framework: "Based on Marshall Goldsmith's stakeholder-centered coaching model and the Agile standup methodology.",
        sections: [
          {
            heading: "Setting Up Your Accountability Partnership",
            items: [
              "Choose a partner who complements your style (ideally a Guardian or Driver who values follow-through).",
              "Agree on a recurring 15-minute weekly slot that's protected on both calendars.",
              "Establish the ground rules: this is about progress, not problem-solving. Keep it focused.",
            ],
          },
          {
            heading: "Weekly Check-in Agenda (15 minutes)",
            items: [
              "Review (5 min): What were your 2-3 priorities last week? What did you actually complete?",
              "Reflect (5 min): Where did scope creep happen? What new ideas pulled you off track?",
              "Commit (5 min): What are your 2-3 priorities for next week? Be specific and measurable.",
            ],
          },
          {
            heading: "Progress Tracking Questions",
            items: [
              "Did I complete what I committed to last week? (Yes/Partial/No)",
              "If partial or no, what got in the way? Was it a new idea or a genuine obstacle?",
              "How many new commitments did I take on this week that weren't in my original plan?",
              "Am I making progress on my most important initiative, or just staying busy?",
            ],
          },
          {
            heading: "Monthly Reset",
            items: [
              "Review your completion rate over the past 4 weeks. Target: 70% or higher.",
              "Identify your top distraction pattern. Is it new ideas, requests from others, or perfectionism?",
              "Adjust your weekly priority count: if consistently completing 1 of 3, try committing to just 2.",
            ],
          },
        ],
      },
    },
    {
      text: "Develop a pre-read habit for structured meetings: send your ideas in advance so detail-oriented colleagues can prepare, leading to more productive discussions",
    },
    {
      text: "Build 'listening rounds' into your brainstorming sessions: explicitly pause your own contributions and draw out quieter voices before synthesizing",
    },
    {
      text: "Schedule dedicated 'deep work' blocks where you commit to refining and executing existing ideas rather than generating new ones",
    },
    {
      text: "When presenting to Guardians or analytical stakeholders, lead with data and evidence before pivoting to your vision and creative framing",
    },
    {
      text: "Practice saying 'let me think about that' instead of immediately committing to new opportunities, giving yourself space to evaluate fit with current priorities",
    },
    {
      text: "Create a personal 'completion portfolio' that celebrates finished projects alongside new ideas, reinforcing the value of follow-through",
      toolkit: {
        title: "Completion Portfolio Template",
        buttonLabel: "Create Completion Portfolio",
        framework: "Inspired by the 'done list' concept from productivity research and the retrospective practices of Agile methodology.",
        sections: [
          {
            heading: "Portfolio Structure",
            items: [
              "Create a document or board with two sections: 'Completed' and 'In Progress'.",
              "For each completed project, record: the original idea, the outcome achieved, what you learned, and who helped.",
              "For in-progress items, record: the start date, current status, next milestone, and expected completion.",
            ],
          },
          {
            heading: "Weekly Portfolio Update",
            items: [
              "Move any finished items from 'In Progress' to 'Completed' with a brief outcome summary.",
              "Review 'In Progress' items: are any stalled? Flag them for attention or decision to drop.",
              "Before adding new projects, check: is there room? (Maximum 3-5 active items at any time.)",
            ],
          },
          {
            heading: "Monthly Reflection Questions",
            items: [
              "How many items moved to 'Completed' this month? Is the trend going up or down?",
              "What's my average time from idea to completion? Is that acceptable?",
              "Which completion am I most proud of? What made it succeed?",
              "Is there an item that's been 'In Progress' for more than 6 weeks? Decision time: finish, delegate, or drop.",
            ],
          },
          {
            heading: "Celebrating Completions",
            items: [
              "Share one completion per week with your team or manager to reinforce the value of follow-through.",
              "Keep a 'greatest hits' list of your top 5 completions to reference when your energy gravitates toward starting something new.",
              "Use your portfolio as evidence in performance conversations: completions demonstrate impact, not just ideas.",
            ],
          },
        ],
      },
    },
  ],
  Driver: [
    {
      text: "Before responding to proposals, pause to ask 'What am I missing?' and genuinely consider perspectives from relationship-oriented or detail-focused colleagues",
    },
    {
      text: "Adopt a '2:1 ratio' in meetings: for every challenge or critique you raise, offer at least two acknowledgments of what's working well",
      toolkit: {
        title: "2:1 Meeting Feedback Tracker",
        buttonLabel: "Get Feedback Tracker",
        framework: "Based on John Gottman's research on positive-to-negative interaction ratios and Losada's work on high-performing teams.",
        sections: [
          {
            heading: "The 2:1 Rule Explained",
            items: [
              "Research shows high-performing teams maintain at least a 3:1 positive-to-negative ratio. The 2:1 rule is a practical starting point for Drivers.",
              "Before challenging an idea, first identify two specific things that are working well or that you appreciate about the proposal.",
              "This isn't about being fake. It's about training yourself to see the full picture before going into critique mode.",
            ],
          },
          {
            heading: "Meeting Prep Template",
            items: [
              "Before the meeting, review the agenda and for each topic identify: 2 things going well + 1 constructive challenge.",
              "Write your acknowledgments as specific observations: 'The data analysis on page 3 was thorough' rather than 'Good job.'",
              "Frame challenges as questions: 'Have we considered...' or 'What would happen if...' rather than 'The problem is...'",
            ],
          },
          {
            heading: "In-Meeting Tracking",
            items: [
              "Keep a simple tally on your notepad: mark '+' for positive contributions and 'C' for challenges you raise.",
              "Before raising a challenge, glance at your tally. If you haven't hit 2:1, lead with a positive first.",
              "If you catch yourself going on a critique streak, pause and ask someone else what they think is working.",
            ],
          },
          {
            heading: "Weekly Self-Assessment",
            items: [
              "Review your meeting notes: what was your actual ratio this week?",
              "Did any of your acknowledgments lead to deeper conversations or new insights?",
              "Has anyone commented on a change in your meeting style? (Positive shifts are often noticed.)",
              "Target: maintain 2:1 consistently for 4 weeks, then consider moving to 3:1.",
            ],
          },
        ],
      },
    },
    {
      text: "Schedule informal check-ins with team members focused solely on relationship-building, not task updates or status reports",
    },
    {
      text: "When working with Integrators, lead with team impact and shared purpose before diving into metrics and outcomes",
    },
    {
      text: "Practice 'strategic patience': identify one decision per week where you deliberately slow down to allow broader input, observing how it affects quality",
    },
    {
      text: "Build 'process appreciation' by spending time understanding why Guardians value structured approaches, and publicly acknowledge when their rigor prevents costly mistakes",
    },
    {
      text: "Develop a feedback delivery framework: state the observation, explain the impact, and then ask for the other person's perspective before proposing solutions",
      toolkit: {
        title: "SBI Feedback Delivery Framework",
        buttonLabel: "Get Feedback Framework",
        framework: "Based on the Center for Creative Leadership's Situation-Behavior-Impact (SBI) model, one of the most widely validated feedback frameworks.",
        sections: [
          {
            heading: "The SBI Model",
            items: [
              "Situation: Describe the specific context. 'During yesterday's client meeting...'",
              "Behavior: Describe the observable behavior (not your interpretation). 'You interrupted the client twice during their presentation...'",
              "Impact: Describe the effect on you, the team, or the outcome. '...which made it harder to understand their full requirements.'",
              "Then ask: 'How did you see it?' to invite their perspective before proposing solutions.",
            ],
          },
          {
            heading: "Preparation Worksheet",
            items: [
              "Situation: When and where did this happen? Be specific enough that they'll remember.",
              "Behavior: What exactly did they do or say? Stick to observable facts, not assumptions about intent.",
              "Impact: What was the concrete effect? On the project? On team dynamics? On you personally?",
              "Their perspective: What might their experience have been? Consider this before the conversation.",
              "Desired outcome: What would 'better' look like next time? Be specific and realistic.",
            ],
          },
          {
            heading: "Delivery Tips for Drivers",
            items: [
              "Slow down your natural pace. Feedback conversations should feel unhurried, even if the content is brief.",
              "Resist the urge to jump to solutions. Let the other person process and respond first.",
              "Watch your tone: what feels 'direct and efficient' to you may feel 'harsh and dismissive' to others.",
              "End with a forward-looking agreement, not a mandate: 'What could we try differently next time?'",
            ],
          },
          {
            heading: "Practice Schedule",
            items: [
              "Week 1-2: Practice SBI in writing first. Draft feedback using the model before delivering it.",
              "Week 3-4: Deliver one SBI feedback conversation per week. Start with low-stakes topics.",
              "Month 2+: Apply SBI to higher-stakes conversations. Notice how the structure keeps you focused.",
              "Track reactions: are people responding more openly to your feedback? If not, ask for their feedback on your delivery.",
            ],
          },
        ],
      },
    },
    {
      text: "Create space for celebration and recognition alongside your focus on results, acknowledging effort and collaboration as well as outcomes",
      toolkit: {
        title: "Team Recognition System",
        buttonLabel: "Build Recognition System",
        framework: "Based on Gallup's employee engagement research showing that regular recognition is a top driver of team performance and retention.",
        sections: [
          {
            heading: "Weekly Recognition Habit",
            items: [
              "Set a weekly reminder to identify one person who contributed to a positive outcome.",
              "Recognize them specifically: 'Your detailed risk analysis on the Acme proposal saved us from a compliance issue' rather than 'Great job this week.'",
              "Vary your channels: public recognition in team meetings, private messages, emails to their manager.",
            ],
          },
          {
            heading: "What to Recognize (Beyond Results)",
            items: [
              "Effort on a challenging task, even if the outcome wasn't perfect.",
              "Collaboration behaviors: helping a colleague, bridging team silos, mentoring.",
              "Process improvements: someone who made the team more efficient or organized.",
              "Risk-taking: someone who tried something new, even if it didn't work out.",
              "Resilience: someone who handled setbacks or pressure with grace.",
            ],
          },
          {
            heading: "Monthly Team Celebration Ritual",
            items: [
              "Dedicate 10 minutes at the end of a monthly meeting for team wins.",
              "Ask each person to name one thing they're proud of and one colleague who helped.",
              "Keep a running 'team wins' document that you can reference in quarterly reviews.",
            ],
          },
        ],
      },
    },
    {
      text: "When delegating, provide both the 'what' (expected outcome) and the 'why' (strategic context), allowing different work styles to find their own path to the goal",
      toolkit: {
        title: "Effective Delegation Framework",
        buttonLabel: "Get Delegation Template",
        framework: "Based on the Situational Leadership model (Hersey & Blanchard) and Daniel Pink's autonomy-mastery-purpose framework from 'Drive'.",
        sections: [
          {
            heading: "Delegation Brief Template",
            items: [
              "What (Outcome): Describe the deliverable or result you need. Be specific about quality, format, and scope.",
              "Why (Context): Explain how this fits into the bigger picture. What decision will this inform? Who will use it?",
              "When (Timeline): Set a clear deadline and any interim check-in points.",
              "How Much Latitude: Explicitly state how much creative freedom they have. 'Follow these steps exactly' vs. 'Find the best approach and keep me posted.'",
              "Support Available: What resources, people, or information can they access if they get stuck?",
            ],
          },
          {
            heading: "Matching Delegation Style to Personality Type",
            items: [
              "To a Pioneer: Give the outcome and context, then let them find a creative approach. Check in on progress, not process.",
              "To a Driver: Be direct about the outcome and metrics. They'll appreciate minimal hand-holding and maximum autonomy.",
              "To an Integrator: Explain the team impact and who else is involved. They'll want to coordinate and will value context about relationships.",
              "To a Guardian: Provide detailed expectations, deadlines, and reference materials. They'll appreciate clarity and won't want to guess.",
            ],
          },
          {
            heading: "Follow-Up Protocol",
            items: [
              "Define check-in points upfront rather than hovering or checking in randomly.",
              "Ask 'What do you need from me?' rather than 'Are you done yet?'",
              "When reviewing their work, start with what they did well before offering corrections.",
              "After completion, provide feedback using the SBI model to reinforce effective behaviors.",
            ],
          },
        ],
      },
    },
    {
      text: "Practice the 'headline test': before sending direct messages, reread them and soften any language that could be misinterpreted as dismissive or aggressive",
    },
  ],
  Integrator: [
    {
      text: "Practice time-boxed decision-making: set a clear deadline for decisions, commit to deciding by then even without full consensus, and communicate your reasoning transparently",
      toolkit: {
        title: "Time-Boxed Decision-Making Framework",
        buttonLabel: "Get Decision Framework",
        framework: "Based on the RAPID decision-making model (Bain & Company) and time-boxing principles from Agile methodology.",
        sections: [
          {
            heading: "Decision Triage: Choosing Your Time Box",
            items: [
              "Low stakes, reversible decisions: 24-hour time box. Example: meeting format, communication channel.",
              "Medium stakes, partially reversible: 3-day time box. Example: project approach, vendor shortlist.",
              "High stakes, hard to reverse: 1-week time box. Example: team restructuring, major budget allocation.",
              "Rule of thumb: if you can easily undo it, decide fast. If you can't, take the full time box but not longer.",
            ],
          },
          {
            heading: "The 3-Step Decision Process",
            items: [
              "Step 1 - Gather (first 40% of time box): Collect input from key stakeholders. Ask specifically: 'What would you need to see to support this?'",
              "Step 2 - Evaluate (next 40%): List your options, the pros/cons of each, and who is affected. Identify the option with the fewest irreversible downsides.",
              "Step 3 - Decide & Communicate (final 20%): Make the call. Write a brief explanation: 'I decided X because Y. I considered Z but chose not to because W.'",
            ],
          },
          {
            heading: "Communication Template (Post-Decision)",
            items: [
              "The decision: State it clearly in one sentence.",
              "The reasoning: 2-3 key factors that drove your decision.",
              "What I heard: Acknowledge the input you received, especially dissenting views.",
              "What happens next: Specific next steps and who is responsible.",
              "Revisit date: When you'll evaluate whether the decision is working (builds trust that this isn't set in stone).",
            ],
          },
          {
            heading: "Self-Coaching Questions",
            items: [
              "Am I delaying because I genuinely need more information, or because I'm uncomfortable with someone being unhappy?",
              "If I wait another day, will I have meaningfully better information?",
              "What is the cost of NOT deciding right now?",
              "Can I make a smaller, reversible version of this decision to test it?",
            ],
          },
        ],
      },
    },
    {
      text: "Develop a personal framework for healthy conflict: write down 3 phrases you're comfortable using to voice disagreement constructively, and practice using them regularly",
      toolkit: {
        title: "Healthy Conflict Phrase Bank",
        buttonLabel: "Build Conflict Framework",
        framework: "Based on Kim Scott's 'Radical Candor' model and the Thomas-Kilmann Conflict Mode Instrument, adapted for Integrator communication styles.",
        sections: [
          {
            heading: "Starter Phrases for Voicing Disagreement",
            items: [
              "'I see it differently, and I think it's important to share why...'",
              "'I want to push back on that respectfully, because...'",
              "'I'm concerned about [specific aspect]. Can we explore that?'",
              "'I value this team too much to stay quiet about something I think could be a problem.'",
              "'My perspective is different, and I'd like us to consider...'",
            ],
          },
          {
            heading: "Phrases for Holding Your Ground",
            items: [
              "'I hear your point, and I still believe we should consider...'",
              "'I appreciate the urgency, but I think we need to address [concern] before moving forward.'",
              "'I know this isn't the popular view, but I think it matters because...'",
              "'I'd rather raise this now than deal with the consequences of staying silent.'",
            ],
          },
          {
            heading: "Phrases for De-escalating While Staying Honest",
            items: [
              "'It sounds like we see this differently. Can we take a step back and look at the data?'",
              "'I don't think we're as far apart as it feels. Let me explain where I agree first.'",
              "'I'm not trying to create conflict. I'm trying to make sure we make the best decision we can.'",
              "'Can we both share our concerns, and then find the overlap?'",
            ],
          },
          {
            heading: "Practice Plan",
            items: [
              "Week 1: Choose 3 phrases from above that feel most natural to you. Write them on a notecard or phone note.",
              "Week 2: Use at least one phrase in a low-stakes meeting. Notice how it feels and how people respond.",
              "Week 3: Use a phrase in a medium-stakes conversation. Reflect: did expressing your disagreement lead to a better outcome?",
              "Week 4: Ask a trusted colleague for feedback: 'Have you noticed me speaking up more? How is it landing?'",
              "Ongoing: Expand your repertoire. Modify phrases to match your natural voice.",
            ],
          },
        ],
      },
    },
    {
      text: "Set explicit boundaries around your availability and energy: define 'office hours' for support requests and protect time for your own strategic work",
      toolkit: {
        title: "Boundary-Setting & Energy Management Plan",
        buttonLabel: "Create Boundary Plan",
        framework: "Based on Henry Cloud's 'Boundaries' framework and Cal Newport's 'Deep Work' methodology, adapted for relationship-oriented professionals.",
        sections: [
          {
            heading: "Step 1: Audit Your Current Time",
            items: [
              "Track one week: how much time do you spend on others' requests vs. your own strategic priorities?",
              "Identify your top 3 'time drains': recurring requests that consume disproportionate energy.",
              "Note which requests truly need your personal involvement vs. which could be handled through a process or resource.",
            ],
          },
          {
            heading: "Step 2: Define Your Boundaries",
            items: [
              "Set 'office hours' for support: 2-3 designated time blocks per week when you're available for ad-hoc requests.",
              "Define a 'deep work' block of at least 2 hours, 3 times per week, where you work on your own priorities uninterrupted.",
              "Create a response template: 'I'd love to help with this. My next available support slot is [time]. Can it wait until then?'",
            ],
          },
          {
            heading: "Boundary-Setting Phrases",
            items: [
              "'I want to give this the attention it deserves. Can we schedule time during my office hours so I can focus fully?'",
              "'I'm in a deep work block right now. I'll follow up with you at [specific time].'",
              "'I care about helping you with this, and I also need to protect time for [my project]. Let's find a good balance.'",
              "'I've been overextending myself and it's affecting my ability to show up well. I'm going to be more intentional about my time.'",
            ],
          },
          {
            heading: "Weekly Energy Check",
            items: [
              "Rate your energy at the end of each day (1-5). Look for patterns: which days drain you most?",
              "Identify one commitment you can reduce or eliminate this week without damaging a key relationship.",
              "Ask yourself: 'Did I prioritize others' comfort over my own effectiveness today?'",
            ],
          },
        ],
      },
    },
    {
      text: "When working with Drivers, practice leading with your conclusion first, then providing context, rather than building up to your point gradually",
    },
    {
      text: "Build an 'assertion toolkit': before important meetings, write down your position and key supporting points so you can advocate clearly even when the room gets heated",
      toolkit: {
        title: "Assertion Toolkit for Important Meetings",
        buttonLabel: "Create Assertion Toolkit",
        framework: "Based on the Minto Pyramid Principle for structured communication and assertiveness training from Dialectical Behavior Therapy (DBT) DEAR MAN technique.",
        sections: [
          {
            heading: "Pre-Meeting Preparation Template",
            items: [
              "My Position (1 sentence): What do I believe we should do, and why?",
              "Supporting Point 1: What evidence, data, or experience supports this?",
              "Supporting Point 2: What is the impact of NOT taking this position?",
              "Supporting Point 3: How does this serve the team/organization's goals?",
              "Anticipated Objection: What will the strongest counter-argument be, and how will I respond?",
            ],
          },
          {
            heading: "The DEAR MAN Technique (Adapted for Business)",
            items: [
              "Describe: State the situation objectively. 'We've been discussing X for three meetings without resolution.'",
              "Express: Share your perspective. 'I believe we should pursue Option A because...'",
              "Assert: Make a clear request. 'I'd like us to commit to a decision by end of this week.'",
              "Reinforce: Explain the benefit. 'This will allow us to start implementation and demonstrate progress to stakeholders.'",
              "Mindful: Stay focused on your point. Don't get pulled into tangents or emotional reactions.",
              "Appear confident: Maintain eye contact, speak at a measured pace, and avoid qualifying language like 'maybe' or 'I could be wrong, but...'",
              "Negotiate: Be willing to flex on the 'how' while holding firm on the 'what'.",
            ],
          },
          {
            heading: "In-Meeting Assertiveness Anchors",
            items: [
              "If you feel yourself shrinking: look at your preparation template and read your position aloud from it.",
              "If someone talks over you: 'I'd like to finish my point. I was saying...'",
              "If the room shifts against you: 'I hear the concerns. Let me restate why I believe this matters.'",
              "If asked to concede prematurely: 'I'm open to alternatives, but I want to make sure my perspective is fully understood first.'",
            ],
          },
          {
            heading: "Post-Meeting Reflection",
            items: [
              "Did I state my position clearly? If not, what got in the way?",
              "Did I maintain my stance under pressure, or did I cave to keep peace?",
              "What would I do differently next time?",
              "Celebrate: note one moment where you successfully advocated for your view.",
            ],
          },
        ],
      },
    },
    {
      text: "Create a regular practice of delivering one piece of constructive feedback per week, framing it as investment in the other person's growth",
    },
    {
      text: "Partner with a Driver or Pioneer to maintain momentum on projects, using their action-orientation to complement your consensus-building approach",
    },
    {
      text: "Practice distinguishing between 'nice to align' and 'must align' decisions, applying your consensus skills selectively where they add the most value",
      toolkit: {
        title: "Decision Alignment Matrix",
        buttonLabel: "Get Alignment Matrix",
        framework: "Based on the RACI model (Responsible, Accountable, Consulted, Informed) and the principle of subsidiarity in organizational design.",
        sections: [
          {
            heading: "Categorize Every Decision",
            items: [
              "Must Align: Decisions that directly affect multiple stakeholders, are hard to reverse, or have significant political implications. These deserve your full consensus-building skills.",
              "Nice to Align: Decisions where input is valuable but not essential. Consult 1-2 key people, then decide.",
              "Just Decide: Low-stakes, easily reversible decisions. Make the call yourself and inform others.",
            ],
          },
          {
            heading: "Quick Sorting Questions",
            items: [
              "Who will be directly affected by this decision? If more than 3 people, it's likely 'Must Align.'",
              "Can this decision be easily reversed or adjusted? If yes, it can probably be 'Nice to Align' or 'Just Decide.'",
              "Will anyone feel blindsided if they're not consulted? If yes, at minimum make it 'Nice to Align.'",
              "Is this primarily within my domain of responsibility? If yes, lean toward 'Just Decide' or 'Nice to Align.'",
            ],
          },
          {
            heading: "Weekly Practice",
            items: [
              "At the start of each week, list the decisions you need to make and categorize each one.",
              "For 'Just Decide' items: make the call within 24 hours and move on.",
              "For 'Nice to Align' items: send a quick message to 1-2 stakeholders, set a 2-day response window, then decide.",
              "For 'Must Align' items: apply your full consensus process with a defined timeline.",
              "Track your ratio: aim for at least 50% of decisions in the 'Just Decide' or 'Nice to Align' categories.",
            ],
          },
        ],
      },
    },
    {
      text: "Develop resilience practices for receiving critical feedback: pause, acknowledge, and ask for specific examples before responding emotionally",
      toolkit: {
        title: "Feedback Reception Framework",
        buttonLabel: "Build Feedback Resilience Plan",
        framework: "Based on Sheila Heen and Douglas Stone's 'Thanks for the Feedback' methodology and cognitive behavioral therapy principles for managing emotional reactions.",
        sections: [
          {
            heading: "The PAUSE Protocol (When Receiving Critical Feedback)",
            items: [
              "P - Pause: Take a breath. Resist the urge to respond immediately. Count to 3 silently.",
              "A - Acknowledge: 'Thank you for telling me that.' This buys time and shows maturity, even if you're hurting.",
              "U - Understand: Ask for specifics. 'Can you give me an example of when this happened?'",
              "S - Separate: Distinguish between the content of the feedback and your emotional reaction to it. Both are valid, but process them separately.",
              "E - Evaluate: Later, when emotions have settled, assess the feedback objectively. What's accurate? What's not? What can you learn?",
            ],
          },
          {
            heading: "Helpful Response Phrases",
            items: [
              "'That's helpful to hear. Can you give me a specific example so I can understand better?'",
              "'I appreciate you sharing that. I'd like to think about it and follow up with you tomorrow.'",
              "'I want to make sure I understand correctly. Are you saying that...?'",
              "'This is hard to hear, and I know that means it's probably important. Let me sit with it.'",
            ],
          },
          {
            heading: "Post-Feedback Processing (Within 24 Hours)",
            items: [
              "Write down the feedback verbatim, as best you can remember it.",
              "Separate fact from interpretation: what did they actually say vs. what you heard/felt?",
              "Identify the 'grain of truth': even if the delivery was poor, what 10% of this feedback is accurate?",
              "Decide on one small action you can take in response. This converts pain into progress.",
              "If the feedback feels unfair, consider: is there a pattern? Has anyone else said something similar?",
            ],
          },
          {
            heading: "Building Long-Term Resilience",
            items: [
              "Proactively ask for feedback in low-stakes situations to build your tolerance. 'How could I have run that meeting better?'",
              "Reframe feedback as data, not judgment. It tells you how you're being perceived, which is valuable information.",
              "Keep a 'feedback journal': track feedback received, your initial reaction, and what you did with it. Over time, you'll see growth.",
              "Remind yourself: the ability to receive feedback gracefully is one of the rarest and most valued leadership skills.",
            ],
          },
        ],
      },
    },
    {
      text: "Build a personal advocacy habit: identify one initiative per month where you champion your own idea from inception to completion, strengthening your leadership voice",
    },
  ],
  Guardian: [
    {
      text: "Practice 'good enough' decision-making on low-stakes items: set a timer for analysis, make the call, and observe the outcome to build comfort with faster iteration",
      toolkit: {
        title: "Decision Triage & Speed Practice",
        buttonLabel: "Get Decision Triage System",
        framework: "Based on the OODA Loop (Observe, Orient, Decide, Act) from military decision theory and the 'satisficing' concept from Herbert Simon's Nobel Prize-winning research.",
        sections: [
          {
            heading: "Decision Triage Categories",
            items: [
              "Type A - Trivial (5 min): Lunch orders, meeting room choices, formatting decisions. Decide immediately, don't look back.",
              "Type B - Reversible (30 min): Email responses, small process changes, scheduling. Set a 30-minute timer, decide, and move on.",
              "Type C - Significant (1-2 days): Budget allocations, vendor choices, project approaches. Do focused analysis, but set a hard deadline.",
              "Type D - Critical (1 week max): Strategic decisions, major commitments, personnel changes. Apply your full analytical rigor within a bounded timeframe.",
            ],
          },
          {
            heading: "The 'Good Enough' Checklist",
            items: [
              "Do I have enough information to make a reasonable decision? (Aim for 70%, not 100%.)",
              "What's the worst-case scenario if I'm wrong? (If it's minor and reversible, decide now.)",
              "Will waiting 24 more hours give me meaningfully better information? (If not, decide now.)",
              "Am I delaying because I need more data, or because deciding feels uncomfortable?",
            ],
          },
          {
            heading: "Weekly Speed Practice",
            items: [
              "Identify 3 Type A or B decisions you've been sitting on. Decide all 3 within one hour.",
              "Track outcomes: did any of these 'fast' decisions lead to problems? (Research shows they rarely do for low-stakes items.)",
              "Gradually expand: once comfortable with Type A/B speed, apply tighter timeframes to Type C decisions.",
              "Celebrate speed: note when a fast decision freed up time for more important analysis work.",
            ],
          },
          {
            heading: "Outcome Tracking Log",
            items: [
              "Decision made: [what]",
              "Time spent deciding: [how long]",
              "Confidence level at time of decision: [Low / Medium / High]",
              "Outcome after 1 week: [positive / neutral / negative]",
              "Key learning: [what would you do the same or differently?]",
              "Review monthly: you'll likely find that faster decisions had similar outcomes to slower ones.",
            ],
          },
        ],
      },
    },
    {
      text: "Adopt a '70% rule' for new initiatives: when you have 70% of the information and confidence, move forward and iterate rather than waiting for 100% certainty",
    },
    {
      text: "Seek out one low-risk experiment per quarter where you try a new method or technology, documenting lessons learned regardless of outcome",
    },
    {
      text: "When presenting analysis to Pioneers or Drivers, lead with your conclusion and recommendation first, then offer the supporting data for those who want to dig deeper",
    },
    {
      text: "Practice reframing your risk assessments as 'risk-adjusted opportunities': for every risk you identify, pair it with a mitigation strategy and the potential upside",
      toolkit: {
        title: "Risk-Opportunity Reframing Worksheet",
        buttonLabel: "Get Reframing Worksheet",
        framework: "Based on the Project Management Institute's (PMI) risk management framework and the concept of 'productive paranoia' from Jim Collins' research in 'Great by Choice'.",
        sections: [
          {
            heading: "Risk-Opportunity Reframe Template",
            items: [
              "Risk Identified: [Describe the risk in specific, factual terms]",
              "Likelihood: [Low / Medium / High] - based on evidence, not anxiety",
              "Impact if it occurs: [Minor / Moderate / Severe] - be specific about what would happen",
              "Mitigation Strategy: [What specific actions reduce the likelihood or impact?]",
              "Opportunity Hidden in This Risk: [What positive outcome could emerge from addressing this risk well?]",
              "Upside Potential: [If this risk doesn't materialize, what does that enable?]",
            ],
          },
          {
            heading: "Reframing Language Patterns",
            items: [
              "Instead of: 'This could fail because...' Try: 'The key risk is X, and here's how we mitigate it while capturing the upside.'",
              "Instead of: 'We don't have enough data.' Try: 'Here's what we know, here's what we don't, and here's how we'll learn the rest through a controlled pilot.'",
              "Instead of: 'This has never been done before.' Try: 'This is new territory, which means first-mover advantage if we execute well.'",
              "Instead of: 'What if it doesn't work?' Try: 'If the first approach doesn't work, here's our fallback, and here's what we'll learn either way.'",
            ],
          },
          {
            heading: "Weekly Practice",
            items: [
              "Each week, take one risk you've identified and complete the full reframe template above.",
              "Present the reframed version to a colleague and ask: 'Does this feel balanced?' Their feedback will help calibrate.",
              "Track: over a month, how many risks actually materialized at the severity you predicted? This data builds confidence in calibration.",
            ],
          },
        ],
      },
    },
    {
      text: "Partner with a Pioneer to explore one innovative approach per project cycle, combining your implementation rigor with their creative vision",
    },
    {
      text: "Build comfort with ambiguity by intentionally leaving one element of your next project plan open-ended, using it as a learning opportunity for adaptive planning",
    },
    {
      text: "Develop your 'change narrative' skills: when adapting to organizational shifts, practice articulating the benefits and stability that change can bring, not just the risks",
      toolkit: {
        title: "Change Narrative Builder",
        buttonLabel: "Build Change Narrative",
        framework: "Based on John Kotter's 8-Step Change Model and William Bridges' Transition Model for managing the human side of change.",
        sections: [
          {
            heading: "Change Narrative Template",
            items: [
              "What's changing: Describe the change in factual, specific terms. Avoid vague language.",
              "Why it matters: Connect the change to a problem, opportunity, or strategic goal that people care about.",
              "What stays the same: Identify the continuities. What values, relationships, or processes are being preserved?",
              "What's better on the other side: Paint a concrete picture of the improved future state.",
              "What's the first step: Make it tangible and achievable. People need to see forward motion.",
            ],
          },
          {
            heading: "Stability Anchors (What Guardians Can Emphasize)",
            items: [
              "'Our core mission hasn't changed. This is a new way to pursue the same goals more effectively.'",
              "'The timeline is structured with clear milestones. We'll know at each stage whether we're on track.'",
              "'We're not throwing away what works. We're building on our existing foundation.'",
              "'There are defined rollback points if we discover this approach isn't working.'",
              "'My role is to ensure we implement this thoughtfully and thoroughly, which is exactly what I'll do.'",
            ],
          },
          {
            heading: "Practice Exercises",
            items: [
              "Take a recent organizational change you found difficult. Write the narrative using the template above. Notice how it feels different when you control the framing.",
              "Share your narrative with a Pioneer colleague and ask: 'Does this feel energizing enough?' Their feedback helps you add the right amount of optimism.",
              "Practice delivering change narratives aloud. Record yourself and listen back. Do you sound resistant or constructive?",
            ],
          },
        ],
      },
    },
    {
      text: "Create a personal 'innovation journal' where you track small experiments and their outcomes, building a personal evidence base that unconventional approaches can work",
      toolkit: {
        title: "Innovation Journal Template",
        buttonLabel: "Start Innovation Journal",
        framework: "Based on the Lean Startup's 'validated learning' methodology and the scientific method applied to personal development.",
        sections: [
          {
            heading: "Experiment Entry Template",
            items: [
              "Date: [When did you start this experiment?]",
              "What I tried: [Describe the new approach, method, or technology in specific terms]",
              "Why I tried it: [What problem was I trying to solve, or what opportunity was I exploring?]",
              "What I expected to happen: [Be honest about your prediction, including any skepticism]",
              "What actually happened: [Document the outcome factually, whether positive, negative, or mixed]",
              "What I learned: [Key insight or takeaway, regardless of whether the experiment 'succeeded']",
              "Would I do it again? [Yes / No / Modified version]",
            ],
          },
          {
            heading: "Experiment Ideas for Guardians",
            items: [
              "Use a new project management tool for one project instead of your usual approach.",
              "Run a meeting without a formal agenda and see what emerges.",
              "Delegate a task with less detailed instructions than usual and observe the outcome.",
              "Present a recommendation without the full supporting analysis and gauge the response.",
              "Try a creative brainstorming technique (mind mapping, reverse brainstorming) instead of linear analysis.",
            ],
          },
          {
            heading: "Quarterly Review",
            items: [
              "How many experiments did I run this quarter? (Target: at least 3)",
              "What percentage had positive or mixed outcomes? (This number is usually higher than Guardians expect.)",
              "What's the most surprising thing I learned?",
              "Am I becoming more comfortable with uncertainty? What evidence supports that?",
              "What experiment would I like to try next quarter that feels slightly outside my comfort zone?",
            ],
          },
        ],
      },
    },
    {
      text: "Focus on communicating the strategic 'why' behind your thorough processes, helping action-oriented colleagues appreciate the value your diligence provides",
    },
  ],
};

export function generateSummary(scores: PersonalityScores): string {
  const dominant = getDominantType(scores);
  const secondary = getSecondaryType(scores);

  const summaries: Record<string, string> = {
    "Pioneer-Driver": `You are a dynamic force who combines creative vision with decisive action. As a Pioneer-Driver blend, you thrive on generating innovative ideas and then driving them forward with determination. You bring energy and momentum to every project, inspiring others with your enthusiasm while pushing for tangible results. Your ability to see possibilities and take swift action makes you a natural change agent.`,
    "Pioneer-Integrator": `You are a charismatic connector who blends creative vision with deep empathy. As a Pioneer-Integrator blend, you excel at imagining possibilities and bringing people together to realize them. You create an inclusive atmosphere where innovation flourishes, encouraging others to contribute their best ideas. Your warmth and enthusiasm make you a natural leader who inspires through relationships.`,
    "Pioneer-Guardian": `You bring a unique combination of creative thinking and structured discipline. As a Pioneer-Guardian blend, you can generate innovative ideas while also thinking through the practical details of implementation. This balance allows you to dream big while staying grounded, making you effective at turning vision into reality through careful planning.`,
    "Driver-Pioneer": `You combine analytical rigor with creative energy, making you a powerful force for innovation and execution. As a Driver-Pioneer blend, you move quickly from insight to action, leveraging both data and intuition to drive results. You challenge conventions and inspire others to think differently while maintaining focus on measurable outcomes.`,
    "Driver-Integrator": `You blend competitive drive with genuine care for people, creating a leadership style that pushes for excellence while building strong teams. As a Driver-Integrator blend, you understand that the best results come through people. You set ambitious goals while investing in the relationships needed to achieve them.`,
    "Driver-Guardian": `You bring together analytical precision and methodical execution. As a Driver-Guardian blend, you excel at identifying the most efficient path to results and executing with discipline. You are thorough, data-driven, and relentless in pursuit of your objectives, while ensuring nothing falls through the cracks.`,
    "Integrator-Pioneer": `You are a people-centered visionary who creates belonging while inspiring possibility. As an Integrator-Pioneer blend, you build deep connections and then use those relationships as a foundation for innovation. You create spaces where people feel safe to take creative risks and explore new ideas together.`,
    "Integrator-Driver": `You blend relationship skills with a results orientation, making you effective at achieving goals through collaboration. As an Integrator-Driver blend, you build strong teams and then guide them toward ambitious objectives. You understand that sustainable success requires both strong relationships and clear direction.`,
    "Integrator-Guardian": `You value deep relationships and stability, creating environments where people feel secure and valued. As an Integrator-Guardian blend, you build trust through consistency and genuine care. You are the person teams rely on for both emotional support and practical guidance during challenging times.`,
    "Guardian-Pioneer": `You bring a rare combination of careful analysis and openness to new ideas. As a Guardian-Pioneer blend, you can evaluate innovative concepts through a practical lens, identifying which creative approaches have real potential and which need more development. You bridge the gap between vision and execution.`,
    "Guardian-Driver": `You combine thoroughness with determination, making you exceptionally effective at complex, high-stakes projects. As a Guardian-Driver blend, you leave nothing to chance while maintaining forward momentum. Your detailed preparation and analytical rigor give you confidence to push for ambitious outcomes.`,
    "Guardian-Integrator": `You blend stability and warmth, creating a grounding presence that teams depend on. As a Guardian-Integrator blend, you build reliable systems while nurturing relationships. You ensure that both the practical and human elements of work are well-tended, making you a trusted anchor for any team.`,
  };

  const key = `${dominant}-${secondary}`;
  return summaries[key] || typeDescriptions[dominant] + " " + typeDescriptions[secondary];
}

export function getStrengths(scores: PersonalityScores): string[] {
  const dominant = getDominantType(scores);
  const secondary = getSecondaryType(scores);
  return [...typeStrengths[dominant], ...typeStrengths[secondary].slice(0, 4)];
}

export function getWeaknesses(scores: PersonalityScores): string[] {
  const dominant = getDominantType(scores);
  const secondary = getSecondaryType(scores);
  return [...typeWeaknesses[dominant], ...typeWeaknesses[secondary].slice(0, 4)];
}

export function getRecommendations(scores: PersonalityScores): Recommendation[] {
  const dominant = getDominantType(scores);
  const secondary = getSecondaryType(scores);
  return [...typeRecommendations[dominant], ...typeRecommendations[secondary].slice(0, 5)];
}

const pairInteractionStrategies: Record<string, {
  overview: string;
  strengths: string[];
  frictionPoints: string[];
  communicationTips: string[];
}> = {
  "Pioneer-Pioneer": {
    overview: "Two Pioneers create an electrifying partnership full of ideas, energy, and creative possibility. You naturally understand each other's need for exploration and big-picture thinking. However, this shared orientation means you may both generate ideas without anyone anchoring execution, and important details can fall through the cracks.",
    strengths: [
      "Explosive creative synergy: you build on each other's ideas rapidly, generating innovative solutions others wouldn't reach",
      "Shared comfort with ambiguity means neither of you slows down when situations are uncertain",
      "Mutual enthusiasm creates a positive, high-energy dynamic that energizes the broader team",
      "You both naturally embrace change and can pivot quickly when circumstances shift",
    ],
    frictionPoints: [
      "Both of you may chase new ideas rather than completing existing commitments, leading to unfinished work",
      "Neither may naturally take on the detail-oriented follow-through work, causing implementation gaps",
      "Competing for the 'idea spotlight' can create subtle friction if one Pioneer feels overshadowed",
      "Shared optimism bias may lead to underestimating risks and overcommitting resources",
    ],
    communicationTips: [
      "Designate one of you as the 'anchor' for each initiative, responsible for tracking progress and follow-through",
      "Build in a structured checkpoint after brainstorming to evaluate which ideas to actually pursue, using a simple prioritization framework",
      "Involve a Guardian or Driver colleague as a sounding board before committing to major plans",
      "Celebrate completed projects as much as new ideas to reinforce the value of execution",
      "Take turns leading meetings so both of you have space to contribute and feel heard",
    ],
  },
  "Pioneer-Driver": {
    overview: "This is a high-velocity partnership. Your Pioneer creativity combined with their Driver execution creates a dynamic where ideas quickly become action. You generate possibilities and they drive toward outcomes. The friction comes from pace and focus: Drivers want to converge on a solution fast, while Pioneers want to keep exploring.",
    strengths: [
      "Powerful idea-to-action pipeline: your vision combined with their execution focus turns concepts into results",
      "You both embrace change and move quickly, creating a partnership that outpaces competitors",
      "Your creative framing helps them see possibilities beyond the data, while their rigor grounds your vision",
      "Together you create compelling, bold proposals that are both innovative and results-oriented",
    ],
    frictionPoints: [
      "Your desire to keep exploring options may frustrate their urgency to decide and execute",
      "Their direct, results-focused communication style may feel like it dismisses your creative contributions",
      "You may feel they converge on solutions too quickly, cutting off promising alternative approaches",
      "They may perceive your tangential thinking as unfocused or lacking commitment to outcomes",
    ],
    communicationTips: [
      "When presenting ideas, include at least one measurable outcome or success metric to speak their language",
      "Agree on an 'exploration window' upfront: brainstorm freely for a defined period, then shift to decision mode",
      "Frame your creative insights in terms of competitive advantage and results, which resonates with their Driver nature",
      "Respect their directness as efficiency, not dismissiveness, and match it by being concise with your key points",
      "Build a shared dashboard or tracking system so they can see progress while you maintain creative space",
    ],
  },
  "Pioneer-Integrator": {
    overview: "You and this Integrator create a warm, imaginative partnership. Your creative energy paired with their people-focus means you generate ideas that resonate on a human level. The risk is that neither of you naturally drives hard toward execution or confronts difficult truths, which can stall progress.",
    strengths: [
      "You create an environment where innovation and belonging coexist, enabling creative risk-taking in a psychologically safe space",
      "Their relationship skills help build coalition support for your visionary ideas, increasing adoption",
      "Your enthusiasm combined with their empathy makes you a highly engaging duo in presentations and stakeholder conversations",
      "They help you understand the human impact of your ideas, making your proposals more thoughtful and sustainable",
    ],
    frictionPoints: [
      "Both of you may avoid tough conversations, allowing problems to grow rather than addressing them early",
      "Their need for consensus may slow your desire to move quickly on exciting opportunities",
      "You may inadvertently overwhelm them with rapid idea generation when they need time to process and consult others",
      "Neither of you may naturally hold the other accountable for commitments and deadlines",
    ],
    communicationTips: [
      "Agree on a 'constructive candor' pact: give each other permission to raise concerns directly, framing feedback as care for the project",
      "Slow down when sharing new ideas and ask for their input on the people implications before rushing to implementation",
      "Involve a Driver or Guardian to add structure and accountability to your joint initiatives",
      "Leverage their consensus-building strengths to socialize your ideas with skeptical stakeholders",
      "Create a shared 'decision log' to track commitments and avoid the drift that comes from mutual agreeableness",
    ],
  },
  "Pioneer-Guardian": {
    overview: "This is a complementary-opposites pairing with enormous potential and natural friction. Your big-picture creativity paired with their detail-oriented rigor can produce exceptional results, but you'll need to bridge fundamentally different approaches to work. They need structure and preparation where you thrive on spontaneity.",
    strengths: [
      "Your vision combined with their execution discipline turns ambitious ideas into well-planned realities",
      "They catch the risks and details you naturally overlook, significantly improving implementation quality",
      "Together you cover the full innovation cycle: ideation through to structured, reliable delivery",
      "Their systematic approach helps you prioritize your best ideas rather than pursuing all of them",
    ],
    frictionPoints: [
      "Your spontaneity and comfort with ambiguity may create anxiety for their structured, planned approach",
      "Their detailed analysis and caution may feel like resistance or negativity when you're excited about a new direction",
      "Your pace of idea generation can overwhelm their need to thoroughly evaluate each option",
      "They may perceive your willingness to skip details as reckless, while you may see their thoroughness as excessive",
    ],
    communicationTips: [
      "Send pre-reads and agendas before meetings so they can process and prepare, leading to much more productive discussions",
      "When presenting ideas, include at least a preliminary risk assessment and practical first steps to show you've considered feasibility",
      "Acknowledge their concerns as valuable contributions rather than obstacles, saying 'That's an important risk to consider' before responding",
      "Agree on distinct project phases: an open exploration phase (your strength) followed by a structured planning phase (their strength)",
      "Give them processing time before expecting buy-in on new ideas; follow up after meetings rather than pushing for immediate commitment",
      "Frame your creative proposals with a 'pilot' or 'experiment' structure, which gives them the bounded scope they need to feel comfortable",
    ],
  },
  "Driver-Driver": {
    overview: "Two Drivers create a powerhouse of execution, competition, and results. You understand each other's urgency and directness intuitively. The danger is that this pairing can become adversarial, as both of you instinctively compete for control and may clash over approach even when your goals align.",
    strengths: [
      "Exceptional execution speed: decisions get made quickly and work gets done with minimal deliberation overhead",
      "Mutual respect for directness means you can communicate efficiently without tiptoeing around feedback",
      "Shared focus on measurable outcomes creates strong alignment on what success looks like",
      "You push each other to higher performance through healthy competition and accountability",
    ],
    frictionPoints: [
      "Power struggles can emerge when you disagree on approach, as neither naturally defers to the other",
      "Combined intensity may overwhelm or alienate team members who need a more supportive working environment",
      "You may both skip relationship-building and consensus steps that are crucial for broader organizational buy-in",
      "Risk of a 'speed over quality' dynamic where you race to outcomes without sufficient analysis or stakeholder input",
    ],
    communicationTips: [
      "Establish clear domains of ownership upfront so you're not competing for control over the same decisions",
      "Build in regular 'team temperature checks' to ensure your shared intensity isn't burning out surrounding colleagues",
      "Appoint an Integrator or Guardian colleague to provide people-focused and detail-focused counterbalance",
      "When you disagree, use data as the tiebreaker rather than escalating through force of personality",
      "Deliberately slow down on high-stakes decisions to gather broader input, even when you both feel ready to act",
    ],
  },
  "Driver-Integrator": {
    overview: "This complementary-opposites pairing balances results-focus with people-focus. Your Driver efficiency combined with their relational intelligence creates a partnership that achieves ambitious goals while maintaining team health. The core tension is between your push for speed and their pull toward consensus.",
    strengths: [
      "You drive results while they ensure the team stays engaged and motivated, creating sustainable high performance",
      "Their relationship intelligence gives you political awareness and stakeholder insights you might otherwise miss",
      "Together you make decisions that are both analytically sound and organizationally savvy",
      "They help translate your directness into messages that land well across different audiences",
    ],
    frictionPoints: [
      "Your direct, blunt communication style may feel harsh or dismissive to their relationship-sensitive nature",
      "Their consensus-seeking approach may feel like unnecessary delay when you've already identified the right answer",
      "You may interpret their conflict avoidance as lack of conviction, while they see your pushing as aggression",
      "Your focus on efficiency may cause you to skip the relationship maintenance they consider essential",
    ],
    communicationTips: [
      "Soften your delivery without diluting your message: state your position clearly, then ask 'How does this land with you?' to invite their perspective",
      "When they raise people concerns, treat them as strategic input rather than obstacles to your plan",
      "Allow them to socialize decisions with key stakeholders before formal announcements, which actually speeds up adoption",
      "Agree on a decision-making framework: define which decisions need consensus and which can be made unilaterally",
      "Acknowledge their contributions to team culture explicitly, as public recognition reinforces their engagement and loyalty",
      "Before delivering critical feedback, lead with one genuine positive observation to create the psychological safety they need to hear the tough message",
    ],
  },
  "Driver-Guardian": {
    overview: "This pairing combines action-orientation with analytical depth. You both value data, logic, and evidence, creating a strong foundation for collaboration. The tension arises around pace: you want to decide and move, while they want to analyze further and consider contingencies.",
    strengths: [
      "Shared respect for data and evidence creates a strong foundation of mutual credibility and trust",
      "Their thorough analysis paired with your decisive execution produces high-quality, well-planned outcomes",
      "You both value efficiency and dislike wasted effort, leading to lean, focused work processes",
      "Together you create proposals and plans that are both ambitious and thoroughly de-risked",
    ],
    frictionPoints: [
      "Your urgency to decide and act may feel reckless to their methodical, risk-averse approach",
      "Their extensive analysis phases may feel like unnecessary delay when you're ready to execute",
      "You may dismiss their concerns as overthinking, while they view your speed as insufficiently thorough",
      "Both of you may underinvest in relationship-building and team dynamics, creating a technically excellent but interpersonally cold environment",
    ],
    communicationTips: [
      "Start discussions with shared data and agreed-upon facts before debating conclusions or approaches",
      "Set clear deadlines for analysis phases so their thoroughness has boundaries that align with your execution timeline",
      "When pushing for a faster decision, provide your reasoning and the cost of delay in quantitative terms they'll respect",
      "Acknowledge the value their detailed analysis has added in past successes to reinforce the partnership's effectiveness",
      "Involve an Integrator colleague in stakeholder-facing work to add the relational warmth neither of you naturally leads with",
    ],
  },
  "Integrator-Integrator": {
    overview: "Two Integrators create a deeply supportive, harmonious partnership built on genuine mutual care. You intuitively understand each other's needs and communication style. The risk is that this shared orientation may lead to conflict avoidance, indecisiveness, and difficulty driving toward outcomes when tough calls are needed.",
    strengths: [
      "Exceptional team environment: together you create spaces of deep psychological safety where people do their best work",
      "Powerful combined emotional intelligence for navigating complex stakeholder relationships and organizational politics",
      "Strong mutual support system that provides resilience during challenging organizational periods",
      "Natural ability to build broad coalitions and achieve genuine buy-in for important initiatives",
    ],
    frictionPoints: [
      "Neither of you may naturally push for difficult decisions, leading to prolonged deliberation and delayed action",
      "Mutual conflict avoidance can allow small issues to grow into significant problems before they're addressed",
      "You may both overextend yourselves trying to accommodate everyone, leading to shared burnout",
      "Risk of prioritizing how people feel about a decision over what the right decision actually is",
    ],
    communicationTips: [
      "Establish a 'constructive disagreement' protocol where you take turns playing devil's advocate to surface concerns safely",
      "Set decision deadlines and commit to them together, framing timely decisions as an act of care for the team's progress",
      "Bring in a Driver or Pioneer colleague for initiatives that require bold moves or rapid pivots",
      "Practice giving each other direct feedback regularly in a structured format, building your collective assertiveness muscle",
      "Create clear role boundaries to prevent both of you from overextending into the same people-support functions",
    ],
  },
  "Integrator-Guardian": {
    overview: "This pairing blends relational warmth with structural reliability, creating a stable, people-centered partnership. You both value trust, consistency, and careful approaches. The risk is that neither of you naturally pushes for bold action or rapid change, which can limit innovation and speed.",
    strengths: [
      "Together you create an environment that is both emotionally supportive and practically well-organized",
      "Your relationship skills combined with their systematic approach produces thorough, people-aware planning",
      "Shared preference for stability makes you reliable partners who follow through on commitments consistently",
      "You help humanize their processes while they help structure your relational approach, creating balanced team leadership",
    ],
    frictionPoints: [
      "Shared caution may lead to risk aversion that blocks necessary innovation or adaptation",
      "Neither of you may naturally drive urgency, which can slow project momentum",
      "You may want to discuss decisions collaboratively while they prefer to analyze independently, creating process friction",
      "Both of you may struggle with ambiguity and change, making adaptation during disruption particularly challenging",
    ],
    communicationTips: [
      "Designate one of you to play the 'change champion' role on each initiative, deliberately pushing for bolder approaches",
      "Combine your strengths by having them draft the plan and you socialize it with stakeholders, dividing work by natural ability",
      "Set stretch goals alongside your comfort-zone goals to push each other toward growth without abandoning your grounded approach",
      "Involve a Pioneer colleague periodically to inject fresh perspectives and challenge your shared assumptions",
      "Create structured feedback sessions where you both practice directness in a safe, predictable format",
    ],
  },
  "Guardian-Guardian": {
    overview: "Two Guardians create a partnership defined by thoroughness, reliability, and quality. You share a deep appreciation for structure, evidence, and careful planning. The risk is that this shared orientation can produce analysis paralysis, excessive caution, and resistance to the innovation that organizations need to stay competitive.",
    strengths: [
      "Exceptional attention to detail and quality means your joint work product is consistently thorough and reliable",
      "Shared respect for process and evidence creates an efficient, well-organized working relationship",
      "Mutual understanding of the need for preparation time means neither of you feels rushed or pressured",
      "Together you create robust risk management and compliance frameworks that protect the organization",
    ],
    frictionPoints: [
      "Shared caution can lead to excessive analysis and delayed decision-making, even on lower-stakes choices",
      "Neither of you may naturally challenge the status quo or advocate for innovation when it's needed",
      "Risk of 'planning perfection' where the quest for complete information prevents you from ever moving to execution",
      "Both of you may resist change initiatives from the organization, creating a reputation as blockers rather than enablers",
    ],
    communicationTips: [
      "Set explicit time limits on analysis phases for each decision, and commit to acting when the timer expires",
      "Deliberately invite a Pioneer or Driver to challenge your plans before finalizing them, building in a 'creative disruption' step",
      "Practice making decisions with 70% of the information and tracking outcomes, building shared evidence that iteration works",
      "Assign one of you to play 'innovation advocate' for each project, actively seeking new approaches to test",
      "Celebrate successful adaptations and experiments as much as you celebrate thorough planning, shifting your shared reinforcement patterns",
    ],
  },
  "Integrator-Pioneer": {
    overview: "Your Integrator warmth combined with their Pioneer creativity creates a partnership where innovation happens in a people-centered way. You ground their ideas in human impact while they push you to think bigger. The risk is that neither of you naturally drives hard toward closure or confronts uncomfortable truths.",
    strengths: [
      "You create an environment where innovation and belonging coexist, enabling creative risk-taking in a psychologically safe space",
      "Your relationship skills help build coalition support for their visionary ideas, increasing adoption",
      "Their enthusiasm combined with your empathy makes you a highly engaging duo in presentations and stakeholder conversations",
      "You help them understand the human impact of their ideas, making proposals more thoughtful and sustainable",
    ],
    frictionPoints: [
      "Both of you may avoid tough conversations, allowing problems to grow rather than addressing them early",
      "Their rapid idea generation may overwhelm your need to process and consult with others before committing",
      "Their spontaneity may clash with your preference for inclusive, considered decision-making",
      "Neither of you may naturally hold the other accountable for commitments and deadlines",
    ],
    communicationTips: [
      "Ask them to share their top idea rather than all of their ideas, giving you focused material to evaluate through a people lens",
      "Leverage your stakeholder relationships to help them test and refine their concepts with real audience feedback",
      "Build a shared commitment tracking system to compensate for both of your tendencies toward agreeability over accountability",
      "Bring a Driver or Guardian into key planning sessions to add the structure and urgency you both may overlook",
      "When you need time to process a new direction, say 'I want to think about how this affects the team' rather than deflecting or agreeing prematurely",
    ],
  },
  "Integrator-Driver": {
    overview: "Your relational intelligence paired with their execution drive creates a balanced partnership. You bring the people awareness they might overlook, while they bring the decisive momentum you might hesitate to generate. The core tension is between your pull toward consensus and their push for speed.",
    strengths: [
      "You humanize their results-driven approach, leading to decisions that achieve outcomes while maintaining team morale",
      "Your stakeholder awareness gives them political intelligence that improves the success rate of their initiatives",
      "Together you balance speed with sustainability, avoiding both analysis paralysis and burnout-inducing pace",
      "You translate their direct communication into messages that land well across diverse audiences",
    ],
    frictionPoints: [
      "Their directness and bluntness may feel like personal criticism rather than constructive feedback",
      "Your consensus-seeking may frustrate them when they've already identified what they believe is the right path",
      "You may absorb their stress and intensity, taking on emotional burden they don't realize they're creating",
      "They may not value the time you invest in relationship-building, seeing it as a distraction from results",
    ],
    communicationTips: [
      "Be concise and solution-oriented when raising concerns, leading with your recommendation rather than building up to it",
      "Frame people issues in terms of business impact: 'This approach risks losing key talent' rather than 'People might feel bad'",
      "Ask them to pause after making direct statements and check in with 'Does that make sense?' to create space for your input",
      "Establish agreed-upon boundaries: define which decisions you need to be consulted on and which they can make independently",
      "Practice viewing their directness as a sign of respect and efficiency rather than aggression, while also setting limits on what feels productive versus harsh",
    ],
  },
  "Guardian-Pioneer": {
    overview: "Your structured approach paired with their creative energy creates a partnership with enormous complementary potential. You provide the rigorous evaluation and planning that turns their best ideas into executable realities. The tension is fundamental: they thrive in ambiguity where you need clarity, and you want to plan where they want to explore.",
    strengths: [
      "Your thorough analysis helps them identify which of their many ideas have the strongest potential for real impact",
      "Their creative thinking challenges you to consider approaches and possibilities you wouldn't explore on your own",
      "Together you cover the full cycle from innovative ideation through disciplined, reliable execution",
      "Your risk assessment paired with their risk tolerance finds the right balance between ambition and prudence",
    ],
    frictionPoints: [
      "Their spontaneity and frequent pivots may feel chaotic and disrespectful of the plans you've carefully developed",
      "Your desire for complete analysis before acting may feel like obstruction or negativity to their energetic momentum",
      "They may perceive your risk warnings as pessimism, while you see their optimism as naive",
      "Your attachment to proven methods may clash with their enthusiasm for untested approaches",
    ],
    communicationTips: [
      "Frame your concerns as questions ('Have we considered...?') rather than statements ('This won't work') to keep dialogue open",
      "Ask them to share their vision first and listen fully before offering your analytical assessment",
      "Identify the one or two critical details that truly matter for each initiative, rather than flagging every possible risk",
      "Propose 'structured experiments' when they want to try something new: small pilots with defined success criteria that give you both what you need",
      "Celebrate when one of their unconventional ideas succeeds due to your rigorous planning, reinforcing the value of the partnership",
    ],
  },
  "Guardian-Driver": {
    overview: "Your analytical depth paired with their decisive execution creates a fact-based, high-performance partnership. You share a respect for data and logic, which forms a strong foundation. The friction centers on pace: they want to decide now while you want to analyze more.",
    strengths: [
      "Shared data orientation means you agree on what constitutes valid evidence and how to evaluate options",
      "Your thoroughness combined with their decisiveness produces well-researched, confidently executed plans",
      "Mutual preference for efficiency means minimal wasted time on process or unnecessary discussions",
      "Together you create proposals that are both ambitious and thoroughly vetted, earning credibility with senior stakeholders",
    ],
    frictionPoints: [
      "Their impatience with extended analysis may feel dismissive of the value your thoroughness provides",
      "You may feel pressured to cut corners when their pace demands faster output than your standards allow",
      "Their competitive intensity may create stress in your more measured, stability-oriented working style",
      "Both of you may neglect relationship-building, creating technical excellence without organizational support",
    ],
    communicationTips: [
      "Present your analysis with a clear recommendation upfront, followed by supporting evidence, matching their preference for bottom-line-first communication",
      "Negotiate reasonable timelines that honor both your need for thoroughness and their need for momentum",
      "When they push for faster decisions, present the specific risks of moving too quickly in concrete, quantifiable terms",
      "Acknowledge their drive for results by highlighting how your analysis de-risks and strengthens their execution",
      "Involve an Integrator in stakeholder-facing work to add the relational warmth that neither of you naturally leads with",
    ],
  },
  "Guardian-Integrator": {
    overview: "Your structured reliability paired with their relational warmth creates a stable, people-aware partnership. You both value consistency and trust-building, though through different lenses: you through systems and processes, they through relationships and empathy.",
    strengths: [
      "Together you create an environment that is both practically well-organized and emotionally supportive",
      "Your systematic approach combined with their people awareness produces thorough, human-centered planning",
      "Shared commitment to reliability makes you consistent, trustworthy partners who deliver on promises",
      "You bring structure to their collaborative approach, while they bring warmth to your systematic methods",
    ],
    frictionPoints: [
      "Shared caution may limit your collective appetite for necessary innovation and risk-taking",
      "Neither of you naturally drives urgency, which can slow momentum on time-sensitive initiatives",
      "Their preference for collaborative processing may conflict with your preference for independent analysis",
      "Both of you may struggle to adapt quickly to disruption, preferring gradual, planned change",
    ],
    communicationTips: [
      "Schedule regular 'innovation check-ins' where you both deliberately challenge your shared assumptions and explore new approaches",
      "Divide work by strength: let them lead stakeholder engagement while you lead planning and analysis",
      "Set explicit stretch goals that push both of you slightly beyond your comfort zones",
      "Invite a Pioneer or Driver into key discussions to inject urgency and creative thinking",
      "Create feedback rituals that are both structured (your preference) and warm (their preference), building a habit of mutual growth",
    ],
  },
};

export function getCompatibilityAnalysis(
  userScores: PersonalityScores,
  colleagueScores: PersonalityScores,
  colleagueName: string
): {
  overview: string;
  frictionPoints: string[];
  strengths: string[];
  communicationTips: string[];
} {
  const userDom = getDominantType(userScores);
  const collDom = getDominantType(colleagueScores);

  const key = `${userDom}-${collDom}`;
  const pair = pairInteractionStrategies[key];

  if (pair) {
    const personalizedOverview = pair.overview.replace(/\btheir\b/g, `${colleagueName}'s`).replace(/\bthey\b/gi, colleagueName).replace(/\bthem\b/g, colleagueName);
    return {
      overview: personalizedOverview,
      frictionPoints: pair.frictionPoints.map(f => f.replace(/\btheir\b/g, `${colleagueName}'s`).replace(/\bthey\b/gi, colleagueName).replace(/\bthem\b/g, colleagueName)),
      strengths: pair.strengths.map(s => s.replace(/\btheir\b/g, `${colleagueName}'s`).replace(/\bthey\b/gi, colleagueName).replace(/\bthem\b/g, colleagueName)),
      communicationTips: pair.communicationTips.map(t => t.replace(/\btheir\b/g, `${colleagueName}'s`).replace(/\bthey\b/gi, colleagueName).replace(/\bthem\b/g, colleagueName)),
    };
  }

  return {
    overview: `Your ${userDom} tendencies combined with ${colleagueName}'s ${collDom} approach create an interesting dynamic with both shared ground and complementary differences.`,
    frictionPoints: ["Your styles are generally compatible, with minor differences in pace or approach"],
    strengths: ["Your shared perspective creates strong alignment on priorities"],
    communicationTips: [`Mirror ${colleagueName}'s communication style for maximum rapport`],
  };
}

export function getStakeholderRecommendations(
  userScores: PersonalityScores,
  stakeholderScores: PersonalityScores | null,
  stakeholderName: string,
  influence: number,
  alignment: number,
  engagement: number,
  notes?: string,
): { quadrantTips: string[]; engagementTips: string[]; personalityTips: string[] } {
  const quadrantTips: string[] = [];
  const engagementTips: string[] = [];
  const personalityTips: string[] = [];

  const highInfluence = influence === 2;
  const highAlignment = alignment === 2;

  if (highInfluence && highAlignment) {
    quadrantTips.push(`${stakeholderName} is a Champion: high influence and high alignment with your goals. This is your most valuable stakeholder relationship.`);
    quadrantTips.push("Nurture this relationship proactively: schedule regular strategic check-ins, not just project updates");
    quadrantTips.push("Leverage their influence by asking them to advocate for your initiatives in forums where you lack access");
    quadrantTips.push("Keep them closely informed on progress and challenges: surprises erode champion trust faster than bad news delivered early");
    quadrantTips.push("Involve them in shaping key decisions so they feel genuine ownership, not just informed consent");
    quadrantTips.push("Protect their reputation by ensuring initiatives they champion are well-executed and deliver on promises");
  } else if (highInfluence && !highAlignment) {
    quadrantTips.push(`${stakeholderName} requires Careful Coordination: they have significant influence but aren't aligned with your goals. This is often your most critical stakeholder relationship to manage.`);
    quadrantTips.push("Invest heavily in understanding their priorities, concerns, and success metrics before proposing anything");
    quadrantTips.push("Schedule regular one-on-one conversations focused on listening: seek to understand their perspective before advocating yours");
    quadrantTips.push("Frame your proposals in terms of their interests and success criteria, not yours");
    quadrantTips.push("Address their objections directly and transparently, showing you've genuinely considered their concerns");
    quadrantTips.push("Find small, low-risk areas of shared interest to build trust incrementally before proposing larger collaboration");
    quadrantTips.push("Never blindside them: share your plans early and give them the opportunity to shape rather than react");
  } else if (!highInfluence && highAlignment) {
    quadrantTips.push(`${stakeholderName} is an Emerging Ally: they support your goals but currently lack organizational influence. Investing in this relationship can create a powerful future advocate.`);
    quadrantTips.push("Help them build visibility and credibility by including them in high-profile working groups or presentations");
    quadrantTips.push("Share your strategic context so they can represent your goals accurately when opportunities arise in their circles");
    quadrantTips.push("Coach them on effective advocacy: help them develop the skills and relationships to amplify your shared agenda");
    quadrantTips.push("Create opportunities for them to demonstrate their expertise to senior leaders, building their influence over time");
    quadrantTips.push("Maintain regular contact even when there's no immediate need, so the relationship is strong when opportunities emerge");
  } else {
    quadrantTips.push(`${stakeholderName} falls under Cordial Inclusion: lower influence and alignment. Maintain a positive, professional relationship without over-investing resources.`);
    quadrantTips.push("Include them in general communications and updates to keep them informed and prevent them from feeling excluded");
    quadrantTips.push("Monitor for shifts in their influence or alignment that might move them to a different quadrant over time");
    quadrantTips.push("Identify small, genuine common interests or shared goals that could gradually increase alignment");
    quadrantTips.push("Treat every interaction as an opportunity to leave a positive impression, as organizational dynamics can shift quickly");
    quadrantTips.push("Avoid making assumptions about their long-term position: today's low-influence stakeholder may be tomorrow's decision-maker");
  }

  if (engagement === 1) {
    engagementTips.push("Currently at the Aware level (outermost ring): this stakeholder knows you exist but there's limited meaningful interaction");
    engagementTips.push("Schedule an introductory meeting focused on learning about their role, priorities, and challenges before sharing your own agenda");
    engagementTips.push("Share one piece of relevant, valuable information proactively to demonstrate you can be a useful resource");
    engagementTips.push("Identify a mutual connection who can provide a warm introduction or context about their working preferences");
    engagementTips.push("Set a 30-day goal to move this relationship to at least one meaningful interaction per month");
  } else if (engagement === 2) {
    engagementTips.push("Currently at the Engaged level (middle ring): you have an active working relationship with regular interaction");
    engagementTips.push("Deepen the relationship by inviting them to collaborate on a specific initiative where their input adds genuine value");
    engagementTips.push("Seek their input on decisions that affect their area, demonstrating that you value their expertise");
    engagementTips.push("Share credit and visibility for joint successes to reinforce the value of the partnership");
    engagementTips.push("Look for opportunities to support their goals, not just advance your own, building reciprocal goodwill");
  } else {
    engagementTips.push("Currently at the Committed level (innermost ring): this is a close, trusted relationship with strong mutual investment");
    engagementTips.push("Protect this relationship through consistent follow-through and transparent communication about both successes and challenges");
    engagementTips.push("Seek their counsel on strategic decisions, demonstrating trust and valuing their judgment");
    engagementTips.push("Be proactive about addressing any friction early, as committed relationships have the most to lose from unresolved issues");
    engagementTips.push("Regularly express appreciation for their support and partnership, reinforcing the mutual value you've built");
  }

  if (stakeholderScores) {
    const userDom = getDominantType(userScores);
    const stakeDom = getDominantType(stakeholderScores);
    const stakeSec = getSecondaryType(stakeholderScores);

    if (userDom === stakeDom) {
      personalityTips.push(`You and ${stakeholderName} share a dominant ${userDom} style, which creates natural rapport and mutual understanding`);
      personalityTips.push("Leverage your shared language and values to build trust quickly and efficiently");
      personalityTips.push("Be mindful of shared blind spots: neither of you may naturally surface the perspectives your shared type tends to overlook");
      personalityTips.push("Consider involving someone with a complementary style in important joint decisions to provide balance");
    } else {
      const flexStrategies: Record<PersonalityType, string[]> = {
        Pioneer: [
          `${stakeholderName} is a Pioneer: lead with big-picture vision, creative possibilities, and strategic impact`,
          "Keep your communication high-level and energetic; they'll disengage if you lead with extensive data or detailed process",
          "Show enthusiasm for their ideas before offering practical considerations; they need to feel heard before they'll listen",
          "Give them space to brainstorm freely, then gently guide the conversation toward actionable outcomes",
          "Match their pace and energy; Pioneers respond best to people who match their enthusiasm",
        ],
        Driver: [
          `${stakeholderName} is a Driver: be direct, concise, and results-focused in every interaction`,
          "Lead with your bottom-line recommendation, then offer supporting data only if they ask for it",
          "Present clear metrics, outcomes, and competitive advantages; they evaluate through a results lens",
          "Prepare for robust debate: they view challenging questions as productive problem-solving, not personal attacks",
          "Respect their time by being well-prepared and getting to the point quickly in every meeting",
        ],
        Integrator: [
          `${stakeholderName} is an Integrator: invest in the personal relationship before diving into business content`,
          "Begin interactions with genuine personal connection; ask about their team, their challenges, their perspective",
          "Frame proposals in terms of team impact, collaborative benefits, and how people will be affected",
          "Avoid aggressive debate or overly direct criticism; frame disagreements as collaborative problem-solving",
          "Show that you've considered the human implications of your proposals, not just the business case",
        ],
        Guardian: [
          `${stakeholderName} is a Guardian: provide structured, evidence-based communication with advance preparation time`,
          "Send materials, data, and agendas before meetings so they can review and prepare their thoughts",
          "Present your ideas with clear risk assessments, timelines, and implementation details",
          "Avoid springing surprises or last-minute changes; they need stability and predictability to feel confident",
          "Cite sources, precedents, and proven approaches to build credibility with their evidence-oriented mindset",
        ],
      };

      personalityTips.push(...(flexStrategies[stakeDom] || []));

      if (stakeSec !== userDom && stakeSec !== stakeDom) {
        const secTip: Record<PersonalityType, string> = {
          Pioneer: `Their secondary Pioneer trait means they also value creative thinking; incorporate innovative framing alongside your primary approach`,
          Driver: `Their secondary Driver trait means they also respond to results and data; include measurable outcomes in your proposals`,
          Integrator: `Their secondary Integrator trait means they value relationships; invest some time in personal connection alongside your business discussions`,
          Guardian: `Their secondary Guardian trait means they appreciate structure; provide organized, well-prepared materials even in informal interactions`,
        };
        personalityTips.push(secTip[stakeSec]);
      }
    }
  }

  if (notes && notes.trim().length > 0) {
    const lower = notes.toLowerCase();
    const stakeDom = stakeholderScores ? getDominantType(stakeholderScores) : null;
    const noteQuadrantTips: string[] = [];
    const noteEngagementTips: string[] = [];
    const notePersonalityTips: string[] = [];

    if (/deadline|timeline|urgent|asap/i.test(lower)) {
      noteQuadrantTips.push(`From your notes — Time pressure: prioritize clarity on next steps and decision timelines in every interaction with ${stakeholderName}`);
    }
    if (/resist|pushback|disagree|oppose|skeptic|reluctant|concern|hesitat/i.test(lower)) {
      noteEngagementTips.push(`From your notes — Possible resistance: invest extra time understanding ${stakeholderName}'s specific concerns before proposing solutions. Active listening is your most powerful tool here`);
    }
    if (/budget|cost|funding|price|expensive|invest|roi|financ/i.test(lower)) {
      noteQuadrantTips.push(`From your notes — Financial considerations: prepare a clear value proposition with quantified benefits and address cost concerns proactively when speaking with ${stakeholderName}`);
    }
    if (/team|group|department|colleagues|staff/i.test(lower)) {
      noteEngagementTips.push(`From your notes — Team dynamics: consider how ${stakeholderName}'s team relationships affect their decision-making and look for ways to engage their broader group`);
    }
    if (/meeting|call|presentation|demo|pitch/i.test(lower)) {
      if (stakeDom) {
        const meetingTip: Record<string, string> = {
          Pioneer: `From your notes — Upcoming interaction: keep it dynamic and future-focused. Lead with the exciting vision, save details for follow-up`,
          Driver: `From your notes — Upcoming interaction: be concise and results-oriented. Lead with your recommendation and key metrics`,
          Integrator: `From your notes — Upcoming interaction: start with personal connection and frame everything around team benefit`,
          Guardian: `From your notes — Upcoming interaction: send materials ahead of time and follow a clear agenda with documented outcomes`,
        };
        notePersonalityTips.push(meetingTip[stakeDom] || "");
      }
    }
    if (/compet|rival|alternative|vendor/i.test(lower)) {
      noteQuadrantTips.push(`From your notes — Competitive dynamics: differentiate your approach by emphasizing unique value and relationship depth that competitors cannot easily replicate`);
    }
    if (/risk|worry|fear|doubt|uncertain|cautious/i.test(lower)) {
      noteQuadrantTips.push(`From your notes — Risk concerns: address uncertainties proactively by preparing specific mitigation strategies before ${stakeholderName} raises them`);
    }
    if (/goal|objective|target|kpi|metric|outcome/i.test(lower)) {
      noteEngagementTips.push(`From your notes — Goal alignment: explicitly connect your proposals to ${stakeholderName}'s specific objectives and success metrics`);
    }

    quadrantTips.push(...noteQuadrantTips);
    engagementTips.push(...noteEngagementTips);
    personalityTips.push(...notePersonalityTips);
  }

  return { quadrantTips, engagementTips, personalityTips };
}

export interface StrategyNotesInsight {
  category: string;
  recommendation: string;
}

function findStrategyExcerpt(raw: string, pattern: RegExp, maxLen = 80): string {
  const sentences = raw.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.length > 3);
  for (const s of sentences) {
    if (pattern.test(s)) return s.length > maxLen ? s.slice(0, maxLen).trim() + "..." : s;
  }
  return "";
}

export function generateStrategyNotesInsights(
  userScores: PersonalityScores,
  stakeholderScores: PersonalityScores | null,
  stakeholderName: string,
  influence: number,
  alignment: number,
  engagement: number,
  notes: string,
): StrategyNotesInsight[] {
  if (!notes || notes.trim().length === 0) return [];

  const lower = notes.toLowerCase();
  const userDom = getDominantType(userScores);
  const stakeDom = stakeholderScores ? getDominantType(stakeholderScores) : null;
  const highInfluence = influence === 2;
  const highAlignment = alignment === 2;
  const insights: StrategyNotesInsight[] = [];

  if (/deadline|timeline|urgent|asap|due\s+date|time\s+(?:sensitive|critical)|hurry|rush/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /deadline|timeline|urgent|asap|due\s+date|time|hurry|rush/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Time Pressure",
      recommendation: highInfluence && !highAlignment
        ? `Your notes describe time pressure.${ctx} Since ${stakeholderName} has high influence but isn't yet aligned, this is high-risk. Prioritize understanding their concerns NOW rather than pushing your timeline. Schedule a dedicated listening session this week where you only ask questions, then follow up with a timeline that addresses what you heard.`
        : highInfluence && highAlignment
        ? `Your notes describe time pressure.${ctx} Since ${stakeholderName} is a strong supporter with influence, leverage that: ask them directly "Given the timeline, what's the fastest path through your organization?" They often know shortcuts you don't.`
        : !highInfluence && highAlignment
        ? `Your notes describe time pressure.${ctx} ${stakeholderName} supports your goals but has limited influence to accelerate things. Give them specific talking points and a one-page summary they can share with decision-makers who do have that power.`
        : `Your notes describe time pressure.${ctx} ${stakeholderName} has limited influence and alignment — they shouldn't be your priority under time pressure. Maintain cordial updates but focus your energy on stakeholders who can actually accelerate the timeline.`,
    });
    if (stakeDom) {
      insights.push({
        category: "Personality + Deadline",
        recommendation: stakeDom === "Pioneer"
          ? `Given the time pressure in your notes, remember that ${stakeholderName}'s Pioneer nature means they thrive with exciting milestones, not pressure. Frame it as "We have a window to be first movers" rather than "We're running out of time."`
          : stakeDom === "Driver"
          ? `Given the time pressure in your notes, ${stakeholderName}'s Driver nature means they respect well-structured urgency. Present the timeline with clear decision points and accountability checkpoints — they'll respond efficiently.`
          : stakeDom === "Integrator"
          ? `Given the time pressure in your notes, ${stakeholderName}'s Integrator nature means rushed timelines threaten their need for team consensus. Pre-schedule the collaboration touchpoints they need and show you've already thought about the people impact.`
          : `Given the time pressure in your notes, ${stakeholderName}'s Guardian nature means urgency conflicts with their thoroughness. Send all materials immediately with a clear decision framework and an explicit "what happens if we don't act" analysis.`,
      });
    }
  }

  if (/resist|pushback|disagree|oppose|skeptic|reluctant|concern|hesitat|not\s+(?:on\s+board|support|interest|convinced)|against|reject|unwilling|friction/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /resist|pushback|disagree|oppose|skeptic|reluctant|concern|hesitat|not\s+(?:on\s+board|support)|against|reject|unwilling|friction/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Resistance Management",
      recommendation: highInfluence
        ? `Your notes describe resistance or pushback.${ctx} Since ${stakeholderName} has high influence, this requires immediate, focused attention. ${highAlignment ? "Don't take their support for granted; schedule a private conversation to understand what's changed." : "Invest in a dedicated listening session. Ask: 'What would need to be true for you to support this?' Their answer reveals what to build toward."}`
        : `Your notes describe resistance or pushback.${ctx} While ${stakeholderName} has limited direct influence, their concerns may reflect broader organizational sentiment. ${highAlignment ? "Their resistance despite alignment suggests practical barriers. Ask about specific obstacles rather than trying to re-sell the vision." : "Focus your energy on stakeholders who can move the needle more directly, while keeping this relationship professional and positive."}`,
    });
    insights.push({
      category: "Engagement Path",
      recommendation: engagement === 1
        ? `Based on the resistance in your notes: at this early relationship stage, ${stakeholderName} needs low-pressure exposure. Don't try to convert them — invite them to observe a success story or peer discussion where others share positive experiences naturally.`
        : engagement === 2
        ? `Based on the resistance in your notes: since ${stakeholderName} is already engaged, their pushback likely comes from specific, addressable concerns. Schedule a 1:1 to explicitly list their objections, acknowledge each one, and propose concrete solutions for the top 2.`
        : `Based on the resistance in your notes: since ${stakeholderName} was previously committed, this is a serious signal. Something has changed. Treat this as urgent: "I've noticed some hesitation and I value our partnership too much to let it go unaddressed."`,
    });
  }

  if (/budget|cost|funding|price|expensive|invest|roi|financ|money|capital|afford/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /budget|cost|funding|price|expensive|invest|roi|financ|money|capital|afford/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Financial Strategy",
      recommendation: highInfluence
        ? `Your notes mention financial considerations.${ctx} Since ${stakeholderName} has influence over budget decisions: ${highAlignment ? "ask them to co-present the business case to finance stakeholders. Their endorsement carries more weight than yours alone." : "present the cost of inaction alongside the cost of action. Frame it as 'investing $X prevents $Y in losses' rather than 'this costs $X.'"}`
        : `Your notes mention financial considerations.${ctx} ${stakeholderName} doesn't control the budget directly, but their support matters. ${highAlignment ? "Help them build a compelling cost-benefit summary they can share with budget holders. Give them the ammunition to advocate for you." : "Keep financial communication light and factual. Share the headline ROI number without requiring deep engagement on budget details."}`,
    });
    if (stakeDom) {
      insights.push({
        category: "Personality + Budget",
        recommendation: stakeDom === "Pioneer"
          ? `For the financial aspects in your notes: frame the budget for ${stakeholderName} as unlocking future potential. "This $X investment positions us to capture a market that's $Y and growing." Pioneers think about potential, not cost.`
          : stakeDom === "Driver"
          ? `For the financial aspects in your notes: present ${stakeholderName} with a crisp ROI analysis — payback period, net value, and competitive cost comparison. Include both conservative and optimistic scenarios with clear assumptions.`
          : stakeDom === "Integrator"
          ? `For the financial aspects in your notes: connect the budget to people impact for ${stakeholderName}. "This investment reduces team burnout by X hours/week and enables Y collaborative improvements." They evaluate spending through a people lens.`
          : `For the financial aspects in your notes: provide ${stakeholderName} with a detailed total cost of ownership comparison. Include hidden costs of the current approach, historical precedents, and a risk-adjusted return analysis.`,
      });
    }
  }

  if (/team|group|department|division|colleagues|staff|reports\s+to|manages|direct\s+reports|headcount/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /team|group|department|division|colleagues|staff|reports\s+to|manages|direct\s+reports/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Team Dynamics",
      recommendation: `Your notes reference team or group dynamics.${ctx} ${engagement === 1 ? "At this early stage, identify one team member who could be your initial connection point — a warm introduction through their team is more effective than approaching " + stakeholderName + " cold." : engagement === 2 ? "Offer to present to " + stakeholderName + "'s team directly. This shows respect for their people and builds grassroots support that reinforces your relationship." : "Treat " + stakeholderName + "'s team as an extension of your partnership. Regular touchpoints with their key people ensure alignment survives personnel changes."}`,
    });
  }

  if (/meeting|call|presentation|demo|pitch|review|one-on-one|1:1|sync|workshop|session/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /meeting|call|presentation|demo|pitch|review|one-on-one|1:1|sync|workshop|session/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Meeting Preparation",
      recommendation: `Your notes mention an upcoming interaction.${ctx} ${highInfluence && !highAlignment ? "This is a critical meeting. Prepare 3 thoughtful questions about " + stakeholderName + "'s priorities. Spend 70% of the time listening. Your goal is understanding, not persuading — yet." : highInfluence && highAlignment ? "This should be collaborative planning, not reporting. Come with 'How might we...' questions and co-create the next steps with " + stakeholderName + " together." : !highInfluence && highAlignment ? "Focus on equipping " + stakeholderName + " as an advocate. Ask: 'What would help you advocate more effectively?' Give them tools, talking points, and your support." : "Keep this brief and professional. Share one valuable insight, express genuine interest in " + stakeholderName + "'s perspective, and don't overinvest."}`,
    });
    if (userDom && stakeDom && userDom !== stakeDom) {
      insights.push({
        category: "Communication Style",
        recommendation: `Style bridge for the interaction you described: As a ${userDom}, your natural approach may ${userDom === "Pioneer" ? "be too high-level" : userDom === "Driver" ? "be too direct" : userDom === "Integrator" ? "focus too much on relationships" : "feel too structured"} for ${stakeholderName}'s ${stakeDom} style. Consciously ${stakeDom === "Pioneer" ? "bring more energy and vision" : stakeDom === "Driver" ? "lead with your recommendation and data" : stakeDom === "Integrator" ? "start with personal connection" : "prepare thorough materials in advance"}.`,
      });
    }
  }

  if (/compet|rival|alternative|vendor|benchmark|compare|market\s+share|threat/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /compet|rival|alternative|vendor|benchmark|compare|market\s+share|threat/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Competitive Context",
      recommendation: `Your notes mention competitive dynamics.${ctx} ${highInfluence ? stakeholderName + "'s influence means they likely see alternatives regularly. Differentiate through relationship depth and tailored value that competitors can't replicate." : "Even with lower influence, " + stakeholderName + "'s competitive awareness matters. Ensure they understand your unique positioning clearly enough to explain it to others."} ${highAlignment ? "Their support is your advantage — reinforce it by consistently delivering on promises." : "Competitors may have their attention. Focus on finding shared interests before trying to displace alternatives."}`,
    });
  }

  if (/goal|objective|target|kpi|metric|outcome|result|success|priority|strategic/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /goal|objective|target|kpi|metric|outcome|result|success|priority|strategic/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Goal Alignment",
      recommendation: `Your notes mention goals or objectives.${ctx} ${engagement === 1 ? "At this early stage, your first priority is learning what " + stakeholderName + "'s goals actually are. Ask directly: 'What are your top priorities this quarter?' Then map your value to those priorities." : engagement === 2 ? "Create a shared success tracker. Map your collaboration milestones to " + stakeholderName + "'s KPIs so progress on your initiative visibly advances their goals." : "Integrate your goal tracking with " + stakeholderName + "'s. Regular joint reviews where you both see progress builds the deep alignment that sustains commitment."}`,
    });
  }

  if (/risk|worry|fear|doubt|uncertain|cautious|liability|compliance|regulat|security/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /risk|worry|fear|doubt|uncertain|cautious|liability|compliance|regulat|security/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    insights.push({
      category: "Risk Navigation",
      recommendation: `Your notes mention risk or concerns.${ctx} ${highInfluence && !highAlignment ? "Since " + stakeholderName + " has influence but isn't aligned: prepare a thorough risk-benefit analysis that acknowledges the specific worries you described. Address each concern explicitly rather than minimizing." : highInfluence && highAlignment ? "Even strong supporters with risk concerns need attention. " + stakeholderName + " may be sensing organizational headwinds you don't see. Ask: 'What risks are you seeing that I might be missing?'" : "Acknowledge " + stakeholderName + "'s perspective genuinely. Their risk concerns may be early warning signals of broader organizational resistance worth investigating."}`,
    });
  }

  if (/trust|relationship|rapport|friend|mentor|ally|champion|supporter|credib|reliable/i.test(lower)) {
    const excerpt = findStrategyExcerpt(notes, /trust|relationship|rapport|friend|mentor|ally|champion|supporter|credib|reliable/i);
    const ctx = excerpt ? ` You wrote: "${excerpt}"` : "";
    const engLabel = engagement === 1 ? "early" : engagement === 2 ? "developing" : "established";
    insights.push({
      category: "Trust Building",
      recommendation: `Your notes reference trust or relationship dynamics.${ctx} At this ${engLabel} stage of the relationship: ${engagement === 1 ? "start with small, reliable actions. Make one promise to " + stakeholderName + " and deliver it perfectly. First impressions of reliability compound over time." : engagement === 2 ? "deepen trust through transparency. Share a challenge you're facing and ask " + stakeholderName + " for their input. Appropriate vulnerability accelerates trust." : "trust maintenance requires ongoing investment. Continue to share both wins and challenges openly with " + stakeholderName + ". Surprises — even positive ones — can feel like information withholding at this deep level of partnership."}`,
    });
  }

  if (insights.length === 0) {
    const preview = notes.length > 100 ? notes.slice(0, 100).trim() + "..." : notes;
    insights.push({
      category: "Context-Based Strategy",
      recommendation: `You wrote: "${preview}" — Based on this context about ${stakeholderName}, ${highInfluence && !highAlignment ? "focus your energy on understanding their priorities and finding alignment. This is your most important relationship to actively manage." : highInfluence && highAlignment ? "nurture this strong relationship proactively. Regular strategic check-ins, not just project updates, keep the partnership strong." : !highInfluence && highAlignment ? "invest in helping them grow their influence. Their support for you is valuable — help them amplify it within the organization." : "maintain professional, positive contact without over-investing. Monitor for changes in their position and influence over time."}`,
    });
  }

  return insights;
}
