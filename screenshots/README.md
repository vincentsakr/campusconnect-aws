# CampusConnect: deployment screenshots and demo guide

Group 1 · ESLSCA AWS Cloud Project · Region **Europe (Stockholm) eu-north-1**

- **Live website (S3):** http://eslsca-cloud-group1-2026.s3-website.eu-north-1.amazonaws.com (must be `http://`, not https)
- **Backend API (EC2):** http://16.171.159.24:3000

## Changing the website design

Edits go live automatically. Edit `frontend/index.src.html`, run `powershell -File frontend/build.ps1` (it rebuilds `frontend/index.html`), then commit and push to `main`. A GitHub Action (`.github/workflows/deploy-frontend.yml`) uploads the page to S3 within about a minute; watch it under the repo's **Actions** tab. No AWS login needed. GitHub signs in to AWS with a short-lived token, and its role can only upload `index.html` to our bucket. Changes to `backend/server.js` are **not** deployed automatically; those still go to EC2 by hand.

## The screenshots, in the order we deployed

| # | File | What it shows |
|---|---|---|
| 01 | `01-ec2-open-instances-launch.jpg` | EC2 → Instances → click **Launch instances** |
| 02 | `02-ec2-name-and-amazon-linux.jpg` | Name **Group1-Backend**, pick **Amazon Linux 2023** (free tier) |
| 03 | `03-ec2-t3micro-and-no-key-pair.jpg` | **t3.micro**, **Proceed without a key pair** |
| 04 | `04-ec2-network-settings-edit.jpg` | Network settings → **Edit** |
| 05 | `05-ec2-security-group-name-and-ssh.jpg` | Create security group **Group1-Backend-SG**, rule 1 SSH 22 from Anywhere |
| 06 | `06-ec2-rule-port-3000.jpg` | Rule 2: Custom TCP **3000** from Anywhere |
| 07 | `07-ec2-all-three-rules-then-launch.jpg` | Rule 3: HTTP 80 from Anywhere → **Launch instance** |
| 08 | `08-ec2-launch-success.jpg` | Launch success → View all instances |
| 09 | `09-ec2-instance-running-new-ip.jpg` | **Running**, t3.micro, public IP **16.171.159.24** |
| 10 | `10-ec2-select-and-connect.jpg` | Tick the instance → **Connect** |
| 11 | `11-ec2-instance-connect.jpg` | **EC2 Instance Connect**, user ec2-user → Connect |
| 12 | `12-ec2-terminal-install-and-start-backend.jpg` | The only typed step: install Node.js, download `server.js`, run it as a service, "Backend Connected Successfully!" |
| 13 | `13-s3-create-bucket.jpg` | S3 → **Create bucket** |
| 14 | `14-s3-bucket-name-and-region.jpg` | Region Stockholm (same as EC2), General purpose, name **eslsca-cloud-group1-2026** |
| 15 | `15-s3-unblock-public-access.jpg` | Untick **Block all public access** + acknowledge |
| 16 | `16-s3-click-create-bucket.jpg` | Defaults → **Create bucket** |
| 17 | `17-s3-bucket-created-upload.jpg` | Bucket created → **Upload** |
| 18 | `18-s3-add-index-html-and-upload.jpg` | Add files → `index.html` → Upload |
| 19 | `19-s3-upload-succeeded.jpg` | Upload succeeded |
| 20 | `20-s3-permissions-bucket-policy-edit.jpg` | Permissions → Bucket policy → **Edit** |
| 21 | `21-s3-paste-public-read-policy.jpg` | Paste the **PublicReadGetObject** policy (`/*`) → Save |
| 22 | `22-s3-policy-saved.jpg` | Policy saved, public access Off |
| 23 | `23-s3-properties-static-hosting-edit.jpg` | Properties → Static website hosting → **Edit** |
| 24 | `24-s3-enable-hosting-index.jpg` | **Enable**, host a static website, index document `index.html` |
| 25 | `25-s3-save-hosting.jpg` | Save changes |
| 26 | `26-s3-website-endpoint.jpg` | Hosting Enabled + the **website link** |
| 27 | `27-live-site-home-from-s3.jpg` | The live site from S3, events loaded from EC2 |
| 28 | `28-live-site-registration-confirmed.jpg` | A test registration: reference CC-00001, seats 30 → 29 |
| 29 | `29-proof-registration-arrives-on-ec2.jpg` | **Proof:** the registration appears in the EC2 server log |
| 30 | `30-test-backend-connection.jpg` | System status → **Test Backend Connection** → live JSON (the instructor check) |
| 31 | `31-live-site-on-phone.png` | The same site on a phone screen |

Every console screenshot has **red numbered boxes** marking where we clicked and what for. Everything was done by clicking in the AWS console except step 12 (commands typed inside the server, which has no buttons). The marks are drawn by `guide-src/mark.ps1` from `guide-src/marks.txt`. The PDF `How-we-put-it-on-the-cloud.pdf` explains each one (source: `guide-src/guide.html`).

**For slide 4** (required: S3 bucket policy, EC2 running instance, security group rules, live app UI) use **22, 09, 07, 27**. Screenshot 29 is a great extra.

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
- [x] Implementation screenshots (this folder), done by clicking in the console with every click marked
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
