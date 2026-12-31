# Tarangini Packaging filing intelligence
FileSure take-home. **The company and every figure are fictional sample data.**

Features: overview, financial charts, timeline, anomaly detection, searchable filing explorer.
Stack: React, Vite, JavaScript, Recharts, plain CSS.

## Run (Windows, VS Code)
1. Install Node.js 22 LTS (nodejs.org).
2. Unzip, then in VS Code: File > Open Folder > the `filesure-dashboard` folder (the one with package.json).
3. Terminal > New Terminal, then:

       npm install
       npm test
       npm run dev

Open the address shown (usually http://localhost:5173). Stop with Ctrl+C.
If PowerShell blocks npm, use a Command Prompt terminal.

## Build
    npm run build
    npm run preview

## Publish
Create an empty public repository on GitHub, then (with Git installed):

    git init
    git add .
    git commit -m "FileSure filing dashboard"
    git branch -M main
    git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
    git push -u origin main

On vercel.com: Add New > Project > import the repository > framework Vite (build `npm run build`, output `dist`) > Deploy.
Check the live link in a private window.

## AI conversation export
Copy the whole conversation into `AI_CONVERSATION.md`, keeping prompts and replies in order.

## Demo video (about 5 minutes, screen and camera; Loom or OBS)
1. 0:00 Introduce yourself; say the data is fictional.
2. 0:30 Overview: latest figures, directors, milestones.
3. 1:15 Performance: the missing FY21 gap, revised-figures toggle, FY24 outlier.
4. 2:15 Timeline: allotment, loan, director change.
5. 2:45 Anomalies: open with "these are not proof of fraud"; explain loan dates and duplicate S1081.
6. 3:45 Explorer: search S1081, filter Loans, open raw JSON.
7. 4:30 Architecture (`data.js`, pages, tests), then what you checked yourself and what you would improve.
