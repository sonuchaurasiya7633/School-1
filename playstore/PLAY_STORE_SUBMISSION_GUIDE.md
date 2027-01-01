# Google Play Store Publishing Kit — Success Point School (TWA / PWA)

Everything technical, legal, and visual required to publish **Success Point School** on the Google Play Store is already integrated into your website and ready in this repository.

---

## 1. Ready Live URLs (Copy-Paste into Google Play Console)

| Play Console Field | Live URL to Paste |
| --- | --- |
| **Website / Store Listing URL** | `https://www.successpointschool.online` |
| **Privacy Policy URL** *(Mandatory)* | `https://www.successpointschool.online/privacy-policy` |
| **Delete Account URL** *(Mandatory in Data Safety)* | `https://www.successpointschool.online/account-deletion` |
| **Terms of Service URL** | `https://www.successpointschool.online/terms` |
| **Support / Contact URL** | `https://www.successpointschool.online/contact` |
| **Web App Manifest URL** | `https://www.successpointschool.online/manifest.webmanifest` |
| **Digital Asset Links URL** | `https://www.successpointschool.online/.well-known/assetlinks.json` |

---

## 2. Ready Store Graphics (Located in `public/playstore/`)

Upload these exact files directly into **Google Play Console → Grow → Store presence → Main store listing**:

- **App Icon (512 × 512 PNG):** `public/playstore/app-icon-512x512.png`
- **Feature Graphic (1024 × 500 PNG):** `public/playstore/feature-graphic-1024x500.png`
- **Phone Screenshots (Portrait):**
  - `public/playstore/screenshot-mobile-1.png`
  - `public/playstore/screenshot-mobile-2.png`
  - *(Recommended: Also take 2–3 real screenshots from your phone logged into Student Dashboard & Teacher Dashboard and upload them together!)*

---

## 3. Ready Store Listing Copy (Copy-Paste)

### App Name (Max 30 characters)
`Success Point School`

### Short Description (Max 80 characters)
`Official Success Point School App for Students, Parents & Teachers.`

### Full Description (Max 4000 characters)
```text
Welcome to the official Success Point School mobile app — your complete digital campus for Students, Parents, and Teachers.

Stay connected with daily school activities, academic progress, and official announcements anytime, anywhere.

FOR STUDENTS & PARENTS:
• Daily Attendance Calendar: Track Present, Absent, Late, and Holiday records along with subject-wise and monthly attendance percentages.
• Homework & Assignments: View daily teacher-assigned homework, subjects, and due dates in one organized feed.
• Recorded Video Lectures: Watch classroom lessons and revision videos uploaded by school faculty.
• Exams & Marksheets: Check exam schedules, view published subject-wise marks, percentages, grades, and download/print report cards.
• Class Timetable: Access the official weekly class schedule (Sunday to Friday working days, Saturday OFF).
• Fee Receipts & Notices: View payment records, fee receipts, academic calendar, and official school circulars.

FOR TEACHERS & FACULTY:
• Fast Attendance Marking: Mark daily class-wise attendance (Present, Absent, Late) in seconds.
• Homework & Video Lectures: Assign class homework and upload educational video lessons.
• Exam Marks Entry: Enter and submit student examination marks cleanly for administration review.
• Teaching Schedule & Notices: Check daily assigned periods, classes, and staff circulars.

SAFE & SECURE:
• 100% Ad-Free educational platform.
• Accounts are issued and verified exclusively by Success Point School Administration.
• Protected with HTTPS encryption and strict role-based data isolation.

Need help or admission information? Visit https://www.successpointschool.online/contact
```

### App Category & Tags
- **App or game:** App
- **Free or paid:** Free
- **Category:** Education
- **Tags:** School, Education, Learning

---

## 4. How to Generate the `.aab` File (Android App Bundle)

### Option A: PWABuilder (Easiest — 5 Minutes, No Coding Needed)
1. Open **[https://www.pwabuilder.com/](https://www.pwabuilder.com/)**.
2. Enter: `https://www.successpointschool.online` and click **Start**.
3. Click **Package for Stores** → Select **Android (Google Play)**.
4. Verify these settings:
   - **Package ID:** `online.successpointschool.twa`
   - **App Name:** `Success Point School`
   - **Launcher Name:** `Success Point`
   - **Host:** `www.successpointschool.online`
   - **Start URL:** `/`
   - **Theme Color:** `#214F39`
   - **Background Color:** `#0F172A`
   - **Signing Key:** Choose **New** (download and save the `.keystore` file & passwords safely in Google Drive — NEVER lose them!).
5. Click **Download Package**. Inside the ZIP you will get:
   - `app-release-bundle.aab` → Upload this to Google Play Console!
   - `assetlinks.json` → Contains your SHA-256 fingerprint.

### Option B: Google Bubblewrap CLI (Command Line)
1. Install Node.js & Bubblewrap:
   ```bash
   npm install -g @bubblewrap/cli
   ```
2. Build inside `playstore/`:
   ```bash
   cd playstore
   bubblewrap build
   ```
3. Upload the generated `app-release-bundle.aab` to Google Play Console.

---

## 5. CRITICAL STEP: Remove Browser Address Bar Inside App (`assetlinks.json`)

After you upload your `.aab` to Google Play Console:
1. Go to **Google Play Console → Test and release → Setup → App signing**.
2. Copy the **SHA-256 certificate fingerprint** (looks like `AA:BB:CC:...`).
3. Open `public/.well-known/assetlinks.json` in this project and replace `"REPLACE_WITH_YOUR_PLAY_CONSOLE_APP_SIGNING_SHA256_FINGERPRINT"` with your copied SHA-256 fingerprint.
4. Commit and push to GitHub so `https://www.successpointschool.online/.well-known/assetlinks.json` updates live!
5. Verify it works by opening `https://www.successpointschool.online/.well-known/assetlinks.json` in a browser (must return JSON with your exact SHA-256).

---

## 6. Google Play Console Compliance Forms (Exact Accurate Answers)

### App Access (Test Credentials for Google Reviewer)
- Select: **"All or some functionality in my app is restricted"**
- Click **Add instructions**:
  - Name: `Demo Student Portal Access`
  - Create one demo Student account in your Admin Panel (e.g., `STD_DEMO` / strong password) and provide it to Google's reviewer so they can log into `/login` and inspect the Student Dashboard without rejection.

### Ads
- **Does your app contain ads?** → **No, my app does not contain ads.**

### Data Safety Form
- **Does your app collect or share any of the required user data types?** → **Yes**
- **Is all of the user data collected by your app encrypted in transit?** → **Yes** (HTTPS/TLS)
- **Do you provide a way for users to request that their data is deleted?** → **Yes**
  - Paste **Delete account URL:** `https://www.successpointschool.online/account-deletion`
- **Data Types Collected (all strictly for App Functionality / Account Management — NOT shared with third parties):**
  - Personal info: Name, Email address, User IDs, Phone number
  - Photos and videos: Profile picture (optional upload via Cloudinary)
- **Data Shared:** None (No third-party ads or data brokers).

### Target Audience & Content
- **Target Age Group:** Select **13–15, 16–17, 18 and over** (or if targeting younger students under 13, note that accounts are parent/school-administered and follow Google Play Families Policy — **zero ads**, **zero social chat**, **zero external purchase links**).
- **Content Rating (IARC):** Fill questionnaire (No violence, No gambling, No user-to-user public chat, No ads) → Receives **Everyone / Rated for 3+**.
