require('dotenv').config();
const { runMatch } = require('./services/match');

const resume = 'Skills: HTML, CSS, JavaScript, React, Node.js, MongoDB. Built a multivendor marketplace web app. Experience: recent graduaste from a university done B.Tech in Computer Science Engineering. Projects: Completed chudi projects with full stack and ongoing project is AI resume and job tracker.';
const job = 'We need a React developer who knows JavaScript, HTML, CSS, REST APIs and Git.';

runMatch(resume, job).then((r) => console.log(r)).catch((e) => console.log(e.message));