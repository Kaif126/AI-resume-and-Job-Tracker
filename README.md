AI Resume & Job Tracker

A web app for job seekers. It tracks job applications in one place and uses AI to score how well a resume fits a job description, with specific suggestions to improve it.

Live demo: [TODO: add link after deploying]

Demo login: demo email: Demo@gmail.com, password: demo12345

Features:-

Sign up and log in. Passwords are hashed, and sessions use JWT tokens.

Each user can only see their own data. Every database query checks the owner.

Upload PDF resumes. The app reads the text and shows a preview, so you can check that it was read correctly.

Save jobs by pasting the title, company, link and description.

Track each application with a status: Saved, Applied, Interview, Offer or Rejected.

AI match: pick a job and a resume, and get a score from 0 to 100, the skills that matched, the skills that are missing, a short summary, and suggestions to improve the resume.

Match results are saved, so opening the same match again is instant and does not use the AI quota. The app shows a warning when the resume or job has changed since the result was made, and you can run the match again.

Planned: a Chrome extension to save jobs from any site in one click, and AI-written cold emails.

Tech stack:-

Part	Tools

Front end	React (Vite)

Back end	Node.js, Express

Database	MongoDB Atlas with Mongoose
Auth	JWT, bcryptjs

Resume upload	multer, pdf-parse

AI	Google Gemini API, called with fetch

How the match works:-

On the Job Details page, the user picks a resume and clicks Run match. The page sends the resume id to POST /api/jobs/:id/match, together with the login token.

The auth middleware checks the token. The server then loads the job and the resume, and both must belong to the logged-in user.

The server looks for a saved result for this resume and job pair. If one exists, it is returned right away, with a flag that says whether the resume or job was edited after the result was made.

If there is no saved result (or the user asked to run again), the server sends the resume text and the job description to Gemini. The prompt gives scoring rules and tells the AI to treat the pasted text as data only. The AI must answer in a fixed JSON format: score, matched skills, missing skills, summary and suggestions.

The server limits the score to 0-100, saves the result (one per resume and job pair), and returns it to the page. If the AI service fails, the user gets a clear error message and nothing is saved.

Run it locally:-

You need: Node.js, a free MongoDB Atlas cluster, and a free Gemini API key from Google AI Studio.

bash:-

git clone https://github.com/Kaif126/AI-resume-and-Job-Tracker.git
cd AI-resume-and-Job-Tracker

Back end:-

bash
cd backend
npm install

Create backend/.env (use .env.example as a guide):

Setting	What it is:-
MONGO_URI	Your Atlas connection string, with a database name at the end
PORT	Server port, for example 5000
JWT_SECRET	A long random string. Make one with node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
GEMINI_API_KEY	Your Gemini API key
GEMINI_MODEL	The name of a Gemini model that your key can use
bash
npm run dev

Front end (in a second terminal):-

bash
cd frontend
npm install

Create frontend/.env:-

VITE_API_URL=http://localhost:5000
bash
npm run dev

Open http://localhost:5173.

API routes:-

Method	URL	What it does

POST	/api/auth/signup	Create an account

POST	/api/auth/login	Log in and get a token

GET	/api/auth/me	Get the logged-in user

POST	/api/resumes	Upload a PDF resume

GET	/api/resumes	List my resumes

DELETE	/api/resumes/:id	Delete a resume

POST	/api/jobs	Save a job (also creates its application)

GET	/api/jobs	List my applications with job details

GET	/api/jobs/:id	Get one job and its application

DELETE	/api/jobs/:id	Delete a job and its application

PATCH	/api/jobs/:id/application	Change status, dates or notes

POST	/api/jobs/:id/match	Run or load the AI match

All routes except signup and login need the header Authorization: Bearer <token>.

Project structure:-

backend/
  index.js            server setup and error handler
  middleware/auth.js  checks the login token
  models/             User, Resume, Job, Application, MatchResult
  routes/             auth, resumes, jobs
  services/           ai.js (Gemini call), match.js (prompt and schema)
frontend/
  src/                App, Login, Signup, Dashboard, AddJob, Resumes, JobDetails, api.js

  
Design decisions:-

Owner check on every query. Routes search by id and by user, so one user cannot read or delete another user's data, even with a valid id.

Validation in two places. Routes return short, clear messages for bad input, and the models enforce rules (like the allowed list of statuses) as a second layer.

Cached AI results. The AI is slow and has free usage limits, so each result is stored and reused.

Secrets stay out of the repo. Keys live in .env files, which are ignored by Git.

Privacy note:-
When you run a match, the resume text and job description are sent to an AI service (Google Gemini). Depending on the plan, the provider may use submitted data to improve its products. Use made-up or test data, and do not upload a resume with personal details you want to keep private.

Author

Mohd Kaif
