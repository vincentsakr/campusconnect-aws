# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
ESLSCA University students who want to see what's on around campus and save a seat at an event: browsing on a laptop between classes or on a phone. Secondary audience: the course instructor and classmates evaluating the group project live in class.

## Product Purpose
CampusConnect is the events site for ESLSCA students: browse upcoming university events and register with name, email and student ID in a few seconds. Success: a student finds an event, understands when/where/what it is, and registers without friction. For the class, it must read as a real, published product, not a lab exercise.

## Positioning
One place for every ESLSCA campus event with live seat availability, and registration that takes one short form (name, email, student ID). No account needed.

## Operating Context
- ESLSCA AWS Cloud Group Project (Group 1). 2-tier architecture fixed by the brief: static frontend on Amazon S3 (single `index.html`), Node.js API on EC2 port 3000 returning JSON.
- Shown live in class: the instructor opens the S3 URL over http:// and clicks **Test Backend Connection** to see live JSON from EC2. That check must stay reachable, but it is not part of the student-facing navigation.

## Capabilities and Constraints
- API: `GET /` (health JSON), `GET /events`, `POST /register` `{eventId, name, email, studentId}`, `GET /registrations`, `POST /events`.
- Data is in memory on EC2 and resets on restart; seat counts are live.
- Single static HTML file, no build step, no external CDNs required at runtime. Must work over plain http://.
- The public site has no admin area (removed by decision); registrations are viewed via the API or the console.

## Brand Commitments
- Name: **CampusConnect**. Earlier navy/AWS-orange deck styling is explicitly *not* binding: the user asked for a fresh, professional identity that keeps the name.

## Evidence on Hand
- Sample events are synthetic demo content authored for the project (fictional company). No real testimonials, partners, user counts or statistics exist; none may be invented.

## Product Principles
1. Finding and registering for an event is the whole job: never more than one short form away.
2. Live data is the proof: seat counts and availability come from the server, shown plainly.
3. Looks like a shipped product, not a cloud demo: infrastructure talk stays out of the main experience.
4. Honest content: synthetic events are fine, invented claims are not.
