import { INSTAGRAM, whatsapp, WHATSAPP_COMMUNITY } from '../lib/util'

/* Facts below come from interactup.in and InteractUp's own posters, checked 23 December 2026. */

export const CHECKED = '23 December 2026'

export const stats = [
  { value: '6,000+', label: 'members' },
  { value: '45+', label: 'campuses' },
  { value: '120+', label: 'showcases' },
  { value: '100%', label: 'free core' },
]

/* ---------- Audiences ---------- */

export type AudienceId = 'students' | 'colleges' | 'brands' | 'startups'
export type Shortcut = { label: string; to: string }
export type Audience = {
  id: AudienceId
  name: string
  says: string
  line: string
  detail: string
  primary: Shortcut
  secondary: Shortcut
  shortcuts: Shortcut[]
}
export const audiences: Audience[] = [
  {
    id: 'students', name: 'Students & young professionals', says: "I'm a student or starting out",
    line: 'Practise out loud with people who are nervous too.',
    detail: 'Weekend debates, four-person fluency batches and circles for making real friends. Free to join, whatever you study.',
    primary: { label: 'Find my circle', to: '/community#matcher' },
    secondary: { label: 'Try the booth', to: '/speak' },
    shortcuts: [{ label: 'Find my circle', to: '/community#matcher' }, { label: 'Track a streak', to: '/streak' }, { label: 'Find a chapter', to: '/chapters' }],
  },
  {
    id: 'colleges', name: 'Colleges & universities', says: "I'm from a college",
    line: 'Bring a chapter to campus, or a cohort to Delhi.',
    detail: 'A student chapter costs nothing to host. The New Delhi Immersion starts at ₹3,000 per student per day.',
    primary: { label: 'Estimate a cohort', to: '/immersion#estimator' },
    secondary: { label: 'See chapters', to: '/chapters' },
    shortcuts: [{ label: 'Estimate a cohort', to: '/immersion#estimator' }, { label: 'Start a chapter', to: '/chapters#start-chapter' }, { label: 'Meet the committee', to: '/people' }],
  },
  {
    id: 'brands', name: 'Companies & brands', says: "I'm from a company",
    line: 'Student teams who visit, count and report back.',
    detail: 'Mystery, stock and fixed asset audits, plus youth research, carried out on the ground in Indian cities.',
    primary: { label: 'Plan a live project', to: '/brands' },
    secondary: { label: 'Get the brand kit', to: '/brands#brand-kit' },
    shortcuts: [{ label: 'Compare audits', to: '/brands' }, { label: 'Get the brand kit', to: '/brands#brand-kit' }, { label: 'See past events', to: '/archive' }],
  },
  {
    id: 'startups', name: 'Startups & builders', says: "I'm building something",
    line: "Test the idea on people who'll tell you the truth.",
    detail: 'Send a rough pitch, meet people with the skills you lack, and hear from founders who have done it.',
    primary: { label: 'Start your pitch', to: '/launchpad' },
    secondary: { label: 'See founder talks', to: '/archive?type=talks' },
    shortcuts: [{ label: 'Start your pitch', to: '/launchpad' }, { label: 'Find collaborators', to: '/community#matcher' }, { label: 'See founder talks', to: '/archive?type=talks' }],
  },
]

/* ---------- Feed ---------- */

export type FeedKind = 'Speaking' | 'Wellness' | 'AI & Career' | 'Meetups'
export const feedKinds: FeedKind[] = ['Speaking', 'Wellness', 'AI & Career', 'Meetups']
export type Post = {
  id: string; kind: FeedKind; title: string; body: string; when: string; size: string
  href: string; via: string; price?: string
}
export const posts: Post[] = [
  { id: 'weekend-debates', kind: 'Speaking', title: 'Weekend debates and surprise topics', body: 'Get a topic, speak for two minutes, hear what worked. Listening the first time is fine.', when: 'Weekends', size: 'Open to all', href: WHATSAPP_COMMUNITY, via: 'WhatsApp' },
  { id: 'connect-circle', kind: 'Wellness', title: 'Connect Circle', body: 'Conversation and bonding games with 10 to 12 people who would also like more real friends.', when: 'Dates shared after you apply', size: '10–12 people', href: 'https://forms.gle/EJ5njy2RpcLyCZdo7', via: 'Google Forms' },
  { id: 'mind-nutrients', kind: 'AI & Career', title: 'Mind Nutrients', body: 'Pick a topic such as AI workflows or valuation. Study it alone, then teach it to the group in ten minutes.', when: 'Weekly', size: '6–7 people, invite-only', href: 'https://forms.gle/HPDf9FKAobU9k91t7', via: 'Google Forms' },
  { id: 'fluency-batch', kind: 'Speaking', title: 'Fluency batch with Shweta Shukla', body: 'Weekly coaching in a group small enough that you speak every time.', when: 'Monday and Wednesday slots', size: '4 people', href: 'https://forms.gle/SZy3e6jAoV2F4b1NA', via: 'Google Forms' },
  { id: 'city-meetups', kind: 'Meetups', title: 'City meetups for working professionals', body: 'Meet people from other fields in your city. The last one we have a poster for was in Indiranagar, Bengaluru.', when: 'Varies by city', size: 'Working professionals', href: 'https://forms.gle/VrsZXdP883nYTSEh6', via: 'Google Forms' },
  { id: 'great-debate', kind: 'Speaking', title: 'The Great Debate: delimitation', body: 'A national debate on population, representation and fairness between states. Sides are assigned, and motions can change.', when: `Open when checked, ${CHECKED}`, size: 'Students & young professionals', href: 'https://unstop.com/competitions/the-great-debate-delimitation-and-the-future-of-political-representation-interactup-1839490', via: 'Unstop' },
  { id: 'valuation', kind: 'AI & Career', title: 'Valuation Vanguard 2026', body: 'Free live sessions on financial modelling, then research a company and defend what you think it is worth.', when: `Open when checked, ${CHECKED}`, size: 'Finance beginners welcome', href: 'https://unstop.com/competitions/valuation-vanguard-2026-live-mentorship-financial-modelling-and-valuation-from-basics-to-advanced-interactu-1839496', via: 'Unstop' },
  { id: 'theatre', kind: 'Wellness', title: 'Weirdo Theatre Collective', body: 'Script readings, writing and live acting. A good way to be loud on purpose.', when: 'Dates shared after you apply', size: 'Volunteers', href: 'https://forms.gle/PW6s6u4vn4RMKpxs8', via: 'Google Forms' },
  { id: 'nexus', kind: 'AI & Career', title: 'NEXUS National Hackathon', body: "Redesign and ship InteractUp's website with any tools you like, AI included. The prize pool is ₹50,000.", when: `Open when checked, ${CHECKED}`, size: 'Several rounds', href: 'https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645', via: 'Unstop' },
  { id: 'international', kind: 'Meetups', title: 'InteractUp International', body: 'A monthly online meet with delegates from other countries.', when: 'Monthly', size: 'Online', href: WHATSAPP_COMMUNITY, via: 'WhatsApp' },
  { id: 'linkedin-branding', kind: 'AI & Career', title: 'LinkedIn personal branding group', body: 'Profile help and regular feedback on posts. One payment, no renewals.', when: 'Ongoing', size: 'Lifetime access', href: 'https://lnkd.in/dD9iUi76', via: 'LinkedIn', price: 'Paid' },
]

/** InteractUp's usual week, Monday first. */
export const week: { day: string; what: string | null; to: string }[] = [
  { day: 'Mon', what: 'Fluency batch', to: '/community' },
  { day: 'Tue', what: null, to: '/speak' },
  { day: 'Wed', what: 'Fluency batch', to: '/community' },
  { day: 'Thu', what: null, to: '/speak' },
  { day: 'Fri', what: null, to: '/speak' },
  { day: 'Sat', what: 'Debates', to: '/community' },
  { day: 'Sun', what: 'Debates', to: '/community' },
]

/* ---------- Circle Matcher ---------- */

export const questions = [
  { key: 'want', title: 'What do you want right now?', options: [
    { id: 'speak', label: 'Speak with less fear', because: 'you want to speak with less fear' },
    { id: 'friends', label: 'Make real friends', because: 'you want real friends' },
    { id: 'skill', label: 'Learn a hard skill', because: 'you want to learn a hard skill' },
    { id: 'idea', label: 'Test an idea', because: 'you have an idea to test' } ] },
  { key: 'how', title: 'How do you like to join in?', options: [
    { id: 'small', label: 'In a small group', because: 'prefer a small group' },
    { id: 'big', label: 'In a big, lively room', because: 'like a lively room' },
    { id: 'solo', label: 'One-to-one, or by myself first', because: 'like to start quietly' } ] },
  { key: 'time', title: 'How much time do you have?', options: [
    { id: 'weekly', label: 'Every week', because: '' },
    { id: 'fortnight', label: 'Every other week', because: '' },
    { id: 'odd', label: 'The odd weekend', because: '' } ] },
] as const

export type Initiative = { name: string; what: string; href: string; cta: string }
export const initiatives: Record<string, Initiative> = {
  fluency: { name: 'Fluency batch', what: 'Four people and a coach, on Mondays or Wednesdays. You speak every time.', href: 'https://forms.gle/SZy3e6jAoV2F4b1NA', cta: 'Apply for a batch' },
  debates: { name: 'Weekend debates', what: 'Surprise topics, Turncoat rounds and a friendly crowd. Listening first is fine.', href: WHATSAPP_COMMUNITY, cta: 'Join on WhatsApp' },
  booth: { name: '30-second Speak Booth', what: 'Practise alone, with nobody listening, as often as you like.', href: '/speak', cta: 'Open the booth' },
  connect: { name: 'Connect Circle', what: '10 to 12 people, conversation and games. No agenda beyond getting to know each other.', href: 'https://forms.gle/EJ5njy2RpcLyCZdo7', cta: 'Apply for a circle' },
  theatre: { name: 'Weirdo Theatre Collective', what: 'Script readings and live acting with people who enjoy being loud.', href: 'https://forms.gle/PW6s6u4vn4RMKpxs8', cta: 'Volunteer' },
  nutrients: { name: 'Mind Nutrients', what: 'Six or seven people. Learn a topic, then teach it in ten minutes. Invite-only.', href: 'https://forms.gle/HPDf9FKAobU9k91t7', cta: 'Ask for an invite' },
  valuation: { name: 'Valuation Vanguard', what: 'Free finance sessions you can follow alone, ending in your own company report.', href: 'https://unstop.com/competitions/valuation-vanguard-2026-live-mentorship-financial-modelling-and-valuation-from-basics-to-advanced-interactu-1839496', cta: 'See it on Unstop' },
  blueprint: { name: 'Blueprint Syndicate', what: 'Work out a business model with other builders and try it on real people.', href: whatsapp("Hello InteractUp, I'd like to join the Blueprint Syndicate. My name is "), cta: 'Ask to join' },
  launchpad: { name: 'Startup Launchpad', what: 'Write your idea down in three short steps and send it to the team.', href: '/launchpad', cta: 'Start your pitch' },
}
const matchTable: Record<string, Record<string, [string, string]>> = {
  speak: { small: ['fluency', 'debates'], big: ['debates', 'fluency'], solo: ['booth', 'fluency'] },
  friends: { small: ['connect', 'theatre'], big: ['theatre', 'connect'], solo: ['connect', 'booth'] },
  skill: { small: ['nutrients', 'valuation'], big: ['valuation', 'nutrients'], solo: ['valuation', 'nutrients'] },
  idea: { small: ['blueprint', 'launchpad'], big: ['blueprint', 'debates'], solo: ['launchpad', 'blueprint'] },
}
const firstStep: Record<string, string> = {
  weekly: 'You have time every week, so apply now and ask for a regular slot.',
  fortnight: 'Every other week works. Say so when you apply, so nobody expects you weekly.',
  odd: 'With only the odd weekend, try one session before you commit to more.',
}
export function match(a: string[]) {
  const [main, next] = matchTable[a[0]][a[1]]
  const want = questions[0].options.find((o) => o.id === a[0])!.because
  const how = questions[1].options.find((o) => o.id === a[1])!.because
  return { main: initiatives[main], next: initiatives[next], why: `Because ${want} and ${how}.`, step: firstStep[a[2]], wellness: main === 'connect' }
}

/* ---------- Streak ---------- */

export const levels = ['Newcomer', 'Bronze 2', 'Bronze 1', 'Silver 2', 'Silver 1', 'Gold 2', 'Gold 1']
export const challenges = [
  'Say your name and one opinion, out loud',
  'Speak for 30 seconds without "basically"',
  'Explain your course to a ten-year-old',
  'Pause for two full seconds, on purpose',
  'Argue for something you disagree with',
  'Tell a story in three sentences',
  'Ask a question in class or a meeting',
  'Give someone a specific compliment',
  'Describe your day like a cricket commentator',
  'Retell the news to a friend in one minute',
  'Speak standing up, with your phone out of reach',
  'Do a Turncoat round: argue one side, then the other',
]

/* ---------- Chapters (sample data until InteractUp supplies the real list) ---------- */

export type Region = 'North' | 'South' | 'East' | 'West'
export type Chapter = { id: string; city: string; region: Region; focus: string[]; meets: string; about: string; map: [number, number] }
const ch = (id: string, city: string, region: Region, map: [number, number], focus: string[], meets: string, about: string): Chapter => ({ id, city, region, map, focus, meets, about })
export const activities = ['Debate', 'Wellness', 'Live projects', 'Startups']
export const chapters: Chapter[] = [
  ch('delhi', 'Delhi NCR', 'North', [2, 1], ['Debate', 'Live projects'], 'Saturdays', 'Turncoat rounds most weeks, plus help on the ground for visiting Immersion cohorts.'),
  ch('mumbai', 'Mumbai', 'West', [1, 4], ['Debate', 'Startups'], 'Sundays', 'Pitch practice first, then an open debate. New speakers go in the first half.'),
  ch('bengaluru', 'Bengaluru', 'South', [2, 6], ['Startups', 'Wellness'], 'Saturdays', 'A mix of students and people in their first jobs. Starts with a Connect Circle.'),
  ch('pune', 'Pune', 'West', [2, 4], ['Live projects', 'Debate'], 'Fridays', 'Trains student teams for store visits and stock counts.'),
  ch('kolkata', 'Kolkata', 'East', [4, 3], ['Debate', 'Wellness'], 'Sundays', 'Extempore, long arguments and tea. Speaks English, Bangla and Hindi.'),
  ch('chennai', 'Chennai', 'South', [3, 6], ['Debate', 'Live projects'], 'Saturdays', 'JAM rounds every meet. One minute, no stopping.'),
  ch('hyderabad', 'Hyderabad', 'South', [3, 5], ['Startups', 'Live projects'], 'Wednesdays', 'Builders show unfinished work and get direct feedback.'),
  ch('jaipur', 'Jaipur', 'North', [1, 2], ['Wellness', 'Debate'], 'Sundays', 'Small and quiet. Good if a big room puts you off.'),
  ch('lucknow', 'Lucknow', 'North', [3, 2], ['Debate'], 'Saturdays', 'Mock press conferences, with the audience as the journalists.'),
  ch('ahmedabad', 'Ahmedabad', 'West', [1, 3], ['Startups'], 'Thursdays', 'Idea clinics: ten minutes each, three questions, one next step.'),
  ch('kochi', 'Kochi', 'South', [2, 7], ['Wellness', 'Live projects'], 'Fridays', 'Alternates between Connect Circles and social drives.'),
  ch('guwahati', 'Guwahati', 'East', [5, 2], ['Debate', 'Wellness'], 'Sundays', 'Meets online and in person in alternate weeks.'),
]

/* ---------- Immersion ---------- */

export const RATE = 3000
export const stages = [
  { name: 'Try it', text: 'Teams face an unclear brief, a live market and too few resources.' },
  { name: 'Talk it through', text: 'An outside trainer goes over each decision after the round.' },
  { name: 'Be observed', text: 'Facilitators track leadership, composure and clear thinking throughout.' },
  { name: 'Take it back', text: "Faculty receive a written summary of the cohort's strengths and gaps." },
]
export const days = [
  { title: 'Arrive and begin', items: ['Morning arrival and check-in', 'Icebreakers and a team challenge', 'Workshop led by an outside trainer', 'First round of the Real Delhi Market Challenge', 'Live singer and a singalong'] },
  { title: 'Market, games and finale', items: ['Market challenge continues', 'Strategy games, picked for your department', 'Guided visit to Delhi landmarks', 'Open stage', 'Finale and awards, decided by InteractUp Credits'] },
  { title: 'Added day', items: ['Industry visit', 'Second set of strategy games', 'Business Pitch or AdMack ad challenge'] },
  { title: 'Added day', items: ['Technical sprint for engineering cohorts, or a boardroom ethics case', 'Dilli Haat or Janpath market visit'] },
  { title: 'Added day', items: ['Delhi or NCR industry visit', 'Crisis Room simulation'] },
  { title: 'Added day', items: ['Pradhanmantri Sangrahalaya and National Museum', 'Spotlight Arena: impromptu speaking on stage'] },
  { title: 'Added day', items: ['Final presentations to faculty', 'Extended debrief and next steps'] },
]
export const included = ['Accommodation', 'Meals', 'Workshops and trainers', 'Market challenge and games', 'Guided sightseeing', 'On-ground team and materials']
export const arenas = [
  ['The Sealed Brief', 'Work out a strategy from incomplete instructions.'],
  ['Blind Commander', 'Lead a team that cannot see what you see.'],
  ['Survival Simulation', 'Decide what to keep when you cannot keep everything.'],
  ['Build Under Pressure', 'Make something that works before time runs out.'],
  ['The Great Negotiation', 'Reach a deal you can defend afterwards.'],
  ['The Final Code', 'Spot the pattern other teams missed.'],
  ['The Market Pulse', 'Set prices as demand changes.'],
  ['Digital & Tech Sprint', 'Solve a practical problem with technology.'],
  ['Crisis Room', 'Respond while the facts are still arriving.'],
  ['Boardroom Ethics Dilemma', 'Choose, then explain who pays for it.'],
]

/* ---------- Brands ---------- */

export const audits = [
  { id: 'mystery', name: 'Mystery audit', question: 'How are customers treated when nobody announces a visit?', text: 'A trained student visits as an ordinary customer and records what happened against your checklist.', output: 'A report for each visit, with results by branch', checks: ['Greeted within two minutes', 'Prices match the shelf label', 'Staff could answer a product question', 'Bill offered without asking'] },
  { id: 'stock', name: 'Stock audit', question: 'Does the shelf match the system?', text: 'Teams count what is physically there, in a warehouse or shop, and compare it with your records.', output: 'Counts and differences for each location', checks: ['Counted by two people', 'Damaged items listed separately', 'Expired items flagged', 'Differences recounted'] },
  { id: 'asset', name: 'Fixed asset audit', question: 'Is the equipment there, tagged and in the right place?', text: 'Teams find each item on your register, check its tag and note where it really is.', output: 'A checked asset list with locations', checks: ['Asset found at listed address', 'Tag present and readable', 'Condition noted', 'Untagged items added'] },
  { id: 'research', name: 'Market research', question: 'What do young customers actually think?', text: 'Students run surveys, shop checks and short interviews with people their own age.', output: 'Survey results with a short summary', checks: ['Questions tested on a small group', 'Consent asked before each survey', 'Responses from more than one city', 'Quotes kept anonymous'] },
]
/* ---------- Archive ---------- */

export type EventType = 'talks' | 'debates' | 'workshops' | 'clips'
export const eventTypes: { id: EventType; label: string }[] = [
  { id: 'talks', label: 'Leader talks' }, { id: 'debates', label: 'Debates' }, { id: 'workshops', label: 'Workshops & meetups' }, { id: 'clips', label: 'Clips' },
]
export type Art = 'name' | 'flip' | 'minute' | 'meet' | 'press'
export type EventItem = {
  id: string; type: EventType; title: string; who?: string; role?: string; when: string; text: string
  file?: string; w?: number; h?: number; art?: Art; big?: string; href?: string
}
export const events: EventItem[] = [
  { id: 'consulting-unlocked', type: 'talks', title: 'Consulting Unlocked', who: 'Rajeev Tiwary', role: 'Strategy consultant', when: '16 November 2025, 12 noon, online', text: 'An InspireTalk on getting into consulting from any background, what firms look for and what the work pays.', file: 'inspire_rajeev.webp', w: 533, h: 679 },
  { id: 'iim-abc', type: 'talks', title: 'Think you need an IIM ABC to crack MBB?', who: 'Shailendra Singh', role: 'Vice President, Bain & Company', when: '18 January, 10 am, online', text: 'A talk about reaching top consulting firms without the usual college on your CV.', art: 'name', big: 'Singh' },
  { id: 'intense-battle', type: 'debates', title: 'The Intense Speaking Battle: grand finale', when: 'National finale', text: 'Five rounds: Debate, Turncoat, JAM, Mock Press and Extempore.', file: 'speaking_battle_intense.webp', w: 477, h: 703 },
  { id: 'turncoat', type: 'debates', title: 'Turncoat', when: '4 January, 11 am', text: 'Speak for and against the same topic, switch instantly and beat your own arguments.', art: 'flip', big: 'Turncoat' },
  { id: 'battle-nations', type: 'debates', title: 'Battle of Nations', when: 'Team event', text: 'Ten teams, ten nations. A mock UN crossed with a debate, where every team chairs once and defends once.', file: 'speaking_battle.webp', w: 861, h: 480 },
  { id: 'startup-scaleup', type: 'talks', title: 'StartUp to ScaleUp', who: 'Satya Mehta', role: 'Co-founder, MealPe and RoomPe', when: '21 September, 12–2 pm, online', text: 'A founder of several ventures on scaling up, followed by a group discussion and a surprise pressure round.', file: 'startup_scaleup.webp', w: 497, h: 721 },
  { id: 'hr-talk', type: 'talks', title: 'Shaping Leaders: the HR talk', who: 'Aravind Warrier', role: 'HR Lead, Volvo India', when: '14 September 2025, 12–2 pm', text: 'Hiring and leadership from someone with more than 20 years in HR, followed by an impromptu battle.', file: 'volvo_talk.webp', w: 508, h: 721 },
  { id: 'hustle-market', type: 'workshops', title: 'Hustle and Market', when: 'December, 2 pm, Connaught Place', text: 'Start with ₹100 and try to turn it into ₹1,000, ethically, in the middle of Delhi.', file: 'hustle_market.webp', w: 717, h: 724 },
  { id: 'paytm', type: 'talks', title: 'Leadership Insights', who: 'Ashish Agarwal', role: 'Vice President, Paytm', when: '31 August, 11.30 am, online', text: 'Skills for senior roles, better CVs and careers in tech, followed by a group competition.', art: 'name', big: 'Agarwal' },
  { id: 'courage', type: 'talks', title: 'The Courage to Choose Uncertainty', who: 'Agam Agarwal', role: 'Co-founder, Anyway', when: '29 November 2025, 10.30 am, online', text: 'Why a ranked CA finalist left a safe job to start a company, and how he tested the idea first.', file: 'inspire_agam.webp', w: 541, h: 676 },
  { id: 'orators-arena', type: 'debates', title: "The Orator's Arena: Battle of Minds", when: '28 September, 12 noon, online', text: 'Speaking challenges, critical thinking drills, extempore and a case battle. Ten seats only.', file: 'orators_arena.webp', w: 573, h: 717 },
  { id: 'mock-press', type: 'clips', title: 'Student simulation: a mock press conference', when: 'Clip', text: 'One student plays a public figure. The others play journalists and do not go easy.', art: 'press', big: 'Next question?', href: INSTAGRAM },
  { id: 'cv-review', type: 'workshops', title: 'Free CV reviews and mock interviews', when: 'Open to all', text: 'Bring your CV, get honest notes and practise the interview before the real one.', file: 'cv_review.webp', w: 538, h: 534 },
  { id: 'bengaluru', type: 'workshops', title: 'MBA professionals meetup, Bengaluru', when: 'The 13th, 6–8 pm, Indiranagar', text: 'You can grow connections on LinkedIn. Friends are made offline.', art: 'meet', big: 'Indiranagar, 6 pm' },
  { id: 'cxo', type: 'talks', title: 'Learn from a CXO-level leader', who: 'Darpan Vashishtha', role: 'CEO, Chaudhary Group', when: 'Saturday, 11.30 am, online', text: 'More than 20 years of leadership experience, with time for questions.', art: 'name', big: 'Vashishtha' },
  { id: 'finance', type: 'talks', title: 'Breaking into Finance', who: 'CA Sai Charan and Unnati Jain', role: 'Finance professionals', when: '5 October, 12 noon, online', text: 'CA, CFA and careers in finance, from two people who chose different routes.', art: 'name', big: 'CA or CFA?' },
  { id: 'jam', type: 'clips', title: 'JAM 2.0', when: 'Clip', text: 'Just A Minute: sixty seconds, one topic, no stopping.', art: 'minute', big: '60', href: INSTAGRAM },
]
export const announcements = [
  { date: 'December 2026', title: 'Four competitions are open', text: 'NEXUS hackathon, The Great Debate, Valuation Vanguard and Be a Co-Founder all take entries on Unstop.', to: '/community' },
  { date: 'May 2026', title: '5,000 members', text: 'The community passed 5,000 members, with more than 400 business cases worked through together.' },
  { date: 'May 2026', title: 'Bengaluru chapter mixer', text: 'Students and professionals met offline to swap referrals and review CVs.' },
  { date: 'May 2026', title: 'Fluency batches capped at four', text: "Shweta Shukla's Monday and Wednesday groups stay small so that everyone speaks." },
]
export const openNow = [
  { name: 'NEXUS National Hackathon', note: '₹50,000 prize pool', href: 'https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645' },
  { name: 'The Great Debate', note: 'National debate', href: 'https://unstop.com/competitions/the-great-debate-delimitation-and-the-future-of-political-representation-interactup-1839490' },
  { name: 'Valuation Vanguard 2026', note: 'Free finance mentoring', href: 'https://unstop.com/competitions/valuation-vanguard-2026-live-mentorship-financial-modelling-and-valuation-from-basics-to-advanced-interactu-1839496' },
  { name: 'Be a Co-Founder', note: 'Social experiences venture', href: 'https://unstop.com/competitions/be-a-co-founder-strangers-meet-and-event-hosting-interactup-1825465' },
]
export const formats = [
  ['Debate', 'Two sides, one motion. You are judged on reasoning, content and staying calm.'],
  ['Turncoat', 'Argue for. Then, on command, argue against.'],
  ['JAM', 'Just A Minute. Sixty seconds without stopping.'],
  ['Mock Press', 'Face a room of journalists in a simulated press conference.'],
  ['Extempore', 'A surprise topic and almost no time to prepare.'],
]

/* ---------- Committee 2026–27 ---------- */

export type Member = { name: string; role: string; line: string }
const m = (name: string, role: string, line: string): Member => ({ name, role, line })
export const leaders = [
  m('Megha', 'President', 'Energetic, people-oriented, cultivated mind'),
  m('Nayna', 'General Secretary', 'Stoic, levelheaded optimist, resolute leader'),
]
export const committee = [
  m('Farahan', 'Core member', 'Curious initiator, vocal visionary'),
  m('Nishita', 'Core member', 'Driven dreamer, articulate organiser'),
  m('Indhuja', 'Core member', 'Dynamic explorer, tech catalyst'),
  m('Deven', 'Core member', 'Resourceful strategist'),
  m('Sai', 'Core member', 'Meticulous planner'),
  m('Ananya', 'Core member', 'Eloquent communicator'),
  m('Somyaditya', 'Core member', 'Proactive networker'),
  m('Vedika', 'Core member', 'Empathetic mentor'),
  m('Ankur', 'Core member', 'Dedicated student leader'),
  m('Tauheed', 'Core member', 'Active contributor'),
  m('Dhruv', 'Core member', 'Strategic thinker'),
  m('Shreenithi', 'Core member', 'New energy'),
  m('Kritika', "Founder's Office", 'Smart and responsible'),
  m('Nikhil', 'Core member', 'Energetic, people-oriented'),
]
