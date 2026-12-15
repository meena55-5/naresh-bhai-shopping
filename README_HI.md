# Naresh Bhai Shopping — शुरुआती MVP

यह React + Firebase आधारित multi-vendor marketplace का शुरुआती प्रोजेक्ट है। इसमें Customer registration/login, product catalogue, search/category filter, cart, COD order creation और admin product/order dashboard का आधार दिया गया है।

## 1) पहले क्या चाहिए
- Google account
- Firebase account: https://console.firebase.google.com/
- GitHub account (या CodeSandbox)
- कंप्यूटर पर Node.js (यदि कंप्यूटर नहीं है तो CodeSandbox में ZIP import कर सकते हैं)

## 2) Firebase सेटअप
1. Firebase Console में नया project बनाएं: `Naresh-Bhai-Shopping`.
2. Authentication > Sign-in method में Email/Password enable करें.
3. Firestore Database बनाएं.
4. Project settings > Your apps > Web app से Firebase config लें.
5. प्रोजेक्ट की root directory में `.env.example` की कॉपी बनाकर उसका नाम `.env` करें और अपनी Firebase values भरें.
6. Firestore > Rules में `firestore.rules` का नियम paste करें.
7. Firebase Authentication में अपना पहला user register करें. Authentication में उस user का UID copy करें.
8. `firestore.rules` में `REPLACE_WITH_ADMIN_UID` की जगह अपना UID डालें और rules Publish करें.
9. Firestore में `users` collection बनाएं; document ID अपना UID रखें और fields जोड़ें: `name` (string), `email` (string), `role` (string = `admin`). इससे Admin panel access मिलेगा.

## 3) चलाने का तरीका
```bash
npm install
npm run dev
```
Production build:
```bash
npm run build
```

## 4) अभी क्या काम करता है
- Firebase configured न होने पर sample products के साथ preview
- Email/password customer registration और login
- Firestore से active products पढ़ना
- Cart और quantity update
- Cash-on-delivery order record
- Admin द्वारा product add करना और orders देखना

## 5) अगला विकास चरण
यह starter अभी पूर्ण Amazon clone नहीं है। Production से पहले seller onboarding/KYC, seller-specific product management, secure inventory decrement, payment gateway server/webhook, shipping integration, refund/cancellation, tax invoices, WhatsApp Business API, image upload, audit logs, role-based security tests और PWA/Play Store packaging जोड़ना आवश्यक है। Profit reports के लिए वास्तविक लागत/commission/shipping/return data भी चाहिए।

## सुरक्षा नोट
Admin UID rules में hardcode किया गया है ताकि शुरुआती सेटअप सरल रहे। Admin UID किसी के साथ साझा न करें। Production में Firebase custom claims और trusted Cloud Functions से roles/financial operations लागू करें। Client-side totals पर भरोसा करके payment capture न करें।


## 6) GitHub Pages पर मोबाइल से Free Hosting
1. GitHub में नया **Public** repository बनाएं और नाम बिल्कुल `naresh-bhai-shopping` रखें.
2. ZIP को फोन में Extract करें. GitHub वेबसाइट खोलकर repository में **Add file > Upload files** से प्रोजेक्ट की सभी फाइलें और `.github` hidden folder सहित upload करें. अगर मोबाइल ब्राउज़र hidden folders नहीं दिखाता, तो GitHub mobile app/ब्राउज़र में Desktop site आजमाएं.
3. Repository > Settings > Pages में **Build and deployment: GitHub Actions** चुनें.
4. Repository > Settings > Secrets and variables > Actions में Firebase config की छह values को `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` नाम से secrets के रूप में जोड़ें.
5. Actions टैब में workflow पूरा होने पर वेबसाइट `https://YOUR-GITHUB-USERNAME.github.io/naresh-bhai-shopping/` पर खुलेगी.

ध्यान दें: GitHub Pages static frontend host करता है. Firestore, Auth और Storage Firebase पर चलते हैं. इस शुरुआती build में seller marketplace workflows, payment capture, stock reservation, franchise accounting और WhatsApp API अभी implement नहीं हैं. इन्हें अलग-अलग सुरक्षित चरणों में जोड़ना होगा.
