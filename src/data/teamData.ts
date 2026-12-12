import { BondingEventState, TeamMember } from '../types/bonding';

export const TEAM_MEMBERS: TeamMember[] = [
  { id: 'anh-tuan-nguyen', name: 'Anh Tuan Nguyen', role: 'Senior Product Engineer', emoji: '🦊' },
  { id: 'arijit-mondal', name: 'Arijit Mondal', role: 'Staff Product Engineer', emoji: '🦉' },
  { id: 'boning-he', name: 'Boning He', role: 'Product Engineer', emoji: '🌿' },
  { id: 'dellas-chan', name: 'Dellas Chan', role: 'Senior Product Engineer', emoji: '☕️' },
  { id: 'hao-xuan-yap', name: 'Hao Xuan Yap', role: 'Product Engineer', emoji: '⚡️' },
  { id: 'haylee-lim', name: 'Haylee Lim', role: 'Senior Product Designer', emoji: '🎨' },
  { id: 'james-lai', name: 'James Lai', role: 'Lead (Product Engineering)', emoji: '🧭' },
  { id: 'jeremy-lin', name: 'Jeremy Lin', role: 'Product Engineer', emoji: '🚀' },
  { id: 'mark-ramirez', name: 'Mark Ramirez', role: 'Senior Product Engineer', emoji: '🪴' },
  { id: 'michelle-tan', name: 'Michelle Tan', role: 'Principal Content Designer', emoji: '✍️' },
  { id: 'natalya-kosenko', name: 'Natalya Kosenko', role: 'Principal Product Engineer (Agent Ops)', emoji: '🤖' },
  { id: 'peter-talbot', name: 'Peter Talbot', role: 'Lead (Product Design)', emoji: '✨' },
  { id: 'ryne-cheow', name: 'Ryne Cheow', role: 'Lead (Product Development)', emoji: '🧩' },
  { id: 'sip-khoon-tan', name: 'Sip Khoon Tan', role: 'Head (Product Design)', emoji: '🏔️' },
  { id: 'tan-nhu-duong', name: 'Tan Nhu Duong', role: 'Lead (Product Engineering)', emoji: '🌊' },
  { id: 'winson-lim', name: 'Winson Lim', role: 'Head of AI CoE', emoji: '🌟' },
  { id: 'zaw-myo-htet', name: 'Zaw Myo Htet', role: 'Senior Product Engineer', emoji: '🎸' },
].sort((a, b) => a.name.localeCompare(b.name));

export const INITIAL_EVENT_STATE: BondingEventState = {
  iceBreakers: [],
  dedications: [],
  hopeWords: [],
};
