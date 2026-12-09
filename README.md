# Inbox Radar

**Your inbox, sorted into what needs you.** A free Gmail dashboard that shows which emails need your reply, which ones you are waiting on, and what is just for your information. Urgent items come first.

👉 **[See the live demo](https://lenacsss.github.io/inbox-radar/)** (made up emails)

![Inbox Radar](https://img.shields.io/badge/Gmail-Google%20Apps%20Script-e6567f) ![License: MIT](https://img.shields.io/badge/license-MIT-8e2747)

## What it does

Every hour (or when you click *Scan*), Inbox Radar looks at your inbox from the last 14 days and puts each conversation in one of three columns:

| Column | When |
|---|---|
| **Needs your reply** | Sent to you and asks you something, or you starred it |
| **Waiting on others** | You sent the last message and nobody answered for 3 days |
| **Just so you know** | Newsletters, emails where you are in cc, emails without a question |

It marks something **urgent** when it says *urgent, today, asap, deadline* (also in Spanish and Dutch), or when a question has been waiting for you for 2 days or more. It also tells you where to start today.

## Private by design

It runs inside **your own Google account** with Google Apps Script. Your emails are never sent to a server, an AI service or anyone else. You can read every line of the code in this repository.

## Install it (about 10 minutes, no coding)

1. Create a new **Google Sheet** and name it *Inbox Radar*.
2. Click **Extensions, Apps Script**.
3. Replace the code in `Code.gs` with the [Code.gs](Code.gs) from this repository.
4. Click **+, Script** and name it `Classify`. Paste [Classify.gs](Classify.gs).
5. Click **+, HTML** and name it `Dashboard`. Paste [Dashboard.html](Dashboard.html).
6. Save, go back to your Sheet and reload it. A new **Inbox Radar** menu appears.
7. Click **Inbox Radar, Scan my inbox now**. Google asks for permission the first time: choose your account, then *Advanced, Go to Inbox Radar*. This is normal for your own scripts.
8. Click **Inbox Radar, Open dashboard**. Done. 🎉

Want it to update by itself? Click **Inbox Radar, Scan automatically every hour**.

Want it as its own page? In Apps Script click **Deploy, New deployment, Web app**, set *Who has access* to **Only myself**, and bookmark the link.

## Make it yours

All the rules are at the top of [Classify.gs](Classify.gs):

* `waitDays`: after how many days your unanswered emails show up in *Waiting*
* `lateDays`: after how many days a question to you becomes urgent
* `urgent` and `ask`: the words it looks for. Add your own language.

Run the tests with `node test/classify.test.js`.

## Roadmap

* Outlook version with Power Automate
* Weekly email with your follow ups

Made by [Elena Cortés](https://lenacsss.github.io). MIT licence.

---

*Designed by Elena Cortés, built with AI assistance.*
