

## How to run locally

1. Clone repo

2. Rename file: api/config/serviceAccount.example.json to -> api/config/serviceAccount.json .

Edit `api/config/serviceAccount.json` and paste your data (Service Account key from Google Cloud Console).

3. Go to `api/controllers/user.js` and import:  serviceAccount from `'../config/serviceAccount.json'` assert {type:'json'}

4. Go to folder: admin and create env file. Copy this and paste to env file:  VITE_API_URL= http://localhost:1000 

5. Go to folder: api and create env file. Copy this, paste to env and fill in with your data:

MONGO = your MONGODB secret 

JWT_SECRET = your jwt secret

JWT_FORGOT_PASSWORD = your jwt forgot password 

GMAIL_USER= your gmail email address

GMAIL_PASS= e.g hgfdghjsfok

5. Go to folder: client and create env file. Copy and paste this to env:


REACT_APP_BACKEND_URL=http://localhost:1000


3. Install dependencies:  npm install

4. Run app: npm run dev