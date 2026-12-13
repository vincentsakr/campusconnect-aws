# CampusConnect: deployment screenshots and demo guide

Group 1 · ESLSCA AWS Cloud Project · Region **Europe (Stockholm) eu-north-1**

- **Live website (S3):** http://eslsca-cloud-group1-2026.s3-website.eu-north-1.amazonaws.com (must be `http://`, not https)
- **Backend API (EC2):** http://56.228.35.64:3000

## Changing the website design

Edits go live automatically. Edit `frontend/index.src.html`, run `powershell -File frontend/build.ps1` (it rebuilds `frontend/index.html`), then commit and push to `main`. A GitHub Action (`.github/workflows/deploy-frontend.yml`) uploads the page to S3 within about a minute; watch it under the repo's **Actions** tab. No AWS login needed. GitHub signs in to AWS with a short-lived token, and its role can only upload `index.html` to our bucket. Changes to `backend/server.js` are **not** deployed automatically; those still go to EC2 by hand.

## The screenshots, in the order we deployed

| # | File | What it shows | Brief step |
|---|---|---|---|
| 01 | `01-ec2-instance-running-t3micro.jpg` | EC2 instance **Group1-Backend**, **Running**, t3.micro, public IP 56.228.35.64 | Step 2 |
| 02 | `02-security-group-inbound-rules-22-80-3000.jpg` | Security group inbound rules: SSH 22, HTTP 80, Custom TCP 3000, all from 0.0.0.0/0 | Step 2 |
| 03 | `03-ec2-instance-connect-download-and-start-backend.jpg` | EC2 Instance Connect terminal: Node.js installed, `server.js` downloaded, API answers "Backend Connected Successfully!" | Step 3 |
| 04 | `04-ec2-backend-running-as-service.jpg` | The API set up as a service so it keeps running when the terminal closes and after a reboot | Step 3 (improvement) |
| 05 | `05-s3-bucket-index-html-uploaded.jpg` | S3 bucket **eslsca-cloud-group1-2026** with `index.html` uploaded | Step 4 |
| 06 | `06-s3-public-access-off-and-bucket-policy.jpg` | Block all public access **Off** + the PublicReadGetObject **bucket policy** | Step 4 |
| 07 | `07-s3-static-website-hosting-enabled.jpg` | Static website hosting **Enabled**, bucket website endpoint | Step 4 |
| 08 | `08-live-app-home-from-s3.png` | The live website loaded from S3, showing events fetched from EC2 | Step 5 |
| 09 | `09-live-app-registration-confirmed.png` | A (demo) student registers; seat count drops 30 → 29, reference CC-00001 | Step 5 |
| 10 | `10-proof-registration-arrives-on-ec2-log.jpg` | **Proof:** that registration appears instantly in the server log on EC2, inside the AWS console | Step 5 |
| 11 | `11-live-app-test-backend-connection-json.png` | System status page → **Test Backend Connection** → live JSON from EC2 (the instructor check) | Step 5 |
| 12 | `12-live-app-on-phone.png` | The same live site on a phone screen | – |
| 13 | `13-cloudshell-summary-of-all-resources.jpg` | One CloudShell summary of everything: instance, open ports, website config, uploaded file | – |

**For slide 4** (required: S3 bucket policy, EC2 running instance, security group rules, live app UI) use **06, 01, 02, 08**. Screenshot 10 is a great extra.

## Demo accounts

| Who | Sign in with | Password | What it opens |
|---|---|---|---|
| Student | `Mohab.Hassan24d@eslsca.edu.eg` | `123` | "My registrations" + name/email pre-filled when registering |
| Admin | `admin` | `123` | **Admin panel**: every registration live (refreshes every 5 s), stats, and a form to publish new events |

Anyone can also register without an account (name, email, student ID).

## How to prove it's really on the cloud (live demo, ~3 minutes)

1. **Show the console:** EC2 → Instances → Group1-Backend is *Running* (t3.micro). Click the Security tab to show ports 22/80/3000. Then S3 → the bucket → Permissions (policy) and Properties (static website hosting).
2. **Open the live link** on the projector over `http://` and let the doctor open the same link **on their own phone** (mobile data works too). It's a public AWS address, not a laptop.
3. **Open the EC2 terminal:** EC2 → select Group1-Backend → **Connect** → EC2 Instance Connect → Connect, then run:
   ```
   tail -f ~/app/app.log
   ```
4. **Ask the doctor to register for any event from their phone.** A line like `REGISTER #2 <their name> (...) -> Career Fair 2026` appears in the AWS terminal **within a second**, and the seat count on the site drops. That shows their browser → S3 website → EC2 server, live.
5. **Sign in as admin** on the projector: the new registration is in the table (it refreshes on its own).
6. Footer → **System status** → **Test Backend Connection** shows the raw JSON from EC2 (the brief's verification step).

Registrations are also saved on the EC2 server in `~/app/data.json` (`cat ~/app/data.json` in the terminal).

## Brief checklist

- [x] Frontend: static HTML/CSS/JS on **Amazon S3**, static website hosting, public bucket policy with `/*`
- [x] Backend: **Node.js on EC2**, port **3000**, returns live JSON
- [x] EC2: name `Group1-Backend`, **Amazon Linux 2023**, **t3.micro** (free tier), no key pair, SSH + HTTP + 3000 open from 0.0.0.0/0
- [x] S3 bucket `eslsca-cloud-group1-2026`, Block all public access off
- [x] EC2 and S3 in the **same region** (eu-north-1)
- [x] Site opened over `http://`; **Test Backend Connection** shows the live JSON
- [x] Implementation screenshots (this folder)
- [ ] 6-slide PowerPoint
- [ ] 1–2 minute screen recording for slide 6 (record steps 2, 4 and 6 above)
- [ ] After grading: **terminate** the EC2 instance and **delete** the bucket (free-tier rule)

## Real challenges for slide 5

- **Account verification:** the first AWS account was stuck on "Complete your account setup" (card verification), so we deployed on a teammate's verified account, as the brief suggests.
- **Browsers forcing HTTPS:** Edge/Chrome auto-upgrade to `https://`, which S3 website endpoints don't serve, and an https page can't call our http API (mixed content). Fix: open the site with `http://` explicitly.
- **CORS:** the S3 site and the EC2 API are different origins. The API answers the browser's `OPTIONS` pre-check with `Access-Control-Allow-Origin/Methods/Headers`.
- **The backend died when the terminal closed:** starting it with `nohup … &` from EC2 Instance Connect stopped the moment the browser terminal closed. Fix: we run it as a **systemd service** (`Restart=always`, starts on boot).
- **Data in memory:** a restart would wipe registrations, so the server also saves them to `data.json` on the instance.
- **Changing IP:** stopping/starting EC2 assigns a new public IP that's hard-coded in `index.html`; don't stop the instance before the presentation.
