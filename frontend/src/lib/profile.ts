/**
 * Organisational profile text from "Expression of interest for partnership with WaterAid Rwanda"
 * (Hydraulic Programme of Ruhengeri Diocese, November 2026). Kept word for word, with only
 * spelling and typing slips corrected. Used by the About, Partners and Team pages.
 */

/** 1.5 Target groups and beneficiaries. */
export const TARGET_GROUPS_INTRO =
  "The project will primarily target vulnerable households living in the programme’s targeted intervention areas, particularly those exposed to the effects of climate change, limited access to safe water, and inadequate hygiene and sanitation conditions.";

export type TargetIcon = "committee" | "cooperative" | "hygiene" | "school" | "health" | "savings" | "tree";

/** Table 1: Target groups of hydraulic programme. */
export const TARGET_GROUPS: { name: string; icon: TargetIcon }[] = [
  { name: "Water user committees", icon: "committee" },
  { name: "Cooperatives of water services provision", icon: "cooperative" },
  { name: "Clubs for hygiene and sanitation", icon: "hygiene" },
  { name: "Schools", icon: "school" },
  { name: "Health centres", icon: "health" },
  { name: "SILC groups", icon: "savings" },
  { name: "Environmental protection clubs", icon: "tree" },
];

/** Key achievements. */
export const ACHIEVEMENTS = {
  water: {
    title: "Access to safe water",
    numbers: [
      { value: 48, label: "Water Supply System projects constructed" },
      { value: 54223, label: "People whose life conditions improved", plus: true },
      { value: 18, label: "Schools" },
      { value: 6, label: "Health institutions" },
    ],
  },
  hygiene: {
    title: "Hygiene and Sanitation",
    numbers: [
      { value: 75, label: "Hygiene clubs established" },
      { value: 417, label: "Household latrines" },
      { value: 1443, label: "Handwashing facilities" },
      { value: 1553, label: "Compost pits" },
    ],
  },
  capacity: {
    title: "Capacity Building",
    text: [
      "The Hydraulic Program places strong emphasis on capacity building through training, workshops, meetings and community mobilization to strengthen beneficiaries’ knowledge, skills and ability to bring about positive changes in their communities.",
    ],
    structures: [
      "Water users’ committees",
      "Water point management committees",
      "Hygiene clubs",
      "Water service cooperatives",
      "Savings and internal lending communities",
    ],
  },
};

/** 4.1 Technical approaches and implementation strategy. */
export const APPROACHES: { short?: string; title: string; text: string }[] = [
  {
    title: "Community based approach",
    text: "This approach promotes dialogue, community consultation and contextual analysis to identify local needs and priorities. It strengthens beneficiaries’ capacities to develop sustainable solutions through inclusive decision-making and mutual respect. It will guide the planning and implementation of water supply infrastructure, community-based water management, WASH capacity-building and climate-resilient interventions.",
  },
  {
    title: "Self-Promotion approach",
    text: "This approach encourages beneficiaries to take ownership of project activities through active participation and contributions in cash and kind. Contributions may include voluntary land provision, community labor, trench excavation, transportation of construction materials and participation in pipe installation. SILC groups will also be strengthened to promote household financial self-reliance and the capacity to address basic family needs.",
  },
  {
    short: "PHAST",
    title: "Participatory Hygiene and Sanitation Transformation",
    text: "This approach empowers communities to analyze their hygiene and sanitation practices, understand their links to health and the environment, identify context-specific solutions and plan collective actions. It will promote sustainable behavioral change, community ownership and improved management of WASH facilities, including solid waste management.",
  },
  {
    short: "CLTS",
    title: "Community Led Total Sanitation",
    text: "This approach mobilizes communities to eliminate open defecation by raising awareness of associated health risks and encouraging collective commitment to constructing and using adequate household latrines without direct subsidies. It will be complemented by the KAP (Knowledge, Attitudes and Practices) approach to address behavioral barriers and promote lasting improvements in hygiene and sanitation practices.",
  },
  {
    title: "Agro-ecological and Nature Based Solutions approach",
    text: "This approach promotes integrated interventions that consider the interactions between environmental, social and economic systems. It will support water resource protection, climate change adaptation, biodiversity conservation, ecosystem restoration and community resilience, particularly through improved waste management and environmental protection.",
  },
  {
    title: "Zero-Waste approach",
    text: "This approach aims to prevent and minimize waste generation at source through responsible consumption and production, waste segregation, reuse, recycling and composting. It will contribute to reducing pollution, conserving natural resources, improving environmental health and promoting sustainable waste management practices.",
  },
];

/** 2.4 Partnerships and collaboration experience. */
export const PARTNERSHIPS_INTRO =
  "The Hydraulic Program collaborates with various stakeholders in the water, hygiene and sanitation sector, including public institutions, local authorities, technical partners and other relevant organizations. This cooperation promotes complementary interventions, the sharing of information and experiences, and the mobilization of resources and expertise necessary for the effective implementation of the Program’s projects.";

/** The highlighted sentence under Table 4. */
export const KEY_DONORS =
  "Among these partners, the key recent donors include MISEREOR (Germany) as the principal donor, followed by MEDICUS MUNDI NAVARRA (Spain) and MANOS UNIDAS (Madrid, Spain).";

/** 5. Partnership (highlighted in the document). */
export const PARTNERSHIP_GOAL = [
  "The Hydraulic Program of the Catholic Diocese of Ruhengeri hereby expresses its strong interest in becoming an implementing partner of WaterAid in the delivery of WASH programmes and field interventions. With more than 15 years of experience in implementing water, sanitation and hygiene projects, the Programme has developed solid technical expertise, strong community engagement mechanisms and a proven capacity to work closely with local communities, grassroots structures and relevant stakeholders to deliver sustainable WASH services. Its participatory approach, commitment to transparency, accountability and responsible resource management, as well as its established presence and knowledge of local communities, make it a well-positioned and reliable partner for WaterAid.",
  "The Programme is committed to contributing its experience, institutional capacity and field-level expertise to expanding access to safe water, improved sanitation and good hygiene practices, while strengthening community ownership and resilience. Through this partnership, the Programme aims to contribute to lasting improvements in people’s well-being, public health and overall living conditions, particularly among vulnerable rural communities.",
];
