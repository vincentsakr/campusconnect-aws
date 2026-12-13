# HANDOFF – read this first (for Mohab and Mohab's Claude)

> **Status 2026-12-13: DEPLOYED on Mohab's AWS account (eu-north-1).** Live site: http://eslsca-cloud-group1-2026.s3-website.eu-north-1.amazonaws.com · API: http://16.171.159.24:3000. The site was redesigned and has demo logins (student + admin panel). The API runs on EC2 as the systemd service `campusconnect` (log: `~/app/app.log`). Screenshots, demo accounts, a live-proof demo script and the requirements checklist are in [`screenshots/README.md`](screenshots/README.md). Still to do: the 6-slide deck, the 1–2 min recording, and terminating everything after grading. Sections 3–4 below describe the original plan.

Vincent started this project with Claude on his laptop and is handing it over to you so you can finish it on **your** AWS account. This file covers what happened, what is done, what is left, and how to do each step by hand.

---

## 1. The project in one paragraph

ESLSCA **AWS Cloud Group Project**, Group 1. The spec is `lectures/AWS_Cloud_Project_Brief_and_Lab_Manual_v2.pdf`. **Follow it exactly and add nothing outside it.** We have to deploy a **2-tier app**:
- **Frontend on Amazon S3**: a static HTML/CSS/JS website.
- **Backend on Amazon EC2**: a Node.js server on port 3000 that returns live JSON.

Our app is **CampusConnect**, a fictional company. Students browse university events and register with name, email and student ID. Admins create events and see who registered. The idea and look come from Vincent's deck `reference/index123-campusconnect-deck.html`.

**Important decision:** that deck describes a *serverless* design (CloudFront, API Gateway, Lambda, DynamoDB). The brief requires **S3 + EC2 only**, so we followed the brief. Do **not** add CloudFront, Lambda, DynamoDB or API Gateway.

---

## 2. What is DONE ✅

| Done | Where |
|---|---|
| Backend API written and tested locally: every endpoint, validation, CORS preflight | `backend/server.js` |
| Website written and tested locally against the API: events, registration form, Admin tab, **Test Backend Connection** button (the brief's check) | `frontend/index.html` (upload this one) and `frontend/index.src.html` (readable copy without fonts) |
| Same navy/orange branding and fonts as Vincent's deck | embedded in `index.html` |
| Deploy steps written | `README.md` |
| Course lectures + brief + guidelines | `lectures/` |
| Original deck + other team's deck (inspiration for the PowerPoint) | `reference/` |

**API endpoints** (all JSON):
- `GET /`: health check. Returns `"status": "Backend Connected Successfully!"`, which is what the instructor checks.
- `GET /events`: lists events with seat counts.
- `POST /register`: takes `{eventId, name, email, studentId}`.
- `GET /registrations`: lists registrations for the Admin tab.
- `POST /events`: takes `{title, date, place, seats}`.

Data is kept **in memory** (no database, because the brief has none). It resets whenever the server restarts. 3 demo events are built in.

## 3. What is NOT done ❌

1. **Nothing is deployed on AWS yet.** Vincent's AWS account is stuck on *"Complete your account setup"* because his card failed verification. So this has to be done on **Mohab's AWS account**.
2. **Screenshots for slide 4**, taken during deployment:
   - S3 bucket policy
   - EC2 running instance
   - security group inbound rules
   - the live app UI
3. **1–2 minute screen recording for slide 6**: the live S3 URL fetching data from EC2.
4. **The 6-slide PowerPoint** (see section 6).
5. **Optional:** an admin password (see section 7).

---

## 4. STEP BY STEP – deploy on AWS (by hand, about 20 min)

Follow these in order. They are the brief's Steps 1–5 with our names already filled in.

### Step 1 – Sign in
1. Go to **https://console.aws.amazon.com** and sign in. Or, if you use AWS Academy: **awsacademy.instructure.com** → course → Modules → Launch AWS Academy Learner Lab → **Start Lab** → click **AWS** when the dot is green.
2. At the top right, choose the region **Europe (Frankfurt) eu-central-1**. If Academy forces **us-east-1**, that is fine. Just keep **EC2 and S3 in the same region**.
3. If EC2 says *"Complete your account setup"*, the account isn't verified yet. Stop there.

### Step 2 – Launch the EC2 server
1. In the top search bar, type **EC2**, open it, then click **Launch instance**.
2. **Name:** `Group1-Backend`
3. **AMI:** **Amazon Linux 2023** (Free tier eligible).
4. **Instance type:** **t3.micro** (or t4g.micro).
5. **Key pair:** **Proceed without a key pair**.
6. **Network settings:**
   - ✅ Allow SSH traffic from **Anywhere (0.0.0.0/0)**
   - ✅ Allow HTTP traffic from the internet
   - Click **Edit** (top right of Network settings) → **Add security group rule** → Type **Custom TCP**, Port **3000**, Source **Anywhere (0.0.0.0/0)**
7. Click **Launch instance** → **View all instances**.
8. 📸 **Screenshot:** the instance showing **Running**.
9. 📸 **Screenshot:** select the instance → **Security** tab → the inbound rules (22, 80, 3000).

### Step 3 – Start the backend
1. Wait for the instance state to show green **Running**.
2. Select it → **Connect** → **EC2 Instance Connect** tab → **Connect**. A black terminal opens in the browser.
3. Paste this and press Enter:
   ```bash
   sudo dnf install -y nodejs
   mkdir app && cd app
   curl -o server.js https://raw.githubusercontent.com/vincentsakr/campusconnect-aws/main/backend/server.js
   nohup node server.js > app.log 2>&1 &
   ```
4. Copy the **Public IPv4 address** from the instance details.
5. Open `http://THAT-IP:3000` in a new tab. You should see JSON with `"status": "Backend Connected Successfully!"`. If you don't, see section 5.

### Step 4 – Put the website on S3
1. On your laptop, open `frontend/index.html` in Notepad or VS Code.
2. Press Ctrl+F and search for `YOUR-EC2-PUBLIC-IP`. Change the line to your IP, for example:
   `const API = 'http://3.120.45.67:3000';`
   Save the file.
3. In the AWS search bar, type **S3** → **Create bucket**.
   - **Bucket name:** `eslsca-cloud-group1-2026`. If it's taken, add letters, e.g. `eslsca-cloud-group1-2026-cc`.
   - Same region as EC2.
   - **Untick "Block all public access"**, then tick the acknowledgment box.
   - Click **Create bucket**.
4. Open the bucket → **Upload** → add `index.html` → **Upload**.
5. **Properties** tab → scroll to **Static website hosting** → **Edit** → **Enable** → Index document `index.html` → **Save changes**.
6. **Permissions** tab → **Bucket policy** → **Edit** → paste the policy below. Change the bucket name if yours is different, and keep the `/*` at the end. Then **Save changes**.
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::eslsca-cloud-group1-2026/*"
       }
     ]
   }
   ```
7. 📸 **Screenshot:** the bucket policy.

### Step 5 – Test it end to end
1. **Properties** → **Static website hosting** → click the **Bucket website endpoint** link.
2. The address must start with **http://**, not https. If Chrome changes it, edit it back.
3. The top of the page should say **"EC2 backend online"** and show 3 events.
4. Open the **Cloud check** tab → click **Test Backend Connection**. The live JSON from EC2 appears.
5. Register for an event with **fake** details, then check that it shows in the **Admin** tab.
6. 📸 **Screenshot:** the live app.
7. 🎥 **Record 1–2 minutes** with Win+Alt+R (Xbox Game Bar) or OBS. Show the S3 URL loading, then Test Backend Connection, then a registration. This is the slide 6 backup video.

---

## 5. If something breaks (from the brief, part 3)

| Problem | Fix |
|---|---|
| "Pending verification" / "Complete your account setup" | The account isn't verified yet. Wait, or use a verified account. |
| No Public IPv4 on the instance | Relaunch. In Network settings → Edit → **Auto-assign public IP: Enable**. |
| Instance Connect won't open | Port 22 must be open. Campus Wi-Fi may block it, so try a phone hotspot. |
| **403 Forbidden** on the S3 link | Block public access is still on, or the policy is missing `/*`. |
| Site says "EC2 backend offline" / button shows Error | The URL is `https://` (change it to `http://`), or port 3000 isn't open, or the IP in `index.html` is wrong. |
| Port 3000 times out on campus Wi-Fi | Use a phone hotspot. |
| Stopped or restarted EC2 | The IP changes and the server stops. Reconnect, run `cd app && nohup node server.js > app.log 2>&1 &`, put the new IP in `index.html`, then upload it to S3 again. |
| Check whether the server is running | In Instance Connect: `cat ~/app/app.log` should say `CampusConnect API running on port 3000`. |

**Before the presentation:** don't stop the instance, or the IP will change. **After grading:** **Terminate** the EC2 instance and delete the bucket. That's the brief's free-tier rule.

---

## 6. The PowerPoint – 6 slides (not started)

Required by the brief:
1. Group number (1), members, app name: **CampusConnect**.
2. App concept + architecture diagram: **User → S3 → EC2**. Not the serverless diagram from the old deck.
3. Business & technical ROI of moving to AWS. The brief's 4 points: **Zero upfront CapEx** ($0 on free tier), **Rapid time-to-market** (minutes, not weeks), **Elasticity & scalability** (S3 scales automatically; EC2 can be upgraded), **Reduced operational overhead** (AWS handles hardware, power, cooling, physical security). Vincent's deck has a worked ROI example (about $600/month on our own server vs $220 on AWS, 52% in year one). Those numbers are hypothetical, so say so.
4. Screenshots: bucket policy, running instance, security group rules, live app.
5. Technical challenges & how we solved them. Real ones from this project:
   - The AWS account was blocked by card verification ("Complete your account setup"). We switched to a teammate's verified account, as the brief suggests.
   - CORS preflight: POST requests from S3 to EC2 needed an `OPTIONS` response with `Access-Control-Allow-Methods` and `Access-Control-Allow-Headers`.
   - Mixed content: the S3 site must be opened over `http://`, because https blocks calls to an http EC2 API.
   - Pasting code into the browser terminal: we download `server.js` from GitHub with `curl` instead.
   - Data is in memory, so restarting EC2 wipes registrations and changes the IP. We documented the recovery steps.
   - Add anything that goes wrong during your own deployment.
6. Backup: the embedded 1–2 minute screen recording.

Also follow `lectures/Presentation Guidelines.pdf`. **Design reference:** `reference/inspo-other-team-deck.pdf` is another team's deck on a different topic. Use it for **style ideas only**; don't copy its content. Vincent's `reference/index123-campusconnect-deck.html` has our wording, colours (navy `#161E2D`, AWS orange `#FF9900`) and the speaker notes (press S when it's open in a browser).

**Live demo in class:** log in to the AWS Console and show the running S3 bucket, the running EC2 instance and the working public URL. Then Q&A.

---

## 7. Known limits (be ready for Q&A)

- **Demo logins use simple passwords** (`admin` / `123`, student / `123`), and they are public in this repo. The server checks them (admin-only actions return 403 without the admin login), but they are for the demo only. Use **fake data only**.
- Registrations can be made with any student ID, and fake sign-ups can fill seats. Real university accounts aren't required by the brief.
- There's no database: data lives in memory and is saved to `~/app/data.json` on the EC2, because the brief only asks for S3 + EC2.
- **Optional fix if your doctor cares:** add an `ADMIN_KEY` check to `GET /registrations` and `POST /events` in `server.js`, plus a password box in the Admin tab. Start it with `ADMIN_KEY=something nohup node server.js > app.log 2>&1 &`.

## 8. Notes for Mohab's Claude

- The spec is the brief PDF. Stay inside it: S3 + EC2, t3.micro, Amazon Linux 2023, port 3000, the bucket policy as written.
- **Do not add Co-Authored-By / Claude lines to commits.** Vincent asked for that.
- The user can't enter card numbers or passwords through you. They sign in to AWS themselves.
- If you change `server.js`, push it to `main`. EC2 downloads it from the raw GitHub URL in Step 3.
- Rebuild `index.html` after editing `index.src.html`: replace `/*FONTS*/` with the three `@font-face` lines from `reference/index123-campusconnect-deck.html`. Or edit `index.html` directly.
- Run locally with `node backend/server.js`. Set `API` to `http://localhost:3000` and serve `frontend/` with `python -m http.server 8080`.
