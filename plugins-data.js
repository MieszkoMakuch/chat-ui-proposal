const TOOL = (n, d) => ({ n, d });
const S = (id, n, d, mark, host, state, tools, x) => ({ id, n, d, mark, host, state, tools, auth: 'signin', by: 'admin', ...x });
const PLUGINS = [
  S('drive', 'Google Drive', 'Find, read and save your files', 'google-drive', 'accounts.google.com', 'on', [TOOL('Find a file', 'By name, owner or content'), TOOL('Read a file', 'Text, tables and comments'), TOOL('Save a file', 'In a folder that you choose')]),
  S('calendar', 'Google Calendar', 'Check free time and add meetings', 'google-calendar', 'accounts.google.com', 'again', [TOOL('Find free time', 'For you and the people you invite'), TOOL('List events', 'Titles, times and places for a day or a week'), TOOL('Add a meeting', 'With people, a place and a reminder'), TOOL('Move a meeting', 'Changes the time and tells the people'), TOOL('Cancel a meeting', 'Removes it and tells the people'), TOOL('Read an invitation', 'Who sent it and what is attached')], { contact: 'IT service desk' }),
  S('github', 'GitHub', 'Search code, issues and pull requests', 'github', 'github.com', 'on', [TOOL('Search code', 'In the repositories that you can open'), TOOL('Read an issue', 'With its comments'), TOOL('Add a comment', 'To an issue or a change')], { dark: true }),
  S('glossary', 'Team glossary', 'Use the terms your team agreed on', '', '', 'on', [TOOL('Look up a term', 'Definition and translation'), TOOL('Check a text', 'Marks words that have an agreed term')], { auth: 'none', chat: false }),
  S('notion', 'Notion', 'Search pages, notes and databases', 'notion', 'notion.so', 'off', [TOOL('Search pages', 'By title or content')]),
  S('gmail', 'Gmail', 'Find messages and draft replies', 'google-gmail', 'accounts.google.com', 'off', [TOOL('Search messages', 'By sender, date or words')], { fail: true }),
  S('slack', 'Slack', 'Search channels and send messages', 'slack', 'slack.com', 'off', [TOOL('Search messages', 'In your channels')]),
  S('jira', 'Jira', 'Find, create and update work items', 'jira', 'id.atlassian.com', 'off', [TOOL('Find work items', 'By person, project or status')]),
  S('stats', 'Open statistics', 'Get tables from public data sets', '', '', 'off', [TOOL('Find a data set', 'By topic, country and year')], { auth: 'key' }),
  S('figma', 'Figma', 'Read designs, sizes and comments', 'figma', 'figma.com', 'off', [TOOL('Read a design', 'Layers, sizes and texts')]),
  S('confluence', 'Confluence', 'Search and summarise team pages', 'confluence', 'id.atlassian.com', 'off', [TOOL('Search pages', 'By title, space or content')]),
  S('trello', 'Trello', 'Find cards and move them on a board', 'trello', 'trello.com', 'off', [TOOL('Find cards', 'By board, person or date')]),
  S('sensors', 'Lab sensors', 'Read temperature and humidity by room', '', '', 'off', [TOOL('Latest reading', 'For one room'), TOOL('Readings over time', 'For a day, a week or a month')], { auth: 'none', by: 'me', url: 'https://sensors.example.org/mcp', shared: [['Robotics group', 'Viewer']] }),
  S('dropbox', 'Dropbox', 'Find and share files', 'dropbox', 'dropbox.com', 'off', [TOOL('Find a file', 'By name or folder')]),
  S('linear', 'Linear', 'Find and plan tasks', 'linear', 'linear.app', 'off', [TOOL('Find tasks', 'By team, person or status')], { dark: true }),
  S('asana', 'Asana', 'Find tasks and check deadlines', 'asana', 'asana.com', 'off', [TOOL('Find tasks', 'By project or person')]),
  S('airtable', 'Airtable', 'Read and update tables', 'airtable', 'airtable.com', 'off', [TOOL('Read a table', 'With filters')]),
];
