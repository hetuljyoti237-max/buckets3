# NEXUS AI — Enterprise Cloud Intelligence Platform

A static, production-ready enterprise web interface built strictly with **HTML5**, **CSS3**, **Vanilla JavaScript**, **Chart.js (CDN)**, and **Lucide Icons (CDN)**. All metrics and telemetry are simulated locally in the browser for demonstration purposes.

## Folder Structure (Static Deployment Root)

```text
nexus-ai/
├── index.html
├── style.css
├── script.js
└── assets/
    └── images/
        ├── hero-cloud-mesh.jpg
        └── avatar-architect.jpg
```

All asset, stylesheet, and script references use relative paths (`./style.css`, `./script.js`, `./assets/images/...`) with zero build steps or backend dependencies.

## Run Locally

### Option 1: Direct File Open
Open `index.html` directly in Chrome, Edge, Firefox, or Safari.

### Option 2: Local Static HTTP Server
Using Python 3:
```bash
python3 -m http.server 8080
```
Then visit `http://localhost:8080`.

Using Node.js:
```bash
npx serve .
```

## Deploy to AWS S3 Static Website Hosting

1. **Create an S3 Bucket**
   - Open the AWS S3 Console and create a bucket (for example, `nexus-ai-enterprise-portal`).
   - Disable *Block all public access* if hosting directly via the S3 website endpoint (or keep it blocked and serve via Amazon CloudFront with Origin Access Control).

2. **Enable Static Website Hosting**
   - Go to **Properties → Static website hosting → Edit → Enable**.
   - Set **Index document** to `index.html`.
   - Save changes.

3. **Upload Static Files**
   Upload `index.html`, `style.css`, `script.js`, and the `assets/` folder to the bucket root, or sync via AWS CLI:
   ```bash
   aws s3 sync . s3://nexus-ai-enterprise-portal \
     --exclude "*" \
     --include "index.html" \
     --include "style.css" \
     --include "script.js" \
     --include "assets/*"
   ```

4. **Configure Bucket Policy (for direct S3 endpoint access)**
   Under **Permissions → Bucket policy**, allow public `s3:GetObject`:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::nexus-ai-enterprise-portal/*"
       }
     ]
   }
   ```

5. **Access Your Site**
   Open the **Bucket website endpoint** URL shown under **Properties → Static website hosting**.
