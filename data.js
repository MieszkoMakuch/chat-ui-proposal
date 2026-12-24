const PROJECTS = [{ n: 'Statistics course', d: 'First-year course, summer term', text: 'Use simple examples from daily life.', files: ['Course syllabus.docx', 'Reading list.pdf'] }, { n: 'Grant proposal', d: '', text: '', files: ['Budget 2027.xlsx'] }];
const ROOMS = [['Room', 'Seats', 'Tables', 'Screen', 'Free'], ['Seminar room', 32, 'Movable', 'Yes', 'Monday, Tuesday'], ['Lecture hall', 120, 'Fixed', 'Yes', 'Tuesday'], ['Computer lab', 24, 'Fixed', 'Yes', 'Monday'], ['Library room', 16, 'Movable', 'No', 'Every day']];
const ROOM_ANSWER = `<p><b>The seminar room is the best choice.</b> It has enough seats, tables that can be moved into groups, and it is free on both days that you asked about.</p>
<div class="tb" tabindex="0" role="region" aria-label="Rooms"><table><tr>${ROOMS[0].map((x) => `<th>${x}</th>`).join('')}</tr>${ROOMS.slice(1).map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>
<p>The lecture hall is large enough, but the seats are fixed in rows, so people cannot work in groups. The computer lab has one seat too few.</p>
<p>Before you book, check two things:</p><ol><li>Is the room open 30 minutes earlier, so that you can move the tables?</li><li>Do you need more sockets for laptops?</li></ol>`;

const LONG_ANSWER = `<p>The standard error tells you how far the mean of your sample is likely to be from the true mean. It gets smaller when you measure more.</p>
<h3>Formula</h3><p>Divide the standard deviation of the sample by the square root of the number of measurements:</p>
<div class="fml" tabindex="0" role="region" aria-label="Formula"><math display="block"><mrow><mi>SE</mi><mo>=</mo><mfrac><mi>s</mi><msqrt><mi>n</mi></msqrt></mfrac></mrow></math></div>
<h3>Python</h3><p>Use <code>ddof=1</code>, because you have a sample and not the whole population.</p>
<div class="code"><div class="codeh"><span>python</span><button type="button" class="ib" data-m="code" aria-label="Copy code" title="Copy code">${ic('copy', 's')}</button></div><pre tabindex="0"><code><em>import</em> numpy <em>as</em> np

values = np.array([4.1, 3.8, 4.4, 4.0, 4.3])
s = values.std(ddof=1)            <i># spread of the sample</i>
se = s / np.sqrt(len(values))     <i># error of the mean</i>
<b>print</b>(<u>f"{values.mean():.2f} ± {se:.2f}"</u>)</code></pre></div>
<h3>How many measurements do you need?</h3>
<div class="tb" tabindex="0" role="region" aria-label="Measurements"><table><tr><th>Measurements</th><th>Standard error</th><th>Compared with 5</th></tr><tr><td>5</td><td>0.11</td><td>The same</td></tr><tr><td>20</td><td>0.05</td><td>Half</td></tr><tr><td>80</td><td>0.03</td><td>A quarter</td></tr></table></div>
<p>Four times more measurements make the error only two times smaller, so plan them early:</p><ul><li>Measure 5 times first and look at the spread.</li><li>Then decide how many more you need.</li></ul>`;

const DOCX = 'outputs/Course survey report.docx', PDF = 'outputs/Course survey report.pdf', SENT = 'Course survey report.pdf';
const RULES = [
  [/autumn course survey/i, { give: [DOCX, PDF], p: 'The report is ready, as a Word document and as a PDF. Programming I and Academic Writing are rated highest. Linear Algebra is rated lowest and takes the most time, almost nine hours a week.',
    steps: [{ say: 'I will look at the answers first.', run: 'Reading survey_autumn.csv', did: 'Read survey_autumn.csv', files: ['survey_autumn.csv'] }, { run: 'Removing repeated and empty answers', did: 'Removed repeated and empty answers', files: ['scripts/clean.py', 'data/answers_clean.csv'] }, { run: 'Drawing two charts', did: 'Drew two charts', files: ['scripts/charts.py', 'charts/rating_by_course.png', 'charts/hours_by_course.png'] }, { run: 'Writing the report', did: 'Wrote the report', files: [DOCX] }, { run: 'Saving it as a PDF', did: 'Saved it as a PDF', files: [PDF] }] }],
  [/decide at the meeting/i, { html: '<p>Three things are open:</p><ol><li>Who collects the assignment dates of all courses?</li><li>Can the department offer one more lab group in Linear Algebra?</li><li>Should the spring survey also ask about the lecture rooms?</li></ol><p>They are on page 4, together with the goals for spring.</p>', steps: [{ run: 'Reading Course survey report.pdf', did: 'Read Course survey report.pdf', files: [SENT] }] }],
  [/response rate/i, { give: [DOCX, PDF], v: 2, p: 'Done. The summary now says that the 182 answers are 44% of the 412 students who got the survey.', steps: [{ run: 'Opening the report from the folder', did: 'Opened the report from the folder' }, { run: 'Adding the response rate', did: 'Added the response rate', files: [DOCX, PDF] }] }],
  [/for 60%/i, { p: 'You would need 66 more answers, 248 in total.', steps: [{ run: 'Calculating', did: 'Calculated the number' }] }],
  [/poster|picture|image|draw/i, { img: 'files/open_day_poster.svg', p: 'Here is a first version. Tell me what to change: the colours, the text or the layout.' }],
  [/three microscopes/i, { ask: { service: 'GitHub', mark: 'github', say: 'I will open one issue for each room.', calls: [{ name: 'create_issue', always: true, args: { owner: 'physics-lab', repo: 'equipment', title: 'Microscope in room 12: new lamp', body: 'The lamp does not turn on. Please order a new one.', labels: ['equipment'] } }, { name: 'create_issue', always: true, args: { owner: 'physics-lab', repo: 'equipment', title: 'Microscope in room 14: new lamp', body: 'The lamp is weak. Please order a new one.', labels: ['equipment'] } }, { name: 'create_issue', always: true, args: { owner: 'physics-lab', repo: 'equipment', title: 'Microscope in room 15: new lamp', body: 'The lamp flickers. Please order a new one.', labels: ['equipment'] } }] }, p: 'All three issues are open.' }],
  [/delete the old/i, { ask: { service: 'Google Drive', mark: 'google-drive', say: 'I will delete the old version of the plan.', calls: [{ name: 'delete_file', always: true, args: { path: 'Course/plan_2025.docx', permanent: true } }] }, p: 'The old plan is deleted.' }],
  [/microscope|open an issue/i, { ask: { service: 'GitHub', mark: 'github', say: 'I will open one issue in the equipment repository.', calls: [{ name: 'create_issue', always: true, args: { owner: 'physics-lab', repo: 'equipment', title: 'Microscope in room 12: new lamp', body: 'The lamp of the microscope in room 12 does not turn on. Please order a new one.', labels: ['equipment'] } }] }, p: 'The issue is open: “Microscope in room 12: new lamp”.' }],
  [/dates from this chat/i, { size: 19, html: '<p>These are all the dates we agreed on:</p><div class="tb" tabindex="0" role="region" aria-label="Dates"><table><tr><th>What</th><th>Date</th><th>Who</th></tr><tr><td>Draft of the programme</td><td>12 January</td><td>Anna</td></tr><tr><td>Rooms booked</td><td>19 January</td><td>Tom</td></tr><tr><td>Invitations sent</td><td>2 February</td><td>Maria</td></tr><tr><td>Open day</td><td>14 May</td><td>Everyone</td></tr></table></div><p>Only the date for the printed poster is still missing.</p>' }],
  [/measuring script/i, { p: 'The script follows the guide, except for one step: it does not check the temperature of the room. I added that check, drew the result and opened an issue, so that somebody can review it.' }],
  [/mean and the median/i, { p: 'The mean is the sum of all values divided by their number, so one very large value can pull it up. The median is the middle value of the sorted list, so it stays where most of the values are.', vs: 'The mean is the average: add everything and divide by how many there are. The median is the value in the middle, and extreme values hardly change it.' }],
  [/batteries/i, { web: 1, html: Cite.answer() }],
  [/reminder/i, { p: 'Reminder: the lab safety training is on Monday at 9:00 in room 12. Please bring your student card.' }],
  [/library/i, { p: 'On Sunday the library is open from 10:00 to 18:00. The reading room closes one hour earlier.' }],
  [/Word plan/i, { give: 'course_plan.docx', p: 'The plan is ready. Programming has the most students and the most hours.', steps: [{ run: 'Reading course_plan.csv', did: 'Read course_plan.csv', files: ['course_plan.csv'] }, { run: 'Writing the plan', did: 'Wrote the plan', files: ['course_plan.docx'] }] }],
  [/room.*60 people/i, { p: 'For 60 people take the lecture hall. It has 120 seats and a screen, but the seats are fixed, so plan the group work in the library room.' }],
  [/room/i, { html: ROOM_ANSWER }],
  [/lab meet/i, { p: 'Tuesday at 10:00 works for everyone.', p2: 'Tuesday at 10:00 suits everyone. Thursday at 14:00 is free as well, but one person would join online.' }],
  [/weighted average/i, { give: 'average.html', kind: 'Page', p: 'The page is ready. Type a grade and its weight, and the average changes at once.', steps: [{ run: 'Writing the page', did: 'Wrote the page', files: ['average.html'] }] }],
  [/Three groups/i, { think: 'There are three groups and two mornings with free hours. Group A has a lecture on Monday. Group C needs the microscope, and it is booked until Tuesday noon. If group A starts on Tuesday, group B can follow, and group C takes the afternoon.', p: 'Group A works on Tuesday from 9:00 to 11:00, group B from 11:00 to 13:00 and group C from 14:00 to 16:00. Nobody waits, and the microscope is free for group C.' }],
  [/Wednesday/i, { p: 'Yes. The same times are free on Wednesday, except for the last hour of group C.' }],
  [/student project/i, { p: 'Measure how light changes in three rooms during one day. It needs one cheap sensor, gives clear data and leads to a real suggestion for the building.' }],
  [/course description/i, { p: 'Students learn to describe data, choose a suitable chart and explain what a result does and does not show.' }],
  [/[^]/, { p: 'This is a sample answer. In the real application the model replies here.' }],
];

const SURVEY = ['These are the answers from our autumn course survey. Please write a report for Monday\'s department meeting, in Word and as a PDF.', 'Please add the response rate. 412 students got the survey.', 'How many more answers would we need for 60%?'];

const DEMOS = [
  { id: 'poster', n: 'Drawing a poster', q: 'Draw a poster for our open day on 14 May. Keep it simple.' },
  { id: 'web', n: 'Searching the web', q: 'How should we store lithium-ion batteries in the lab?' },
  { id: 'files', n: 'Reading my files', q: 'What do we have to decide at the meeting?', files: [SENT] },
  { id: 'report', n: 'Making a report with charts', q: SURVEY[0], files: ['survey_autumn.csv'] },
  { id: 'github', n: 'Working with GitHub', q: 'Open an issue in our repository: the microscope in room 12 needs a new lamp.' },
  { id: 'github3', n: 'Three actions at once', q: 'Open an issue for each of the three microscopes that need a new lamp.' },
  { id: 'delete', n: 'Deleting a file', q: 'Delete the old course plan in our Drive.' },
  { id: 'page', n: 'Building a small page', q: 'Build a small page that calculates a weighted average of grades.' },
  { id: 'versions', n: 'Comparing two answers', q: 'When can the lab meet next week?' },
  { id: 'compare', n: 'Asking two models', q: 'Explain the difference between the mean and the median in two sentences.', vs: 'Qwen 3.6' },
  { id: 'edit', n: 'Editing my message', q: 'Which room is best for a workshop with 25 people?' },
  { id: 'rating', n: 'Rating an answer', q: 'Write a short reminder about the lab safety training.' },
  { id: 'thinking', n: 'Thinking step by step', q: 'Three groups share one lab. Plan the times so that nobody waits.' },
  { id: 'branch', n: 'Continuing in a new chat', q: 'Suggest a topic for a short student project.' },
  { id: 'tools', n: 'Using six tools', q: 'Check our measuring script against the newest guide.', on: ['Web Search', 'Run Code', 'File Search', 'Memory', 'Artifacts', 'GitHub'] },
  { id: 'long', n: 'A very long chat', q: 'Put all dates from this chat into one table.', used: 172, before: [{ me: 1, x: 'Who prints the posters, and until when?' }, { by: 'Claude Opus 5.6', p: 'Tom asked the print shop. They need the file three weeks before the open day, but we have not agreed on a date yet. The invitations go out on 2 February, so the poster should be ready by then.' }] },
  { id: 'usage', n: 'Checking the usage', q: 'Shorten this course description to one sentence.' },
];

const SAMPLE_CHATS = [
  ['Standard error in Python', 'What is the standard error, and how do I calculate it in Python?', LONG_ANSWER],
  ['Travel budget', 'What is still missing in the budget for the trip?', 'The budget covers trains and rooms. The conference fee and meals for the second day are missing.'],
  ['Grading criteria', 'How should we weigh the report and the talk?', 'A common choice is 70% for the report and 30% for the talk. Tell the students before they start.'],
  ['Lab rules', 'Put the lab rules in three short points.', '<ol><li>Wear glasses and closed shoes.</li><li>Label every sample with your name and the date.</li><li>Report broken equipment at once.</li></ol>'],
  ['Seminar invitation', 'Write one friendly sentence that invites people to the seminar.', 'Join us on Thursday at 14:00 for a short talk and plenty of time for questions.'],
  ['Reading list', 'Which of these books suits first-year students?', 'Start with the shortest one. It explains the basic terms with examples and needs no earlier course.'],
  ['Meeting notes', 'What did we agree on last time?', 'You agreed to send the draft on Friday and to meet again after the holidays.'],
  ['Lecture slides', 'How many slides fit into 45 minutes?', 'About 20, if you want to leave ten minutes for questions.', 0],
  ['Oral exam questions', 'Suggest one easy question to start the exam.', 'Ask for the difference between the mean and the median, with an example.', 0],
  ['Method section', 'Is this method section clear enough?', 'Yes, but say how you chose the participants and when you collected the data.', 1],
];

const PROMPTS = [{ n: 'Summary in 5 points', cmd: 'summary', d: 'The main points of a text', x: 'Summarise this text in 5 points: ', cat: 'General' }, { n: 'Plain language', cmd: 'plain', d: 'Shorter sentences, no jargon', x: 'Rewrite this in plain language: ', cat: 'General' }, { n: 'E-mail to students', cmd: 'mail', d: 'Asks for the topic and the date first', x: 'Write a short e-mail to students about {{topic}}. The deadline is {{date}}.', cat: 'Teaching' }];
const SKILLS = [{ n: 'University slide template', d: 'Builds slides with the right layout', x: 'Use the attached template.\nOne idea on a slide, at most 20 words.' }, { n: 'Official letter', d: 'Layout, phrases and attachments', x: 'Start with the date and the recipient.' }, { n: 'Chart for a paper', d: 'Greyscale, with described axes', x: 'Always describe both axes.' }, { n: 'Bibliography', d: 'Puts references in one style', x: 'Sort by the name of the first author.' }];
