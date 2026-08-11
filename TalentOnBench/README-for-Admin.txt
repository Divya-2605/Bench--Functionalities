=====================================================================
  PROFILE SUMMARY  -  Admin Guide  (nothing to install)
=====================================================================

THE IDEA
--------
You feed your Excel into a small "page maker" tool. It creates one
finished web page of all the profiles. You put that page in OneDrive
and share ONE link with your colleagues. When the data changes, you
remake the page and replace the file - the same link shows new data.

No developer, no install. The page works fully offline (no internet /
CDN / GitHub needed to view it), so the firewall is not a problem.

WHAT'S IN THIS FOLDER
---------------------
  TalentOnBench.html            <- the tool you open (double-click)
  README-for-Admin.txt          <- this guide


=====================================================================
  PART A - ONE-TIME SETUP  (do this once)
=====================================================================
1. Build the page once  ->  follow PART B steps 1 to 4 below.
2. Open OneDrive in your browser  (https://prodaptcloud-my.sharepoint.com).
3. Click  Upload -> Files  and pick the  index.html  you just built.
4. Next to the file click  ...  -> Share.
5. Set it to  "People in Prodapt with the link can view".
6. Click  Copy link  and send that ONE link to your 5-6 colleagues.
   (You never have to resend the link again.)


=====================================================================
  PART B - EVERY TIME YOU HAVE A NEW EXCEL  (about 1 minute)
=====================================================================
1. (Tidy first) In your Downloads folder, delete any old  index.html
   so there is no  index(1).html  mix-up.

2. Double-click  TalentOnBench.html   (opens in your browser).
       - The heading should say "Talents on Bench Generator".

3. Click  "1 - Upload Excel"  and choose your latest sheet.
       - A preview of the profile cards appears.

4. Click  "2 - Build shareable page".
       - A file named  index.html  downloads (into Downloads).
       - CHECK: double-click it. It must say "Talents on Bench" at the
         top and show the cards. (If it says "Upload your sheet",
         that's the wrong file - rebuild.)

5. Go to OneDrive -> Upload the new  index.html  ->  choose REPLACE.

6. Done. The SAME link now shows the latest profiles to everyone.


=====================================================================
  WHAT YOUR COLLEAGUES DO
=====================================================================
- They click the link you sent.
- The page opens (it may download first, then open - that is normal).
- They see all profiles as cards, can search, and can download images
  or a PDF (the "Download PDF" button opens the browser's print
  dialog - they choose "Save as PDF" as the printer).
- They install nothing and never touch Excel - just the link.


=====================================================================
  THINGS TO REMEMBER
=====================================================================
- SHARE the finished  index.html  only.
  KEEP  TalentOnBench.html  for yourself - it is your tool,
  not for colleagues.
- When updating, always choose REPLACE in OneDrive so the link stays
  the same.

YOUR EXCEL COLUMNS
------------------
First row = headers. A "Name" column is required. Also recognised:
Role with Experience, Contact details (Email/Location/Phone),
Key Skills & Expertise, and optionally Recent Project.
=====================================================================
