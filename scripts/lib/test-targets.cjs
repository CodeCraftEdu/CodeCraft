const catalog = ['catalog-build', 'content-schema', 'test-helpers'];
const student = [
  'recipe-book',
  'course-entry',
  'course-navigation',
  'inline-code',
  'syntax-highlighting',
  'pathway-backgrounds',
];
const profiles = {
  web: {
    node: [
      ...catalog,
      ...student,
      'pedagogy',
      'web-foundations',
      'web-collection',
      'web-comparison',
      'flex-property-demo',
    ],
    browser: [
      'student-browser',
      'web-examples-browser',
      'web-collection-browser',
      'javascript-pathway-browser',
    ],
  },
  python: {
    node: [...catalog, ...student, 'pedagogy', 'python', 'python-lot7'],
    browser: ['student-browser'],
  },
  scratch: {
    node: [
      ...catalog,
      ...student,
      'pedagogy',
      'scratch-visual-only',
      'scratch-vies-contacts',
      'scratch-clones-mobiles',
      'scratch-niveaux-etats',
      'scratch-mission',
    ],
    browser: ['student-browser', 'scratch-lot3-browser', 'scratch-mission-browser'],
  },
  robotique: {
    node: [...catalog, ...student, 'pedagogy', 'robotique'],
    browser: ['student-browser'],
  },
  gdevelop: {
    node: [...catalog, ...student, 'pedagogy', 'gdevelop'],
    browser: ['student-browser'],
  },
  prof: {
    node: [...catalog, 'pedagogy', 'teacher', 'teacher-sessions', 'teacher-student-removal'],
    browser: ['teacher-browser'],
  },
  student: {
    node: [
      ...catalog,
      ...student,
      'pedagogy',
      'scratch-visual-only',
      'flex-property-demo',
      'web-comparison',
      'minecraft',
      'ai-experience',
      'ai-discovery',
      'ai-training',
    ],
    browser: ['catalog-browser', 'student-browser', 'ai-experience-browser'],
  },
  tooling: { node: [...catalog, 'development-tools'], browser: ['catalog-browser'] },
};
module.exports = { profiles };
