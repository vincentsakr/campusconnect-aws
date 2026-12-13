> **Taking over this project? Read [HANDOFF.md](HANDOFF.md) first.**

# CampusConnect – AWS Cloud Group Project (Group 1)

2-tier cloud web app, built to the *AWS Cloud Project Brief & Lab Manual v2*:

```
User's browser  →  Amazon S3 (frontend/index.html)  →  Amazon EC2 (backend/server.js, Node.js, port 3000)  →  JSON
```

CampusConnect is a fictional company: students browse university events and register with name, email and student ID; admins create events and see who registered.

| File | Goes to | What it is |
|---|---|---|
| `backend/server.js` | EC2 | Node.js API, built-in `http` only (no npm). Data is in memory and resets when the server restarts. |
| `frontend/index.html` | S3 | The whole website in one file (fonts embedded). **Upload this one.** |
| `frontend/index.src.html` | – | Same page without the embedded fonts, easier to read and edit. |

API: `GET /` (health JSON for the instructor check), `GET /events`, `POST /register`, `GET /registrations`, `POST /events`.

## Deploy (lab manual steps 1–5)

**1. Region:** sign in to the AWS Console, pick **Europe (Frankfurt) eu-central-1** (or whatever your account allows). Keep EC2 and S3 in the same region.

**2. EC2:** Launch instance →
- Name `Group1-Backend`, AMI **Amazon Linux 2023**, type **t3.micro**, **Proceed without a key pair**
- Network settings: allow SSH from Anywhere, allow HTTP, then **Edit → Add security group rule → Custom TCP, port 3000, Anywhere (0.0.0.0/0)**
- Launch → View all instances

**3. Backend:** when the instance is **Running** → Connect → EC2 Instance Connect → Connect, then paste:

```bash
sudo dnf install -y nodejs
mkdir app && cd app
curl -o server.js https://raw.githubusercontent.com/vincentsakr/campusconnect-aws/main/backend/server.js
nohup node server.js > app.log 2>&1 &
```

Check `http://<EC2-PUBLIC-IP>:3000` in a browser: you should see `"status": "Backend Connected Successfully!"`.

**4. Frontend:**
- Open `frontend/index.html`, find `const API = 'http://YOUR-EC2-PUBLIC-IP:3000';` and put your EC2 public IP in it.
- S3 → Create bucket `eslsca-cloud-group1-2026` (must be globally unique) → **uncheck Block all public access** + tick the acknowledgment → Create.
- Upload `index.html`.
- Properties → Static website hosting → Enable, index document `index.html`.
- Permissions → Bucket policy:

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

**5. Verify:** Properties → Static website hosting → open the **Bucket website endpoint** (must be `http://`, not `https://`). The header pill should say *EC2 backend online*; open **Cloud check → Test Backend Connection** to show the live JSON.

Screenshots for slide 4: bucket policy, running instance, security group inbound rules, live app.

## If something breaks (brief, part 3)

- **Button shows Error / site can't reach EC2:** URL switched to `https://`, or port 3000 is closed in the security group.
- **403 on the S3 URL:** public access still blocked, or the policy ARN is missing `/*`.
- **Port 3000 blocked on campus Wi-Fi:** use a hotspot.
- **After stopping/starting EC2:** the public IP changes and the server stops. Reconnect, run `cd app && nohup node server.js > app.log 2>&1 &`, update the IP in `index.html`, re-upload to S3.

The Admin tab has no login, so use fake student data in demos. **Terminate the instance after grading** (free-tier rule).

## Run locally

```bash
node backend/server.js          # API on http://localhost:3000
```
Set `API` in `frontend/index.html` to `http://localhost:3000` and open the file over a local server, e.g. `python -m http.server 8080` inside `frontend/`.
