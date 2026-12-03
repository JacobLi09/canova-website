// game.js - initial state and rendering for MVP gamified dashboard

const STORAGE_KEY = 'canova_game_v1';

function getXpGoalForLevel(level) {
  return 100 + Math.max(0, level - 1) * 125;
}

function getCurrentWeekKey(date = new Date()) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
}

function createWeeklyChallenges() {
  return [
    { id: 'reading-weekly', title: 'Read a Little More', description: 'Read 30 pages of a book this week.', type: 'reading-pages', unit: 'pages', target: 30, progress: 0, xpReward: 75, claimed: false },
    { id: 'homework-weekly', title: 'Homework Hero', description: 'Finish 3 homework assignments on time this week.', type: 'homework', unit: 'on time', target: 3, progress: 0, xpReward: 75, claimed: false },
    { id: 'skill-weekly', title: 'Skill Builder', description: 'Complete 1 skill-tree node this week.', type: 'skill', unit: 'skills', target: 1, progress: 0, xpReward: 50, claimed: false }
  ];
}

function createPresetSkillTrees() {
  return {
    math: {
      id: 'math',
      title: 'Math Skill Tree',
      subject: 'Math',
      summary: 'Build number sense, patterns, geometry, and problem-solving confidence.',
      nodes: [
        { id: 'math-number-sense', title: 'Number Sense', branch: 'Foundations', xp: 35, description: 'Understand numbers, place value, and how quantities relate.', tasks: ['Compare and order whole numbers', 'Explore place value with a visual model', 'Estimate an answer before calculating'], completed: false, requires: [] },
        { id: 'math-operations', title: 'Core Operations', branch: 'Arithmetic', xp: 45, description: 'Choose and use addition, subtraction, multiplication, and division.', tasks: ['Solve a mixed-operation practice set', 'Explain which operation fits a word problem', 'Check answers using an inverse operation'], completed: false, requires: ['math-number-sense'] },
        { id: 'math-fractions', title: 'Fractions & Decimals', branch: 'Number Relationships', xp: 55, description: 'Connect fractions, decimals, and percentages.', tasks: ['Show equivalent fractions with a model', 'Convert a fraction to a decimal', 'Compare two fractions using a strategy'], completed: false, requires: ['math-operations'] },
        { id: 'math-geometry', title: 'Shape & Measurement', branch: 'Geometry', xp: 55, description: 'Recognize shapes and measure their important properties.', tasks: ['Classify common 2D and 3D shapes', 'Measure length, area, or volume', 'Solve a real-world measurement question'], completed: false, requires: ['math-number-sense'] },
        { id: 'math-patterns', title: 'Patterns & Algebra', branch: 'Algebra', xp: 65, description: 'Describe patterns and use variables to represent relationships.', tasks: ['Extend a number pattern', 'Write an expression for a situation', 'Solve a one-step equation and check it'], completed: false, requires: ['math-fractions'] },
        { id: 'math-problem-solving', title: 'Multi-Step Problem Solving', branch: 'Application', xp: 80, description: 'Combine math ideas to solve longer problems with confidence.', tasks: ['Break a word problem into smaller steps', 'Choose and show a strategy', 'Check whether the answer is reasonable'], completed: false, requires: ['math-patterns', 'math-geometry'] }
      ]
    },
    science: {
      id: 'science',
      title: 'Science Skill Tree',
      subject: 'Science',
      summary: 'Explore living systems, physical science, and how to investigate questions.',
      nodes: [
        { id: 'science-observation', title: 'Observe & Ask', branch: 'Foundations', xp: 35, description: 'Notice details, ask testable questions, and make careful observations.', tasks: ['Record three observations about an object or event', 'Turn a curiosity into a clear question', 'Separate an observation from an inference'], completed: false, requires: [] },
        { id: 'science-living-systems', title: 'Living Systems', branch: 'Life Science', xp: 50, description: 'Explore how organisms grow, survive, and interact.', tasks: ['Compare the needs of two organisms', 'Describe a body system or life cycle', 'Connect an adaptation to its environment'], completed: false, requires: ['science-observation'] },
        { id: 'science-matter-energy', title: 'Matter & Energy', branch: 'Physical Science', xp: 50, description: 'Describe materials, changes, and how energy moves.', tasks: ['Classify materials by observable properties', 'Describe a physical or chemical change', 'Trace energy through a familiar system'], completed: false, requires: ['science-observation'] },
        { id: 'science-ecosystems', title: 'Ecosystems', branch: 'Life Science', xp: 65, description: 'Understand relationships between organisms and their environment.', tasks: ['Build a simple food web', 'Identify a producer, consumer, and decomposer', 'Predict how a change affects an ecosystem'], completed: false, requires: ['science-living-systems'] },
        { id: 'science-forces', title: 'Forces & Motion', branch: 'Physical Science', xp: 65, description: 'Explore how pushes, pulls, and energy affect motion.', tasks: ['Describe forces acting on an object', 'Compare how surfaces affect motion', 'Use evidence to explain a change in movement'], completed: false, requires: ['science-matter-energy'] },
        { id: 'science-investigation', title: 'Plan an Investigation', branch: 'Inquiry', xp: 85, description: 'Use evidence and fair tests to investigate a science question.', tasks: ['Choose a testable question', 'Identify what to change and measure', 'Record results and explain a conclusion'], completed: false, requires: ['science-ecosystems', 'science-forces'] }
      ]
    },
    history: {
      id: 'history',
      title: 'History Skill Tree',
      subject: 'History',
      summary: 'Explore timelines, primary sources, diverse perspectives, and historical inquiry.',
      nodes: [
        { id: 'history-evidence', title: 'Think Like a Historian', branch: 'Foundations', xp: 35, description: 'Use evidence to ask questions about the past.', tasks: ['Distinguish a source from an interpretation', 'List details a source can tell you', 'Ask a question the source cannot answer'], completed: false, requires: [] },
        { id: 'history-timelines', title: 'Time & Chronology', branch: 'Chronology', xp: 45, description: 'Place events in time and understand what came before and after.', tasks: ['Put key events in chronological order', 'Use dates and time periods accurately', 'Describe one change over time'], completed: false, requires: ['history-evidence'] },
        { id: 'history-sources', title: 'Sources & Perspectives', branch: 'Evidence', xp: 55, description: 'Compare sources and consider who created them and why.', tasks: ['Compare two accounts of an event', 'Identify a source creator and audience', 'Explain how perspective shapes an account'], completed: false, requires: ['history-evidence'] },
        { id: 'history-civilizations', title: 'Past Societies', branch: 'World History', xp: 60, description: 'Explore how people in different societies lived and organized communities.', tasks: ['Describe a feature of a past society', 'Connect geography to daily life', 'Compare one past and present experience'], completed: false, requires: ['history-timelines'] },
        { id: 'history-canada', title: 'Stories of Canada', branch: 'Canadian History', xp: 65, description: 'Explore events and experiences that shaped Canada.', tasks: ['Place a Canadian event on a timeline', 'Learn about different experiences of that event', 'Connect a past event to Canada today'], completed: false, requires: ['history-timelines'] },
        { id: 'history-inquiry', title: 'Historical Inquiry', branch: 'Application', xp: 85, description: 'Build an evidence-based explanation of a historical question.', tasks: ['Choose a focused historical question', 'Support an explanation with source evidence', 'Acknowledge another perspective'], completed: false, requires: ['history-sources', 'history-canada'] }
      ]
    }
  };
}

function createFreshState() {
  return {
    currentUser: {
      id: 'u1',
      name: 'Carina',
      initials: 'CT',
      role: 'mentor', // mentor | mentee | admin
      level: 1,
      xp: 0,
      xpGoal: getXpGoalForLevel(1),
      xpIntoLevel: 0,
      hours: 0,
      streakWeeks: 0
    },
    quests: [
      { id: 'q1', title: 'Complete first reading lesson', description: 'Read a short text and write 3 sentences explaining the main idea.', category: 'Academic', xpReward: 50, completed: false },
      { id: 'q2', title: 'Set short-term career goal', description: 'Choose one realistic goal for the next month and write a simple plan.', category: 'Career', xpReward: 35, completed: false },
      { id: 'q3', title: 'Prepare personal introduction', description: 'Practice a polished 60-second intro with your name, goals, and strengths.', category: 'Personal', xpReward: 25, completed: false }
    ],
    sessions: [],
    weeklyChallengeWeek: getCurrentWeekKey(),
    weeklyChallenges: createWeeklyChallenges(),
    badges: [
      { id: 'b1', name: 'Starter', unlockAt: 1, unlocked: false },
      { id: 'b2', name: '10 Hours', unlockAt: 10, unlocked: false },
      { id: 'b3', name: '25 Hours', unlockAt: 25, unlocked: false }
    ],
    addedPresetSkillTrees: [],
    skillTrees: {
      english: {
        id: 'english',
        title: 'English Skill Tree',
        subject: 'English',
        summary: 'Build confidence through vocabulary, reading, writing, speaking, and discussion.',
        nodes: [
          { id: 'vocab', title: 'Word Power', branch: 'Vocabulary', xp: 35, description: 'Build core vocabulary and confidence with everyday words.', tasks: ['Learn 10 everyday English words', 'Use them in 3 short sentences', 'Say them aloud in a quick practice round'], completed: false, requires: [] },
          { id: 'reading', title: 'Reading Fluency', branch: 'Reading', xp: 50, description: 'Practice short texts and sentence understanding.', tasks: ['Read a short passage aloud', 'Highlight 5 key ideas', 'Answer 3 comprehension prompts'], completed: false, requires: ['vocab'] },
          { id: 'grammar', title: 'Grammar Basics', branch: 'Grammar', xp: 55, description: 'Use key sentence patterns with confidence and clarity.', tasks: ['Identify subject and verb in 5 sentences', 'Rewrite 3 simple sentences', 'Practice one grammar mini-check'], completed: false, requires: ['vocab'] },
          { id: 'writing', title: 'Writing Basics', branch: 'Writing', xp: 60, description: 'Build simple sentence structure and writing flow.', tasks: ['Write 3 topic sentences', 'Add supporting detail to each one', 'Review grammar with a mentor'], completed: false, requires: ['grammar'] },
          { id: 'speaking', title: 'Conversation Spark', branch: 'Speaking', xp: 75, description: 'Speak with confidence in everyday situations.', tasks: ['Lead a 2-minute introduction', 'Practice a short conversation prompt', 'Ask and answer follow-up questions'], completed: false, requires: ['reading', 'grammar'] },
          { id: 'analysis', title: 'Discussion & Analysis', branch: 'Critical Thinking', xp: 85, description: 'Turn reading and writing into thoughtful discussion and response.', tasks: ['Share one opinion with support', 'Summarize a reading in your own words', 'Respond to a question with evidence'], completed: false, requires: ['reading', 'writing'] }
        ]
      }
    }
  };
}

const initialState = createFreshState();

let state = loadState() || initialState;
let questFilter = 'active';

function normalizeState() {
  state.currentUser = { ...initialState.currentUser, ...(state.currentUser || {}) };
  state.quests = Array.isArray(state.quests) ? state.quests : initialState.quests.map(quest => ({ ...quest }));
  state.sessions = Array.isArray(state.sessions) ? state.sessions : [];
  state.badges = Array.isArray(state.badges) ? state.badges : initialState.badges.map(badge => ({ ...badge }));
  state.skillTrees = state.skillTrees || initialState.skillTrees;
  if (!state.skillTrees.english?.nodes) {
    state.skillTrees.english = initialState.skillTrees.english;
  }
  const presetIds = Object.keys(createPresetSkillTrees());
  state.addedPresetSkillTrees = Array.isArray(state.addedPresetSkillTrees)
    ? state.addedPresetSkillTrees.filter(id => presetIds.includes(id))
    : [];
  presetIds.forEach(id => {
    if (!state.addedPresetSkillTrees.includes(id)) delete state.skillTrees[id];
  });
  const weeklyChallengeDefaults = createWeeklyChallenges();
  if (Array.isArray(state.weeklyChallenges)) {
    state.weeklyChallenges = weeklyChallengeDefaults.map(challenge => {
      const previous = state.weeklyChallenges.find(item => item.id === challenge.id && item.type === challenge.type);
      if (!previous) return challenge;
      return {
        ...challenge,
        progress: Math.max(0, Math.min(challenge.target, Number(previous.progress) || 0)),
        claimed: Boolean(previous.claimed)
      };
    });
  } else {
    state.weeklyChallenges = weeklyChallengeDefaults;
  }
  if (!state.weeklyChallengeWeek) state.weeklyChallengeWeek = getCurrentWeekKey();
  ensureCurrentWeek();
}

function ensureCurrentWeek() {
  const currentWeek = getCurrentWeekKey();
  if (state.weeklyChallengeWeek === currentWeek) return;

  if (state.weeklyChallenges?.length) {
    const finishedAllChallenges = state.weeklyChallenges.every(challenge => challenge.claimed);
    state.currentUser.streakWeeks = finishedAllChallenges ? (state.currentUser.streakWeeks || 0) + 1 : 0;
  }

  state.weeklyChallengeWeek = currentWeek;
  state.weeklyChallenges = createWeeklyChallenges();
}

function advanceWeeklyChallenge(type, amount = 1) {
  ensureCurrentWeek();
  const completedChallenges = [];
  state.weeklyChallenges.forEach(challenge => {
    if (challenge.type !== type || challenge.claimed) return;
    challenge.progress = Math.min(challenge.target, challenge.progress + amount);
    if (challenge.progress >= challenge.target) {
      challenge.claimed = true;
      state.currentUser.xp += challenge.xpReward;
      completedChallenges.push(challenge);
    }
  });
  return completedChallenges;
}

function syncPlayerProgress() {
  const totalXp = Math.max(0, Number(state.currentUser.xp) || 0);
  let level = 1;
  let xpIntoLevel = totalXp;
  let xpGoal = getXpGoalForLevel(level);

  while (xpIntoLevel >= xpGoal) {
    xpIntoLevel -= xpGoal;
    level += 1;
    xpGoal = getXpGoalForLevel(level);
  }

  state.currentUser.level = level;
  state.currentUser.xpGoal = xpGoal;
  state.currentUser.xpIntoLevel = xpIntoLevel;
  state.currentUser.xp = totalXp;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(e){return null}
}

// Utilities
function uid(prefix='id'){return prefix + Math.random().toString(36).slice(2,9)}
function formatDate(d){
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(d);
  const date = dateOnly ? new Date(`${d}T12:00:00`) : new Date(d);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

let toastTimer;
function showGameToast(message) {
  const toast = document.getElementById('gameToast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2800);
}

function attachHoldToComplete(button, onComplete, labelSelector, accessibleLabel) {
  const progress = document.createElement('span');
  progress.className = 'hold-progress';
  progress.setAttribute('aria-hidden', 'true');
  let label = labelSelector ? button.querySelector(labelSelector) : null;
  if (!label) {
    label = document.createElement('span');
    label.className = 'hold-label';
    label.textContent = button.textContent;
    button.replaceChildren(label);
  }
  button.appendChild(progress);
  const originalLabel = label.textContent;
  let holdTimer = null;

  const startHold = (event) => {
    if (button.disabled || holdTimer !== null) return;
    if (event.type === 'pointerdown' && event.button !== 0) return;
    if (event.type === 'keydown' && (!['Space', 'Enter'].includes(event.code) || event.repeat)) return;
    if (event.cancelable) event.preventDefault();

    button.classList.add('holding');
    label.textContent = 'Keep holding...';
    holdTimer = window.setTimeout(() => {
      holdTimer = null;
      button.classList.remove('holding');
      onComplete();
    }, 900);
  };

  const cancelHold = () => {
    if (holdTimer === null) return;
    window.clearTimeout(holdTimer);
    holdTimer = null;
    button.classList.remove('holding');
    label.textContent = originalLabel;
  };

  button.setAttribute('aria-label', accessibleLabel);
  button.addEventListener('pointerdown', startHold);
  button.addEventListener('pointerup', cancelHold);
  button.addEventListener('pointerleave', cancelHold);
  button.addEventListener('pointercancel', cancelHold);
  button.addEventListener('keydown', startHold);
  button.addEventListener('keyup', cancelHold);
  button.addEventListener('blur', cancelHold);
}

// Rendering
function renderHUD(){
  syncPlayerProgress();
  const u = state.currentUser;
  const avatar = document.getElementById('avatar');
  const playerLevel = document.getElementById('playerLevel');
  const playerStreak = document.getElementById('playerStreak');
  const hoursFill = document.getElementById('hoursFill');
  const hoursText = document.getElementById('hoursText');
  const xpFill = document.getElementById('xpFill');
  const xpValue = document.getElementById('xpValue');
  const xpProgressLabel = document.getElementById('xpProgressLabel');

  if (avatar) avatar.textContent = u.initials;
  if (playerLevel) playerLevel.textContent = `Level ${u.level} Scholar`;
  if (playerStreak) playerStreak.textContent = `🔥 ${u.streakWeeks}-Week Streak`;
  const pct = Math.min(100, Math.round((u.hours / 25) * 100));
  if (hoursFill) hoursFill.style.width = pct + '%';
  if (hoursText) hoursText.textContent = `${u.hours} / 25 hrs`;

  const xpGoal = u.xpGoal || getXpGoalForLevel(u.level || 1);
  const xpPct = Math.min(100, Math.round((u.xpIntoLevel / xpGoal) * 100));
  if (xpFill) xpFill.style.width = xpPct + '%';
  if (xpValue) xpValue.textContent = `${u.xp} XP`;
  if (xpProgressLabel) xpProgressLabel.textContent = `${u.xpIntoLevel} / ${xpGoal} XP to next level`;
}

function renderQuests(){
  const list = document.getElementById('questsList');
  if (!list) return;
  list.innerHTML = '';
  const visibleQuests = state.quests.filter(quest => {
    if (questFilter === 'active') return !quest.completed;
    if (questFilter === 'completed') return quest.completed;
    return true;
  });

  if (!visibleQuests.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-quests';
    empty.textContent = questFilter === 'completed' ? 'Completed quests will show up here.' : 'No quests here yet. Add one to get started.';
    list.appendChild(empty);
    return;
  }

  visibleQuests.forEach(q => {
    const card = document.createElement('div');
    card.className = 'quest-card' + (q.completed ? ' completed' : '');
    card.setAttribute('data-id', q.id);

    const meta = document.createElement('div');
    meta.className = 'quest-meta';

    const title = document.createElement('div');
    title.className = 'quest-title';
    title.textContent = q.title;

    const description = document.createElement('div');
    description.className = 'quest-description';
    description.textContent = q.description || 'No description yet.';

    const footer = document.createElement('div');
    footer.className = 'quest-footer';

    const tag = document.createElement('div');
    tag.className = 'quest-tag';
    tag.textContent = q.category;

    const xp = document.createElement('div');
    xp.className = 'quest-xp';
    xp.textContent = `+${q.xpReward || 25} XP`;

    footer.appendChild(tag);
    footer.appendChild(xp);

    meta.appendChild(title);
    meta.appendChild(description);
    meta.appendChild(footer);
    if (q.dueDate) {
      const due = document.createElement('div');
      const today = new Date().toISOString().slice(0, 10);
      due.className = 'quest-due' + (!q.completed && q.dueDate < today ? ' overdue' : '');
      due.textContent = `${q.dueDate < today && !q.completed ? 'Overdue · ' : 'Due · '}${formatDate(q.dueDate)}`;
      meta.appendChild(due);
    }

    const actions = document.createElement('div');
    actions.className = 'quest-actions';
    const chk = document.createElement('button');
    chk.type = 'button';
    chk.className = 'check-sat' + (q.completed ? ' completed' : '');
    chk.setAttribute('aria-pressed', String(q.completed));
    chk.textContent = q.completed ? '✓ Completed' : 'Hold to complete';
    chk.title = q.completed ? 'Completed' : 'Hold for one second to complete';
    chk.disabled = q.completed;
    if (!q.completed) {
      attachHoldToComplete(chk, () => toggleQuestComplete(q.id), null, `Hold for one second to complete ${q.title} for ${q.xpReward || 25} XP`);
    }

    actions.appendChild(chk);
    if (!q.completed && !q.isDefault) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'quest-remove';
      remove.setAttribute('aria-label', `Delete ${q.title}`);
      remove.title = 'Delete quest';
      remove.textContent = '×';
      remove.addEventListener('click', () => removeQuest(q.id));
      actions.appendChild(remove);
    }

    card.appendChild(meta);
    card.appendChild(actions);
    list.appendChild(card);
  })
}

function toggleQuestComplete(id){
  const q = state.quests.find(x=>x.id===id);
  if(!q || q.completed) return;

  const previousLevel = state.currentUser.level;
  const xpReward = Number(q.xpReward || 25);
  q.completed = true;
  state.currentUser.xp += xpReward;
  const challengeRewards = advanceWeeklyChallenge('quest');
  syncPlayerProgress();
  saveState();
  renderHUD();
  renderQuests();
  renderWeeklyChallenges();
  const levelMessage = state.currentUser.level > previousLevel ? ` Level up: Level ${state.currentUser.level}!` : '';
  const challengeMessage = challengeRewards.length ? ` Weekly bonus +${challengeRewards.reduce((total, challenge) => total + challenge.xpReward, 0)} XP!` : '';
  showGameToast(`Quest complete: +${xpReward} XP.${challengeMessage}${levelMessage}`);
}

function removeQuest(id) {
  const quest = state.quests.find(item => item.id === id);
  if (!quest || quest.completed || quest.isDefault) return;
  state.quests = state.quests.filter(item => item.id !== id);
  saveState();
  renderQuests();
}

// Quest modal handlers
function openQuestModal(){
  const m = document.getElementById('questModal');
  m.setAttribute('aria-hidden','false');
}
function closeQuestModal(){
  const m = document.getElementById('questModal');
  m.setAttribute('aria-hidden','true');
}

function openSkillTreeModal() {
  const modal = document.getElementById('skillTreeModal');
  const selector = document.getElementById('skillTreeTemplate');
  if (!modal || !selector) return;

  selector.value = '';
  Object.keys(createPresetSkillTrees()).forEach(id => {
    const option = selector.querySelector(`option[value="${id}"]`);
    if (option) option.disabled = Boolean(state.skillTrees[id]);
  });
  modal.setAttribute('aria-hidden', 'false');
  renderSkillTreeTemplatePreview();
}

function closeSkillTreeModal() {
  document.getElementById('skillTreeModal')?.setAttribute('aria-hidden', 'true');
}

function renderSkillTreeTemplatePreview() {
  const selectedTemplate = document.getElementById('skillTreeTemplate')?.value || '';
  const customFields = document.getElementById('customSkillTreeFields');
  const preview = document.getElementById('presetTreePreview');
  if (!customFields || !preview) return;

  customFields.hidden = selectedTemplate !== 'custom';
  preview.replaceChildren();
  preview.hidden = !selectedTemplate || selectedTemplate === 'custom';

  const tree = createPresetSkillTrees()[selectedTemplate];
  if (!tree || preview.hidden) return;

  const summary = document.createElement('p');
  summary.className = 'preset-tree-summary';
  summary.textContent = tree.summary;
  const milestones = document.createElement('ul');
  milestones.className = 'preset-tree-milestones';
  tree.nodes.forEach(node => {
    const item = document.createElement('li');
    item.textContent = node.title;
    milestones.appendChild(item);
  });
  preview.append(summary, milestones);
}

function handleSkillTreeCreate(event) {
  event.preventDefault();
  const selectedTemplate = document.getElementById('skillTreeTemplate').value;
  const presets = createPresetSkillTrees();
  let tree;

  if (presets[selectedTemplate]) {
    if (state.skillTrees[selectedTemplate]) return;
    tree = JSON.parse(JSON.stringify(presets[selectedTemplate]));
    state.addedPresetSkillTrees.push(selectedTemplate);
  } else if (selectedTemplate === 'custom') {
    const title = document.getElementById('newTreeTitle').value.trim();
    const subject = document.getElementById('newTreeSubject').value.trim();
    const summary = document.getElementById('newTreeSummary').value.trim();
    if (!title || !subject) return;

    const id = uid('tree');
    const foundationId = `${id}-foundation`;
    const practiceId = `${id}-practice`;
    const applicationId = `${id}-application`;
    tree = {
      id,
      title,
      subject,
      summary: summary || `Build confidence through ${subject.toLowerCase()}.`,
      nodes: [
        { id: foundationId, title: 'First Steps', branch: 'Foundations', xp: 35, description: `Start with the core ideas in ${subject}.`, tasks: [`Explore the basics of ${subject}`, 'Practice one foundational activity', 'Explain what you learned'], completed: false, requires: [] },
        { id: practiceId, title: 'Build Your Skills', branch: 'Practice', xp: 50, description: `Strengthen your ${subject} skills with guided practice.`, tasks: ['Try a focused practice activity', 'Review what felt challenging', 'Practice again using feedback'], completed: false, requires: [foundationId] },
        { id: applicationId, title: 'Put It to Use', branch: 'Application', xp: 70, description: `Apply what you know about ${subject} in a new situation.`, tasks: ['Use the skill in a real or familiar situation', 'Explain your approach', 'Reflect on what you would try next'], completed: false, requires: [practiceId] }
      ]
    };
  } else {
    return;
  }

  state.skillTrees[tree.id] = tree;

  saveState();
  renderSkillTree();
  closeSkillTreeModal();
  document.getElementById('skillTreeForm').reset();
  renderSkillTreeTemplatePreview();
  showGameToast(`${tree.title} added to Skill Trees.`);
}

function handleQuestCreate(e){
  e.preventDefault();
  const title = document.getElementById('questTitle').value.trim();
  const description = document.getElementById('questDescription').value.trim();
  const category = document.getElementById('questCategory').value;
  const xpReward = Number(document.getElementById('questXp').value || 25);
  const dueDate = document.getElementById('questDueDate').value;
  if(!title || !description) return;

  const q = {
    id: uid('q'),
    title,
    description,
    category,
    dueDate,
    xpReward: Math.min(500, Math.max(10, xpReward)),
    completed: false
  };

  state.quests.unshift(q);
  saveState();
  closeQuestModal();
  renderQuests();
  document.getElementById('questForm').reset();
  document.getElementById('questXp').value = 25;
}

function renderWeeklyChallenges() {
  const container = document.getElementById('weeklyChallenges');
  if (!container) return;

  ensureCurrentWeek();
  container.innerHTML = '';
  state.weeklyChallenges.forEach(challenge => {
    const card = document.createElement('article');
    card.className = 'challenge-card' + (challenge.claimed ? ' completed' : '');

    const top = document.createElement('div');
    top.className = 'challenge-top';
    const title = document.createElement('div');
    title.className = 'challenge-title';
    title.textContent = challenge.title;
    const reward = document.createElement('div');
    reward.className = 'challenge-reward';
    reward.textContent = challenge.claimed ? 'XP earned' : `+${challenge.xpReward} XP`;
    top.append(title, reward);

    const description = document.createElement('p');
    description.className = 'challenge-description';
    description.textContent = challenge.description;

    const progress = document.createElement('div');
    progress.className = 'challenge-progress';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', String(challenge.target));
    progress.setAttribute('aria-valuenow', String(challenge.progress));
    const fill = document.createElement('div');
    fill.className = 'challenge-progress-fill';
    fill.style.width = `${Math.round((challenge.progress / challenge.target) * 100)}%`;
    progress.appendChild(fill);

    const count = document.createElement('div');
    count.className = 'challenge-count';
    count.innerHTML = `<span>${challenge.claimed ? 'Challenge complete' : 'Weekly progress'}</span><span>${challenge.progress} / ${challenge.target} ${challenge.unit}</span>`;
    card.append(top, description, progress, count);

    if (!challenge.claimed && ['reading-pages', 'homework'].includes(challenge.type)) {
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'challenge-action';
      action.textContent = challenge.type === 'reading-pages' ? 'Log 5 pages' : 'Mark homework on time';
      action.addEventListener('click', () => recordWeeklyChallengeProgress(challenge.id, challenge.type === 'reading-pages' ? 5 : 1));
      card.appendChild(action);
    }

    container.appendChild(card);
  });
}

function recordWeeklyChallengeProgress(id, amount) {
  const challenge = state.weeklyChallenges.find(item => item.id === id);
  if (!challenge || challenge.claimed || !Number.isFinite(amount) || amount <= 0) return;

  const previousLevel = state.currentUser.level;
  const challengeRewards = advanceWeeklyChallenge(challenge.type, amount);
  syncPlayerProgress();
  saveState();
  renderHUD();
  renderWeeklyChallenges();

  const activity = challenge.type === 'reading-pages' ? `${amount} pages logged` : 'Homework marked on time';
  const bonus = challengeRewards.length ? ` +${challengeRewards.reduce((total, item) => total + item.xpReward, 0)} XP bonus!` : '';
  const levelUp = state.currentUser.level > previousLevel ? ` Level up: Level ${state.currentUser.level}!` : '';
  showGameToast(`${activity}.${bonus}${levelUp}`);
}

// Sessions
function getSkillTreeState(tree){
  const nodes = tree.nodes.map((node) => {
    let status = 'locked';
    if (node.completed) {
      status = 'completed';
    } else {
      const requirementsMet = (node.requires || []).every((reqId) => {
        const requiredNode = tree.nodes.find((item) => item.id === reqId);
        return requiredNode && requiredNode.completed;
      });
      if (requirementsMet) status = 'available';
    }
    return { ...node, status };
  });
  return { ...tree, nodes };
}

function renderSkillTree(){
  const container = document.getElementById('skillTree');
  if (!container) return;

  container.innerHTML = '';
  Object.values(state.skillTrees).forEach(tree => {
    const link = document.createElement('a');
    link.className = 'skill-tree-title-link';
    link.href = `skill-tree.html?tree=${encodeURIComponent(tree.id)}`;
    const title = document.createElement('span');
    title.textContent = tree.title;
    const arrow = document.createElement('span');
    arrow.className = 'skill-tree-title-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '\u2192';
    link.append(title, arrow);
    container.appendChild(link);
  });
}

function getSelectedSkillTreeId() {
  const requestedId = new URLSearchParams(window.location.search).get('tree');
  return requestedId && state.skillTrees[requestedId] ? requestedId : 'english';
}

function getSkillTreeLayout(tree) {
  const nodesById = new Map(tree.nodes.map(node => [node.id, node]));
  const depthById = new Map();
  const getDepth = (node, visited = new Set()) => {
    if (depthById.has(node.id)) return depthById.get(node.id);
    if (visited.has(node.id)) return 0;
    const nextVisited = new Set(visited);
    nextVisited.add(node.id);
    const parents = (node.requires || []).map(id => nodesById.get(id)).filter(Boolean);
    const depth = parents.length ? Math.max(...parents.map(parent => getDepth(parent, nextVisited))) + 1 : 0;
    depthById.set(node.id, depth);
    return depth;
  };

  tree.nodes.forEach(node => getDepth(node));
  const levels = new Map();
  tree.nodes.forEach(node => {
    const depth = depthById.get(node.id) || 0;
    if (!levels.has(depth)) levels.set(depth, []);
    levels.get(depth).push(node);
  });

  const maxDepth = Math.max(0, ...levels.keys());
  const positions = new Map();
  levels.forEach((nodes, depth) => {
    nodes.forEach((node, index) => {
      const x = nodes.length === 1 ? 50 : 20 + index * (60 / (nodes.length - 1));
      const y = maxDepth === 0 ? 470 : 170 + depth * (600 / maxDepth);
      positions.set(node.id, { x, y });
    });
  });
  return positions;
}

function renderSkillMapPage(){
  const container = document.getElementById('skillTreeMap');
  const detailTitle = document.getElementById('skillDetailTitle');
  const detailDescription = document.getElementById('skillDetailDescription');
  const detailMeta = document.getElementById('skillDetailMeta');
  const detailTasks = document.getElementById('skillDetailTasks');
  const completeBtn = document.getElementById('completeSkillBtn');

  if (!container || !detailTitle || !detailDescription || !detailMeta || !detailTasks || !completeBtn) return;

  const freshCompleteBtn = completeBtn.cloneNode(false);
  completeBtn.replaceWith(freshCompleteBtn);

  const treeId = getSelectedSkillTreeId();
  const sourceTree = state.skillTrees[treeId] || state.skillTrees.english;
  const tree = getSkillTreeState(sourceTree);
  const selectedNodeId = (document.body.dataset.selectedSkillTreeId === treeId ? document.body.dataset.selectedSkillId : null) || tree.nodes.find(node => !node.completed)?.id || tree.nodes[0].id;
  const selectedNode = tree.nodes.find(node => node.id === selectedNodeId) || tree.nodes[0];

  document.body.dataset.selectedSkillTreeId = treeId;
  document.body.dataset.selectedSkillId = selectedNode.id;
  document.querySelector('.tree-page-header h1').textContent = tree.title;
  document.title = `Canova — ${tree.title}`;
  const subjectBadge = document.querySelector('.tree-title-row .subject-badge');
  if (subjectBadge) subjectBadge.textContent = tree.subject;
  container.innerHTML = '';

  const canvas = document.createElement('div');
  canvas.className = 'tree-canvas';
  const positions = getSkillTreeLayout(tree);

  const branches = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  branches.classList.add('tree-branches');
  branches.setAttribute('viewBox', '0 0 1000 850');
  branches.setAttribute('preserveAspectRatio', 'none');
  branches.setAttribute('aria-hidden', 'true');
  tree.nodes.forEach(node => {
    const targetPosition = positions.get(node.id);
    (node.requires || []).forEach(parentId => {
      const parentPosition = positions.get(parentId);
      if (!parentPosition || !targetPosition) return;
      const startX = parentPosition.x * 10;
      const endX = targetPosition.x * 10;
      const startY = parentPosition.y + 65;
      const endY = targetPosition.y - 65;
      const middleY = (startY + endY) / 2;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${startX} ${startY} C ${startX} ${middleY}, ${endX} ${middleY}, ${endX} ${endY}`);
      path.classList.add('tree-branch-path', node.status);
      branches.appendChild(path);
    });
  });
  canvas.appendChild(branches);

  const root = document.createElement('div');
  root.className = 'tree-root';
  const rootTag = document.createElement('span');
  rootTag.className = 'root-tag';
  rootTag.textContent = `${tree.subject} Foundations`;
  const rootSummary = document.createElement('strong');
  rootSummary.textContent = tree.summary;
  root.append(rootTag, rootSummary);
  canvas.appendChild(root);

  tree.nodes.forEach((node) => {
    const skillBtn = document.createElement('button');
    skillBtn.type = 'button';
    skillBtn.className = `tree-node ${node.status} ${selectedNode.id === node.id ? 'selected' : ''}`;
    const position = positions.get(node.id) || { x: 50, y: 470 };
    skillBtn.style.left = `${position.x}%`;
    skillBtn.style.top = `${position.y}px`;
    skillBtn.setAttribute('aria-pressed', String(selectedNode.id === node.id));
    skillBtn.setAttribute('aria-label', `${node.branch}: ${node.title}, ${node.status}, ${node.xp} XP`);
    const branchLabel = document.createElement('span');
    branchLabel.className = 'branch-label';
    branchLabel.textContent = node.branch;
    const nodeTitle = document.createElement('strong');
    nodeTitle.textContent = node.title;
    const xpLabel = document.createElement('span');
    xpLabel.className = 'branch-xp';
    xpLabel.textContent = `+${node.xp} XP`;
    skillBtn.append(branchLabel, nodeTitle, xpLabel);
    skillBtn.addEventListener('click', () => {
      document.body.dataset.selectedSkillId = node.id;
      renderSkillMapPage();
    });
    canvas.appendChild(skillBtn);
  });

  container.appendChild(canvas);

  detailTitle.textContent = selectedNode.title;
  const prerequisiteNames = (selectedNode.requires || []).map(id => tree.nodes.find(node => node.id === id)?.title).filter(Boolean);
  const lockedNote = selectedNode.status === 'locked' && prerequisiteNames.length ? ` Unlock after completing ${prerequisiteNames.join(' and ')}.` : '';
  detailDescription.textContent = `${selectedNode.description}${lockedNote}`;
  const statusLabel = selectedNode.status.charAt(0).toUpperCase() + selectedNode.status.slice(1);
  detailMeta.replaceChildren();
  [[selectedNode.branch, 'pill'], [statusLabel, 'pill'], [`+${selectedNode.xp} XP`, 'pill accent']].forEach(([text, className]) => {
    const pill = document.createElement('span');
    pill.className = className;
    pill.textContent = text;
    detailMeta.appendChild(pill);
  });
  detailTasks.replaceChildren();
  (selectedNode.tasks || []).forEach(task => {
    const listItem = document.createElement('li');
    listItem.textContent = task;
    detailTasks.appendChild(listItem);
  });
  freshCompleteBtn.textContent = selectedNode.completed ? 'Completed' : selectedNode.status === 'locked' ? 'Locked' : 'Hold to complete';
  freshCompleteBtn.disabled = selectedNode.completed || selectedNode.status === 'locked';
  if (!freshCompleteBtn.disabled) {
    attachHoldToComplete(freshCompleteBtn, () => completeSkillNode(treeId, selectedNode.id), null, `Hold for one second to complete ${selectedNode.title} for ${selectedNode.xp} XP`);
  }
}

function completeSkillNode(treeId, nodeId){
  const tree = state.skillTrees[treeId];
  if (!tree) return;

  const node = tree.nodes.find(item => item.id === nodeId);
  if (!node || node.completed) return;

  const requirementsMet = (node.requires || []).every((reqId) => {
    const requiredNode = tree.nodes.find((item) => item.id === reqId);
    return requiredNode && requiredNode.completed;
  });
  if (!requirementsMet) return;

  const previousLevel = state.currentUser.level;
  node.completed = true;
  state.currentUser.xp += node.xp;
  const challengeRewards = advanceWeeklyChallenge('skill');
  syncPlayerProgress();
  saveState();
  renderHUD();
  renderWeeklyChallenges();
  renderSkillTree();
  renderSkillMapPage();
  const levelMessage = state.currentUser.level > previousLevel ? ` Level up: Level ${state.currentUser.level}!` : '';
  const challengeMessage = challengeRewards.length ? ` Weekly bonus +${challengeRewards.reduce((total, challenge) => total + challenge.xpReward, 0)} XP!` : '';
  showGameToast(`Skill completed: +${node.xp} XP.${challengeMessage}${levelMessage}`);
}

function renderSessions(){
  const table = document.getElementById('sessionsTable');
  if (!table) return;
  const tbody = table.querySelector('tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  state.sessions.slice().reverse().forEach(s=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${formatDate(s.date)}</td><td>${s.hours}</td><td>${s.focus}</td><td>${s.note}</td><td class="status ${s.status.toLowerCase()}">${s.status}</td>`;
    tbody.appendChild(tr);
  });
}

function handleSessionSubmit(e){
  e.preventDefault();
  const date = document.getElementById('sessionDate').value;
  const hours = parseFloat(document.getElementById('sessionHours').value);
  const focus = document.getElementById('sessionFocus').value.trim();
  const note = document.getElementById('sessionNote').value.trim();
  if(!date || !Number.isFinite(hours) || hours <= 0 || !focus) return;
  const s = { id: uid('s'), date, hours, focus, note, status: 'Pending' };
  const previousLevel = state.currentUser.level;
  state.sessions.push(s);
  // increment hours and award XP locally (verification later by admin)
  state.currentUser.hours = Math.round((state.currentUser.hours + hours)*10)/10;
  const xpReward = Math.round(hours * 50);
  state.currentUser.xp += xpReward;
  syncPlayerProgress();
  saveState();
  renderSessions();
  renderWeeklyChallenges();
  renderHUD();
  document.getElementById('sessionForm').reset();
  document.getElementById('sessionDate').value = new Date().toISOString().slice(0, 10);
  const levelMessage = state.currentUser.level > previousLevel ? ` Level up: Level ${state.currentUser.level}!` : '';
  showGameToast(`Session logged: +${xpReward} XP.${levelMessage}`);
}

// Badges
function renderBadges(){
  const out = document.getElementById('badges');
  if (!out) return;
  out.innerHTML = '';
  state.badges.forEach(b => {
    const div = document.createElement('div');
    div.className = 'badge' + (b.unlocked || state.currentUser.hours>=b.unlockAt ? ' unlocked' : '');
    div.title = b.unlocked ? b.name : `Unlock at ${b.unlockAt} Hours`;
    div.innerHTML = `<div class="label">${b.name}</div>`;
    out.appendChild(div);
  })
}

// Wire up
function init(){
  normalizeState();
  syncPlayerProgress();
  saveState();

  // HUD and lists
  renderHUD();
  renderQuests();
  renderWeeklyChallenges();
  renderSkillTree();
  renderSessions();
  renderBadges();
  renderSkillMapPage();

  document.getElementById('addQuestBtn')?.addEventListener('click', openQuestModal);
  document.getElementById('closeQuestModal')?.addEventListener('click', closeQuestModal);
  document.getElementById('questForm')?.addEventListener('submit', handleQuestCreate);
  document.getElementById('addSkillTreeBtn')?.addEventListener('click', openSkillTreeModal);
  document.getElementById('closeSkillTreeModal')?.addEventListener('click', closeSkillTreeModal);
  document.getElementById('skillTreeForm')?.addEventListener('submit', handleSkillTreeCreate);
  document.getElementById('skillTreeTemplate')?.addEventListener('change', renderSkillTreeTemplatePreview);
  document.getElementById('sessionForm')?.addEventListener('submit', handleSessionSubmit);
  document.querySelectorAll('[data-quest-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      questFilter = button.dataset.questFilter;
      document.querySelectorAll('[data-quest-filter]').forEach((filterButton) => {
        const selected = filterButton === button;
        filterButton.classList.toggle('active', selected);
        filterButton.setAttribute('aria-pressed', String(selected));
      });
      renderQuests();
    });
  });

  // Pre-fill date
  const dateInput = document.getElementById('sessionDate');
  if(dateInput) {
    dateInput.value = new Date().toISOString().slice(0,10);
    dateInput.defaultValue = dateInput.value;
  }
}

document.addEventListener('DOMContentLoaded', init);
