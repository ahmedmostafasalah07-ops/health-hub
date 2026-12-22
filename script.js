const SUPABASE_URL = "https://uzjobtodofcwdrybykuy.supabase.co";
const SUPABASE_KEY = "sb_publishable_rY5kXxNWYKRywqaS50HTSA_VPkrKek_";

// EmailJS settings (paste your 3 keys for Welcome Emails & Primary Admin Approval Emails):
const EMAILJS_PUBLIC_KEY = "";
const EMAILJS_SERVICE_ID = "";
const EMAILJS_TEMPLATE_ID = "";

// Keep users logged in across refreshes/reopens until they manually click Log out:
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
        storage: window.localStorage,
        storageKey: "healthhub-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
    }
});

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const liveChannelId = "ch_" + Math.random().toString(36).slice(2) + "_" + Date.now();

let currentUser = null;
let currentProfile = null;
let activeViewRole = null;
let actingAsId = null;
let myPatient = null;
let myDoctor = null;

let patients = [];
let doctors = [];
let appointments = [];
let availability = [];
let locations = [];
let csContacts = [];
let notifications = [];
let adminRequests = [];
let patientPackages = [];
let patientProgressLogs = [];
let pkgFilter = "Active";
let isDemoMode = false;
let tvClockTimer = null;
let activeDrPkgId = null;
let paymentSettings = {
    id: 1,
    instapay_handle: "healthhub@instapay",
    instapay_phone: "",
    vodafone_cash_number: "01000000000",
    fawry_merchant_code: "78842",
    visa_note: "Visa / Mastercard checkout. Only the last 4 digits are saved for verification.",
    currency: "EGP"
};
let clinicSettings = {
    id: 1,
    clinic_name: "Health Hub",
    clinic_tagline: "Modern Clinic Management & Patient Care",
    clinic_logo: "",
    brand_color: "#15A9B5",
    clinic_phone: "",
    clinic_address: ""
};
let directoryAvatars = {};
let pendingBrandingLogo = null;
let viewingReceiptAppt = null;
let selectedPayMethod = "Visa";
let selectedPayPlan = "Full";
let selectedRemainingMode = "Cash";
let generatedFawryCode = "";
let payingBalanceAppt = null;
let recordingPayAppt = null;
let payTxFilter = "All";
let doctorFilter = "All";
let patientSearchQuery = "";
let doctorSearchQuery = "";

let signupRole = "patient";
let setupRole = "patient";
let isSigningUp = false;
let selectedBookingLocationId = "";
let selectedBookingDate = "";
let selectedBookingTime = "";
let userCoords = null;

let realtimeChannel = null;
let syncInterval = null;
let syncTimer = null;
let isLoadingData = false;
let pendingReload = false;
let lastDataHash = "";
let lastSlotsKey = "";
let pendingAuthDeniedMsg = "";
let pendingWatchChannel = null;

/* ---------------- MULTI-LANGUAGE ENGINE (EN PRIMARY + AR SECONDARY + ADD/REMOVE) ---------------- */

const AVAILABLE_LANGUAGES = [
    { code: "en", name: "English", native: "English", short: "EN", dir: "ltr", isPrimary: true },
    { code: "ar", name: "Arabic", native: "العربية", short: "عربي", dir: "rtl" },
    { code: "fr", name: "French", native: "Français", short: "FR", dir: "ltr" },
    { code: "es", name: "Spanish", native: "Español", short: "ES", dir: "ltr" }
];

const I18N = {
    en: {
        logIn: "Log in", createAccount: "Create account", welcomeBack: "Welcome back! Sign in to open your portal.",
        dontHaveAccount: "Don't have an account?", alreadyHaveAccount: "Already have an account?",
        email: "Email", password: "Password", passwordMin6: "Password (min 6 characters)", show: "Show", hide: "Hide",
        chooseRole: "Choose your role to create your account:", rolePatient: "Patient", roleDoctor: "Doctor", roleAdmin: "Admin",
        primaryAdmin: "Primary Admin", fullName: "Full Name", age: "Age", weightKg: "Weight (Kg)",
        heightCm: "Height (cm)", heightCmPlaceholder: "Height (cm) e.g. 175",
        autoPatientIdHint: "Your Patient ID (e.g. P1) is created automatically.",
        specialty: "Specialty", specialtyEx: "Specialty (e.g. Cardiology)",
        doctorAccessCode: "Doctor Access Code", adminAccessCode: "Admin Access Code",
        adminApprovalHint: "New Admin accounts require approval from the Primary Admin.",
        completeProfile: "Complete Your Profile", selectRoleFinish: "Select your role to finish setting up your account:",
        saveContinue: "Save & Continue", waitingApproval: "Waiting for Primary Admin Approval",
        waitingApprovalMsg: "Your Admin request has been sent to the Primary Admin. Once they approve it, click Check Approval Status to enter.",
        adminDeniedMsg: "Your Admin access request was denied by the Primary Admin.",
        checkApproval: "Check Approval Status", logOut: "Log out",
        close: "Close", cancel: "Cancel", saveChanges: "Save Changes", editProfileBtn: "✎ Edit Profile",
        accountProfile: "Account & Profile", overviewTab: "👤 Overview", profileDetails: "Profile Details",
        switchPortalView: "Switch Portal View (Admin)", switchView: "Switch View",
        basicInfo: "Basic Information", enterFullName: "Enter your full name",
        emailLogin: "Email (login)", accountRole: "Account Role",
        healthVitals: "Health Vitals", ageYrs: "Age (yrs)", profDetails: "Professional Details",
        languagesTitle: "Languages", languagesHint: "Manage your enabled languages. Click any language chip to switch immediately.",
        addLanguageBtn: "+ Add Language", allLanguagesAdded: "All available languages added",
        manageLanguages: "⚙ Manage Languages", primaryTag: "Primary",
        navMyHealth: "My Health", navAppointments: "Appointments", navDashboard: "Dashboard",
        navMyAppts: "My Appointments", navMyPatients: "My Patients", navMyAvail: "My Availability",
        navPatients: "Patients", navDoctors: "Doctors", navLocations: "Locations", navAdminApprovals: "Admin Approvals",
        myHealthProfile: "My Health Profile", bookAppointmentBtn: "📅 Book Appointment",
        bmiMeterTitle: "BMI Health Meter", bmiUnder: "Underweight", bmiNormal: "Normal", bmiOver: "Overweight", bmiObese: "Obese",
        nextUpcomingVisit: "📅 Next Upcoming Visit", seeAll: "See All", latestDoctorReport: "🩺 Latest Doctor's Report",
        ourClinicBranches: "📍 Our Clinic Branches", bookNearestClinic: "Book at Nearest Clinic",
        dailyWellnessGuide: "✨ Daily Wellness Guide", bookAnAppointment: "Book an Appointment",
        bookAnAppointmentSub: "Choose your nearest clinic location, then pick a doctor, day, and time.",
        step1Location: "1. Choose Nearest Clinic Location", showDistanceBtn: "📍 Show Distance From Me",
        dontKnowLocationBtn: "🗺️ Don't know this location? Open in Google Maps",
        step2Doctor: "2. Choose Doctor", step3Day: "3. Choose Available Day", step4Time: "4. Choose Available Time",
        reasonOptional: "Reason (optional)", reasonCheckup: "General Checkup", reasonFollowup: "Follow-up Visit",
        reasonSymptoms: "New Symptoms / Consultation", reasonLab: "Lab / Test Results",
        reasonRefill: "Prescription Refill", reasonVaccine: "Vaccination", reasonOther: "Other (write custom)",
        writeReasonPlaceholder: "Write your reason (optional)", bookAppointmentAction: "Book appointment",
        myApptsReports: "My Appointments & Doctor Reports",
        doctorDashboard: "Doctor Dashboard", manageScheduleBtn: "🕒 Manage Schedule",
        apptProgress: "📊 Appointment Progress", nextUpcomingPatient: "📅 Next Upcoming Patient",
        upcomingQueue: "📝 Upcoming Queue", myPatients: "My Patients",
        myWeeklySchedule: "📍 My Weekly Clinic Schedule", editHoursLocations: "Edit Hours & Locations",
        quickPracticeGuide: "✨ Quick Practice Guide", myAppointments: "My Appointments",
        filterAll: "All", statusScheduled: "Scheduled", statusCompleted: "Completed",
        myPatientsSub: "Click the ⋯ menu to view a patient's complete vitals, BMI, and appointment history.",
        myAvailHoursTitle: "My Available Hours & Locations",
        myAvailHoursSub: "Choose which clinic location you will be at, which day, and what hours patients can book with you.",
        saveDayHours: "Save Day Hours", updateDayHours: "Update Day Hours", cancelEdit: "Cancel Edit",
        adminPatientsTitle: "Patients (Admin)", adminPatientsSub: "Manage patients. Click ⋯ next to any patient for Health Report, Edit, or Delete.",
        addPatientBtn: "+ Add Patient", adminDoctorsTitle: "Doctors (Admin)",
        adminDoctorsSub: "Manage doctors and their clinic locations & hours via the ⋯ menu.",
        addDoctorBtn: "+ Add Doctor", adminApptsTitle: "Appointments (Admin)",
        adminApptsSub: "Book, complete, edit, or delete appointments across all clinic locations.",
        bookApptPlusBtn: "+ Book Appointment", adminLocsTitle: "Clinic Locations (Admin)",
        adminLocsSub: "Add as many branches as you want using your device GPS or by searching any location.",
        addCurrentLocBtn: "📍 Add Current Location", searchAddLocBtn: "🔍 Search / Add Location",
        adminApprovalsTitle: "Admin Approvals (Primary Admin Only)",
        adminApprovalsSub: "Approve or deny Admin account requests via the ⋯ menu. Only the Primary Admin can see this section.",
        patientId: "Patient ID", patientName: "Patient Name",
        colId: "ID", colName: "Name", colAge: "Age", colWeight: "Weight", colHeight: "Height",
        colBmi: "BMI", colCategory: "Category", colDate: "Date", colTime: "Time", colLocation: "Location",
        colDoctor: "Doctor", colSpecialty: "Specialty", colReason: "Reason", colStatus: "Status",
        colDoctorReport: "Doctor's Report", colPatient: "Patient", colVitals: "Vitals",
        colReport: "Report", colNotes: "Notes", colDay: "Day", colStart: "Start Time",
        colEnd: "End Time", colSlot: "Slot Length", colSchedule: "Schedule & Locations",
        colBranchName: "Branch Name", colAddress: "Address", colCoords: "Coordinates",
        colMaps: "Google Maps", colEmail: "Email", colRequested: "Requested",
        day0: "Sunday", day1: "Monday", day2: "Tuesday", day3: "Wednesday", day4: "Thursday", day5: "Friday", day6: "Saturday",
        every15: "Every 15 min", every20: "Every 20 min", every30: "Every 30 min", every45: "Every 45 min", every60: "Every 60 min",
        goodMorning: "Good morning", goodAfternoon: "Good afternoon", goodEvening: "Good evening",
        welcomeWord: "Welcome,", unitCm: "cm", unitKg: "Kg", unitYrs: "yrs",
        errHeightCm: "Height must be between 40 and 250 cm.",
        liveBmiLabel: "Live BMI Preview:", liveBmiInvalid: "Enter valid weight & height (cm)",
        openInMaps: "🗺️ Open in Google Maps", openInMapsShort: "🗺️ Open Google Maps ↗",
        healthyWeightRange: "Healthy weight range for your height",
        completedPct: "% Completed",
        themeModeLabel: "Appearance Mode", darkMode: "🌙 Dark", lightMode: "☀️ Light",
        themeColorLabel: "Theme Color", customColorLabel: "Custom Color",
        appearanceTitle: "Appearance & Theme",
        navCustomerService: "Customer Service",
        customerServiceTitle: "📞 Customer Service",
        customerServiceSub: "Need help with appointments, clinic directions, or your account? Reach our support team directly.",
        addNumberBtn: "+ Add Number",
        addCsNumberTitle: "Add Customer Service Number",
        editCsNumberTitle: "Edit Customer Service Number",
        csLabelField: "Department / Label",
        csLabelPlaceholder: "e.g. Main Reception, Emergency, WhatsApp Support",
        csPhoneField: "Phone Number",
        csPhonePlaceholder: "e.g. +20 100 123 4567",
        csNotesField: "Working Hours / Notes (optional)",
        csNotesPlaceholder: "e.g. Available 24/7 or Sat–Thu 9 AM – 10 PM",
        saveNumberBtn: "Save Number",
        callNow: "📞 Call",
        whatsappBtn: "💬 WhatsApp",
        copyNumber: "📋 Copy",
        copiedLabel: "✓ Copied",
        noCsNumbers: "No customer service numbers added yet.",
        installAppBtn: "📲 Install App",
        installBannerTitle: "Install Health Hub App",
        installBannerSub: "Open full-screen right from your home screen",
        installNow: "Install",
        iosInstallTitle: "📲 Install Health Hub on iPhone",
        iosStep1: "Open this site in Safari (or tap the Share button ↑ at the bottom of your browser).",
        iosStep2: "Scroll down and tap Add to Home Screen.",
        iosStep3: "Tap Add — the Health Hub icon will appear on your Home Screen and open full-screen like a native app!",
        gotIt: "Got it",
        offlineModeMsg: "📡 Offline Mode — showing saved data",
        offlinePendingMsg: "pending sync",
        backOnlineSynced: "✅ Back online — all data synced!",
        savedOfflineMsg: "Saved offline — will sync automatically when back online!",
        passwordRulePlaceholder: "Password (A-Z, a-z, 0-9, symbol)",
        errStrongPassword: "Password must be 8+ characters using A–Z (uppercase & lowercase), a number (0–9), and a symbol (e.g. !@#$).",
        errPasswordChars: "Password can only use English letters (A–Z, a–z), numbers (0–9), and symbols (no spaces).",
        searchPatientsPlaceholder: "Search patients by ID (e.g. P1), name, or phone...",
        colPhone: "Phone",
        phonePlaceholder: "Phone Number (e.g. 010XXXXXXXX)",
        errPhoneRequired: "Please enter a valid phone number (8–15 digits).",
        searchDoctorsPlaceholder: "Search doctors by ID (e.g. D1), name, or specialty...",
        statusCancelled: "Cancelled",
        cancelApptAction: "❌ Cancel Appointment",
        notificationsTitle: "🔔 Notifications",
        markAllRead: "Mark all read",
        noNotifications: "No notifications yet.",
        colPermission: "Edit Access",
        canEditBadge: "Can Edit",
        viewOnlyBadge: "View Only",
        grantEditAction: "Grant Edit Access",
        revokeEditAction: "Revoke Edit Access",
        navPayments: "Payments",
        colFee: "Fee",
        colPayment: "Payment",
        colPayMethod: "Payment Method",
        colAmount: "Amount",
        colPayStatus: "Payment Status",
        colReference: "Reference",
        consultationFeeLabel: "Consultation Fee (EGP)",
        step6Payment: "6. Choose Payment Method",
        payVisaSub: "Debit / Credit Card",
        payInstaPaySub: "Instant Bank Transfer",
        payFawrySub: "Fawry Code / Outlet",
        payVodafoneSub: "Mobile Wallet",
        cardholderName: "Cardholder Name",
        cardNumber: "Card Number",
        cardExpiry: "Expiry (MM/YY)",
        sendToInstapay: "Send via InstaPay to:",
        instapayRefLabel: "Your InstaPay Address or Transaction Ref",
        fawryCodeLabel: "Your Fawry Reference Code:",
        fawryReceiptLabel: "Fawry Receipt Number (optional — if already paid)",
        sendToVodafone: "Transfer via Vodafone Cash to:",
        vodafoneRefLabel: "Your Vodafone Cash Number or Transfer Ref",
        copyBtn: "Copy",
        adminPaymentsTitle: "💳 Payments (Admin)",
        adminPaymentsSub: "Configure Visa, InstaPay, Fawry & Vodafone Cash receiving accounts and verify appointment payments.",
        clinicPayAccountsTitle: "🏦 Clinic Receiving Accounts",
        instapayHandleLabel: "InstaPay Address (IPA)",
        instapayPhoneLabel: "InstaPay Phone (optional)",
        vodafoneWalletLabel: "Vodafone Cash Wallet Number",
        fawryMerchantLabel: "Fawry Merchant Code",
        visaNoteLabel: "Visa Checkout Note",
        savePayAccountsBtn: "Save Payment Accounts",
        payTransactionsTitle: "Appointment Payments",
        payStatusPending: "Pending",
        payStatusDepositPaid: "Deposit Paid",
        payStatusPaid: "Paid",
        payStatusRefunded: "Refunded",
        markPaidAction: "✅ Mark Paid",
        markRefundedAction: "↩️ Mark Refunded",
        payFullOption: "💰 Pay Full Amount Online (100%)",
        payDepositOption: "💵 25% Deposit + Cash / Online After",
        totalFeeLabel: "Total Fee",
        payingNowLabel: "Paying Online Now",
        remainingBalanceLabel: "Remaining After Visit",
        paidAmountLabel: "Paid So Far",
        depositRemReminder: "Cash payments require a 25% online deposit before the appointment. Choose how you will pay the remaining 75% after your visit, then pick your online deposit method below:",
        remCashTitle: "Remaining 75% Cash",
        remCashSub: "Pay Cash at clinic after visit",
        remOnlineTitle: "Remaining 75% Online",
        remOnlineSub: "Visa / InstaPay / Fawry / VF Cash",
        onlineMethodLabel: "Select Online Payment Method",
        onlineDepositMethodLabel: "Pay 25% Deposit Online Now Via:",
        colPayPlan: "Plan",
        colAmountBreakdown: "Total / Paid / Due",
        confirmDepositAction: "💵 Confirm 25% Deposit",
        collectRemainingAction: "✅ Collect Remaining",
        payRemainingAction: "💳 Pay Remaining Balance",
        payRemainingTitle: "💳 Pay Remaining Balance",
        submitRemainingBtn: "Submit Remaining Payment",
        payCashTitle: "Cash",
        payCashSub: "Pay at Clinic after visit",
        payCashHeadline: "💵 Pay Cash at Clinic After Appointment",
        payCashExplain: "No online payment needed right now. After your visit, pay the consultation fee in cash at the clinic reception and the Admin will record the exact amount paid.",
        payStatusUnpaid: "Unpaid",
        recordPaymentAction: "💵 Record Payment",
        recordPaymentTitle: "💵 Record Patient Payment",
        didPatientPayLabel: "Payment Received?",
        patientPaidYes: "Yes — Patient Paid",
        patientPaidNo: "No — Mark as Unpaid (0 EGP)",
        amountPaidNowLabel: "Amount Paid Now (EGP)",
        paymentNoteLabel: "Receipt / Cash Note (optional)",
        savePaymentBtn: "Save Payment",
        cancelledRefundedBadge: "Cancelled · Refunded",
        cancelledRefundedSummary: "Cancelled — Money Refunded",
        orContinueWith: "Or continue with",
        continueWithGoogle: "Continue with Google",
        continueWithFacebook: "Continue with Facebook",
        orSignUpWith: "Or sign up with",
        signUpWithGoogle: "Sign up with Google",
        signUpWithFacebook: "Sign up with Facebook",
        profilePictureOptional: "Profile Picture (Optional)",
        choosePhotoBtn: "Choose Photo",
        uploadPhotoBtn: "Upload Photo",
        editPhotoBtn: "Edit Photo",
        removePhotoBtn: "Remove",
        editProfilePicTitle: "📷 Edit Profile Picture",
        avatarDragHint: "Drag the image to reposition, zoom in/out, or rotate.",
        zoomLabel: "Zoom",
        rotatePhotoBtn: "↻ Rotate 90°",
        resetPhotoBtn: "Reset",
        changePhotoBtn: "Change Photo",
        savePhotoBtn: "Apply Photo",
        useGooglePhotoBtn: "Use Google Photo",
        useFacebookPhotoBtn: "Use Facebook Photo",
        useSocialPhotoBtn: "Use Social Photo",
        errInvalidImage: "Please choose a valid image file (JPG, PNG, or WebP).",
        forgotPasswordLink: "Forgot password?",
        privacyTermsLink: "Privacy Policy & Terms",
        exportCsvBtn: "📊 Export Excel",
        chartMonthlyRevTitle: "📈 Monthly Collected Revenue",
        chartTopDoctorsTitle: "🩺 Bookings & Revenue by Doctor",
        chartPayMixTitle: "💳 Payment Status Breakdown",
        clinicBrandingTitle: "🎨 Clinic Branding (White-Label)",
        clinicBrandingSub: "Customize your clinic's name, logo, default brand color, and receipt details across the entire platform.",
        clinicLogoLabel: "Clinic Logo (Optional)",
        uploadLogoBtn: "Upload Logo",
        resetLogoBtn: "Reset Default Logo",
        clinicNameLabel: "Clinic Name",
        defaultBrandColorLabel: "Default Brand Color",
        clinicTaglineLabel: "Clinic Tagline (shown on printed receipts)",
        clinicPhoneLabel: "Clinic Main Phone (optional)",
        clinicAddressLabel: "Clinic Main Address (optional)",
        saveBrandingBtn: "Save Clinic Branding",
        diagnosisLabel: "Diagnosis (visible to patient & receipt)",
        prescriptionLabel: "Prescription / Rehab Plan (visible to patient & receipt)",
        followupDateLabel: "Recommended Follow-Up Date (optional)",
        visitReceiptTitle: "📄 Visit Summary & Receipt",
        printPdfBtn: "🖨️ Print / Save PDF",
        whatsappShareBtn: "💬 WhatsApp",
        forgotPasswordTitle: "🔐 Reset Your Password",
        forgotPasswordSub: "Enter your account email and we'll send you a secure link to choose a new password.",
        sendResetLinkBtn: "Send Reset Link",
        setNewPassTitle: "🔑 Set New Password",
        updatePasswordBtn: "Update Password",
        privacyTermsTitle: "🛡️ Privacy Policy & Terms",
        navBranding: "Branding",
        viewReceiptAction: "📄 Receipt & Rx",
        waConfirmAction: "💬 WhatsApp Confirmation",
        waReminderAction: "⏰ WhatsApp Reminder",
        waBalanceAction: "💳 WhatsApp Balance Notice",
        profilePictureRequired: "Profile Picture",
        errProfilePicRequired: "Please upload a profile picture (required for email accounts).",
        socialAvatarPromptTitle: "Use Your Social Profile Picture?",
        useThisPhotoBtn: "✓ Yes, Use This Photo",
        uploadAnotherPhotoBtn: "Upload Another Photo",
        skipForNowBtn: "No, Skip",
        requiredAvatarTitle: "📷 Profile Picture Required",
        requiredAvatarSub: "Email & password accounts require a profile picture. Please upload a photo to continue.",
        exitDemoBtn: "Exit Demo",
        instantDemoLabel: "⚡ Try Instant Live Demo (No Sign-Up Needed):",
        memberCardBtn: "🪪 3D Health Card",
        liveQueueCardTitle: "📺 Live Waiting-Room Queue",
        progressTimelineTitle: "📈 My Health & Recovery Timeline",
        logCheckinBtn: "+ Log Check-In",
        myPackagesTitle: "🎟️ My Session Packages",
        liveQueueTitle: "📺 Live Queue & Recall Radar",
        liveQueueSub: "Check patients in, call the next token with instant alerts, launch Lobby TV Mode, and recall due follow-ups.",
        openTvModeBtn: "🖥️ Launch Lobby TV Mode",
        roomLabel: "Room / Counter Label",
        quickCheckinLabel: "Quick Check-In (Appt # / QR / Patient ID)",
        checkInBtn: "Check In",
        callNextBtn: "📣 Call Next Patient",
        todayQueueListTitle: "Today's Waiting Room & Check-Ins",
        recallRadarTitle: "🎯 Follow-Up Recall Radar",
        recallRadarSub: "Patients with overdue or upcoming follow-up dates in the next 14 days who have not rebooked yet.",
        packagesSecTitle: "🎟️ Multi-Session Packages",
        packagesSecSub: "Create prepaid therapy, rehab, or follow-up bundles and deduct sessions in one click.",
        addPackageBtn: "+ Assign Package",
        pkgFilterActive: "Active",
        pkgFilterCompleted: "Completed",
        exitTvBtn: "Exit TV Mode",
        tvNowServingTitle: "NOW SERVING",
        tvUpNextTitle: "UP NEXT IN WAITING ROOM",
        memberCardModalTitle: "🪪 3D Digital Patient Member Card",
        bloodTypeLabel: "Blood Type",
        emergencyContactLabel: "Emergency Contact",
        allergiesLabel: "Known Allergies / Medical Alerts",
        saveMedicalCardBtn: "Save Medical Card Info",
        logProgressTitle: "📈 Log Health Progress Check-In",
        painScoreLabel: "Pain / Discomfort Score (0–10, optional)",
        bloodPressureLabel: "Blood Pressure (optional)",
        saveCheckinBtn: "Save Check-In",
        assignPackageTitle: "🎟️ Assign Multi-Session Package",
        packageTitleLabel: "Package Name",
        totalSessionsLabel: "Total Sessions",
        packagePriceLabel: "Package Price (EGP)",
        savePackageBtn: "Create Package",
        navLiveQueue: "Live Queue",
        navPackages: "Packages"
    },
    ar: {
        logIn: "تسجيل الدخول", createAccount: "إنشاء حساب", welcomeBack: "مرحباً بعودتك! سجّل الدخول لفتح بوابتك.",
        dontHaveAccount: "ليس لديك حساب؟", alreadyHaveAccount: "لديك حساب بالفعل؟",
        email: "البريد الإلكتروني", password: "كلمة المرور", passwordMin6: "كلمة المرور (6 أحرف على الأقل)", show: "إظهار", hide: "إخفاء",
        chooseRole: "اختر دورك لإنشاء حسابك:", rolePatient: "مريض", roleDoctor: "طبيب", roleAdmin: "مشرف",
        primaryAdmin: "المشرف الرئيسي", fullName: "الاسم الكامل", age: "العمر", weightKg: "الوزن (كجم)",
        heightCm: "الطول (سم)", heightCmPlaceholder: "الطول (سم) مثال: 175",
        autoPatientIdHint: "يتم إنشاء رقم المريض (مثل P1) تلقائياً.",
        specialty: "التخصص", specialtyEx: "التخصص (مثال: قلب وأوعية دموية)",
        doctorAccessCode: "كود دخول الطبيب", adminAccessCode: "كود دخول المشرف",
        adminApprovalHint: "تتطلب حسابات المشرفين الجديدة موافقة المشرف الرئيسي.",
        completeProfile: "أكمل ملفك الشخصي", selectRoleFinish: "اختر دورك لإكمال إعداد حسابك:",
        saveContinue: "حفظ ومتابعة", waitingApproval: "بانتظار موافقة المشرف الرئيسي",
        waitingApprovalMsg: "تم إرسال طلب المشرف إلى المشرف الرئيسي. بمجرد الموافقة، اضغط التحقق من حالة الموافقة للدخول.",
        adminDeniedMsg: "تم رفض طلب صلاحية المشرف من قبل المشرف الرئيسي.",
        checkApproval: "التحقق من حالة الموافقة", logOut: "تسجيل الخروج",
        close: "إغلاق", cancel: "إلغاء", saveChanges: "حفظ التغييرات", editProfileBtn: "✎ تعديل الملف",
        accountProfile: "الحساب والملف الشخصي", overviewTab: "👤 نظرة عامة", profileDetails: "تفاصيل الملف الشخصي",
        switchPortalView: "تبديل عرض البوابة (المشرف)", switchView: "تبديل العرض",
        basicInfo: "المعلومات الأساسية", enterFullName: "أدخل اسمك الكامل",
        emailLogin: "البريد الإلكتروني (الدخول)", accountRole: "دور الحساب",
        healthVitals: "المؤشرات الصحية", ageYrs: "العمر (سنة)", profDetails: "التفاصيل المهنية",
        languagesTitle: "اللغات", languagesHint: "أضف أو أزل اللغات المتاحة. اضغط على أي لغة للتبديل فوراً.",
        addLanguageBtn: "+ إضافة لغة", allLanguagesAdded: "تمت إضافة جميع اللغات المتاحة",
        manageLanguages: "⚙ إدارة اللغات", primaryTag: "رئيسية",
        navMyHealth: "صحتي", navAppointments: "المواعيد", navDashboard: "لوحة التحكم",
        navMyAppts: "مواعيدي", navMyPatients: "مرضاي", navMyAvail: "أوقات التوفر",
        navPatients: "المرضى", navDoctors: "الأطباء", navLocations: "المواقع", navAdminApprovals: "موافقات المشرفين",
        myHealthProfile: "ملفي الصحي", bookAppointmentBtn: "📅 حجز موعد",
        bmiMeterTitle: "مقياس مؤشر كتلة الجسم (BMI)", bmiUnder: "نقص وزن", bmiNormal: "طبيعي", bmiOver: "زيادة وزن", bmiObese: "سمنة",
        nextUpcomingVisit: "📅 الزيارة القادمة", seeAll: "عرض الكل", latestDoctorReport: "🩺 أحدث تقرير طبي",
        ourClinicBranches: "📍 فروع العيادة", bookNearestClinic: "احجز بأقرب فرع",
        dailyWellnessGuide: "✨ دليل العافية اليومي", bookAnAppointment: "حجز موعد جديد",
        bookAnAppointmentSub: "اختر أقرب فرع للعيادة، ثم اختر الطبيب واليوم والوقت.",
        step1Location: "1. اختر أقرب فرع للعيادة", showDistanceBtn: "📍 إظهار المسافة مني",
        dontKnowLocationBtn: "🗺️ لا تعرف هذا الموقع؟ افتح في خرائط جوجل",
        step2Doctor: "2. اختر الطبيب", step3Day: "3. اختر اليوم المتاح", step4Time: "4. اختر الوقت المتاح",
        reasonOptional: "سبب الزيارة (اختياري)", reasonCheckup: "فحص عام", reasonFollowup: "زيارة متابعة",
        reasonSymptoms: "أعراض جديدة / استشارة", reasonLab: "نتائج تحاليل / أشعة",
        reasonRefill: "تجديد وصفة طبية", reasonVaccine: "تطعيم", reasonOther: "أخرى (اكتب السبب)",
        writeReasonPlaceholder: "اكتب سبب الزيارة (اختياري)", bookAppointmentAction: "تأكيد الحجز",
        myApptsReports: "مواعيدي وتقارير الأطباء",
        doctorDashboard: "لوحة تحكم الطبيب", manageScheduleBtn: "🕒 إدارة الجدول",
        apptProgress: "📊 تقدم المواعيد", nextUpcomingPatient: "📅 المريض القادم",
        upcomingQueue: "📝 قائمة الانتظار القادمة", myPatients: "مرضاي",
        myWeeklySchedule: "📍 جدولي الأسبوعي بالعيادات", editHoursLocations: "تعديل الساعات والمواقع",
        quickPracticeGuide: "✨ دليل العيادة السريع", myAppointments: "مواعيدي",
        filterAll: "الكل", statusScheduled: "مجدول", statusCompleted: "مكتمل",
        myPatientsSub: "اضغط على قائمة ⋯ لعرض مؤشرات المريض الكاملة ومؤشر كتلة الجسم وسجل المواعيد.",
        myAvailHoursTitle: "أوقات التوفر والفروع",
        myAvailHoursSub: "اختر فرع العيادة الذي ستتواجد فيه، واليوم، وساعات العمل المتاحة للحجز.",
        saveDayHours: "حفظ ساعات اليوم", updateDayHours: "تحديث ساعات اليوم", cancelEdit: "إلغاء التعديل",
        adminPatientsTitle: "المرضى (المشرف)", adminPatientsSub: "إدارة المرضى. اضغط ⋯ بجانب أي مريض للتقرير الصحي أو التعديل أو الحذف.",
        addPatientBtn: "+ إضافة مريض", adminDoctorsTitle: "الأطباء (المشرف)",
        adminDoctorsSub: "إدارة الأطباء ومواقع وساعات عملهم من قائمة ⋯.",
        addDoctorBtn: "+ إضافة طبيب", adminApptsTitle: "المواعيد (المشرف)",
        adminApptsSub: "حجز وإكمال وتعديل وحذف المواعيد في جميع فروع العيادة.",
        bookApptPlusBtn: "+ حجز موعد", adminLocsTitle: "فروع العيادة (المشرف)",
        adminLocsSub: "أضف ما تشاء من الفروع باستخدام موقع جهازك أو بالبحث عن أي عنوان.",
        addCurrentLocBtn: "📍 إضافة موقعي الحالي", searchAddLocBtn: "🔍 بحث / إضافة موقع",
        adminApprovalsTitle: "موافقات المشرفين (المشرف الرئيسي فقط)",
        adminApprovalsSub: "وافق أو ارفض طلبات حسابات المشرفين من قائمة ⋯. يظهر هذا القسم للمشرف الرئيسي فقط.",
        patientId: "رقم المريض", patientName: "اسم المريض",
        colId: "الرقم", colName: "الاسم", colAge: "العمر", colWeight: "الوزن", colHeight: "الطول",
        colBmi: "كتلة الجسم", colCategory: "التصنيف", colDate: "التاريخ", colTime: "الوقت", colLocation: "الفرع",
        colDoctor: "الطبيب", colSpecialty: "التخصص", colReason: "السبب", colStatus: "الحالة",
        colDoctorReport: "تقرير الطبيب", colPatient: "المريض", colVitals: "المؤشرات",
        colReport: "التقرير", colNotes: "الملاحظات", colDay: "اليوم", colStart: "وقت البدء",
        colEnd: "وقت الانتهاء", colSlot: "مدة الموعد", colSchedule: "الجدول والفروع",
        colBranchName: "اسم الفرع", colAddress: "العنوان", colCoords: "الإحداثيات",
        colMaps: "خرائط جوجل", colEmail: "البريد الإلكتروني", colRequested: "تاريخ الطلب",
        day0: "الأحد", day1: "الإثنين", day2: "الثلاثاء", day3: "الأربعاء", day4: "الخميس", day5: "الجمعة", day6: "السبت",
        every15: "كل 15 دقيقة", every20: "كل 20 دقيقة", every30: "كل 30 دقيقة", every45: "كل 45 دقيقة", every60: "كل 60 دقيقة",
        goodMorning: "صباح الخير", goodAfternoon: "مساء الخير", goodEvening: "مساء الخير",
        welcomeWord: "مرحباً،", unitCm: "سم", unitKg: "كجم", unitYrs: "سنة",
        errHeightCm: "يجب أن يكون الطول بين 40 و 250 سم.",
        liveBmiLabel: "معاينة مؤشر كتلة الجسم:", liveBmiInvalid: "أدخل وزناً وطولاً صحيحين (سم)",
        openInMaps: "🗺️ فتح في خرائط جوجل", openInMapsShort: "🗺️ خرائط جوجل ↗",
        healthyWeightRange: "نطاق الوزن الصحي لطولك",
        completedPct: "% مكتمل",
        themeModeLabel: "وضع المظهر", darkMode: "🌙 داكن", lightMode: "☀️ فاتح",
        themeColorLabel: "لون السمة", customColorLabel: "لون مخصص",
        appearanceTitle: "المظهر والألوان",
        navCustomerService: "خدمة العملاء",
        customerServiceTitle: "📞 خدمة العملاء",
        customerServiceSub: "هل تحتاج مساعدة في المواعيد أو العناوين أو حسابك؟ تواصل مباشرة مع فريق الدعم.",
        addNumberBtn: "+ إضافة رقم",
        addCsNumberTitle: "إضافة رقم خدمة العملاء",
        editCsNumberTitle: "تعديل رقم خدمة العملاء",
        csLabelField: "القسم / التسمية",
        csLabelPlaceholder: "مثال: الاستقبال الرئيسي، الطوارئ، دعم واتساب",
        csPhoneField: "رقم الهاتف",
        csPhonePlaceholder: "مثال: 01001234567",
        csNotesField: "ساعات العمل / ملاحظات (اختياري)",
        csNotesPlaceholder: "مثال: متاح 24/7 أو من 9 صباحاً حتى 10 مساءً",
        saveNumberBtn: "حفظ الرقم",
        callNow: "📞 اتصال",
        whatsappBtn: "💬 واتساب",
        copyNumber: "📋 نسخ",
        copiedLabel: "✓ تم النسخ",
        noCsNumbers: "لم تتم إضافة أرقام خدمة عملاء بعد.",
        installAppBtn: "📲 تثبيت التطبيق",
        installBannerTitle: "تثبيت تطبيق Health Hub",
        installBannerSub: "افتحه بملء الشاشة مباشرة من الشاشة الرئيسية",
        installNow: "تثبيت",
        iosInstallTitle: "📲 تثبيت Health Hub على آيفون",
        iosStep1: "افتح الموقع في Safari (أو اضغط زر المشاركة ↑ أسفل المتصفح).",
        iosStep2: "مرّر للأسفل واضغط «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).",
        iosStep3: "اضغط «إضافة» (Add) — سيظهر تطبيق Health Hub بأيقونته على شاشتك الرئيسية ويعمل بملء الشاشة!",
        gotIt: "حسناً",
        offlineModeMsg: "📡 وضع عدم الاتصال — عرض البيانات المحفوظة",
        offlinePendingMsg: "بانتظار المزامنة",
        backOnlineSynced: "✅ عاد الاتصال — تمت مزامنة جميع البيانات!",
        savedOfflineMsg: "تم الحفظ بدون إنترنت — ستتم المزامنة تلقائياً عند عودة الاتصال!",
        passwordRulePlaceholder: "كلمة المرور (A-Z، a-z، أرقام ورموز)",
        errStrongPassword: "يجب أن تكون كلمة المرور 8 أحرف على الأقل وتحتوي على حرف كبير (A-Z) وحرف صغير (a-z) ورقم (0-9) ورمز مثل (!@#$).",
        errPasswordChars: "يُسمح فقط بالأحرف الإنجليزية (A-Z, a-z) والأرقام والرموز بدون مسافات.",
        searchPatientsPlaceholder: "ابحث عن مريض بالرقم (مثل P1) أو الاسم أو رقم الهاتف...",
        colPhone: "رقم الهاتف",
        phonePlaceholder: "رقم الهاتف (مثل 010XXXXXXXX)",
        errPhoneRequired: "يرجى إدخال رقم هاتف صحيح (من 8 إلى 15 رقماً).",
        searchDoctorsPlaceholder: "ابحث عن طبيب بالرقم (مثل D1) أو الاسم أو التخصص...",
        statusCancelled: "ملغي",
        cancelApptAction: "❌ إلغاء الموعد",
        notificationsTitle: "🔔 الإشعارات",
        markAllRead: "تحديد الكل كمقروء",
        noNotifications: "لا توجد إشعارات بعد.",
        colPermission: "صلاحية التعديل",
        canEditBadge: "يملك التعديل",
        viewOnlyBadge: "عرض فقط",
        grantEditAction: "منح صلاحية التعديل",
        revokeEditAction: "سحب صلاحية التعديل",
        navPayments: "المدفوعات",
        colFee: "الكشف",
        colPayment: "الدفع",
        colPayMethod: "طريقة الدفع",
        colAmount: "المبلغ",
        colPayStatus: "حالة الدفع",
        colReference: "المرجع",
        consultationFeeLabel: "سعر الكشف (ج.م)",
        step6Payment: "6. اختر طريقة الدفع",
        payVisaSub: "بطاقة بنكية / فيزا",
        payInstaPaySub: "تحويل فوري إنستاباي",
        payFawrySub: "كود فوري / منافذ فوري",
        payVodafoneSub: "محفظة فودافون كاش",
        cardholderName: "اسم صاحب البطاقة",
        cardNumber: "رقم البطاقة",
        cardExpiry: "تاريخ الانتهاء (MM/YY)",
        sendToInstapay: "التحويل عبر إنستاباي إلى:",
        instapayRefLabel: "عنوان إنستاباي الخاص بك أو رقم العملية",
        fawryCodeLabel: "كود الدفع عبر فوري:",
        fawryReceiptLabel: "رقم إيصال فوري (اختياري إذا تم الدفع)",
        sendToVodafone: "التحويل عبر فودافون كاش إلى:",
        vodafoneRefLabel: "رقم محفظتك أو رقم مرجع التحويل",
        copyBtn: "نسخ",
        adminPaymentsTitle: "💳 المدفوعات (المشرف)",
        adminPaymentsSub: "إعداد حسابات فيزا وإنستاباي وفوري وفودافون كاش ومراجعة مدفوعات المواعيد.",
        clinicPayAccountsTitle: "🏦 حسابات استقبال المدفوعات للعيادة",
        instapayHandleLabel: "عنوان إنستاباي (IPA)",
        instapayPhoneLabel: "رقم هاتف إنستاباي (اختياري)",
        vodafoneWalletLabel: "رقم محفظة فودافون كاش",
        fawryMerchantLabel: "كود تاجر فوري",
        visaNoteLabel: "ملاحظة الدفع بالفيزا",
        savePayAccountsBtn: "حفظ حسابات الدفع",
        payTransactionsTitle: "مدفوعات المواعيد",
        payStatusPending: "قيد المراجعة",
        payStatusDepositPaid: "تم دفع العربون",
        payStatusPaid: "مدفوع بالكامل",
        payStatusRefunded: "مسترد",
        markPaidAction: "✅ تأكيد الدفع",
        markRefundedAction: "↩️ استرداد المبلغ",
        payFullOption: "💰 دفع المبلغ كاملاً أونلاين (100%)",
        payDepositOption: "💵 عربون 25% + المتبقي كاش أو أونلاين",
        totalFeeLabel: "إجمالي الكشف",
        payingNowLabel: "الدفع أونلاين الآن",
        remainingBalanceLabel: "المتبقي بعد الكشف",
        paidAmountLabel: "المدفوع حتى الآن",
        depositRemReminder: "الدفع كاش يتطلب سداد عربون 25% أونلاين قبل الموعد. اختر طريقة سداد الـ 75% المتبقية بعد الزيارة، ثم اختر وسيلة دفع العربون أونلاين بالأسفل:",
        remCashTitle: "المتبقي 75% كاش",
        remCashSub: "الدفع نقداً في العيادة بعد الزيارة",
        remOnlineTitle: "المتبقي 75% أونلاين",
        remOnlineSub: "فيزا / إنستاباي / فوري / فودافون كاش",
        onlineMethodLabel: "اختر وسيلة الدفع أونلاين",
        onlineDepositMethodLabel: "ادفع عربون 25% أونلاين الآن عبر:",
        colPayPlan: "خطة الدفع",
        colAmountBreakdown: "الإجمالي / المدفوع / المتبقي",
        confirmDepositAction: "💵 تأكيد عربون 25%",
        collectRemainingAction: "✅ تحصيل المتبقي",
        payRemainingAction: "💳 سداد المبلغ المتبقي",
        payRemainingTitle: "💳 سداد المبلغ المتبقي",
        submitRemainingBtn: "إرسال سداد المتبقي",
        payCashTitle: "كاش (نقدي)",
        payCashSub: "الدفع في العيادة بعد الكشف",
        payCashHeadline: "💵 الدفع نقداً في العيادة بعد الموعد",
        payCashExplain: "لا يلزم الدفع أونلاين الآن. بعد انتهاء الكشف، ادفع قيمة الكشف نقداً في الاستقبال وسيقوم المشرف بتسجيل المبلغ المدفوع.",
        payStatusUnpaid: "غير مدفوع",
        recordPaymentAction: "💵 تسجيل الدفع",
        recordPaymentTitle: "💵 تسجيل دفع المريض",
        didPatientPayLabel: "هل قام المريض بالدفع؟",
        patientPaidYes: "نعم — تم الدفع",
        patientPaidNo: "لا — غير مدفوع (0 ج.م)",
        amountPaidNowLabel: "المبلغ المدفوع الآن (ج.م)",
        paymentNoteLabel: "ملاحظة / إيصال الكاش (اختياري)",
        savePaymentBtn: "حفظ الدفع",
        cancelledRefundedBadge: "ملغي · تم الاسترداد",
        cancelledRefundedSummary: "تم الإلغاء واسترداد المبلغ",
        orContinueWith: "أو المتابعة باستخدام",
        continueWithGoogle: "المتابعة باستخدام Google",
        continueWithFacebook: "المتابعة باستخدام Facebook",
        orSignUpWith: "أو إنشاء حساب باستخدام",
        signUpWithGoogle: "إنشاء حساب باستخدام Google",
        signUpWithFacebook: "إنشاء حساب باستخدام Facebook",
        profilePictureOptional: "الصورة الشخصية (اختياري)",
        choosePhotoBtn: "اختيار صورة",
        uploadPhotoBtn: "رفع صورة",
        editPhotoBtn: "تعديل الصورة",
        removePhotoBtn: "إزالة",
        editProfilePicTitle: "📷 تعديل الصورة الشخصية",
        avatarDragHint: "اسحب الصورة لضبط موضعها، أو قم بالتكبير أو التدوير.",
        zoomLabel: "التكبير",
        rotatePhotoBtn: "↻ تدوير 90°",
        resetPhotoBtn: "إعادة ضبط",
        changePhotoBtn: "تغيير الصورة",
        savePhotoBtn: "تطبيق الصورة",
        useGooglePhotoBtn: "استخدام صورة Google",
        useFacebookPhotoBtn: "استخدام صورة Facebook",
        useSocialPhotoBtn: "استخدام صورة الحساب",
        errInvalidImage: "يرجى اختيار ملف صورة صالح (JPG أو PNG أو WebP).",
        forgotPasswordLink: "نسيت كلمة المرور؟",
        privacyTermsLink: "سياسة الخصوصية والشروط",
        exportCsvBtn: "📊 تصدير Excel",
        chartMonthlyRevTitle: "📈 الإيرادات الشهرية المحصّلة",
        chartTopDoctorsTitle: "🩺 الحجوزات والإيرادات حسب الطبيب",
        chartPayMixTitle: "💳 توزيع حالات الدفع",
        clinicBrandingTitle: "🎨 هوية العيادة (White-Label)",
        clinicBrandingSub: "خصّص اسم العيادة والشعار واللون الأساسي وبيانات الإيصالات عبر المنصة بالكامل.",
        clinicLogoLabel: "شعار العيادة (اختياري)",
        uploadLogoBtn: "رفع الشعار",
        resetLogoBtn: "استعادة الشعار الافتراضي",
        clinicNameLabel: "اسم العيادة",
        defaultBrandColorLabel: "لون العلامة التجارية الافتراضي",
        clinicTaglineLabel: "شعار العيادة النصي (يظهر في الإيصالات)",
        clinicPhoneLabel: "هاتف العيادة الرئيسي (اختياري)",
        clinicAddressLabel: "عنوان العيادة الرئيسي (اختياري)",
        saveBrandingBtn: "حفظ هوية العيادة",
        diagnosisLabel: "التشخيص (يظهر للمريض وفي الإيصال)",
        prescriptionLabel: "الروشتة / خطة العلاج (تظهر للمريض وفي الإيصال)",
        followupDateLabel: "تاريخ المتابعة المقترح (اختياري)",
        visitReceiptTitle: "📄 ملخص الزيارة والإيصال",
        printPdfBtn: "🖨️ طباعة / حفظ PDF",
        whatsappShareBtn: "💬 واتساب",
        forgotPasswordTitle: "🔐 إعادة تعيين كلمة المرور",
        forgotPasswordSub: "أدخل بريدك الإلكتروني وسنرسل لك رابطاً آمناً لتعيين كلمة مرور جديدة.",
        sendResetLinkBtn: "إرسال رابط التعيين",
        setNewPassTitle: "🔑 تعيين كلمة مرور جديدة",
        updatePasswordBtn: "تحديث كلمة المرور",
        privacyTermsTitle: "🛡️ سياسة الخصوصية والشروط",
        navBranding: "هوية العيادة",
        viewReceiptAction: "📄 الإيصال والروشتة",
        waConfirmAction: "💬 تأكيد عبر واتساب",
        waReminderAction: "⏰ تذكير عبر واتساب",
        waBalanceAction: "💳 تذكير بالرصيد المتبقي",
        profilePictureRequired: "الصورة الشخصية",
        errProfilePicRequired: "يرجى رفع صورة شخصية (مطلوبة لحسابات البريد الإلكتروني).",
        socialAvatarPromptTitle: "استخدام صورة حسابك؟",
        useThisPhotoBtn: "✓ نعم، استخدم هذه الصورة",
        uploadAnotherPhotoBtn: "رفع صورة أخرى",
        skipForNowBtn: "لا، تخطي",
        requiredAvatarTitle: "📷 الصورة الشخصية مطلوبة",
        requiredAvatarSub: "حسابات البريد الإلكتروني تتطلب صورة شخصية. يرجى رفع صورة للمتابعة.",
        exitDemoBtn: "إنهاء التجربة",
        instantDemoLabel: "⚡ جرّب العرض التفاعلي المباشر فوراً (بدون تسجيل):",
        memberCardBtn: "🪪 بطاقتي الصحية 3D",
        liveQueueCardTitle: "📺 طابور الانتظار المباشر",
        progressTimelineTitle: "📈 مسار التقدم الصحي والتعافي",
        logCheckinBtn: "+ تسجيل قياس جديد",
        myPackagesTitle: "🎟️ باقات الجلسات الخاصة بي",
        liveQueueTitle: "📺 طابور الانتظار ورادار المتابعة",
        liveQueueSub: "سجّل حضور المرضى، نادِ على الدور التالي بإشعار فوري، شغّل شاشة الاستقبال TV، وتابع مواعيد الاستشارة المستحقة.",
        openTvModeBtn: "🖥️ تشغيل شاشة الاستقبال TV",
        roomLabel: "اسم الغرفة / العيادة",
        quickCheckinLabel: "تسجيل حضور سريع (رقم الموعد / QR / رقم المريض)",
        checkInBtn: "تسجيل حضور",
        callNextBtn: "📣 نداء المريض التالي",
        todayQueueListTitle: "قائمة الانتظار وتسجيل الحضور اليوم",
        recallRadarTitle: "🎯 رادار تذكير المتابعات",
        recallRadarSub: "المرضى المستحق لهم مواعيد متابعة خلال 14 يوماً أو متأخرون ولم يحجزوا بعد.",
        packagesSecTitle: "🎟️ باقات الجلسات المتعددة",
        packagesSecSub: "أنشئ باقات العلاج الطبيعي أو المتابعة واخصم الجلسات بضغطة واحدة.",
        addPackageBtn: "+ إضافة باقة لمريض",
        pkgFilterActive: "نشطة",
        pkgFilterCompleted: "مكتملة",
        exitTvBtn: "إغلاق شاشة TV",
        tvNowServingTitle: "قيد الكشف الآن",
        tvUpNextTitle: "التالي في صالة الانتظار",
        memberCardModalTitle: "🪪 البطاقة الصحية الرقمية 3D",
        bloodTypeLabel: "فصيلة الدم",
        emergencyContactLabel: "رقم الطوارئ",
        allergiesLabel: "الحساسية / تنبيهات طبية",
        saveMedicalCardBtn: "حفظ بيانات البطاقة الطبية",
        logProgressTitle: "📈 تسجيل متابعة صحية جديدة",
        painScoreLabel: "مستوى الألم (0–10، اختياري)",
        bloodPressureLabel: "ضغط الدم (اختياري)",
        saveCheckinBtn: "حفظ القياس",
        assignPackageTitle: "🎟️ تعيين باقة جلسات متعددة",
        packageTitleLabel: "اسم الباقة",
        totalSessionsLabel: "عدد الجلسات",
        packagePriceLabel: "سعر الباقة (ج.م)",
        savePackageBtn: "إنشاء الباقة",
        navLiveQueue: "طابور الانتظار",
        navPackages: "الباقات"
    },
    fr: {
        logIn: "Connexion", createAccount: "Créer un compte", welcomeBack: "Bon retour ! Connectez-vous à votre portail.",
        dontHaveAccount: "Vous n'avez pas de compte ?", alreadyHaveAccount: "Vous avez déjà un compte ?",
        email: "E-mail", password: "Mot de passe", passwordMin6: "Mot de passe (min 6 caractères)", show: "Afficher", hide: "Masquer",
        chooseRole: "Choisissez votre rôle :", rolePatient: "Patient", roleDoctor: "Médecin", roleAdmin: "Admin",
        primaryAdmin: "Admin Principal", fullName: "Nom complet", age: "Âge", weightKg: "Poids (Kg)",
        heightCm: "Taille (cm)", heightCmPlaceholder: "Taille (cm) ex. 175",
        specialty: "Spécialité", close: "Fermer", cancel: "Annuler", saveChanges: "Enregistrer",
        editProfileBtn: "✎ Modifier le profil", accountProfile: "Compte & Profil", overviewTab: "👤 Aperçu",
        profileDetails: "Détails du profil", basicInfo: "Informations de base", healthVitals: "Constantes",
        profDetails: "Détails professionnels", languagesTitle: "Langues",
        languagesHint: "Gérez vos langues activées. Cliquez sur une langue pour l'appliquer.",
        addLanguageBtn: "+ Ajouter une langue", manageLanguages: "⚙ Gérer les langues", primaryTag: "Principale",
        logOut: "Déconnexion", navMyHealth: "Ma Santé", navAppointments: "Rendez-vous", navDashboard: "Tableau de bord",
        navMyAppts: "Mes Rendez-vous", navMyPatients: "Mes Patients", navMyAvail: "Mes Disponibilités",
        navPatients: "Patients", navDoctors: "Médecins", navLocations: "Cliniques", navAdminApprovals: "Approbations Admin", navCustomerService: "Service Client",
        adminDeniedMsg: "Votre demande d'accès Admin a été refusée par l'Admin Principal.",
        unitCm: "cm", unitKg: "Kg", unitYrs: "ans", errHeightCm: "La taille doit être comprise entre 40 et 250 cm.",
        goodMorning: "Bonjour", goodAfternoon: "Bon après-midi", goodEvening: "Bonsoir", welcomeWord: "Bienvenue,",
        openInMaps: "🗺️ Ouvrir dans Google Maps", openInMapsShort: "🗺️ Google Maps ↗",
        healthyWeightRange: "Poids idéal pour votre taille", completedPct: "% Terminés"
    },
    es: {
        logIn: "Iniciar sesión", createAccount: "Crear cuenta", welcomeBack: "¡Bienvenido! Inicia sesión para abrir tu portal.",
        dontHaveAccount: "¿No tienes una cuenta?", alreadyHaveAccount: "¿Ya tienes una cuenta?",
        email: "Correo electrónico", password: "Contraseña", passwordMin6: "Contraseña (mín. 6 caracteres)", show: "Mostrar", hide: "Ocultar",
        chooseRole: "Elige tu rol:", rolePatient: "Paciente", roleDoctor: "Doctor", roleAdmin: "Admin",
        primaryAdmin: "Admin Principal", fullName: "Nombre completo", age: "Edad", weightKg: "Peso (Kg)",
        heightCm: "Altura (cm)", heightCmPlaceholder: "Altura (cm) ej. 175",
        specialty: "Especialidad", close: "Cerrar", cancel: "Cancelar", saveChanges: "Guardar cambios",
        editProfileBtn: "✎ Editar perfil", accountProfile: "Cuenta y Perfil", overviewTab: "👤 Resumen",
        profileDetails: "Detalles del perfil", basicInfo: "Información básica", healthVitals: "Datos de salud",
        profDetails: "Detalles profesionales", languagesTitle: "Idiomas",
        languagesHint: "Administra tus idiomas activos. Haz clic en un idioma para cambiar al instante.",
        addLanguageBtn: "+ Añadir idioma", manageLanguages: "⚙ Gestionar idiomas", primaryTag: "Principal",
        logOut: "Cerrar sesión", navMyHealth: "Mi Salud", navAppointments: "Citas", navDashboard: "Panel",
        navMyAppts: "Mis Citas", navMyPatients: "Mis Pacientes", navMyAvail: "Mi Disponibilidad",
        navPatients: "Pacientes", navDoctors: "Doctores", navLocations: "Ubicaciones", navAdminApprovals: "Aprobaciones Admin", navCustomerService: "Atención al Cliente",
        adminDeniedMsg: "Tu solicitud de Admin fue rechazada por el Admin Principal.",
        unitCm: "cm", unitKg: "Kg", unitYrs: "años", errHeightCm: "La altura debe estar entre 40 y 250 cm.",
        goodMorning: "Buenos días", goodAfternoon: "Buenas tardes", goodEvening: "Buenas noches", welcomeWord: "Bienvenido,",
        openInMaps: "🗺️ Abrir en Google Maps", openInMapsShort: "🗺️ Google Maps ↗",
        healthyWeightRange: "Rango de peso saludable para tu altura", completedPct: "% Completadas"
    }
};

function loadEnabledLanguages() {
    try {
        const raw = JSON.parse(localStorage.getItem("healthhub-enabled-langs") || "null");
        if (Array.isArray(raw) && raw.length > 0) {
            const valid = raw.filter(function (c) { return AVAILABLE_LANGUAGES.some(function (l) { return l.code === c; }); });
            if (!valid.includes("en")) valid.unshift("en");
            return valid;
        }
    } catch (_e) {}
    return ["en", "ar"];
}

let enabledLanguages = loadEnabledLanguages();
let currentLang = (function () {
    const saved = localStorage.getItem("healthhub-lang") || "en";
    return enabledLanguages.includes(saved) ? saved : "en";
})();

function getLangMeta(code) {
    return AVAILABLE_LANGUAGES.find(function (l) { return l.code === code; }) || AVAILABLE_LANGUAGES[0];
}

function t(key) {
    const dict = I18N[currentLang] || I18N.en;
    if (dict[key] !== undefined) return dict[key];
    return I18N.en[key] !== undefined ? I18N.en[key] : key;
}

function dayName(idx) {
    return t("day" + idx) || DAY_NAMES[idx] || "";
}

function saveLanguagePrefs() {
    localStorage.setItem("healthhub-enabled-langs", JSON.stringify(enabledLanguages));
    localStorage.setItem("healthhub-lang", currentLang);
}

function updateLangButtons() {
    const meta = getLangMeta(currentLang);
    const fullLabel = "🌐 " + meta.short + " ▾";
    const smLabel = "🌐 " + meta.short;
    const authBtn = document.getElementById("auth-lang-btn");
    const deskBtn = document.getElementById("desktop-lang-btn");
    const mobBtn = document.getElementById("mobile-lang-btn");
    if (authBtn) authBtn.textContent = fullLabel;
    if (deskBtn) deskBtn.textContent = fullLabel;
    if (mobBtn) mobBtn.textContent = smLabel;
}

function renderProfileLanguageManager() {
    const chipsBox = document.getElementById("pm-lang-chips");
    const addSel = document.getElementById("pm-add-lang-select");
    const addBtn = document.getElementById("pm-add-lang-btn");
    if (!chipsBox || !addSel || !addBtn) return;

    chipsBox.innerHTML = "";
    enabledLanguages.forEach(function (code) {
        const meta = getLangMeta(code);
        const chip = document.createElement("div");
        chip.className = "lang-chip" + (code === currentLang ? " active" : "");

        const pickBtn = document.createElement("button");
        pickBtn.type = "button";
        pickBtn.className = "lang-chip-select";
        pickBtn.textContent = (code === currentLang ? "✓ " : "") + meta.native + (meta.isPrimary ? " (" + t("primaryTag") + ")" : "");
        pickBtn.addEventListener("click", function () {
            setLanguage(code);
        });
        chip.appendChild(pickBtn);

        if (!meta.isPrimary) {
            const remBtn = document.createElement("button");
            remBtn.type = "button";
            remBtn.className = "lang-chip-remove";
            remBtn.setAttribute("aria-label", "Remove " + meta.name);
            remBtn.textContent = "×";
            remBtn.addEventListener("click", function () {
                removeEnabledLanguage(code);
            });
            chip.appendChild(remBtn);
        }

        chipsBox.appendChild(chip);
    });

    const remaining = AVAILABLE_LANGUAGES.filter(function (l) { return !enabledLanguages.includes(l.code); });
    addSel.innerHTML = "";
    if (remaining.length === 0) {
        addSel.add(new Option(t("allLanguagesAdded"), ""));
        addSel.disabled = true;
        addBtn.disabled = true;
    } else {
        remaining.forEach(function (l) {
            addSel.add(new Option(l.native + " (" + l.name + ")", l.code));
        });
        addSel.disabled = false;
        addBtn.disabled = false;
    }
}

function addEnabledLanguage(code) {
    if (!code || enabledLanguages.includes(code)) return;
    if (!AVAILABLE_LANGUAGES.some(function (l) { return l.code === code; })) return;
    enabledLanguages.push(code);
    saveLanguagePrefs();
    renderProfileLanguageManager();
    showInfo("pm-info", getLangMeta(code).native + " added!");
}

function removeEnabledLanguage(code) {
    if (code === "en") return;
    enabledLanguages = enabledLanguages.filter(function (c) { return c !== code; });
    if (!enabledLanguages.includes("en")) enabledLanguages.unshift("en");
    if (currentLang === code) {
        currentLang = "en";
    }
    saveLanguagePrefs();
    applyLanguage(true);
}

function setLanguage(code) {
    if (!enabledLanguages.includes(code)) return;
    currentLang = code;
    saveLanguagePrefs();
    applyLanguage(true);
}

function applyLanguage(rerenderApp) {
    const meta = getLangMeta(currentLang);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
        const key = el.getAttribute("data-i18n-placeholder");
        if (key) el.setAttribute("placeholder", t(key));
    });

    updateLangButtons();
    renderProfileLanguageManager();

    if (rerenderApp && currentProfile) {
        const activeBtn = document.querySelector("#app-nav button.active");
        const activeSection = activeBtn ? activeBtn.dataset.section : null;
        const activeBg = activeBtn ? activeBtn.dataset.bg : null;

        applyPortalView();
        if (activeSection) {
            showSection(activeSection, activeBg);
            const nav = document.getElementById("app-nav");
            if (nav) {
                nav.querySelectorAll("button").forEach(function (b) {
                    b.classList.toggle("active", b.dataset.section === activeSection);
                });
            }
        }

        const viewRole = activeViewRole || currentProfile.role;
        if (viewRole === "patient") {
            renderPatientPortal(true);
        } else if (viewRole === "doctor") {
            renderDoctorPortal();
            renderDoctorAvailability();
        } else {
            renderPatients();
            renderDoctors();
            renderAppointments();
            renderPaymentsAdmin();
            renderLocations();
            renderClinicBrandingAdmin();
            if (currentProfile.is_primary_admin) renderAdminRequests();
        }
        renderCustomerService();

        const pmModal = document.getElementById("profile-modal");
        if (pmModal && !pmModal.hidden) {
            const isEdit = !document.getElementById("pm-edit-form").hidden;
            openProfileModal(isEdit ? "edit" : "view");
        }
    }
}

const langMenuEl = document.getElementById("lang-menu");

function closeLangMenu() {
    if (langMenuEl) {
        langMenuEl.hidden = true;
        langMenuEl.innerHTML = "";
    }
}

function openLangMenu(anchorBtn) {
    if (!langMenuEl) return;
    closeRowMenu();
    langMenuEl.innerHTML = "";

    enabledLanguages.forEach(function (code) {
        const meta = getLangMeta(code);
        const item = document.createElement("button");
        item.type = "button";
        item.className = code === currentLang ? "active-lang" : "";
        item.textContent = (code === currentLang ? "✓ " : "   ") + meta.native + (meta.name !== meta.native ? " (" + meta.name + ")" : "");
        item.addEventListener("click", function (ev) {
            ev.stopPropagation();
            closeLangMenu();
            setLanguage(code);
        });
        langMenuEl.appendChild(item);
    });

    if (currentProfile) {
        const sep = document.createElement("div");
        sep.className = "lang-menu-sep";
        langMenuEl.appendChild(sep);

        const manageBtn = document.createElement("button");
        manageBtn.type = "button";
        manageBtn.textContent = t("manageLanguages");
        manageBtn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            closeLangMenu();
            openProfileModal("edit");
            setTimeout(function () {
                const card = document.getElementById("pm-languages-card");
                if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }, 60);
        });
        langMenuEl.appendChild(manageBtn);
    }

    langMenuEl.hidden = false;
    const rect = anchorBtn.getBoundingClientRect();
    const menuW = langMenuEl.offsetWidth || 195;
    const menuH = langMenuEl.offsetHeight || 120;

    let left = document.documentElement.dir === "rtl" ? rect.left : rect.right - menuW;
    if (left < 10) left = 10;
    if (left + menuW > window.innerWidth - 10) left = window.innerWidth - menuW - 10;

    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 10) {
        top = Math.max(10, rect.top - menuH - 6);
    }

    langMenuEl.style.left = left + "px";
    langMenuEl.style.top = top + "px";
}

["auth-lang-btn", "desktop-lang-btn", "mobile-lang-btn"].forEach(function (id) {
    const btn = document.getElementById(id);
    if (btn) {
        btn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            const alreadyOpen = langMenuEl && !langMenuEl.hidden;
            if (alreadyOpen) closeLangMenu();
            else openLangMenu(btn);
        });
    }
});

const pmAddLangBtn = document.getElementById("pm-add-lang-btn");
if (pmAddLangBtn) {
    pmAddLangBtn.addEventListener("click", function () {
        const sel = document.getElementById("pm-add-lang-select");
        if (sel && sel.value) addEnabledLanguage(sel.value);
    });
}

/* ---------------- MULTI-THEME ENGINE (LIGHT/DARK + CUSTOM COLORS) ---------------- */

const THEME_PRESETS = [
    { name: "Health Teal", hex: "#15A9B5" },
    { name: "Ocean Blue", hex: "#2563EB" },
    { name: "Emerald", hex: "#10B981" },
    { name: "Royal Purple", hex: "#8B5CF6" },
    { name: "Warm Amber", hex: "#F59E0B" },
    { name: "Coral Rose", hex: "#FF5C6C" }
];

let currentThemeMode = localStorage.getItem("healthhub-mode") === "light" ? "light" : "dark";
let currentThemeColor = /^#[0-9a-fA-F]{6}$/.test(localStorage.getItem("healthhub-accent") || "")
    ? localStorage.getItem("healthhub-accent")
    : "#15A9B5";

function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16)
    };
}

function mixWithWhite(hex, amount) {
    const rgb = hexToRgb(hex);
    const r = Math.min(255, Math.round(rgb.r + (255 - rgb.r) * amount));
    const g = Math.min(255, Math.round(rgb.g + (255 - rgb.g) * amount));
    const b = Math.min(255, Math.round(rgb.b + (255 - rgb.b) * amount));
    return "#" + [r, g, b].map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
}

function renderSwatchGroup(containerId) {
    const box = document.getElementById(containerId);
    if (!box) return;
    box.innerHTML = "";
    THEME_PRESETS.forEach(function (preset) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "theme-swatch" + (preset.hex.toLowerCase() === currentThemeColor.toLowerCase() ? " active" : "");
        btn.style.background = preset.hex;
        btn.title = preset.name;
        btn.setAttribute("aria-label", preset.name);
        btn.textContent = preset.hex.toLowerCase() === currentThemeColor.toLowerCase() ? "✓" : "";
        btn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            setThemeColor(preset.hex);
        });
        box.appendChild(btn);
    });
}

function applyTheme() {
    const root = document.documentElement;
    root.setAttribute("data-theme", currentThemeMode);

    const rgb = hexToRgb(currentThemeColor);
    const hoverHex = mixWithWhite(currentThemeColor, 0.16);
    const lightTint = mixWithWhite(currentThemeColor, 0.45);

    root.style.setProperty("--accent", currentThemeColor);
    root.style.setProperty("--accent-hover", hoverHex);
    root.style.setProperty("--accent-rgb", rgb.r + ", " + rgb.g + ", " + rgb.b);
    root.style.setProperty("--accent-pill-text", currentThemeMode === "light" ? currentThemeColor : lightTint);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", currentThemeMode === "light" ? "#ECF6F8" : "#071B22");

    const isLight = currentThemeMode === "light";
    ["tm-mode-dark", "pm-mode-dark"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("active", !isLight);
    });
    ["tm-mode-light", "pm-mode-light"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("active", isLight);
    });
    ["tm-custom-color", "pm-custom-color"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.value = currentThemeColor;
    });

    renderSwatchGroup("tm-swatches");
    renderSwatchGroup("pm-swatches");
}

function setThemeMode(mode) {
    currentThemeMode = mode === "light" ? "light" : "dark";
    localStorage.setItem("healthhub-mode", currentThemeMode);
    applyTheme();
}

function setThemeColor(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    currentThemeColor = hex;
    localStorage.setItem("healthhub-accent", currentThemeColor);
    applyTheme();
}

const themeMenuEl = document.getElementById("theme-menu");

function closeThemeMenu() {
    if (themeMenuEl) themeMenuEl.hidden = true;
}

/* ---------------- LIVE NOTIFICATIONS BELL & APPOINTMENT CANCELLATION ---------------- */

const notifMenuEl = document.getElementById("notif-menu");

function closeNotifMenu() {
    if (notifMenuEl) notifMenuEl.hidden = true;
}

function getTargetNotifUserId() {
    if (!currentUser || !currentProfile) return null;
    const viewRole = activeViewRole || currentProfile.role;
    if (currentProfile.role === "admin" && viewRole === "patient" && myPatient && myPatient.auth_user_id) {
        return myPatient.auth_user_id;
    }
    if (currentProfile.role === "admin" && viewRole === "doctor" && myDoctor && myDoctor.auth_user_id) {
        return myDoctor.auth_user_id;
    }
    return currentUser.id;
}

function getVisibleNotifications() {
    const uid = getTargetNotifUserId();
    if (!uid) return [];
    return notifications.filter(function (n) {
        return !n.recipient_user_id || n.recipient_user_id === uid;
    });
}

function renderNotifications() {
    const visible = getVisibleNotifications();
    const unread = visible.filter(function (n) { return !n.is_read; }).length;
    ["desktop-notif-count", "mobile-notif-count"].forEach(function (id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = unread > 99 ? "99+" : String(unread);
        el.hidden = unread === 0;
    });

    const list = document.getElementById("notif-list");
    if (!list) return;
    list.innerHTML = "";
    if (visible.length === 0) {
        const empty = document.createElement("div");
        empty.className = "muted";
        empty.style.padding = "8px 4px";
        empty.textContent = t("noNotifications");
        list.appendChild(empty);
        return;
    }

    visible.slice(0, 20).forEach(function (n) {
        const item = document.createElement("div");
        item.className = "notif-item" + (n.is_read ? "" : " unread");
        const title = document.createElement("strong");
        title.textContent = n.title || "Notification";
        const msg = document.createElement("div");
        msg.textContent = n.message || "";
        const time = document.createElement("small");
        time.textContent = n.created_at ? new Date(n.created_at).toLocaleString() : "";
        item.appendChild(title);
        item.appendChild(msg);
        item.appendChild(time);
        list.appendChild(item);
    });
}

function openNotifMenu(anchorBtn) {
    if (!notifMenuEl) return;
    closeRowMenu();
    closeLangMenu();
    closeThemeMenu();
    renderNotifications();
    notifMenuEl.hidden = false;

    const rect = anchorBtn.getBoundingClientRect();
    const menuW = notifMenuEl.offsetWidth || 320;
    const menuH = notifMenuEl.offsetHeight || 220;

    let left = document.documentElement.dir === "rtl" ? rect.left : rect.right - menuW;
    if (left < 10) left = 10;
    if (left + menuW > window.innerWidth - 10) left = window.innerWidth - menuW - 10;

    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 10) {
        top = Math.max(10, rect.top - menuH - 6);
    }
    notifMenuEl.style.left = left + "px";
    notifMenuEl.style.top = top + "px";
}

if (notifMenuEl) {
    notifMenuEl.addEventListener("click", function (ev) { ev.stopPropagation(); });
}

["desktop-notif-btn", "mobile-notif-btn"].forEach(function (id) {
    const btn = document.getElementById(id);
    if (btn) {
        btn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            if (notifMenuEl && !notifMenuEl.hidden) closeNotifMenu();
            else openNotifMenu(btn);
        });
    }
});

const markAllNotifBtn = document.getElementById("notif-mark-all");
if (markAllNotifBtn) {
    markAllNotifBtn.addEventListener("click", async function () {
        if (!currentUser) return;
        const targetUid = getTargetNotifUserId();
        if (!targetUid) return;
        const visibleUnread = getVisibleNotifications().filter(function (n) { return !n.is_read; });
        if (visibleUnread.length === 0) return;
        visibleUnread.forEach(function (n) { n.is_read = true; });
        renderNotifications();
        if (navigator.onLine && targetUid === currentUser.id) {
            await db.from("notifications").update({ is_read: true }).eq("recipient_user_id", currentUser.id).eq("is_read", false);
        }
    });
}

async function sendCancellationEmail(toEmail, otherName, summary) {
    if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) return;
    if (!window.emailjs || !toEmail) return;
    try {
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
        await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            to_email: toEmail,
            user_name: otherName || "Health Hub User",
            user_role: "Appointment Cancelled",
            user_id: "CANCELLED",
            user_details: summary
        });
    } catch (err) {
        console.warn("Cancellation email skipped:", err);
    }
}

function dispatchCancellationEmails(data, apptId) {
    if (!data) return;
    const summary = data.summary || ("Appointment #" + apptId + " was cancelled.");
    if (Array.isArray(data.recipients) && data.recipients.length > 0) {
        data.recipients.forEach(function (r) {
            if (r && r.email) {
                sendCancellationEmail(r.email, r.name || "Health Hub User", summary);
            }
        });
    } else if (data.other_email) {
        sendCancellationEmail(data.other_email, data.other_name, summary);
    }
}

async function cancelAppointment(a) {
    if (!a) return;
    if (!navigator.onLine) {
        alert("Please reconnect to the internet to cancel an appointment and notify the other party.");
        return;
    }
    const reason = prompt("Cancel appointment #" + a.id + " (" + a.date + " at " + format12Hour(a.appt_time) + ")?\nOptional cancellation reason (or leave blank):");
    if (reason === null) return;

    const { data, error } = await db.rpc("cancel_appointment", {
        p_appointment_id: a.id,
        p_reason: reason.trim()
    });

    if (error) {
        alert("Could not cancel: " + error.message);
        return;
    }

    dispatchCancellationEmails(data, a.id);
    lastDataHash = "";
    await loadAll(false);

    const notified = data && Array.isArray(data.notified_names) ? data.notified_names : [];
    if (notified.length > 0) {
        alert("Appointment #" + a.id + " cancelled.\nNotification sent to: " + notified.join(", ") + ".");
    } else {
        alert("Appointment #" + a.id + " cancelled.\nNote: The patient/doctor record was added manually without a linked login account, so no user inbox could be notified.");
    }
}

/* ---------------- ADMIN EDIT PERMISSION HELPER & PASSWORD RULES ---------------- */

function canCurrentAdminEdit() {
    if (!currentProfile || currentProfile.role !== "admin") return false;
    return !!(currentProfile.is_primary_admin || currentProfile.can_edit === true);
}

function checkPasswordRules(pw) {
    return {
        upper: /[A-Z]/.test(pw),
        lower: /[a-z]/.test(pw),
        num: /[0-9]/.test(pw),
        sym: /[^A-Za-z0-9\s]/.test(pw),
        len: pw.length >= 8,
        asciiOnly: /^[\x21-\x7E]*$/.test(pw)
    };
}

function wirePasswordRuleChecklist(inputId, rulesBoxId) {
    const input = document.getElementById(inputId);
    const box = document.getElementById(rulesBoxId);
    if (!input || !box) return;
    const update = function () {
        const r = checkPasswordRules(input.value);
        box.querySelectorAll("span[data-rule]").forEach(function (el) {
            const key = el.getAttribute("data-rule");
            el.classList.toggle("ok", !!r[key]);
        });
    };
    input.addEventListener("input", update);
    update();
}

wirePasswordRuleChecklist("login-password", "login-pass-rules");
wirePasswordRuleChecklist("su-password", "su-pass-rules");

function openThemeMenu(anchorBtn) {
    if (!themeMenuEl) return;
    closeRowMenu();
    closeLangMenu();
    themeMenuEl.hidden = false;

    const rect = anchorBtn.getBoundingClientRect();
    const menuW = themeMenuEl.offsetWidth || 235;
    const menuH = themeMenuEl.offsetHeight || 220;

    let left = document.documentElement.dir === "rtl" ? rect.left : rect.right - menuW;
    if (left < 10) left = 10;
    if (left + menuW > window.innerWidth - 10) left = window.innerWidth - menuW - 10;

    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 10) {
        top = Math.max(10, rect.top - menuH - 6);
    }

    themeMenuEl.style.left = left + "px";
    themeMenuEl.style.top = top + "px";
}

if (themeMenuEl) {
    themeMenuEl.addEventListener("click", function (ev) { ev.stopPropagation(); });
}

["auth-theme-btn", "desktop-theme-btn", "mobile-theme-btn"].forEach(function (id) {
    const btn = document.getElementById(id);
    if (btn) {
        btn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            if (themeMenuEl && !themeMenuEl.hidden) closeThemeMenu();
            else openThemeMenu(btn);
        });
    }
});

["tm-mode-dark", "pm-mode-dark"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { setThemeMode("dark"); });
});
["tm-mode-light", "pm-mode-light"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { setThemeMode("light"); });
});
["tm-custom-color", "pm-custom-color"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", function () { setThemeColor(this.value); });
});

/* ---------------- HELPERS ---------------- */

function heightToCm(h) {
    const v = Number(h);
    if (!isFinite(v) || v <= 0) return 0;
    return v <= 3 ? Math.round(v * 1000) / 10 : Math.round(v * 10) / 10;
}

function heightToMeters(h) {
    const v = Number(h);
    if (!isFinite(v) || v <= 0) return 0;
    return v > 3 ? v / 100 : v;
}

function cmToMeters(cm) {
    return Number((Number(cm) / 100).toFixed(4));
}

function showError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
}

function showInfo(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
}

function setHidden(id, isHidden) {
    const el = document.getElementById(id);
    if (el) el.hidden = isHidden;
}

function num(id) {
    const el = document.getElementById(id);
    if (!el) return NaN;
    const v = el.value.trim();
    return v === "" ? NaN : Number(v);
}

function bmi(p) {
    const w = Number(p.weight);
    const h = heightToMeters(p.height);
    return w / (h * h);
}

function category(b) {
    if (b < 18.5) return t("bmiUnder");
    else if (b < 25) return t("bmiNormal");
    else if (b < 30) return t("bmiOver");
    else return t("bmiObese");
}

function categoryKey(b) {
    if (b < 18.5) return "Underweight";
    else if (b < 25) return "Normal";
    else if (b < 30) return "Overweight";
    else return "Obese";
}

function healthAdvice(catKey) {
    if (currentLang === "ar") {
        if (catKey === "Underweight") return "مؤشر كتلة الجسم أقل من المعدل الطبيعي. يُنصح بنظام غذائي متوازن غني بالعناصر واستشارة الطبيب.";
        if (catKey === "Normal") return "مؤشر كتلة الجسم في النطاق الصحي. حافظ على النشاط البدني المنتظم والتغذية المتوازنة.";
        if (catKey === "Overweight") return "مؤشر كتلة الجسم أعلى قليلاً من الطبيعي. النشاط المنتظم ومتابعة التغذية يساعدان على التحسن.";
        return "مؤشر كتلة الجسم في نطاق السمنة. يُنصح بخطة صحية مخصصة مع الطبيب.";
    }
    if (catKey === "Underweight") return "BMI is below the normal range. Consider a balanced, nutrient-rich diet and doctor checkup.";
    if (catKey === "Normal") return "BMI is in the healthy range. Keep up regular exercise and balanced nutrition.";
    if (catKey === "Overweight") return "BMI is slightly above the normal range. Regular activity and nutrition tracking can help.";
    return "BMI is in the obese range. Consider a personalized health plan with a doctor.";
}

function findById(list, id) {
    return list.find(function (x) { return String(x.id) === String(id); });
}

function findLocation(locId) {
    if (locId === null || locId === undefined || locId === "") return null;
    return locations.find(function (l) { return String(l.id) === String(locId); }) || null;
}

function locationName(locId) {
    const loc = findLocation(locId);
    return loc ? loc.name : "—";
}

function googleMapsUrl(loc) {
    if (!loc) return "";
    if (loc.latitude !== null && loc.latitude !== undefined && loc.longitude !== null && loc.longitude !== undefined && loc.latitude !== "" && loc.longitude !== "") {
        return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(loc.latitude + "," + loc.longitude);
    }
    const q = (loc.address || loc.name || "").trim();
    if (!q) return "";
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
}

function openLocationInGoogleMaps(loc) {
    const url = googleMapsUrl(loc);
    if (!url) {
        alert("No coordinates or address saved for this location yet.");
        return;
    }
    window.open(url, "_blank", "noopener");
}

function distanceKm(lat1, lon1, lat2, lon2) {
    const toRad = function (deg) { return deg * Math.PI / 180; };
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isAdminTestRecord(rec, expectedId) {
    return !!(rec && rec.id === expectedId && String(rec.name || "").toLowerCase().includes("test"));
}

function validDate(text) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
    const parts = text.split("-").map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.getMonth() === parts[1] - 1 && d.getDate() === parts[2];
}

function dayOfWeekFromDate(text) {
    const parts = text.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]).getDay();
}

function hhmm(t) {
    if (!t) return "—";
    return String(t).slice(0, 5);
}

function timeToMinutes(t) {
    const parts = hhmm(t).split(":").map(Number);
    return parts[0] * 60 + parts[1];
}

function minutesToTime(m) {
    const h = String(Math.floor(m / 60)).padStart(2, "0");
    const min = String(m % 60).padStart(2, "0");
    return h + ":" + min;
}

function format12Hour(t) {
    const parts = hhmm(t).split(":").map(Number);
    if (parts.length < 2 || isNaN(parts[0])) return hhmm(t);
    const suffix = parts[0] >= 12 ? "PM" : "AM";
    const h12 = parts[0] % 12 === 0 ? 12 : parts[0] % 12;
    return h12 + ":" + String(parts[1]).padStart(2, "0") + " " + suffix;
}

function toLocalIsoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
}

/* ---------------- FLOATING THREE-DOTS (...) ROW MENU ---------------- */

const rowMenuEl = document.getElementById("row-menu");

function closeRowMenu() {
    if (rowMenuEl) {
        rowMenuEl.hidden = true;
        rowMenuEl.innerHTML = "";
    }
}

function openRowMenu(anchorBtn, actions) {
    if (!rowMenuEl) return;
    rowMenuEl.innerHTML = "";
    actions.forEach(function (a) {
        const item = document.createElement("button");
        item.type = "button";
        item.textContent = a.label;
        if (a.className) item.className = a.className;
        else if (a.label === "Delete") item.className = "danger";
        item.addEventListener("click", function (ev) {
            ev.stopPropagation();
            closeRowMenu();
            a.onClick();
        });
        rowMenuEl.appendChild(item);
    });

    rowMenuEl.hidden = false;
    const rect = anchorBtn.getBoundingClientRect();
    const menuW = rowMenuEl.offsetWidth || 190;
    const menuH = rowMenuEl.offsetHeight || 140;

    let left = rect.right - menuW;
    if (left < 10) left = 10;
    if (left + menuW > window.innerWidth - 10) left = window.innerWidth - menuW - 10;

    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 10) {
        top = Math.max(10, rect.top - menuH - 6);
    }

    rowMenuEl.style.left = left + "px";
    rowMenuEl.style.top = top + "px";
}

document.addEventListener("click", function () { closeRowMenu(); closeLangMenu(); closeThemeMenu(); closeNotifMenu(); });
window.addEventListener("scroll", function () { closeRowMenu(); closeLangMenu(); closeThemeMenu(); closeNotifMenu(); }, true);
document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeRowMenu(); closeLangMenu(); closeThemeMenu(); closeNotifMenu(); } });

function addRow(tbody, cells, actions) {
    const tr = document.createElement("tr");
    const table = tbody.closest("table");
    const headers = table
        ? Array.from(table.querySelectorAll("thead th")).map(function (th) { return th.textContent.trim(); })
        : [];
    const isEmptyRow = actions === undefined;
    if (isEmptyRow) tr.className = "empty-row";

    cells.forEach(function (cell, idx) {
        const td = document.createElement("td");
        if (headers[idx]) td.dataset.label = headers[idx];
        if (cell && typeof cell === "object" && cell.badge) {
            const span = document.createElement("span");
            span.className = "badge " + cell.badge;
            span.textContent = cell.text;
            td.appendChild(span);
        } else if (cell && typeof cell === "object" && cell.mapLoc) {
            const url = googleMapsUrl(cell.mapLoc);
            if (url) {
                const link = document.createElement("a");
                link.href = url;
                link.target = "_blank";
                link.rel = "noopener";
                link.className = "map-link";
                link.textContent = cell.text || "Open Maps ↗";
                td.appendChild(link);
            } else {
                td.textContent = "—";
            }
        } else if (cell && typeof cell === "object" && cell.avatarCell) {
            const wrap = document.createElement("span");
            wrap.className = "table-avatar-cell";
            const av = document.createElement("span");
            av.className = "avatar avatar-sm";
            renderAvatarElement(av, cell.avatarName || cell.text || "U", cell.avatarUrl || "");
            const txt = document.createElement("span");
            txt.textContent = cell.text || "";
            wrap.appendChild(av);
            wrap.appendChild(txt);
            td.appendChild(wrap);
        } else {
            td.textContent = cell;
            if (isEmptyRow && (cell === "" || cell === "—")) {
                td.className = "empty-placeholder-cell";
            }
        }
        tr.appendChild(td);
    });

    if (actions !== undefined) {
        const td = document.createElement("td");
        td.className = "actions-cell";
        if (actions && actions.length > 0) {
            const dots = document.createElement("button");
            dots.type = "button";
            dots.className = "dots-btn";
            dots.setAttribute("aria-label", "Row actions");
            dots.innerHTML = "&#8943;";
            dots.addEventListener("click", function (ev) {
                ev.stopPropagation();
                openRowMenu(dots, actions);
            });
            td.appendChild(dots);
        }
        tr.appendChild(td);
    }
    tbody.appendChild(tr);
}

function wirePasswordToggle(btnId, inputId) {
    const btn = document.getElementById(btnId);
    const input = document.getElementById(inputId);
    if (!btn || !input) return;
    btn.addEventListener("click", function () {
        const isHidden = input.type === "password";
        input.type = isHidden ? "text" : "password";
        this.textContent = isHidden ? "Hide" : "Show";
    });
}

wirePasswordToggle("toggle-login-pass", "login-password");
wirePasswordToggle("toggle-su-pass", "su-password");

/* ---------------- MOBILE SIDEBAR TOGGLE ---------------- */

function closeMobileSidebar() {
    const sb = document.getElementById("app-sidebar");
    if (sb) sb.classList.remove("open");
    document.body.classList.remove("drawer-open");
    setHidden("sidebar-overlay", true);
}

const sbToggle = document.getElementById("sidebar-toggle");
if (sbToggle) {
    sbToggle.addEventListener("click", function () {
        const sb = document.getElementById("app-sidebar");
        if (!sb) return;
        const willOpen = !sb.classList.contains("open");
        sb.classList.toggle("open", willOpen);
        document.body.classList.toggle("drawer-open", willOpen);
        setHidden("sidebar-overlay", !willOpen);
    });
}

const sbOverlay = document.getElementById("sidebar-overlay");
if (sbOverlay) sbOverlay.addEventListener("click", closeMobileSidebar);

function goToPortalHome() {
    if (!currentProfile) return;
    closeMobileSidebar();
    closeRowMenu();
    closeLangMenu();
    closeThemeMenu();
    const firstTab = document.querySelector("#app-nav button");
    if (firstTab) {
        firstTab.click();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
}

["mobile-brand-home", "sidebar-brand-home"].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", goToPortalHome);
    el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            goToPortalHome();
        }
    });
});

/* ---------------- EMAIL NOTIFICATIONS (EmailJS) ---------------- */

async function sendWelcomeEmail(toEmail, payload, regData) {
    if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) return;
    if (!window.emailjs) return;

    if (payload.p_role === "admin" && regData && regData.approval_status === "pending") {
        await sendAdminRequestEmail(regData.primary_admin_email, payload.p_name, toEmail);
        return;
    }

    if (payload.p_role !== "patient" && payload.p_role !== "doctor") return;

    let detailsText = "";
    if (payload.p_role === "patient") {
        const hM = heightToMeters(payload.p_height);
        const hCm = heightToCm(payload.p_height);
        const b = Number(payload.p_weight) / (hM * hM);
        detailsText =
            "Role: Patient\n" +
            "Patient ID: " + (regData && regData.id ? regData.id : "Assigned") + "\n" +
            "Full Name: " + payload.p_name + "\n" +
            (payload._phone ? "Phone: " + payload._phone + "\n" : "") +
            "Age: " + payload.p_age + " years\n" +
            "Weight: " + payload.p_weight + " Kg\n" +
            "Height: " + hCm + " cm\n" +
            "BMI: " + b.toFixed(1) + " (" + categoryKey(b) + ")";
    } else {
        detailsText =
            "Role: Doctor\n" +
            "Doctor ID: " + (regData && regData.id ? regData.id : "Assigned") + "\n" +
            "Full Name: Dr. " + payload.p_name + "\n" +
            "Age: " + payload.p_age + " years\n" +
            "Specialty: " + payload.p_specialty;
    }

    try {
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
        await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            to_email: toEmail,
            user_name: payload.p_name,
            user_role: payload.p_role === "doctor" ? "Doctor" : "Patient",
            user_id: regData && regData.id ? regData.id : "",
            user_details: detailsText
        });
    } catch (err) {
        console.warn("Welcome email skipped:", err);
    }
}

async function sendAdminRequestEmail(primaryEmail, applicantName, applicantEmail) {
    if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) return;
    if (!window.emailjs || !primaryEmail) return;

    const detailsText =
        "New Admin Approval Request\n" +
        "Applicant Name: " + applicantName + "\n" +
        "Applicant Email: " + applicantEmail + "\n" +
        "Status: Pending Primary Admin Approval\n\n" +
        "Open Health Hub -> Admin Approvals to Approve or Deny:\n" +
        window.location.origin + window.location.pathname;

    try {
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
        await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            to_email: primaryEmail,
            user_name: "Primary Admin",
            user_role: "New Admin Approval Request",
            user_id: "PENDING",
            user_details: detailsText
        });
    } catch (err) {
        console.warn("Admin request email skipped:", err);
    }
}

async function sendAdminDecisionEmail(toEmail, adminName, decision) {
    if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) return;
    if (!window.emailjs || !toEmail) return;

    const approved = decision === "approved";
    try {
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
        await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            to_email: toEmail,
            user_name: adminName || "Admin",
            user_role: approved ? "Admin Request Approved" : "Admin Request Denied",
            user_id: approved ? "APPROVED" : "DENIED",
            user_details: approved
                ? "Your Health Hub Admin account has been APPROVED by the Primary Admin! You can now log in:\n" + window.location.origin + window.location.pathname
                : "Your Health Hub Admin access request was DENIED by the Primary Admin."
        });
    } catch (err) {
        console.warn("Admin decision email skipped:", err);
    }
}

/* ---------------- AUTH TABS & ROLE PICKERS ---------------- */

document.getElementById("tab-login").addEventListener("click", function () {
    setHidden("login-form", false);
    setHidden("signup-form", true);
    showError("auth-error", "");
    showInfo("auth-info", "");
});

document.getElementById("tab-signup").addEventListener("click", function () {
    setHidden("login-form", true);
    setHidden("signup-form", false);
    showError("auth-error", "");
    showInfo("auth-info", "");
});

function setupRolePicker(containerId, prefix, onChange) {
    document.querySelectorAll("#" + containerId + " button").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll("#" + containerId + " button").forEach(function (b) { b.classList.remove("active"); });
            btn.classList.add("active");
            const role = btn.dataset.role;
            onChange(role);
            setHidden(prefix + "-patient-fields", role !== "patient");
            setHidden(prefix + "-doctor-fields", role !== "doctor");
            setHidden(prefix + "-admin-fields", role !== "admin");
        });
    });
}

setupRolePicker("signup-roles", "su", function (r) { signupRole = r; });
setupRolePicker("setup-roles", "st", function (r) { setupRole = r; });

function validPhoneNumber(raw) {
    const s = String(raw || "").trim();
    if (!s) return false;
    if (!/^[+\d\s\-()]+$/.test(s)) return false;
    const digits = s.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
}

function readRolePayload(prefix, role) {
    const name = document.getElementById(prefix + "-name").value.trim();
    if (!name) return { error: "Name cannot be empty." };

    if (role === "patient") {
        const phoneEl = document.getElementById(prefix + "-p-phone");
        const phone = phoneEl ? phoneEl.value.trim() : "";
        const age = num(prefix + "-p-age");
        const weight = num(prefix + "-p-weight");
        const heightCm = num(prefix + "-p-height");
        if (!validPhoneNumber(phone)) return { error: t("errPhoneRequired") };
        if (!Number.isInteger(age) || age < 0 || age > 120) return { error: "Age must be a whole number between 0 and 120." };
        if (!(weight >= 2 && weight <= 400)) return { error: "Weight must be between 2 and 400 Kg." };
        if (!(heightCm >= 40 && heightCm <= 250)) return { error: t("errHeightCm") };
        return {
            rpcPayload: { p_role: "patient", p_name: name, p_age: age, p_weight: weight, p_height: cmToMeters(heightCm), p_specialty: null, p_staff_code: "" },
            phone: phone
        };
    }

    if (role === "doctor") {
        const spec = document.getElementById(prefix + "-d-spec").value.trim();
        const code = document.getElementById(prefix + "-d-code").value.trim();
        if (!spec) return { error: "Specialty cannot be empty." };
        if (!code) return { error: "Doctor Access Code is required." };
        return {
            rpcPayload: { p_role: "doctor", p_name: name, p_age: 30, p_weight: null, p_height: null, p_specialty: spec, p_staff_code: code },
            phone: ""
        };
    }

    const aCode = document.getElementById(prefix + "-a-code").value.trim();
    if (!aCode) return { error: "Admin Access Code is required." };
    return {
        rpcPayload: { p_role: "admin", p_name: name, p_age: null, p_weight: null, p_height: null, p_specialty: null, p_staff_code: aCode },
        phone: ""
    };
}

/* ---------------- AUTH SUBMIT HANDLERS ---------------- */

document.getElementById("login-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    showError("auth-error", "");
    showInfo("auth-info", "");

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const pr = checkPasswordRules(password);
    if (!password || !pr.asciiOnly) {
        return showError("auth-error", t("errPasswordChars"));
    }

    setActiveLoginMethod("email");
    const { error } = await db.auth.signInWithPassword({ email: email, password: password });
    if (error) showError("auth-error", error.message);
});

async function signInWithSocialProvider(provider, btnEl) {
    showError("auth-error", "");
    showInfo("auth-info", "");
    if (!navigator.onLine) {
        return showError("auth-error", "Please connect to the internet to sign in with " + provider + ".");
    }
    if (btnEl) btnEl.disabled = true;
    try {
        setPendingOAuthMethod(provider);
        const redirectUrl = window.location.origin + window.location.pathname;
        const oauthOpts = { redirectTo: redirectUrl };
        if (provider === "google") {
            oauthOpts.queryParams = { prompt: "select_account" };
        }
        const { error } = await db.auth.signInWithOAuth({
            provider: provider,
            options: oauthOpts
        });
        if (error) {
            clearPendingOAuthMethod();
            const msg = String(error.message || "");
            if (msg.toLowerCase().includes("not enabled") || msg.toLowerCase().includes("unsupported provider")) {
                showError("auth-error", provider.charAt(0).toUpperCase() + provider.slice(1) + " login is not enabled yet in Supabase (Authentication → Providers).");
            } else {
                showError("auth-error", msg);
            }
        }
    } catch (err) {
        clearPendingOAuthMethod();
        showError("auth-error", (err && err.message) || ("Could not connect to " + provider + "."));
    } finally {
        if (btnEl) btnEl.disabled = false;
    }
}

document.querySelectorAll(".oauth-btn[data-oauth]").forEach(function (btn) {
    btn.addEventListener("click", function () {
        if (btn.dataset.oauthMode === "signup" && signupRole) {
            try { localStorage.setItem("healthhub-pending-signup-role", signupRole); } catch (_e) {}
        }
        signInWithSocialProvider(btn.dataset.oauth, btn);
    });
});

// Show any OAuth redirect error cleanly if the user cancelled or provider failed
(function checkOAuthReturnError() {
    try {
        const q = new URLSearchParams(window.location.search);
        const h = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
        const errDesc = q.get("error_description") || h.get("error_description") || q.get("error") || h.get("error");
        if (errDesc) {
            showError("auth-error", decodeURIComponent(errDesc.replace(/\+/g, " ")));
            if (window.history && window.history.replaceState) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
        }
    } catch (_e) {}
})();

document.getElementById("signup-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    showError("auth-error", "");
    showInfo("auth-info", "");

    const email = document.getElementById("su-email").value.trim();
    const password = document.getElementById("su-password").value;
    const pr = checkPasswordRules(password);
    if (!email) {
        return showError("auth-error", "Please enter a valid email.");
    }
    if (!pr.asciiOnly) {
        return showError("auth-error", t("errPasswordChars"));
    }
    if (!pr.upper || !pr.lower || !pr.num || !pr.sym || !pr.len) {
        return showError("auth-error", t("errStrongPassword"));
    }

    const parsed = readRolePayload("su", signupRole);
    if (parsed.error) return showError("auth-error", parsed.error);
    if (!pendingSignupAvatar) {
        return showError("auth-error", t("errProfilePicRequired"));
    }
    const payload = parsed.rpcPayload;
    const patientPhone = parsed.phone || "";

    isSigningUp = true;
    setActiveLoginMethod("email");
    const { data, error } = await db.auth.signUp({
        email: email,
        password: password,
        options: {
            emailRedirectTo: window.location.origin + window.location.pathname,
            data: { pending_reg: payload, pending_phone: patientPhone }
        }
    });

    if (error) {
        isSigningUp = false;
        return showError("auth-error", error.message);
    }

    if (!data.session) {
        isSigningUp = false;
        if (pendingSignupAvatar) {
            try { localStorage.setItem("healthhub-pending-avatar-" + email.toLowerCase(), pendingSignupAvatar); } catch (_e) {}
            pendingSignupAvatar = "";
            refreshAvatarPickerUi("su", "", "?");
        }
        document.getElementById("signup-form").reset();
        showInfo("auth-info", "Account created! Confirm your email, then log in — your details are already saved.");
        return;
    }

    const reg = await db.rpc("complete_registration", payload);
    isSigningUp = false;
    if (reg.error) {
        await loadUserPortal(data.session.user);
        return showError("setup-error", reg.error.message + " Try again below.");
    }

    if (payload.p_role === "patient" && patientPhone) {
        await db.rpc("update_my_patient_phone", { p_phone: patientPhone });
    }
    if (pendingSignupAvatar) {
        await safeUpdateMyAvatar(pendingSignupAvatar);
        pendingSignupAvatar = "";
        refreshAvatarPickerUi("su", "", "?");
    }

    db.auth.updateUser({ data: { pending_reg: null, pending_phone: null } });
    sendWelcomeEmail(email, Object.assign({}, payload, { _phone: patientPhone }), reg.data);
    document.getElementById("signup-form").reset();
    await loadUserPortal(data.session.user);
});

document.getElementById("setup-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    showError("setup-error", "");

    const parsed = readRolePayload("st", setupRole);
    if (parsed.error) return showError("setup-error", parsed.error);
    if (isEmailAvatarRequired() && !pendingSetupAvatar) {
        return showError("setup-error", t("errProfilePicRequired"));
    }
    const payload = parsed.rpcPayload;
    const patientPhone = parsed.phone || "";

    const reg = await db.rpc("complete_registration", payload);
    if (reg.error) return showError("setup-error", reg.error.message);

    if (payload.p_role === "patient" && patientPhone) {
        await db.rpc("update_my_patient_phone", { p_phone: patientPhone });
    }
    if (pendingSetupAvatar) {
        await safeUpdateMyAvatar(pendingSetupAvatar);
        pendingSetupAvatar = "";
        refreshAvatarPickerUi("st", "", "?");
    }

    db.auth.updateUser({ data: { pending_reg: null, pending_phone: null } });
    sendWelcomeEmail(currentUser.email, Object.assign({}, payload, { _phone: patientPhone }), reg.data);
    document.getElementById("setup-form").reset();
    await loadUserPortal(currentUser);
});

const setupLogoutBtn = document.getElementById("setup-logout-btn");
if (setupLogoutBtn) {
    setupLogoutBtn.addEventListener("click", async function () {
        clearSavedTabs();
        await db.auth.signOut();
    });
}

/* ---------------- ACTIVE LOGIN METHOD TRACKING & PROFILE PICTURE ENGINE ---------------- */

let activeLoginMethod = "";
let pendingSignupAvatar = "";
let pendingSetupAvatar = "";
let pendingProfileAvatar = null;

function setPendingOAuthMethod(provider) {
    const clean = String(provider || "").toLowerCase();
    if (clean !== "google" && clean !== "facebook") return;
    try {
        localStorage.setItem("healthhub-pending-oauth-method", JSON.stringify({ provider: clean, ts: Date.now() }));
    } catch (_e) {}
}

function clearPendingOAuthMethod() {
    try { localStorage.removeItem("healthhub-pending-oauth-method"); } catch (_e) {}
}

function setActiveLoginMethod(method) {
    const clean = String(method || "").toLowerCase();
    activeLoginMethod = clean;
    clearPendingOAuthMethod();
    try {
        if (clean) localStorage.setItem("healthhub-login-method", clean);
        else localStorage.removeItem("healthhub-login-method");
    } catch (_e) {}
}

function getStoredLoginMethod() {
    try { return String(localStorage.getItem("healthhub-login-method") || "").toLowerCase(); } catch (_e) { return ""; }
}

function parseJwtPayload(token) {
    try {
        const parts = String(token || "").split(".");
        if (parts.length < 2) return null;
        let b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        while (b64.length % 4) b64 += "=";
        return JSON.parse(atob(b64));
    } catch (_e) {
        return null;
    }
}

function resolveSessionLoginMethod(session) {
    if (!session || !session.user) {
        setActiveLoginMethod("");
        return "";
    }

    // 1. Check JWT amr (Authentication Methods References) from Supabase Auth
    const jwt = parseJwtPayload(session.access_token);
    const amr = jwt && Array.isArray(jwt.amr) ? jwt.amr : [];
    const latestAmr = amr.length > 0 ? String((amr[amr.length - 1] && amr[amr.length - 1].method) || "").toLowerCase() : "";

    if (latestAmr === "password" || latestAmr === "magiclink" || latestAmr === "otp") {
        setActiveLoginMethod("email");
        return "email";
    }

    // 2. Check if we just returned from a Google / Facebook OAuth redirect
    try {
        const rawPending = localStorage.getItem("healthhub-pending-oauth-method");
        if (rawPending) {
            const parsed = JSON.parse(rawPending);
            if (parsed && (parsed.provider === "google" || parsed.provider === "facebook") && (Date.now() - (parsed.ts || 0)) < 15 * 60 * 1000) {
                setActiveLoginMethod(parsed.provider);
                return parsed.provider;
            }
            clearPendingOAuthMethod();
        }
    } catch (_e) {}

    // 3. Respect previously tracked login method if still consistent with OAuth/email
    const stored = getStoredLoginMethod();
    if (latestAmr === "oauth") {
        if (stored === "google" || stored === "facebook") {
            activeLoginMethod = stored;
            return stored;
        }
        const appProv = String((session.user.app_metadata && session.user.app_metadata.provider) || "").toLowerCase();
        if (appProv === "google" || appProv === "facebook") {
            setActiveLoginMethod(appProv);
            return appProv;
        }
        return "";
    }

    if (stored === "email" || stored === "google" || stored === "facebook") {
        activeLoginMethod = stored;
        return stored;
    }

    const fallbackProv = String((session.user.app_metadata && session.user.app_metadata.provider) || "").toLowerCase();
    if (fallbackProv === "google" || fallbackProv === "facebook") {
        setActiveLoginMethod(fallbackProv);
        return fallbackProv;
    }
    setActiveLoginMethod("email");
    return "email";
}

async function safeUpdateMyAvatar(avatarUrl) {
    try {
        return await db.rpc("update_my_avatar", { p_avatar_url: avatarUrl });
    } catch (err) {
        return { error: err };
    }
}

function isSafeAvatarUrl(url) {
    const u = String(url || "").trim();
    if (!u) return false;
    const ul = u.toLowerCase();
    return ul.startsWith("https://")
        || ul.startsWith("data:image/jpeg;base64,")
        || ul.startsWith("data:image/jpg;base64,")
        || ul.startsWith("data:image/png;base64,")
        || ul.startsWith("data:image/webp;base64,");
}

function getEffectiveAvatarUrl(profile) {
    return (profile && typeof profile.avatar_url === "string") ? profile.avatar_url.trim() : "";
}

function getSocialAvatarInfo(user) {
    if (!user) return null;
    const method = activeLoginMethod || getStoredLoginMethod();
    // Only allow accessing the profile picture of the exact method used to log in!
    if (method !== "google" && method !== "facebook") return null;

    let foundUrl = "";
    const identities = Array.isArray(user.identities) ? user.identities : [];
    for (let i = 0; i < identities.length; i++) {
        const idObj = identities[i] || {};
        const prov = String(idObj.provider || "").toLowerCase();
        if (prov !== method) continue;
        const idData = idObj.identity_data || {};
        const candidate = idData.avatar_url || idData.picture || "";
        if (isSafeAvatarUrl(candidate)) {
            foundUrl = String(candidate).trim();
            break;
        }
    }

    if (!foundUrl && user.user_metadata) {
        const metaUrl = user.user_metadata.avatar_url || user.user_metadata.picture || "";
        if (isSafeAvatarUrl(metaUrl)) {
            const mLower = String(metaUrl).toLowerCase();
            const appProv = String((user.app_metadata && user.app_metadata.provider) || "").toLowerCase();
            const matchesGoogle = method === "google" && (appProv === "google" || mLower.includes("googleusercontent.com"));
            const matchesFacebook = method === "facebook" && (appProv === "facebook" || mLower.includes("fbcdn.net") || mLower.includes("facebook.com"));
            if (matchesGoogle || matchesFacebook) {
                foundUrl = String(metaUrl).trim();
            }
        }
    }

    if (!foundUrl) return null;
    const label = method === "google" ? t("useGooglePhotoBtn") : t("useFacebookPhotoBtn");
    return { url: foundUrl, provider: method, label: label };
}

function renderAvatarElement(el, name, avatarUrl) {
    if (!el) return;
    const fallback = (String(name || "").trim().charAt(0) || "U").toUpperCase();
    const url = String(avatarUrl || "").trim();
    el.innerHTML = "";
    if (url && isSafeAvatarUrl(url)) {
        const img = document.createElement("img");
        img.className = "avatar-img";
        img.alt = name || "Profile picture";
        img.referrerPolicy = "no-referrer";
        img.onerror = function () {
            el.innerHTML = "";
            el.textContent = fallback;
        };
        img.src = url;
        el.appendChild(img);
    } else {
        el.textContent = fallback;
    }
}

function updateSocialPhotoButtons() {
    const info = getSocialAvatarInfo(currentUser);
    ["st-avatar-social", "pm-avatar-social", "ae-social-btn"].forEach(function (id) {
        const btn = document.getElementById(id);
        if (!btn) return;
        if (info && info.url) {
            btn.textContent = info.label;
            btn.hidden = false;
        } else {
            btn.hidden = true;
        }
    });
}

function isEmailAvatarRequired() {
    const method = activeLoginMethod || getStoredLoginMethod();
    return method === "email";
}

function updateAvatarRequirementLabels() {
    const reqEmail = isEmailAvatarRequired();
    const stLbl = document.getElementById("st-avatar-label");
    const pmLbl = document.getElementById("pm-avatar-label");
    if (stLbl) stLbl.textContent = reqEmail ? t("profilePictureRequired") : t("profilePictureOptional");
    if (pmLbl) pmLbl.textContent = reqEmail ? t("profilePictureRequired") : t("profilePictureOptional");
}

function refreshAvatarPickerUi(prefix, avatarUrl, fallbackName) {
    const preview = document.getElementById(prefix + "-avatar-preview");
    const editBtn = document.getElementById(prefix + "-avatar-edit");
    const removeBtn = document.getElementById(prefix + "-avatar-remove");
    renderAvatarElement(preview, fallbackName, avatarUrl);
    if (editBtn) editBtn.hidden = !avatarUrl;
    const hideRemoveForEmail = (prefix === "pm" || prefix === "st") && isEmailAvatarRequired();
    if (removeBtn) removeBtn.hidden = !avatarUrl || hideRemoveForEmail;
    updateSocialPhotoButtons();
    updateAvatarRequirementLabels();
}

function readImageFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
        if (!file || !file.type || !file.type.startsWith("image/")) {
            return reject(new Error(t("errInvalidImage")));
        }
        if (file.size > 15 * 1024 * 1024) {
            return reject(new Error("Image is too large (max 15 MB)."));
        }
        const reader = new FileReader();
        reader.onerror = function () { reject(new Error(t("errInvalidImage"))); };
        reader.onload = function () { resolve(reader.result); };
        reader.readAsDataURL(file);
    });
}

/* Interactive Avatar Editor Modal (Zoom, Drag, Rotate, Social Import) */
const avatarEditorState = {
    img: null,
    sourceUrl: "",
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    tainted: false,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    onApply: null,
    onRemove: null
};

function clampAvatarOffsets(stageSize) {
    if (!avatarEditorState.img) return;
    const iw = avatarEditorState.img.naturalWidth || avatarEditorState.img.width || 1;
    const ih = avatarEditorState.img.naturalHeight || avatarEditorState.img.height || 1;
    const swapped = (avatarEditorState.rotation % 180) !== 0;
    const rw = swapped ? ih : iw;
    const rh = swapped ? iw : ih;
    const baseScale = Math.max(stageSize / rw, stageSize / rh);
    const drawW = rw * baseScale * avatarEditorState.zoom;
    const drawH = rh * baseScale * avatarEditorState.zoom;
    const maxX = Math.max(0, (drawW - stageSize) / 2);
    const maxY = Math.max(0, (drawH - stageSize) / 2);
    avatarEditorState.offsetX = Math.max(-maxX, Math.min(maxX, avatarEditorState.offsetX));
    avatarEditorState.offsetY = Math.max(-maxY, Math.min(maxY, avatarEditorState.offsetY));
}

function drawAvatarEditorToCanvas(canvas, size) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#0F2B34";
    ctx.fillRect(0, 0, size, size);

    if (!avatarEditorState.img) {
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.font = "600 14px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t("choosePhotoBtn"), size / 2, size / 2);
        return;
    }

    clampAvatarOffsets(240);
    const iw = avatarEditorState.img.naturalWidth || avatarEditorState.img.width || 1;
    const ih = avatarEditorState.img.naturalHeight || avatarEditorState.img.height || 1;
    const swapped = (avatarEditorState.rotation % 180) !== 0;
    const rw = swapped ? ih : iw;
    const rh = swapped ? iw : ih;
    const baseScale = Math.max(size / rw, size / rh);
    const scale = baseScale * avatarEditorState.zoom;
    const ratio = size / 240;

    ctx.save();
    ctx.translate(size / 2 + avatarEditorState.offsetX * ratio, size / 2 + avatarEditorState.offsetY * ratio);
    ctx.rotate((avatarEditorState.rotation * Math.PI) / 180);
    ctx.drawImage(avatarEditorState.img, -(iw * scale) / 2, -(ih * scale) / 2, iw * scale, ih * scale);
    ctx.restore();
}

function renderAvatarEditorPreview() {
    const canvas = document.getElementById("ae-canvas");
    const zoomInput = document.getElementById("ae-zoom");
    const zoomVal = document.getElementById("ae-zoom-val");
    if (zoomInput) zoomInput.value = String(avatarEditorState.zoom);
    if (zoomVal) zoomVal.textContent = avatarEditorState.zoom.toFixed(1) + "x";
    drawAvatarEditorToCanvas(canvas, 240);
}

function loadSourceIntoAvatarEditor(src) {
    showError("ae-error", "");
    avatarEditorState.sourceUrl = String(src || "").trim();
    avatarEditorState.zoom = 1;
    avatarEditorState.offsetX = 0;
    avatarEditorState.offsetY = 0;
    avatarEditorState.rotation = 0;
    avatarEditorState.tainted = false;
    avatarEditorState.img = null;

    if (!avatarEditorState.sourceUrl) {
        renderAvatarEditorPreview();
        return;
    }

    const isExternal = avatarEditorState.sourceUrl.toLowerCase().startsWith("https://");
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    if (isExternal) img.crossOrigin = "anonymous";

    img.onload = function () {
        avatarEditorState.img = img;
        renderAvatarEditorPreview();
    };
    img.onerror = function () {
        if (isExternal) {
            // Retry without CORS so external Google/Facebook photo still previews cleanly
            const img2 = new Image();
            img2.referrerPolicy = "no-referrer";
            img2.onload = function () {
                avatarEditorState.img = img2;
                avatarEditorState.tainted = true;
                renderAvatarEditorPreview();
            };
            img2.onerror = function () {
                showError("ae-error", t("errInvalidImage"));
                renderAvatarEditorPreview();
            };
            img2.src = avatarEditorState.sourceUrl;
        } else {
            showError("ae-error", t("errInvalidImage"));
            renderAvatarEditorPreview();
        }
    };
    img.src = avatarEditorState.sourceUrl;
}

function openAvatarEditor(opts) {
    const modal = document.getElementById("avatar-editor-modal");
    if (!modal) return;
    avatarEditorState.onApply = (opts && opts.onApply) || null;
    avatarEditorState.onRemove = (opts && opts.onRemove) || null;
    const removeBtn = document.getElementById("ae-remove-btn");
    if (removeBtn) removeBtn.hidden = !(opts && opts.canRemove && opts.initialUrl);
    updateSocialPhotoButtons();
    loadSourceIntoAvatarEditor((opts && opts.initialUrl) || "");
    modal.hidden = false;
}

function closeAvatarEditor() {
    const modal = document.getElementById("avatar-editor-modal");
    if (modal) modal.hidden = true;
    avatarEditorState.dragging = false;
    showError("ae-error", "");
}

function exportEditedAvatar() {
    if (!avatarEditorState.sourceUrl) return "";
    if (avatarEditorState.tainted || !avatarEditorState.img) {
        return avatarEditorState.sourceUrl;
    }
    try {
        const out = document.createElement("canvas");
        out.width = 256;
        out.height = 256;
        drawAvatarEditorToCanvas(out, 256);
        return out.toDataURL("image/jpeg", 0.85);
    } catch (_e) {
        return avatarEditorState.sourceUrl;
    }
}

(function initAvatarEditorControls() {
    const stage = document.getElementById("ae-stage");
    const zoomInput = document.getElementById("ae-zoom");
    const rotateBtn = document.getElementById("ae-rotate-btn");
    const resetBtn = document.getElementById("ae-reset-btn");
    const changeBtn = document.getElementById("ae-change-btn");
    const socialBtn = document.getElementById("ae-social-btn");
    const fileInput = document.getElementById("ae-file");
    const applyBtn = document.getElementById("ae-apply-btn");
    const removeBtn = document.getElementById("ae-remove-btn");

    ["ae-close", "ae-cancel"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", closeAvatarEditor);
    });

    if (stage) {
        stage.addEventListener("pointerdown", function (ev) {
            if (!avatarEditorState.img) return;
            avatarEditorState.dragging = true;
            avatarEditorState.dragStartX = ev.clientX;
            avatarEditorState.dragStartY = ev.clientY;
            avatarEditorState.dragOriginX = avatarEditorState.offsetX;
            avatarEditorState.dragOriginY = avatarEditorState.offsetY;
            stage.classList.add("dragging");
            if (stage.setPointerCapture) {
                try { stage.setPointerCapture(ev.pointerId); } catch (_e) {}
            }
        });
        stage.addEventListener("pointermove", function (ev) {
            if (!avatarEditorState.dragging) return;
            avatarEditorState.offsetX = avatarEditorState.dragOriginX + (ev.clientX - avatarEditorState.dragStartX);
            avatarEditorState.offsetY = avatarEditorState.dragOriginY + (ev.clientY - avatarEditorState.dragStartY);
            renderAvatarEditorPreview();
        });
        const stopDrag = function () {
            avatarEditorState.dragging = false;
            stage.classList.remove("dragging");
        };
        stage.addEventListener("pointerup", stopDrag);
        stage.addEventListener("pointercancel", stopDrag);
    }

    if (zoomInput) {
        zoomInput.addEventListener("input", function () {
            avatarEditorState.zoom = Math.max(1, Math.min(3, parseFloat(zoomInput.value) || 1));
            renderAvatarEditorPreview();
        });
    }

    if (rotateBtn) {
        rotateBtn.addEventListener("click", function () {
            avatarEditorState.rotation = (avatarEditorState.rotation + 90) % 360;
            renderAvatarEditorPreview();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", function () {
            avatarEditorState.zoom = 1;
            avatarEditorState.offsetX = 0;
            avatarEditorState.offsetY = 0;
            avatarEditorState.rotation = 0;
            renderAvatarEditorPreview();
        });
    }

    if (changeBtn && fileInput) {
        changeBtn.addEventListener("click", function () { fileInput.click(); });
        fileInput.addEventListener("change", async function () {
            const file = fileInput.files && fileInput.files[0];
            fileInput.value = "";
            if (!file) return;
            try {
                const dataUrl = await readImageFileAsDataUrl(file);
                loadSourceIntoAvatarEditor(dataUrl);
            } catch (err) {
                showError("ae-error", (err && err.message) || t("errInvalidImage"));
            }
        });
    }

    if (socialBtn) {
        socialBtn.addEventListener("click", function () {
            const info = getSocialAvatarInfo(currentUser);
            if (info && info.url) {
                loadSourceIntoAvatarEditor(info.url);
            }
        });
    }

    if (applyBtn) {
        applyBtn.addEventListener("click", async function () {
            if (!avatarEditorState.sourceUrl) {
                return showError("ae-error", "Please choose a photo first or click Cancel.");
            }
            const edited = exportEditedAvatar();
            if (avatarEditorState.onApply) {
                applyBtn.disabled = true;
                try {
                    const ok = await avatarEditorState.onApply(edited);
                    if (ok !== false) closeAvatarEditor();
                } finally {
                    applyBtn.disabled = false;
                }
            } else {
                closeAvatarEditor();
            }
        });
    }

    if (removeBtn) {
        removeBtn.addEventListener("click", async function () {
            if (avatarEditorState.onRemove) {
                removeBtn.disabled = true;
                try {
                    const ok = await avatarEditorState.onRemove();
                    if (ok !== false) closeAvatarEditor();
                } finally {
                    removeBtn.disabled = false;
                }
            } else {
                closeAvatarEditor();
            }
        });
    }
})();

function wireAvatarPicker(prefix, getUrl, setUrl, getName, errId, onChange) {
    const pickBtn = document.getElementById(prefix + "-avatar-pick");
    const editBtn = document.getElementById(prefix + "-avatar-edit");
    const socialBtn = document.getElementById(prefix + "-avatar-social");
    const removeBtn = document.getElementById(prefix + "-avatar-remove");
    const fileInput = document.getElementById(prefix + "-avatar-file");
    const nameInput = document.getElementById(prefix + "-name");

    function applyNewUrl(val) {
        setUrl(val);
        refreshAvatarPickerUi(prefix, val, getName());
        if (onChange) onChange(val);
    }

    if (pickBtn && fileInput) {
        pickBtn.addEventListener("click", function () { fileInput.click(); });
        fileInput.addEventListener("change", async function () {
            const file = fileInput.files && fileInput.files[0];
            fileInput.value = "";
            if (!file) return;
            showError(errId, "");
            try {
                const rawDataUrl = await readImageFileAsDataUrl(file);
                openAvatarEditor({
                    initialUrl: rawDataUrl,
                    canRemove: false,
                    onApply: function (editedUrl) {
                        applyNewUrl(editedUrl);
                        return true;
                    }
                });
            } catch (err) {
                showError(errId, (err && err.message) || t("errInvalidImage"));
            }
        });
    }

    if (editBtn) {
        editBtn.addEventListener("click", function () {
            const cur = getUrl();
            if (!cur) return;
            const allowRemove = !((prefix === "pm" || prefix === "st") && isEmailAvatarRequired());
            openAvatarEditor({
                initialUrl: cur,
                canRemove: allowRemove,
                onApply: function (editedUrl) {
                    applyNewUrl(editedUrl);
                    return true;
                },
                onRemove: allowRemove ? function () {
                    applyNewUrl("");
                    return true;
                } : null
            });
        });
    }

    if (socialBtn) {
        socialBtn.addEventListener("click", function () {
            const info = getSocialAvatarInfo(currentUser);
            if (!info || !info.url) return;
            applyNewUrl(info.url);
        });
    }

    if (removeBtn) {
        removeBtn.addEventListener("click", function () {
            applyNewUrl("");
        });
    }

    if (nameInput) {
        nameInput.addEventListener("input", function () {
            if (!getUrl()) {
                refreshAvatarPickerUi(prefix, "", getName());
            }
        });
    }
}

wireAvatarPicker(
    "su",
    function () { return pendingSignupAvatar; },
    function (v) { pendingSignupAvatar = v; },
    function () { return (document.getElementById("su-name") && document.getElementById("su-name").value) || "?"; },
    "auth-error",
    null
);

wireAvatarPicker(
    "st",
    function () { return pendingSetupAvatar; },
    function (v) { pendingSetupAvatar = v; },
    function () { return (document.getElementById("st-name") && document.getElementById("st-name").value) || "?"; },
    "setup-error",
    null
);

wireAvatarPicker(
    "pm",
    function () { return pendingProfileAvatar !== null ? pendingProfileAvatar : getEffectiveAvatarUrl(currentProfile); },
    function (v) { pendingProfileAvatar = v; },
    function () { return (document.getElementById("pm-name") && document.getElementById("pm-name").value) || (currentProfile && currentProfile.full_name) || "U"; },
    "pm-error",
    function (v) {
        const displayName = (document.getElementById("pm-name") && document.getElementById("pm-name").value) || (currentProfile && currentProfile.full_name) || "U";
        renderAvatarElement(document.getElementById("pm-big-avatar"), displayName, v);
    }
);

async function saveAvatarDirectly(newUrl) {
    if (!currentUser || !currentProfile) return false;
    const avRes = await db.rpc("update_my_avatar", { p_avatar_url: newUrl });
    if (avRes.error) {
        showError("ae-error", avRes.error.message || "Could not save profile picture.");
        return false;
    }
    currentProfile.avatar_url = newUrl;
    pendingProfileAvatar = null;
    try {
        if (!newUrl) localStorage.setItem("healthhub-avatar-cleared-" + currentUser.id, "1");
        else localStorage.removeItem("healthhub-avatar-cleared-" + currentUser.id);
    } catch (_e) {}
    const displayName = currentProfile.full_name || currentUser.email || "User";
    updateProfileButton();
    renderAvatarElement(document.getElementById("pm-big-avatar"), displayName, newUrl);
    refreshAvatarPickerUi("pm", newUrl, displayName);
    showInfo("pm-info", newUrl ? "Profile picture updated!" : "Profile picture removed.");
    return true;
}

const pmQuickAvatarBtn = document.getElementById("pm-avatar-quick-edit");
if (pmQuickAvatarBtn) {
    pmQuickAvatarBtn.addEventListener("click", function () {
        if (!currentProfile || !currentUser) return;
        const curUrl = pendingProfileAvatar !== null ? pendingProfileAvatar : getEffectiveAvatarUrl(currentProfile);
        const allowRemove = !isEmailAvatarRequired() && Boolean(curUrl);
        openAvatarEditor({
            initialUrl: curUrl,
            canRemove: allowRemove,
            onApply: function (editedUrl) {
                return saveAvatarDirectly(editedUrl);
            },
            onRemove: allowRemove ? function () {
                return saveAvatarDirectly("");
            } : null
        });
    });
}

/* Post-Login Social Avatar Consent Prompt (Google/Facebook) & Obligatory Avatar Guard (Email) */
let pendingSocialPromptInfo = null;

function openSocialAvatarPrompt(socialInfo, user) {
    if (!socialInfo || !socialInfo.url || !user) return;
    pendingSocialPromptInfo = { info: socialInfo, userId: user.id };
    const provTitle = socialInfo.provider === "google" ? "Google" : "Facebook";
    const isAr = currentLang === "ar";
    const titleEl = document.getElementById("sap-title");
    const msgEl = document.getElementById("sap-msg");
    if (titleEl) {
        titleEl.textContent = isAr
            ? ("استخدام صورة حساب " + provTitle + "؟")
            : ("Use Your " + provTitle + " Profile Picture?");
    }
    if (msgEl) {
        msgEl.textContent = isAr
            ? ("هل ترغب في استخدام صورة حسابك على " + provTitle + " تلقائياً كصورتك الشخصية؟ يمكنك تعديلها أو إزالتها في أي وقت.")
            : ("Would you like to automatically use your " + provTitle + " profile picture? You can edit or remove it anytime.");
    }
    renderAvatarElement(document.getElementById("sap-preview"), (currentProfile && currentProfile.full_name) || "U", socialInfo.url);
    showError("sap-error", "");
    setHidden("social-avatar-prompt-modal", false);
}

function openRequiredEmailAvatarModal(profile, user) {
    const name = (profile && profile.full_name) || (user && user.email) || "U";
    renderAvatarElement(document.getElementById("req-avatar-preview"), name, "");
    showError("req-avatar-error", "");
    setHidden("required-avatar-modal", false);
}

function maybeHandlePostLoginAvatarPolicy(user, profile) {
    if (!user || !profile || !navigator.onLine) return;
    if (getEffectiveAvatarUrl(profile)) {
        setHidden("required-avatar-modal", true);
        setHidden("social-avatar-prompt-modal", true);
        return;
    }

    if (isEmailAvatarRequired()) {
        openRequiredEmailAvatarModal(profile, user);
        return;
    }

    const socialInfo = getSocialAvatarInfo(user);
    if (socialInfo && socialInfo.url) {
        const askKey = "healthhub-social-pic-asked-" + user.id + "-" + socialInfo.provider;
        let alreadyAsked = "";
        try { alreadyAsked = localStorage.getItem(askKey) || ""; } catch (_e) {}
        if (!alreadyAsked) {
            openSocialAvatarPrompt(socialInfo, user);
        }
    }
}

(function wireAvatarPolicyModals() {
    const acceptBtn = document.getElementById("sap-accept-btn");
    const uploadBtn = document.getElementById("sap-upload-btn");
    const declineBtn = document.getElementById("sap-decline-btn");
    const reqPickBtn = document.getElementById("req-avatar-pick");
    const reqFile = document.getElementById("req-avatar-file");
    const reqLogout = document.getElementById("req-avatar-logout");

    if (acceptBtn) {
        acceptBtn.addEventListener("click", async function () {
            if (!pendingSocialPromptInfo) return;
            const { info, userId } = pendingSocialPromptInfo;
            const askKey = "healthhub-social-pic-asked-" + userId + "-" + info.provider;
            acceptBtn.disabled = true;
            showError("sap-error", "");
            try {
                const ok = await saveAvatarDirectly(info.url);
                if (ok) {
                    try { localStorage.setItem(askKey, "accepted"); } catch (_e) {}
                    pendingSocialPromptInfo = null;
                    setHidden("social-avatar-prompt-modal", true);
                } else {
                    showError("sap-error", "Could not save profile picture. Please try again.");
                }
            } finally {
                acceptBtn.disabled = false;
            }
        });
    }

    if (uploadBtn) {
        uploadBtn.addEventListener("click", function () {
            if (pendingSocialPromptInfo) {
                const { info, userId } = pendingSocialPromptInfo;
                try { localStorage.setItem("healthhub-social-pic-asked-" + userId + "-" + info.provider, "custom"); } catch (_e) {}
            }
            pendingSocialPromptInfo = null;
            setHidden("social-avatar-prompt-modal", true);
            openAvatarEditor({
                initialUrl: "",
                canRemove: false,
                onApply: function (editedUrl) {
                    return saveAvatarDirectly(editedUrl);
                }
            });
        });
    }

    if (declineBtn) {
        declineBtn.addEventListener("click", function () {
            if (pendingSocialPromptInfo) {
                const { info, userId } = pendingSocialPromptInfo;
                try {
                    localStorage.setItem("healthhub-social-pic-asked-" + userId + "-" + info.provider, "declined");
                    localStorage.setItem("healthhub-avatar-cleared-" + userId, "1");
                } catch (_e) {}
            }
            pendingSocialPromptInfo = null;
            setHidden("social-avatar-prompt-modal", true);
        });
    }

    if (reqPickBtn && reqFile) {
        reqPickBtn.addEventListener("click", function () { reqFile.click(); });
        reqFile.addEventListener("change", async function () {
            const file = reqFile.files && reqFile.files[0];
            reqFile.value = "";
            if (!file) return;
            showError("req-avatar-error", "");
            try {
                const rawUrl = await readImageFileAsDataUrl(file);
                openAvatarEditor({
                    initialUrl: rawUrl,
                    canRemove: false,
                    onApply: async function (editedUrl) {
                        const ok = await saveAvatarDirectly(editedUrl);
                        if (ok) setHidden("required-avatar-modal", true);
                        return ok;
                    }
                });
            } catch (err) {
                showError("req-avatar-error", (err && err.message) || t("errInvalidImage"));
            }
        });
    }

    if (reqLogout) {
        reqLogout.addEventListener("click", async function () {
            setHidden("required-avatar-modal", true);
            clearSavedTabs();
            await db.auth.signOut();
        });
    }
})();

/* ---------------- PROFILE MODAL & ADMIN SWITCHER ---------------- */

let pendingSwitchRole = "admin";

function populateImpersonateSelect(role) {
    const sel = document.getElementById("pm-impersonate-select");
    const applyBtn = document.getElementById("pm-apply-view");
    if (!sel || !applyBtn) return;

    sel.innerHTML = "";
    if (role === "admin") {
        sel.hidden = true;
        applyBtn.hidden = activeViewRole === "admin";
        applyBtn.textContent = "Back to Admin";
        return;
    }

    if (role === "patient") {
        if (patients.length === 0) {
            sel.add(new Option("No patients available", ""));
            applyBtn.hidden = true;
        } else {
            patients.forEach(function (p) { sel.add(new Option(p.name + " (" + p.id + ")", p.id)); });
            if (activeViewRole === "patient" && actingAsId && findById(patients, actingAsId)) sel.value = actingAsId;
            applyBtn.hidden = false;
            applyBtn.textContent = "Act as Patient";
        }
        sel.hidden = false;
    } else if (role === "doctor") {
        if (doctors.length === 0) {
            sel.add(new Option("No doctors available", ""));
            applyBtn.hidden = true;
        } else {
            doctors.forEach(function (d) { sel.add(new Option("Dr. " + d.name + " (" + d.id + ")", d.id)); });
            if (activeViewRole === "doctor" && actingAsId && findById(doctors, actingAsId)) sel.value = actingAsId;
            applyBtn.hidden = false;
            applyBtn.textContent = "Act as Doctor";
        }
        sel.hidden = false;
    }
}

function setProfileTab(mode) {
    const isEdit = mode === "edit";
    const tabView = document.getElementById("pm-tab-view");
    const tabEdit = document.getElementById("pm-tab-edit");
    if (tabView) tabView.classList.toggle("active", !isEdit);
    if (tabEdit) tabEdit.classList.toggle("active", isEdit);
    setHidden("pm-view", isEdit);
    setHidden("pm-edit-form", !isEdit);
    showError("pm-error", "");
    showInfo("pm-info", "");

    if (isEdit) {
        populateProfileEditForm();
    }
}

function updateLiveBmiPreview() {
    const preview = document.getElementById("pm-bmi-preview");
    if (!preview) return;
    const w = num("pm-p-weight");
    const hCm = num("pm-p-height");
    if (w >= 2 && w <= 400 && hCm >= 40 && hCm <= 250) {
        const hM = hCm / 100;
        const b = w / (hM * hM);
        const cat = category(b);
        preview.innerHTML = t("liveBmiLabel") + " <strong>" + b.toFixed(1) + " (" + cat + ")</strong>";
    } else {
        preview.innerHTML = t("liveBmiLabel") + " <strong>" + t("liveBmiInvalid") + "</strong>";
    }
}

function localizedRoleLabel(role, isPrimary) {
    if (role === "admin") {
        if (isPrimary) return t("primaryAdmin");
        if (currentProfile && currentProfile.role === "admin" && !canCurrentAdminEdit()) {
            return t("roleAdmin") + " (" + t("viewOnlyBadge") + ")";
        }
        return t("roleAdmin");
    }
    if (role === "doctor") return t("roleDoctor");
    return t("rolePatient");
}

function populateProfileEditForm() {
    if (!currentProfile || !currentUser) return;
    const roleLabel = localizedRoleLabel(currentProfile.role, currentProfile.is_primary_admin);

    pendingProfileAvatar = null;
    refreshAvatarPickerUi("pm", getEffectiveAvatarUrl(currentProfile), currentProfile.full_name || currentUser.email || "U");

    document.getElementById("pm-name").value = currentProfile.full_name || "";
    const emailRead = document.getElementById("pm-email-readonly");
    const roleRead = document.getElementById("pm-role-readonly");
    if (emailRead) emailRead.value = currentUser.email || "";
    if (roleRead) roleRead.value = roleLabel;

    const isP = currentProfile.role === "patient";
    const isD = currentProfile.role === "doctor";
    setHidden("pm-patient-fields", !isP);
    setHidden("pm-doctor-fields", !isD);

    if (isP && myPatient) {
        const pPhoneEl = document.getElementById("pm-p-phone");
        if (pPhoneEl) pPhoneEl.value = myPatient.phone || "";
        document.getElementById("pm-p-age").value = myPatient.age;
        document.getElementById("pm-p-weight").value = myPatient.weight;
        document.getElementById("pm-p-height").value = heightToCm(myPatient.height);
        updateLiveBmiPreview();
    } else if (isD && myDoctor) {
        document.getElementById("pm-d-spec").value = myDoctor.specialty;
        const feeEl = document.getElementById("pm-d-fee");
        if (feeEl) feeEl.value = myDoctor.consultation_fee != null ? myDoctor.consultation_fee : 300;
    }

    renderProfileLanguageManager();
}

function openProfileModal(initialTab) {
    if (!currentProfile || !currentUser) return;
    closeMobileSidebar();
    closeLangMenu();
    showError("pm-error", "");
    showInfo("pm-info", "");

    const name = currentProfile.full_name || currentUser.email || "User";
    const roleLabel = localizedRoleLabel(currentProfile.role, currentProfile.is_primary_admin);

    let idTag = "";
    if (currentProfile.role === "patient" && myPatient) idTag = " · " + myPatient.id;
    else if (currentProfile.role === "doctor" && myDoctor) idTag = " · " + myDoctor.id;

    renderAvatarElement(document.getElementById("pm-big-avatar"), name, getEffectiveAvatarUrl(currentProfile));
    document.getElementById("pm-banner-name").textContent = name;
    document.getElementById("pm-banner-badge").textContent = roleLabel + idTag;
    document.getElementById("pm-banner-email").textContent = currentUser.email || "";

    const details = document.getElementById("pm-details");
    details.innerHTML = "";

    const rows = [
        [t("accountRole"), roleLabel],
        [t("fullName"), currentProfile.full_name],
        [t("email"), currentUser.email],
        [t("languagesTitle"), enabledLanguages.map(function (c) { return getLangMeta(c).native; }).join(", ")]
    ];

    if (currentProfile.role === "patient" && myPatient) {
        const b = bmi(myPatient);
        rows.push([t("patientId"), myPatient.id]);
        rows.push([t("colPhone"), myPatient.phone || "—"]);
        rows.push([t("colAge"), myPatient.age + " " + t("unitYrs")]);
        rows.push([t("colWeight"), myPatient.weight + " " + t("unitKg")]);
        rows.push([t("colHeight"), heightToCm(myPatient.height) + " " + t("unitCm")]);
        rows.push([t("colBmi"), b.toFixed(1) + " (" + category(b) + ")"]);
    } else if (currentProfile.role === "doctor" && myDoctor) {
        rows.push(["Doctor ID", myDoctor.id]);
        rows.push([t("colSpecialty"), myDoctor.specialty]);
    }

    rows.forEach(function (pair) {
        const card = document.createElement("div");
        card.className = "report-stat";
        const label = document.createElement("small");
        label.textContent = pair[0];
        const val = document.createElement("strong");
        val.textContent = pair[1];
        card.appendChild(label);
        card.appendChild(val);
        details.appendChild(card);
    });

    const switchBox = document.getElementById("pm-admin-switch");
    if (switchBox) {
        const isAdmin = currentProfile.role === "admin";
        switchBox.hidden = !isAdmin;
        if (isAdmin) {
            pendingSwitchRole = activeViewRole || "admin";
            document.querySelectorAll("#pm-role-btns button").forEach(function (b) {
                b.classList.toggle("active", b.dataset.view === pendingSwitchRole);
            });
            populateImpersonateSelect(pendingSwitchRole);
        }
    }

    setProfileTab(initialTab === "edit" ? "edit" : "view");
    setHidden("profile-modal", false);
}

function closeProfileModal() {
    setHidden("profile-modal", true);
}

document.getElementById("profile-btn").addEventListener("click", function () { openProfileModal("view"); });
document.getElementById("pm-close").addEventListener("click", closeProfileModal);
document.getElementById("pm-tab-view").addEventListener("click", function () { setProfileTab("view"); });
document.getElementById("pm-tab-edit").addEventListener("click", function () { setProfileTab("edit"); });
document.getElementById("pm-cancel-edit").addEventListener("click", function () { setProfileTab("view"); });
document.getElementById("pm-p-weight").addEventListener("input", updateLiveBmiPreview);
document.getElementById("pm-p-height").addEventListener("input", updateLiveBmiPreview);

document.querySelectorAll("#pm-role-btns button").forEach(function (btn) {
    btn.addEventListener("click", function () {
        document.querySelectorAll("#pm-role-btns button").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        pendingSwitchRole = btn.dataset.view;
        populateImpersonateSelect(pendingSwitchRole);
    });
});

document.getElementById("pm-apply-view").addEventListener("click", async function () {
    if (!currentProfile || currentProfile.role !== "admin") return;
    const sel = document.getElementById("pm-impersonate-select");
    if (pendingSwitchRole === "admin") {
        activeViewRole = "admin";
        actingAsId = null;
    } else {
        const chosenId = sel ? sel.value : "";
        if (!chosenId) return showError("pm-error", "Please select a record first.");
        activeViewRole = pendingSwitchRole;
        actingAsId = chosenId;
    }
    closeProfileModal();
    lastDataHash = "";
    lastSlotsKey = "";
    selectedBookingDate = "";
    selectedBookingTime = "";
    applyPortalView();
    await loadAll(false);
});

document.getElementById("pm-edit-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    showError("pm-error", "");
    showInfo("pm-info", "");

    const name = document.getElementById("pm-name").value.trim();
    if (!name) return showError("pm-error", "Name cannot be empty.");
    const effectivePmAvatar = pendingProfileAvatar !== null ? pendingProfileAvatar : getEffectiveAvatarUrl(currentProfile);
    if (isEmailAvatarRequired() && !effectivePmAvatar) {
        return showError("pm-error", t("errProfilePicRequired"));
    }

    let rpcArgs = { p_name: name, p_age: null, p_weight: null, p_height: null, p_specialty: null };

    let doctorFeeToSave = null;
    let patientPhoneToSave = null;
    if (currentProfile.role === "patient") {
        const phone = (document.getElementById("pm-p-phone") && document.getElementById("pm-p-phone").value.trim()) || "";
        const age = num("pm-p-age");
        const weight = num("pm-p-weight");
        const heightCm = num("pm-p-height");
        if (!validPhoneNumber(phone)) return showError("pm-error", t("errPhoneRequired"));
        if (!Number.isInteger(age) || age < 0 || age > 120) return showError("pm-error", "Age must be a whole number between 0 and 120.");
        if (!(weight >= 2 && weight <= 400)) return showError("pm-error", "Weight must be between 2 and 400 Kg.");
        if (!(heightCm >= 40 && heightCm <= 250)) return showError("pm-error", t("errHeightCm"));
        rpcArgs.p_age = age;
        rpcArgs.p_weight = weight;
        rpcArgs.p_height = cmToMeters(heightCm);
        patientPhoneToSave = phone;
    } else if (currentProfile.role === "doctor") {
        const spec = document.getElementById("pm-d-spec").value.trim();
        const feeVal = num("pm-d-fee");
        if (!spec) return showError("pm-error", "Specialty cannot be empty.");
        if (Number.isNaN(feeVal) || feeVal < 0) return showError("pm-error", "Consultation fee must be 0 or greater.");
        rpcArgs.p_age = (myDoctor && Number.isInteger(myDoctor.age)) ? myDoctor.age : 30;
        rpcArgs.p_specialty = spec;
        doctorFeeToSave = feeVal;
    }

    const { error } = await db.rpc("update_my_profile", rpcArgs);
    if (error) return showError("pm-error", error.message);

    if (patientPhoneToSave !== null && myPatient) {
        await db.rpc("update_my_patient_phone", { p_phone: patientPhoneToSave });
    }
    if (doctorFeeToSave !== null && myDoctor) {
        await db.rpc("update_my_doctor_fee", { p_fee: doctorFeeToSave });
    }
    if (pendingProfileAvatar !== null) {
        const avRes = await db.rpc("update_my_avatar", { p_avatar_url: pendingProfileAvatar });
        if (avRes.error) {
            return showError("pm-error", avRes.error.message || "Could not save profile picture. Make sure supabase_profile_picture_upgrade.sql was run in Supabase.");
        }
        currentProfile.avatar_url = pendingProfileAvatar;
        try {
            if (!pendingProfileAvatar) localStorage.setItem("healthhub-avatar-cleared-" + currentUser.id, "1");
            else localStorage.removeItem("healthhub-avatar-cleared-" + currentUser.id);
        } catch (_e) {}
        pendingProfileAvatar = null;
    }

    currentProfile.full_name = name;
    updateProfileButton();
    await loadAll();
    openProfileModal("view");
    showInfo("pm-info", "Profile saved successfully!");
});

function clearSavedTabs() {
    ["patient", "doctor", "admin"].forEach(function (r) {
        localStorage.removeItem("healthhub-last-tab-" + r);
    });
    localStorage.removeItem("healthhub-offline-state");
    localStorage.removeItem("healthhub-offline-queue");
    setActiveLoginMethod("");
}

document.getElementById("pm-logout-btn").addEventListener("click", async function () {
    closeProfileModal();
    if (isDemoMode) {
        exitDemoMode();
        return;
    }
    clearSavedTabs();
    await db.auth.signOut();
});

document.getElementById("pm-edit-logout-btn").addEventListener("click", async function () {
    closeProfileModal();
    if (isDemoMode) {
        exitDemoMode();
        return;
    }
    clearSavedTabs();
    await db.auth.signOut();
});

function updateProfileButton() {
    if (!currentProfile) return;
    const btn = document.getElementById("profile-btn");
    const name = currentProfile.full_name || currentUser.email || "User";
    renderAvatarElement(document.getElementById("profile-avatar"), name, getEffectiveAvatarUrl(currentProfile));
    document.getElementById("profile-btn-name").textContent = name;
    btn.hidden = false;
}

/* ---------------- SIDEBAR NAVIGATION, SESSION & LIVE SYNC ---------------- */

function buildNav(tabs) {
    const nav = document.getElementById("app-nav");
    nav.innerHTML = "";
    const viewRole = activeViewRole || (currentProfile ? currentProfile.role : "");
    const savedSection = viewRole ? localStorage.getItem("healthhub-last-tab-" + viewRole) : "";
    const initialTab = tabs.find(function (t) { return t.sectionId === savedSection; }) || tabs[0];

    tabs.forEach(function (t) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = (t.icon ? t.icon + "  " : "") + t.label;
        btn.dataset.section = t.sectionId;
        btn.dataset.bg = t.bg;
        btn.dataset.baseLabel = (t.icon ? t.icon + "  " : "") + t.label;
        if (initialTab && t.sectionId === initialTab.sectionId) btn.classList.add("active");
        btn.addEventListener("click", function () {
            showSection(t.sectionId, t.bg);
            nav.querySelectorAll("button").forEach(function (b) { b.classList.remove("active"); });
            btn.classList.add("active");
            closeMobileSidebar();
        });
        nav.appendChild(btn);
    });
    if (initialTab) {
        showSection(initialTab.sectionId, initialTab.bg);
    }
}

function showSection(sectionId, bgKey) {
    closeRowMenu();
    document.querySelectorAll("#app-main section").forEach(function (s) {
        s.hidden = true;
        s.classList.remove("section-enter-3d");
    });
    const target = document.getElementById(sectionId);
    if (target) {
        target.hidden = false;
        void target.offsetWidth;
        target.classList.add("section-enter-3d");
    }
    document.body.dataset.bg = bgKey || "auth";
    const viewRole = activeViewRole || (currentProfile ? currentProfile.role : "");
    if (viewRole && sectionId) {
        localStorage.setItem("healthhub-last-tab-" + viewRole, sectionId);
    }
}

function applyPortalView() {
    if (!currentProfile) return;
    const viewRole = activeViewRole || currentProfile.role;
    const baseRoleLabel = localizedRoleLabel(currentProfile.role, currentProfile.is_primary_admin);
    const targetRoleLabel = localizedRoleLabel(viewRole, false);

    const badgeText = (currentProfile.role === "admin" && viewRole !== "admin" && actingAsId)
        ? baseRoleLabel + " → " + targetRoleLabel + " (" + actingAsId + ")"
        : baseRoleLabel;

    const badge = document.getElementById("role-badge");
    badge.textContent = badgeText;
    badge.hidden = false;
    const mobileBadge = document.getElementById("mobile-role-badge");
    if (mobileBadge) mobileBadge.textContent = badgeText;
    const desktopBadge = document.getElementById("desktop-role-badge");
    if (desktopBadge) desktopBadge.textContent = badgeText;

    if (viewRole === "patient") {
        buildNav([
            { icon: "❤️", label: t("navMyHealth"), sectionId: "patient-profile-sec", bg: "patients" },
            { icon: "📅", label: t("navAppointments"), sectionId: "patient-appts-sec", bg: "appointments" },
            { icon: "📞", label: t("navCustomerService"), sectionId: "customer-service-sec", bg: "patients" }
        ]);
    } else if (viewRole === "doctor") {
        buildNav([
            { icon: "🩺", label: t("navDashboard"), sectionId: "doctor-home-sec", bg: "doctors" },
            { icon: "📺", label: t("navLiveQueue"), sectionId: "queue-sec", bg: "appointments" },
            { icon: "📅", label: t("navMyAppts"), sectionId: "doctor-appts-sec", bg: "appointments" },
            { icon: "🧑‍🤝‍🧑", label: t("navMyPatients"), sectionId: "doctor-patients-sec", bg: "doctors" },
            { icon: "🎟️", label: t("navPackages"), sectionId: "packages-sec", bg: "doctors" },
            { icon: "🕒", label: t("navMyAvail"), sectionId: "doctor-avail-sec", bg: "doctors" },
            { icon: "📞", label: t("navCustomerService"), sectionId: "customer-service-sec", bg: "doctors" }
        ]);
    } else {
        const adminTabs = [
            { icon: "📺", label: t("navLiveQueue"), sectionId: "queue-sec", bg: "admin" },
            { icon: "🧑‍🤝‍🧑", label: t("navPatients"), sectionId: "patients", bg: "admin" },
            { icon: "🩺", label: t("navDoctors"), sectionId: "doctors", bg: "admin" },
            { icon: "📅", label: t("navAppointments"), sectionId: "appointments", bg: "admin" },
            { icon: "🎟️", label: t("navPackages"), sectionId: "packages-sec", bg: "admin" },
            { icon: "💳", label: t("navPayments"), sectionId: "payments-sec", bg: "admin" },
            { icon: "📍", label: t("navLocations"), sectionId: "locations", bg: "admin" },
            { icon: "🎨", label: t("navBranding"), sectionId: "clinic-branding-sec", bg: "admin" },
            { icon: "📞", label: t("navCustomerService"), sectionId: "customer-service-sec", bg: "admin" }
        ];
        if (currentProfile.is_primary_admin && document.getElementById("admin-approvals")) {
            adminTabs.push({ icon: "🛡️", label: t("navAdminApprovals"), sectionId: "admin-approvals", bg: "admin" });
        }
        buildNav(adminTabs);
    }
}

function stopPendingApprovalWatch() {
    if (pendingWatchChannel) {
        db.removeChannel(pendingWatchChannel);
        pendingWatchChannel = null;
    }
}

function startPendingApprovalWatch(userId) {
    stopPendingApprovalWatch();
    pendingWatchChannel = db
        .channel("pending-watch-" + liveChannelId)
        .on(
            "postgres_changes",
            { event: "UPDATE", schema: "public", table: "profiles", filter: "user_id=eq." + userId },
            function () {
                if (currentUser) loadUserPortal(currentUser);
            }
        )
        .subscribe();
}

async function handleSession(session) {
    if (isSigningUp) return;

    resolveSessionLoginMethod(session);
    const user = session ? session.user : null;
    const userChanged = (user ? user.id : null) !== (currentUser ? currentUser.id : null);
    currentUser = user;

    if (!currentUser) {
        stopLiveSync();
        stopPendingApprovalWatch();
        closeRowMenu();
        closeLangMenu();
        closeMobileSidebar();
        currentProfile = null;
        activeViewRole = null;
        actingAsId = null;
        myPatient = null;
        myDoctor = null;
        patients = [];
        doctors = [];
        appointments = [];
        availability = [];
        locations = [];
        csContacts = [];
        notifications = [];
        adminRequests = [];
        patientPackages = [];
        patientProgressLogs = [];
        if (typeof closeLobbyTvOverlay === "function") closeLobbyTvOverlay();
        setHidden("member-card-modal", true);
        setHidden("progress-modal", true);
        setHidden("package-modal", true);
        if (!isDemoMode) setHidden("demo-banner", true);
        closeNotifMenu();
        closePatientModal();
        closeDoctorModal();
        closeApptModal();
        closeLocationModal();
        closeCsModal();
        closeHealthReport();
        closeDoctorReport();
        closeProfileModal();
        closeAvailModal();
        setHidden("social-avatar-prompt-modal", true);
        setHidden("required-avatar-modal", true);
        setHidden("auth-header", false);
        setHidden("auth-section", false);
        setHidden("setup-section", true);
        setHidden("pending-section", true);
        setHidden("app-shell", true);
        setHidden("app-nav", true);
        setHidden("app-main", true);
        setHidden("profile-btn", true);
        setHidden("role-badge", true);
        setHidden("login-form", false);
        setHidden("signup-form", true);
        if (pendingAuthDeniedMsg) {
            showError("auth-error", pendingAuthDeniedMsg);
            showInfo("auth-info", "");
            pendingAuthDeniedMsg = "";
        }
        document.body.dataset.bg = "auth";
        return;
    }

    setHidden("auth-section", true);

    if (userChanged || !currentProfile) {
        try {
            await loadUserPortal(currentUser);
        } catch (err) {
            setHidden("auth-header", false);
            setHidden("auth-section", false);
            setHidden("setup-section", true);
            setHidden("pending-section", true);
            setHidden("app-shell", true);
            showError("auth-error", (err && err.message) || "Could not load your account. Please refresh and try again.");
        }
    }
}

/* ---------------- OFFLINE CACHE, WRITE QUEUE & AUTO-SYNC ---------------- */

let offlineBannerTimer = null;

function getOfflineQueue() {
    try {
        const raw = JSON.parse(localStorage.getItem("healthhub-offline-queue") || "[]");
        return Array.isArray(raw) ? raw : [];
    } catch (_e) {
        return [];
    }
}

function setOfflineQueue(q) {
    try {
        localStorage.setItem("healthhub-offline-queue", JSON.stringify(q));
    } catch (_e) {}
    updateOfflineBanner();
}

function saveOfflineSnapshot() {
    if (isDemoMode || !currentUser || !currentProfile) return;
    try {
        localStorage.setItem("healthhub-offline-state", JSON.stringify({
            user: { id: currentUser.id, email: currentUser.email || "" },
            profile: currentProfile,
            patients: patients,
            doctors: doctors,
            appointments: appointments,
            availability: availability,
            locations: locations,
            csContacts: csContacts,
            paymentSettings: paymentSettings,
            adminRequests: adminRequests,
            patientPackages: patientPackages,
            patientProgressLogs: patientProgressLogs,
            savedAt: Date.now()
        }));
    } catch (_e) {}
}

function loadOfflineSnapshot(expectedUserId) {
    try {
        const raw = JSON.parse(localStorage.getItem("healthhub-offline-state") || "null");
        if (!raw || !raw.user || !raw.profile) return null;
        if (expectedUserId && raw.user.id !== expectedUserId) return null;
        return raw;
    } catch (_e) {
        return null;
    }
}

function updateOfflineBanner(flashSynced) {
    const banner = document.getElementById("offline-banner");
    const textEl = document.getElementById("offline-banner-text");
    if (!banner || !textEl) return;

    clearTimeout(offlineBannerTimer);
    if (flashSynced) {
        banner.classList.add("online-synced");
        textEl.textContent = t("backOnlineSynced");
        banner.hidden = false;
        offlineBannerTimer = setTimeout(function () {
            banner.classList.remove("online-synced");
            if (navigator.onLine) banner.hidden = true;
            else updateOfflineBanner(false);
        }, 3500);
        return;
    }

    banner.classList.remove("online-synced");
    const pending = getOfflineQueue().length;
    if (!navigator.onLine) {
        textEl.textContent = t("offlineModeMsg") + (pending > 0 ? " · " + pending + " " + t("offlinePendingMsg") : "");
        banner.hidden = false;
    } else if (pending > 0) {
        textEl.textContent = "🔄 " + pending + " " + t("offlinePendingMsg") + "...";
        banner.hidden = false;
    } else {
        banner.hidden = true;
    }
}

function isNetworkFailure(err) {
    if (!navigator.onLine) return true;
    const msg = String((err && err.message) || err || "").toLowerCase();
    return msg.includes("failed to fetch") || msg.includes("networkerror") || msg.includes("network request failed") || msg.includes("load failed");
}

function getLocalTableList(table) {
    if (table === "patients") return patients;
    if (table === "doctors") return doctors;
    if (table === "appointments") return appointments;
    if (table === "doctor_availability") return availability;
    if (table === "clinic_locations") return locations;
    if (table === "customer_service_contacts") return csContacts;
    if (table === "patient_packages") return patientPackages;
    if (table === "patient_progress_logs") return patientProgressLogs;
    return null;
}

function applyOptimisticLocal(table, op, data, matchCol, matchVal) {
    const list = getLocalTableList(table);
    if (!list) return;
    if (op === "insert") {
        const temp = Object.assign({}, data);
        if (temp.id === undefined) {
            if (isDemoMode && (table === "appointments" || table === "patient_packages" || table === "patient_progress_logs" || table === "clinic_locations" || table === "doctor_availability" || table === "customer_service_contacts")) {
                let maxId = 100;
                list.forEach(function (x) { const n = Number(x.id); if (!isNaN(n) && n > maxId) maxId = n; });
                temp.id = maxId + 1;
            } else {
                temp.id = (table === "patients" ? "P" : (table === "doctors" ? "D" : "OFF-")) + String(Date.now()).slice(-5);
            }
        }
        list.push(temp);
    } else if (op === "update" && matchCol) {
        const item = list.find(function (x) { return String(x[matchCol]) === String(matchVal); });
        if (item) Object.assign(item, data);
    } else if (op === "delete" && matchCol) {
        const idx = list.findIndex(function (x) { return String(x[matchCol]) === String(matchVal); });
        if (idx >= 0) list.splice(idx, 1);
    }
    if (!isDemoMode) saveOfflineSnapshot();
}

async function dbMutate(table, op, data, matchCol, matchVal) {
    if (isDemoMode) {
        applyOptimisticLocal(table, op, data, matchCol, matchVal);
        return { error: null, demo: true };
    }
    if (!navigator.onLine) {
        const q = getOfflineQueue();
        q.push({ table: table, op: op, data: data || null, matchCol: matchCol || null, matchVal: matchVal !== undefined ? matchVal : null, queuedAt: Date.now() });
        setOfflineQueue(q);
        applyOptimisticLocal(table, op, data, matchCol, matchVal);
        return { error: null, offline: true };
    }

    try {
        let res;
        if (op === "insert") {
            res = await db.from(table).insert(data);
        } else if (op === "update") {
            res = await db.from(table).update(data).eq(matchCol, matchVal);
        } else if (op === "delete") {
            res = await db.from(table).delete().eq(matchCol, matchVal);
        }
        if (res && res.error && isNetworkFailure(res.error)) {
            const q = getOfflineQueue();
            q.push({ table: table, op: op, data: data || null, matchCol: matchCol || null, matchVal: matchVal !== undefined ? matchVal : null, queuedAt: Date.now() });
            setOfflineQueue(q);
            applyOptimisticLocal(table, op, data, matchCol, matchVal);
            return { error: null, offline: true };
        }
        return res || { error: null };
    } catch (err) {
        if (isNetworkFailure(err)) {
            const q = getOfflineQueue();
            q.push({ table: table, op: op, data: data || null, matchCol: matchCol || null, matchVal: matchVal !== undefined ? matchVal : null, queuedAt: Date.now() });
            setOfflineQueue(q);
            applyOptimisticLocal(table, op, data, matchCol, matchVal);
            return { error: null, offline: true };
        }
        return { error: err };
    }
}

async function flushOfflineQueue() {
    if (!navigator.onLine || !currentUser) return false;
    const queue = getOfflineQueue();
    if (queue.length === 0) return false;

    const remaining = [];
    let syncedAny = false;
    for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        try {
            let res;
            if (item.op === "insert") {
                res = await db.from(item.table).insert(item.data);
            } else if (item.op === "update") {
                res = await db.from(item.table).update(item.data).eq(item.matchCol, item.matchVal);
            } else if (item.op === "delete") {
                res = await db.from(item.table).delete().eq(item.matchCol, item.matchVal);
            }
            if (res && res.error && isNetworkFailure(res.error)) {
                remaining.push(item);
            } else {
                syncedAny = true;
            }
        } catch (err) {
            if (isNetworkFailure(err)) remaining.push(item);
        }
    }
    setOfflineQueue(remaining);
    return syncedAny;
}

async function getBookedSlotsSafe(docId, dateIso) {
    if (isDemoMode || !navigator.onLine) {
        return appointments
            .filter(function (a) { return a.doctor_id === docId && a.date === dateIso && (a.status || "Scheduled") !== "Cancelled"; })
            .map(function (a) { return hhmm(a.appt_time); });
    }
    try {
        const res = await db.rpc("get_booked_slots", { p_doctor_id: docId, p_date: dateIso });
        if (!res.error && res.data) {
            return res.data.map(function (r) { return hhmm(r.appt_time); });
        }
    } catch (_e) {}
    return appointments
        .filter(function (a) { return a.doctor_id === docId && a.date === dateIso; })
        .map(function (a) { return hhmm(a.appt_time); });
}

window.addEventListener("offline", function () {
    updateOfflineBanner(false);
});

window.addEventListener("online", async function () {
    updateOfflineBanner(false);
    if (currentProfile) {
        await flushOfflineQueue();
        lastDataHash = "";
        await loadAll(false);
        startLiveSync();
        updateOfflineBanner(true);
    }
});

async function loadUserPortal(user) {
    currentUser = user;
    let profile = null;
    let error = null;

    if (navigator.onLine) {
        try {
            const res = await db
                .from("profiles")
                .select("*")
                .eq("user_id", user.id)
                .maybeSingle();
            profile = res.data;
            error = res.error;
        } catch (err) {
            error = err;
        }
    }

    if ((!profile || error) && (!navigator.onLine || isNetworkFailure(error))) {
        const cached = loadOfflineSnapshot(user.id);
        if (cached && cached.profile) {
            profile = cached.profile;
            error = null;
        }
    }

    if (error) {
        setHidden("auth-header", false);
        setHidden("auth-section", false);
        setHidden("setup-section", true);
        setHidden("pending-section", true);
        setHidden("app-shell", true);
        showError("auth-error", error.message || String(error));
        return;
    }

    if (!profile && navigator.onLine && user.user_metadata && user.user_metadata.pending_reg) {
        const pending = user.user_metadata.pending_reg;
        const pendingPhone = user.user_metadata.pending_phone || "";
        const reg = await db.rpc("complete_registration", pending);
        if (!reg.error) {
            if (pending.p_role === "patient" && pendingPhone) {
                await db.rpc("update_my_patient_phone", { p_phone: pendingPhone });
            }
            db.auth.updateUser({ data: { pending_reg: null, pending_phone: null } });
            sendWelcomeEmail(user.email, Object.assign({}, pending, { _phone: pendingPhone }), reg.data);
            const refetch = await db.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
            profile = refetch.data;
        } else {
            showError("setup-error", reg.error.message + " Please check your details below.");
        }
    }

    if (!profile) {
        currentProfile = null;
        stopPendingApprovalWatch();
        const stNameEl = document.getElementById("st-name");
        const metaName = user && user.user_metadata
            ? (user.user_metadata.full_name || user.user_metadata.name || "")
            : "";
        if (stNameEl && !stNameEl.value.trim() && metaName) {
            stNameEl.value = metaName;
        }
        try {
            const savedSignupRole = localStorage.getItem("healthhub-pending-signup-role");
            if (savedSignupRole) {
                localStorage.removeItem("healthhub-pending-signup-role");
                const roleBtn = document.querySelector('#setup-roles button[data-role="' + savedSignupRole + '"]');
                if (roleBtn) roleBtn.click();
            }
        } catch (_e) {}
        refreshAvatarPickerUi("st", pendingSetupAvatar, (stNameEl && stNameEl.value) || metaName || "?");
        setHidden("auth-header", false);
        setHidden("auth-section", true);
        setHidden("setup-section", false);
        setHidden("pending-section", true);
        setHidden("app-shell", true);
        document.body.dataset.bg = "auth";
        return;
    }

    if (navigator.onLine && user && user.email) {
        const pendingKey = "healthhub-pending-avatar-" + user.email.toLowerCase();
        let savedAvatar = "";
        try { savedAvatar = localStorage.getItem(pendingKey) || ""; } catch (_e) {}
        if (savedAvatar && !profile.avatar_url) {
            const avRes = await safeUpdateMyAvatar(savedAvatar);
            if (avRes && !avRes.error) {
                profile.avatar_url = savedAvatar;
                try { localStorage.removeItem(pendingKey); } catch (_e) {}
            }
        }
    }

    currentProfile = profile;

    if (profile.role === "admin" && profile.approval_status === "rejected") {
        stopLiveSync();
        stopPendingApprovalWatch();
        pendingAuthDeniedMsg = t("adminDeniedMsg");
        await db.auth.signOut();
        return;
    }

    if (profile.role === "admin" && profile.approval_status && profile.approval_status !== "approved") {
        stopLiveSync();
        setHidden("auth-header", false);
        setHidden("auth-section", true);
        setHidden("setup-section", true);
        setHidden("app-shell", true);
        setHidden("pending-section", false);
        document.body.dataset.bg = "auth";

        document.getElementById("pending-title").textContent = t("waitingApproval");
        document.getElementById("pending-msg").textContent = t("waitingApprovalMsg");
        showInfo("pending-info", "");
        if (navigator.onLine) startPendingApprovalWatch(user.id);
        return;
    }

    stopPendingApprovalWatch();

    activeViewRole = profile.role;
    actingAsId = null;
    setHidden("auth-header", true);
    setHidden("auth-section", true);
    setHidden("setup-section", true);
    setHidden("pending-section", true);
    setHidden("app-shell", false);
    setHidden("app-nav", false);
    setHidden("app-main", false);

    updateProfileButton();
    applyPortalView();
    updateOfflineBanner(false);

    if (navigator.onLine) {
        await flushOfflineQueue();
    }
    await loadAll();
    if (navigator.onLine) startLiveSync();
    maybeHandlePostLoginAvatarPolicy(user, currentProfile);
}

function scheduleLiveRefresh() {
    if (!currentProfile) return;
    clearTimeout(syncTimer);
    // Debounce + tiny random jitter so 50+ simultaneous users never hammer Supabase on the exact same millisecond
    const jitter = Math.floor(Math.random() * 300);
    syncTimer = setTimeout(function () {
        loadAll(true);
    }, 700 + jitter);
}

function startLiveSync() {
    stopLiveSync();
    if (!currentProfile || isDemoMode) return;

    realtimeChannel = db
        .channel("healthhub-live-" + liveChannelId)
        .on("postgres_changes", { event: "*", schema: "public", table: "patients" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "doctors" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "appointments" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "doctor_availability" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "clinic_locations" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "customer_service_contacts" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "payment_settings" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "clinic_branding" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "patient_packages" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "patient_progress_logs" }, scheduleLiveRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, async function () {
            if (currentUser && navigator.onLine) {
                const pr = await db.from("profiles").select("*").eq("user_id", currentUser.id).maybeSingle();
                if (pr.data) {
                    currentProfile = pr.data;
                    if (currentProfile.role === "admin" && currentProfile.approval_status === "rejected") {
                        pendingAuthDeniedMsg = t("adminDeniedMsg");
                        await db.auth.signOut();
                        return;
                    }
                    const badgeText = localizedRoleLabel(currentProfile.role, currentProfile.is_primary_admin);
                    ["role-badge", "mobile-role-badge", "desktop-role-badge"].forEach(function (id) {
                        const b = document.getElementById(id);
                        if (b) b.textContent = badgeText;
                    });
                }
            }
            scheduleLiveRefresh();
        })
        .subscribe();

    syncInterval = setInterval(function () {
        if (!document.hidden && currentProfile) {
            loadAll(true);
        }
    }, 30000);
}

function stopLiveSync() {
    clearTimeout(syncTimer);
    lastDataHash = "";
    lastSlotsKey = "";
    pendingReload = false;
    if (syncInterval) {
        clearInterval(syncInterval);
        syncInterval = null;
    }
    if (realtimeChannel) {
        db.removeChannel(realtimeChannel);
        realtimeChannel = null;
    }
}

document.addEventListener("visibilitychange", function () {
    if (!document.hidden && currentProfile) {
        loadAll(true);
    }
});

async function loadAll(isSilent) {
    if (!currentProfile) return;
    if (isLoadingData) {
        if (!isSilent) pendingReload = true;
        return;
    }
    clearTimeout(syncTimer);
    isLoadingData = true;

    try {
        const viewRole = activeViewRole || currentProfile.role;

        if (isDemoMode) {
            applyClinicBranding(clinicSettings);
            if (viewRole === "patient") {
                myPatient = patients[0] || null;
                renderPatientPortal(!!isSilent);
            } else if (viewRole === "doctor") {
                myDoctor = doctors[0] || null;
                fillLocationSelect("av-location", true);
                renderDoctorPortal();
                renderDoctorAvailability();
                renderQueueAndRecall();
                renderPackagesSection();
            } else {
                renderPatients();
                renderDoctors();
                renderAppointments();
                renderPaymentsAdmin();
                renderLocations();
                renderClinicBrandingAdmin();
                renderQueueAndRecall();
                renderPackagesSection();
                if (managingAvailDoctor) {
                    fillLocationSelect("am-location", true);
                    renderAvailModalTable();
                }
            }
            renderNotifications();
            renderCustomerService();
            renderLobbyTvOverlay();
            return;
        }

        let newP = patients;
        let newD = doctors;
        let newA = appointments;
        let newAv = availability;
        let newLocs = locations;
        let newCs = csContacts;
        let newNotifs = notifications;
        let newPaySettings = paymentSettings;
        let newClinicSettings = clinicSettings;
        let newDirAvatars = directoryAvatars;
        let newPackages = patientPackages;
        let newProgressLogs = patientProgressLogs;
        let usedOffline = false;
        let pRes = {}, dRes = {}, aRes = {}, locRes = {}, csRes = {};

        if (!navigator.onLine) {
            usedOffline = true;
        } else {
            try {
                const results = await Promise.all([
                    db.from("patients").select("*").order("created_at", { ascending: true }),
                    db.from("doctors").select("*").order("created_at", { ascending: true }),
                    db.from("appointments").select("*").order("date", { ascending: true }).order("appt_time", { ascending: true }),
                    db.from("doctor_availability").select("*").order("day_of_week", { ascending: true }),
                    db.from("clinic_locations").select("*").order("created_at", { ascending: true }),
                    db.from("customer_service_contacts").select("*").order("created_at", { ascending: true }),
                    db.from("notifications").select("*").order("created_at", { ascending: false }).limit(100),
                    db.from("payment_settings").select("*").eq("id", 1).maybeSingle(),
                    db.from("clinic_branding").select("*").eq("id", 1).maybeSingle()
                ]);
                pRes = results[0];
                dRes = results[1];
                aRes = results[2];
                const avRes = results[3];
                locRes = results[4];
                csRes = results[5];
                const notifRes = results[6];
                const payRes = results[7];
                const brandRes = results[8];

                if (isNetworkFailure(pRes.error) && isNetworkFailure(dRes.error)) {
                    usedOffline = true;
                } else {
                    newP = pRes.data || [];
                    newD = dRes.data || [];
                    newA = aRes.data || [];
                    newAv = avRes.data || [];
                    newLocs = locRes.data || [];
                    newCs = csRes.data || [];
                    newNotifs = notifRes && !notifRes.error ? (notifRes.data || []) : [];
                    if (payRes && !payRes.error && payRes.data) {
                        newPaySettings = payRes.data;
                    }
                    if (brandRes && !brandRes.error && brandRes.data) {
                        newClinicSettings = brandRes.data;
                    }
                    try {
                        const extraRes = await Promise.all([
                            db.from("patient_packages").select("*").order("created_at", { ascending: false }),
                            db.from("patient_progress_logs").select("*").order("recorded_date", { ascending: true }).order("id", { ascending: true })
                        ]);
                        if (extraRes[0] && !extraRes[0].error) newPackages = extraRes[0].data || [];
                        if (extraRes[1] && !extraRes[1].error) newProgressLogs = extraRes[1].data || [];
                    } catch (_extErr) {}
                    try {
                        const dirAvRes = await db.rpc("get_directory_avatars");
                        if (dirAvRes && !dirAvRes.error && Array.isArray(dirAvRes.data)) {
                            const map = {};
                            dirAvRes.data.forEach(function (row) {
                                if (row && row.user_id && row.avatar_url) {
                                    map[row.user_id] = row.avatar_url;
                                }
                            });
                            newDirAvatars = map;
                        }
                    } catch (_avErr) {}
                }
            } catch (_netErr) {
                usedOffline = true;
            }
        }

        if (usedOffline) {
            if (isSilent && navigator.onLine) {
                // Transient connection reset during heavy burst: quietly retry once in 2s instead of flashing offline
                setTimeout(function () { if (currentProfile && navigator.onLine) loadAll(true); }, 2000);
                return;
            }
            const snap = loadOfflineSnapshot(currentUser ? currentUser.id : null);
            if (snap) {
                newP = snap.patients || [];
                newD = snap.doctors || [];
                newA = snap.appointments || [];
                newAv = snap.availability || [];
                newLocs = snap.locations || [];
                newCs = snap.csContacts || [];
                if (snap.paymentSettings) newPaySettings = snap.paymentSettings;
                adminRequests = snap.adminRequests || [];
                if (Array.isArray(snap.patientPackages)) newPackages = snap.patientPackages;
                if (Array.isArray(snap.patientProgressLogs)) newProgressLogs = snap.patientProgressLogs;
            }
            updateOfflineBanner(false);
        } else if (currentProfile.is_primary_admin && viewRole === "admin") {
            await loadAdminRequests();
        }

        const newHash = JSON.stringify([newP, newD, newA, newAv, newLocs, newCs, newNotifs, newPaySettings, newClinicSettings, newDirAvatars, newPackages, newProgressLogs, viewRole, actingAsId, canCurrentAdminEdit()]);
        if (isSilent && newHash === lastDataHash) {
            if (viewRole === "patient" && selectedBookingDate) {
                const docId = document.getElementById("pb-doctor").value;
                const dow = dayOfWeekFromDate(selectedBookingDate);
                const dayAvail = availability.find(function (av) {
                    const locMatch = !selectedBookingLocationId || String(av.location_id || "") === String(selectedBookingLocationId);
                    return av.doctor_id === docId && av.day_of_week === dow && locMatch;
                });
                if (docId && dayAvail) {
                    await renderPatientBookingTimes(docId, selectedBookingDate, dayAvail, true);
                }
            }
            return;
        }
        lastDataHash = newHash;

        patients = newP;
        doctors = newD;
        appointments = newA;
        availability = newAv;
        locations = newLocs;
        csContacts = newCs;
        notifications = newNotifs;
        paymentSettings = newPaySettings;
        clinicSettings = newClinicSettings;
        directoryAvatars = newDirAvatars;
        patientPackages = newPackages;
        patientProgressLogs = newProgressLogs;
        applyClinicBranding(clinicSettings);

        if (!usedOffline) {
            saveOfflineSnapshot();
        }

        if (viewRole === "patient") {
            if (currentProfile.role === "admin" && actingAsId) {
                myPatient = findById(patients, actingAsId) || null;
            } else {
                myPatient = patients.find(function (p) { return p.auth_user_id === currentUser.id; }) || patients[0] || null;
            }
            renderPatientPortal(!!isSilent);
        } else if (viewRole === "doctor") {
            if (currentProfile.role === "admin" && actingAsId) {
                myDoctor = findById(doctors, actingAsId) || null;
            } else {
                myDoctor = doctors.find(function (d) { return d.auth_user_id === currentUser.id; }) || null;
            }
            fillLocationSelect("av-location", true);
            renderDoctorPortal();
            renderDoctorAvailability();
            renderQueueAndRecall();
            renderPackagesSection();
        } else {
            if (!usedOffline) {
                if (pRes.error) showError("p-error", pRes.error.message);
                if (dRes.error) showError("d-error", dRes.error.message);
                if (aRes.error) showError("a-error", aRes.error.message);
                if (locRes.error) showError("loc-error", locRes.error.message);
                if (csRes.error) showError("cs-error", csRes.error.message);
            }
            renderPatients();
            renderDoctors();
            renderAppointments();
            renderPaymentsAdmin();
            renderLocations();
            renderClinicBrandingAdmin();
            renderQueueAndRecall();
            renderPackagesSection();
            if (currentProfile.is_primary_admin && usedOffline) {
                renderAdminRequests();
            }
            if (managingAvailDoctor) {
                fillLocationSelect("am-location", true);
                renderAvailModalTable();
            }
        }
        renderNotifications();
        renderCustomerService();
        renderLobbyTvOverlay();
    } finally {
        isLoadingData = false;
        if (pendingReload) {
            pendingReload = false;
            loadAll(false);
        }
    }
}

/* ---------------- LOCATION HELPERS & TIME SLOTS ---------------- */

function fillLocationSelect(selectId, includeEmptyIfNone) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = "";
    if (locations.length === 0) {
        if (includeEmptyIfNone) sel.add(new Option("No locations added yet (Admin can add)", ""));
        return;
    }
    if (selectId === "a-location") {
        sel.add(new Option("Any / Match doctor's schedule", ""));
    }
    locations.forEach(function (loc) {
        sel.add(new Option(loc.name + (loc.address ? " — " + loc.address : ""), String(loc.id)));
    });
    if (prev && locations.some(function (l) { return String(l.id) === String(prev); })) {
        sel.value = prev;
    }
}

function doctorScheduleSummary(doctorId) {
    const slots = availability.filter(function (av) { return av.doctor_id === doctorId; });
    if (slots.length === 0) return "No available hours set yet.";
    return slots.map(function (av) {
        const loc = findLocation(av.location_id);
        const locPart = loc ? " @ " + loc.name : "";
        return DAY_NAMES[av.day_of_week].slice(0, 3) + " " + format12Hour(av.start_time) + "-" + format12Hour(av.end_time) + locPart;
    }).join(" · ");
}

async function refreshTimeSlots(docSelectId, dateInputId, timeSelectId, hintId, keepTime, locSelectId) {
    const docId = document.getElementById(docSelectId).value;
    const dateVal = document.getElementById(dateInputId).value;
    const timeSelect = document.getElementById(timeSelectId);
    const hint = document.getElementById(hintId);
    const chosenLocId = locSelectId && document.getElementById(locSelectId) ? document.getElementById(locSelectId).value : "";

    timeSelect.innerHTML = "";
    if (!docId) {
        hint.textContent = "Add a doctor first.";
        timeSelect.add(new Option("No times", ""));
        return;
    }

    const summary = doctorScheduleSummary(docId);
    hint.textContent = "Doctor's hours: " + summary;

    if (!validDate(dateVal)) {
        timeSelect.add(new Option("Pick a date first", ""));
        return;
    }

    const dow = dayOfWeekFromDate(dateVal);
    const dayAvail = availability.find(function (av) {
        const locOk = !chosenLocId || String(av.location_id || "") === String(chosenLocId);
        return av.doctor_id === docId && av.day_of_week === dow && locOk;
    });

    if (!dayAvail) {
        timeSelect.add(new Option("Doctor unavailable on " + DAY_NAMES[dow] + (chosenLocId ? " at this location" : ""), ""));
        return;
    }

    const booked = await getBookedSlotsSafe(docId, dateVal);

    const startMin = timeToMinutes(dayAvail.start_time);
    const endMin = timeToMinutes(dayAvail.end_time);
    const step = Number(dayAvail.slot_minutes) || 30;

    let added = 0;
    for (let m = startMin; m < endMin; m += step) {
        const label = minutesToTime(m);
        const isTaken = booked.includes(label) && label !== keepTime;
        if (!isTaken) {
            timeSelect.add(new Option(format12Hour(label), label));
            added++;
        }
    }

    if (added === 0) {
        timeSelect.add(new Option("All slots booked for this day", ""));
    } else if (keepTime) {
        timeSelect.value = keepTime;
    }
}

/* ---------------- PATIENT PORTAL (NEAREST LOCATION + GOOGLE MAPS) ---------------- */

function renderPatientLocationPicker(keepSelection) {
    const locBox = document.getElementById("pb-locations");
    const infoBanner = document.getElementById("pb-location-info");
    const infoText = document.getElementById("pb-location-text");
    if (!locBox) return;

    locBox.innerHTML = "";
    if (locations.length === 0) {
        selectedBookingLocationId = "";
        locBox.innerHTML = "<span class='muted'>No clinic branches added yet — showing all available doctors.</span>";
        if (infoBanner) infoBanner.hidden = true;
        return;
    }

    if (!locations.some(function (l) { return String(l.id) === String(selectedBookingLocationId); })) {
        selectedBookingLocationId = String(locations[0].id);
    }

    // Sort display order by distance if user clicked "Show Distance From Me"
    const ordered = locations.slice();
    if (userCoords) {
        ordered.sort(function (a, b) {
            const da = (a.latitude != null && a.longitude != null) ? distanceKm(userCoords.lat, userCoords.lng, a.latitude, a.longitude) : 999999;
            const db2 = (b.latitude != null && b.longitude != null) ? distanceKm(userCoords.lat, userCoords.lng, b.latitude, b.longitude) : 999999;
            return da - db2;
        });
    }

    ordered.forEach(function (loc) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-btn" + (String(loc.id) === String(selectedBookingLocationId) ? " active" : "");

        const title = document.createTextNode(loc.name);
        btn.appendChild(title);

        let subParts = [];
        if (userCoords && loc.latitude != null && loc.longitude != null) {
            const km = distanceKm(userCoords.lat, userCoords.lng, loc.latitude, loc.longitude);
            subParts.push(km.toFixed(1) + " km away");
        }
        if (loc.address) {
            subParts.push(loc.address.length > 42 ? loc.address.slice(0, 42) + "..." : loc.address);
        }
        if (subParts.length > 0) {
            const sub = document.createElement("small");
            sub.textContent = subParts.join(" · ");
            btn.appendChild(sub);
        }

        btn.addEventListener("click", function () {
            selectedBookingLocationId = String(loc.id);
            selectedBookingDate = "";
            selectedBookingTime = "";
            renderPatientLocationPicker(false);
            renderPatientDoctorOptions(false);
        });
        locBox.appendChild(btn);
    });

    const selectedLoc = findLocation(selectedBookingLocationId);
    if (selectedLoc && infoBanner && infoText) {
        infoText.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = "Selected: " + selectedLoc.name;
        infoText.appendChild(strong);
        if (selectedLoc.address) {
            const span = document.createElement("span");
            span.className = "muted";
            span.textContent = " — " + selectedLoc.address;
            infoText.appendChild(span);
        }
        infoBanner.hidden = false;
    } else if (infoBanner) {
        infoBanner.hidden = true;
    }
}

function renderPatientDoctorOptions(keepSelection) {
    const isAdminUser = currentProfile && currentProfile.role === "admin";
    const visibleDoctors = isAdminUser
        ? doctors
        : doctors.filter(function (d) { return !isAdminTestRecord(d, "D1"); });

    // Filter doctors who have availability at the selected location (if a location is chosen)
    let matchingDoctors = visibleDoctors;
    if (selectedBookingLocationId) {
        matchingDoctors = visibleDoctors.filter(function (d) {
            return availability.some(function (av) {
                return av.doctor_id === d.id && String(av.location_id || "") === String(selectedBookingLocationId);
            });
        });
    }

    const docSel = document.getElementById("pb-doctor");
    const prevDoc = docSel.value;
    docSel.innerHTML = "";
    if (matchingDoctors.length === 0) {
        docSel.add(new Option(selectedBookingLocationId ? "No doctors scheduled at this location yet" : "No doctors available yet", ""));
    } else {
        matchingDoctors.forEach(function (d) {
            docSel.add(new Option("Dr. " + d.name + " (" + d.specialty + " · " + formatFee(doctorFee(d)) + ")", d.id));
        });
        if (prevDoc && findById(matchingDoctors, prevDoc)) docSel.value = prevDoc;
    }
    updatePatientBookingFeeUI();
    renderPatientBookingDates(!!keepSelection);
}

function goToPatientTab(sectionId, bgKey) {
    showSection(sectionId, bgKey);
    const nav = document.getElementById("app-nav");
    if (nav) {
        nav.querySelectorAll("button").forEach(function (b) {
            b.classList.toggle("active", b.dataset.section === sectionId);
        });
    }
}

document.getElementById("pp-go-book").addEventListener("click", function () {
    goToPatientTab("patient-appts-sec", "appointments");
});
document.getElementById("pp-view-all-appts").addEventListener("click", function () {
    goToPatientTab("patient-appts-sec", "appointments");
});
document.getElementById("pp-find-clinic").addEventListener("click", function () {
    goToPatientTab("patient-appts-sec", "appointments");
});
document.getElementById("pp-go-edit").addEventListener("click", function () {
    openProfileModal("edit");
});

function renderPatientHomeDashboard(myAppts) {
    const displayName = myPatient ? myPatient.name : (currentProfile ? currentProfile.full_name : "Patient");
    const idLabel = myPatient ? " (" + myPatient.id + ")" : "";
    const completedList = myAppts.filter(function (a) { return a.status === "Completed"; });
    const upcomingList = myAppts.filter(function (a) { return (a.status || "Scheduled") === "Scheduled"; });

    const hour = new Date().getHours();
    const greeting = hour < 12 ? t("goodMorning") : (hour < 18 ? t("goodAfternoon") : t("goodEvening"));
    document.getElementById("pp-greeting-pill").textContent = greeting + (myPatient ? " · ID " + myPatient.id : "");
    document.getElementById("pp-heading").textContent = t("welcomeWord") + " " + displayName + idLabel;

    const grid = document.getElementById("pp-stats");
    grid.innerHTML = "";

    let catKey = "Normal";
    if (myPatient) {
        const b = bmi(myPatient);
        catKey = categoryKey(b);
        const cat = category(b);
        const hCm = heightToCm(myPatient.height);
        const hM = heightToMeters(myPatient.height);
        document.getElementById("pp-advice").textContent = healthAdvice(catKey);

        [
            [t("patientId"), myPatient.id],
            [t("colAge"), myPatient.age + " " + t("unitYrs")],
            [t("colWeight"), myPatient.weight + " " + t("unitKg")],
            [t("colHeight"), hCm + " " + t("unitCm")],
            [t("colBmi"), b.toFixed(1) + " (" + cat + ")"],
            [t("navAppointments"), upcomingList.length + " " + t("statusScheduled") + " · " + completedList.length + " " + t("statusCompleted")]
        ].forEach(function (pair) {
            const card = document.createElement("div");
            card.className = "report-stat";
            const label = document.createElement("small");
            label.textContent = pair[0];
            const val = document.createElement("strong");
            val.textContent = pair[1];
            card.appendChild(label);
            card.appendChild(val);
            grid.appendChild(card);
        });

        // Visual BMI Meter & Healthy Target Range
        setHidden("pp-bmi-card", false);
        const badge = document.getElementById("pp-bmi-badge");
        badge.textContent = b.toFixed(1) + " · " + cat;
        badge.className = "badge " + (catKey === "Normal" ? "completed" : (catKey === "Obese" ? "danger" : "scheduled"));

        // Map BMI 14..36 onto 4%..96% of the bar
        const pct = Math.max(4, Math.min(96, ((b - 14) / (36 - 14)) * 100));
        document.getElementById("pp-bmi-pin").style.left = pct.toFixed(1) + "%";

        const minW = (18.5 * hM * hM).toFixed(1);
        const maxW = (24.9 * hM * hM).toFixed(1);
        document.getElementById("pp-bmi-target").textContent =
            t("healthyWeightRange") + " (" + hCm + " " + t("unitCm") + "): " + minW + " " + t("unitKg") + " – " + maxW + " " + t("unitKg") + ".";
    } else {
        document.getElementById("pp-advice").textContent = "Your patient record is ready to customize — book an appointment or update your profile anytime.";
        setHidden("pp-bmi-card", true);
    }

    // Next Upcoming Visit Card
    const nextBox = document.getElementById("pp-next-appt");
    nextBox.innerHTML = "";
    if (upcomingList.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = "<span>You have no upcoming appointments scheduled yet.</span>";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "accent-btn small-btn";
        btn.textContent = "📅 Book Your First Visit";
        btn.addEventListener("click", function () { goToPatientTab("patient-appts-sec", "appointments"); });
        empty.appendChild(btn);
        nextBox.appendChild(empty);
    } else {
        const next = upcomingList[0];
        const doc = findById(doctors, next.doctor_id);
        const loc = findLocation(next.location_id);
        const wrap = document.createElement("div");
        wrap.className = "spotlight-box";

        const line1 = document.createElement("strong");
        line1.textContent = "Dr. " + (doc ? doc.name : next.doctor_id) + (doc ? " (" + doc.specialty + ")" : "");
        const line2 = document.createElement("div");
        line2.className = "muted";
        line2.textContent = "📅 " + next.date + " at " + format12Hour(next.appt_time) + (next.reason ? " · " + next.reason : "");
        wrap.appendChild(line1);
        wrap.appendChild(line2);

        const meta = document.createElement("div");
        meta.className = "spotlight-meta";
        if (loc) {
            const locSpan = document.createElement("span");
            locSpan.textContent = "📍 " + loc.name;
            const mapBtn = document.createElement("button");
            mapBtn.type = "button";
            mapBtn.className = "cancel small-btn";
            mapBtn.textContent = "🗺️ Open in Google Maps";
            mapBtn.addEventListener("click", function () { openLocationInGoogleMaps(loc); });
            meta.appendChild(locSpan);
            meta.appendChild(mapBtn);
        }
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "danger-btn small-btn";
        cancelBtn.textContent = t("cancelApptAction");
        cancelBtn.addEventListener("click", function () { cancelAppointment(next); });
        meta.appendChild(cancelBtn);
        wrap.appendChild(meta);
        nextBox.appendChild(wrap);
    }

    // Latest Doctor Report Card
    const repBox = document.getElementById("pp-latest-report");
    repBox.innerHTML = "";
    const withReports = completedList.filter(function (a) { return a.report && a.report.trim() !== ""; });
    if (withReports.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No doctor reports yet. After a doctor completes your visit, their diagnosis & instructions will appear right here.";
        repBox.appendChild(empty);
    } else {
        const latest = withReports[withReports.length - 1];
        const doc = findById(doctors, latest.doctor_id);
        const wrap = document.createElement("div");
        wrap.className = "spotlight-box";

        const head = document.createElement("strong");
        head.textContent = "Dr. " + (doc ? doc.name : latest.doctor_id) + " · " + latest.date;
        const body = document.createElement("p");
        body.style.margin = "0";
        body.textContent = latest.report;
        wrap.appendChild(head);
        wrap.appendChild(body);
        repBox.appendChild(wrap);
    }

    // Clinic Branches Grid
    const clinicsBox = document.getElementById("pp-clinics-list");
    clinicsBox.innerHTML = "";
    if (locations.length === 0) {
        clinicsBox.innerHTML = "<span class='muted'>Clinic branches will appear here once added by the clinic admin.</span>";
    } else {
        locations.forEach(function (loc) {
            const card = document.createElement("div");
            card.className = "clinic-card";
            const nameEl = document.createElement("strong");
            nameEl.textContent = "📍 " + loc.name;
            card.appendChild(nameEl);
            if (loc.address) {
                const addrEl = document.createElement("small");
                addrEl.textContent = loc.address;
                card.appendChild(addrEl);
            }
            const url = googleMapsUrl(loc);
            if (url) {
                const link = document.createElement("a");
                link.href = url;
                link.target = "_blank";
                link.rel = "noopener";
                link.className = "map-link";
                link.textContent = "🗺️ Open in Google Maps ↗";
                card.appendChild(link);
            }
            clinicsBox.appendChild(card);
        });
    }

    // Personalized Daily Wellness Tips
    const tipsBox = document.getElementById("pp-tips-grid");
    tipsBox.innerHTML = "";
    const tips = currentLang === "ar"
        ? [
            { title: "💧 شرب الماء بانتظام", text: "احرص على شرب 7–8 أكواب من الماء يومياً لدعم الطاقة والتركيز وصحة الجسم." },
            {
                title: catKey === "Normal" ? "🏃 حافظ على نشاطك" : (catKey === "Underweight" ? "🥗 وجبات غنية بالعناصر" : "🚶 مشي 30 دقيقة يومياً"),
                text: catKey === "Normal"
                    ? "أداء رائع! حافظ على مؤشر كتلة الجسم الصحي بممارسة 150 دقيقة من النشاط المعتدل أسبوعياً."
                    : (catKey === "Underweight"
                        ? "أضف وجبات خفيفة غنية بالبروتين والدهون الصحية واستشر الطبيب لخطة مناسبة."
                        : "المشي السريع 30 دقيقة يومياً مع وجبات متوازنة يحسّن مؤشر كتلة الجسم وصحة القلب.")
            },
            { title: "🩺 الفحوصات الدورية", text: "حدّث وزنك وطولك من تعديل الملف الشخصي قبل كل زيارة للعيادة." }
        ]
        : [
            {
                title: "💧 Stay Hydrated",
                text: "Aim for 7–8 glasses of water daily to support energy, focus, and healthy metabolism."
            },
            {
                title: catKey === "Normal" ? "🏃 Keep Your Momentum" : (catKey === "Underweight" ? "🥗 Nutrient-Dense Meals" : "🚶 Daily 30-Min Movement"),
                text: catKey === "Normal"
                    ? "Great job keeping a healthy BMI! Aim for 150 minutes of moderate activity each week."
                    : (catKey === "Underweight"
                        ? "Include protein-rich snacks and healthy fats, and check in with a doctor for a tailored plan."
                        : "A brisk 30-minute walk daily plus balanced portions can steadily improve your BMI and heart health.")
            },
            {
                title: "🩺 Routine Checkups",
                text: "Keep your weight and health vitals up to date in Edit Profile before every clinic visit."
            }
        ];
    tips.forEach(function (t) {
        const card = document.createElement("div");
        card.className = "tip-card";
        const h = document.createElement("strong");
        h.textContent = t.title;
        const p = document.createElement("p");
        p.textContent = t.text;
        card.appendChild(h);
        card.appendChild(p);
        tipsBox.appendChild(card);
    });
}

function renderPatientPortal(keepSelection) {
    const myAppts = myPatient
        ? appointments.filter(function (a) { return a.patient_id === myPatient.id; })
        : [];

    renderPatientHomeDashboard(myAppts);
    renderPatientNextGenWidgets(myAppts);
    renderPatientLocationPicker(!!keepSelection);
    renderPatientDoctorOptions(!!keepSelection);
    syncPaymentCheckoutUI();

    const body = document.getElementById("pp-appts-body");
    body.innerHTML = "";
    if (myAppts.length === 0) {
        addRow(body, ["—", "No appointments scheduled yet.", "", "", "", "", "", "", "", "", ""]);
    } else {
        myAppts.forEach(function (a) {
            const doc = findById(doctors, a.doctor_id);
            const loc = findLocation(a.location_id);
            const st = a.status || "Scheduled";
            const badgeCls = st === "Completed" ? "completed" : (st === "Cancelled" ? "danger" : "scheduled");
            const remAmt = getApptRemaining(a);
            const actions = [
                {
                    label: t("viewReceiptAction"),
                    className: "success",
                    onClick: function () { openReceiptModal(a); }
                }
            ];
            if (st !== "Cancelled" && remAmt > 0 && (a.payment_status || "Pending") !== "Paid") {
                actions.push({
                    label: t("payRemainingAction") + " (" + formatFee(remAmt) + ")",
                    className: "success",
                    onClick: function () { openPayBalanceModal(a); }
                });
            }
            if (st === "Scheduled") {
                actions.push({
                    label: t("cancelApptAction"),
                    className: "danger",
                    onClick: function () { cancelAppointment(a); }
                });
            }
            if (loc) {
                actions.push({
                    label: "🗺️ Open in Google Maps",
                    className: "success",
                    onClick: function () { openLocationInGoogleMaps(loc); }
                });
            }
            addRow(
                body,
                [
                    "#" + a.id,
                    a.date,
                    format12Hour(a.appt_time),
                    loc ? { mapLoc: loc, text: "📍 " + loc.name } : "—",
                    doc ? makeAvatarCell(doc.auth_user_id, doc.name, "Dr. " + doc.name) : "?",
                    doc ? doc.specialty : "—",
                    a.reason || "—",
                    { badge: badgeCls, text: st },
                    formatApptPaymentCell(a),
                    a.prescription ? ("Rx: " + a.prescription) : (a.report ? a.report : "No report yet")
                ],
                actions
            );
        });
    }
}

function getUpcomingAvailableDates(doctorId, maxCount) {
    const docAvail = availability.filter(function (av) {
        const locOk = !selectedBookingLocationId || String(av.location_id || "") === String(selectedBookingLocationId);
        return av.doctor_id === doctorId && locOk;
    });
    if (docAvail.length === 0) return [];

    const results = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 60 && results.length < maxCount; i++) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        const match = docAvail.find(function (av) { return av.day_of_week === d.getDay(); });
        if (match) {
            results.push({
                iso: toLocalIsoDate(d),
                label: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
                hours: format12Hour(match.start_time) + " - " + format12Hour(match.end_time),
                avail: match
            });
        }
    }
    return results;
}

function renderPatientBookingDates(keepSelection) {
    const docId = document.getElementById("pb-doctor").value;
    const datesBox = document.getElementById("pb-dates");
    const timesBox = document.getElementById("pb-times");
    if (!datesBox || !timesBox) return;

    datesBox.innerHTML = "";
    if (!keepSelection) {
        timesBox.innerHTML = "";
        selectedBookingTime = "";
    }

    if (!docId) {
        selectedBookingDate = "";
        selectedBookingTime = "";
        datesBox.innerHTML = "<span class='muted'>Pick a location with scheduled doctors above.</span>";
        timesBox.innerHTML = "<span class='muted'>No time slots available.</span>";
        return;
    }

    const upcoming = getUpcomingAvailableDates(docId, 8);
    if (upcoming.length === 0) {
        selectedBookingDate = "";
        selectedBookingTime = "";
        datesBox.innerHTML = "<span class='muted'>This doctor has not set available hours at this location yet.</span>";
        timesBox.innerHTML = "<span class='muted'>No time slots available.</span>";
        return;
    }

    if (!upcoming.some(function (u) { return u.iso === selectedBookingDate; })) {
        selectedBookingDate = upcoming[0].iso;
        selectedBookingTime = "";
    }

    upcoming.forEach(function (u) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-btn" + (u.iso === selectedBookingDate ? " active" : "");

        const title = document.createTextNode(u.label);
        const sub = document.createElement("small");
        sub.textContent = u.hours;
        btn.appendChild(title);
        btn.appendChild(sub);

        btn.addEventListener("click", function () {
            selectedBookingDate = u.iso;
            selectedBookingTime = "";
            datesBox.querySelectorAll("button").forEach(function (b) { b.classList.remove("active"); });
            btn.classList.add("active");
            renderPatientBookingTimes(docId, u.iso, u.avail, false);
        });
        datesBox.appendChild(btn);
    });

    const chosen = upcoming.find(function (u) { return u.iso === selectedBookingDate; }) || upcoming[0];
    renderPatientBookingTimes(docId, chosen.iso, chosen.avail, !!keepSelection);
}

async function renderPatientBookingTimes(docId, dateIso, dayAvail, keepSelection) {
    const timesBox = document.getElementById("pb-times");
    if (!timesBox) return;
    const prevSelected = keepSelection ? selectedBookingTime : "";
    if (!keepSelection) {
        timesBox.innerHTML = "<span class='muted'>Loading available times...</span>";
        selectedBookingTime = "";
        lastSlotsKey = "";
    }

    const booked = await getBookedSlotsSafe(docId, dateIso);

    const slotsKey = docId + "|" + selectedBookingLocationId + "|" + dateIso + "|" + dayAvail.start_time + "|" + dayAvail.end_time + "|" + dayAvail.slot_minutes + "|" + booked.join(",");
    if (keepSelection && slotsKey === lastSlotsKey) {
        return;
    }
    lastSlotsKey = slotsKey;

    const now = new Date();
    const todayIso = toLocalIsoDate(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const startMin = timeToMinutes(dayAvail.start_time);
    const endMin = timeToMinutes(dayAvail.end_time);
    const step = Number(dayAvail.slot_minutes) || 30;

    timesBox.innerHTML = "";
    let openCount = 0;
    let stillValid = false;

    for (let m = startMin; m < endMin; m += step) {
        const val = minutesToTime(m);
        const isTaken = booked.includes(val);
        const isPast = dateIso === todayIso && m <= nowMinutes;
        if (isTaken || isPast) continue;

        openCount++;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-btn" + (val === prevSelected ? " active" : "");
        if (val === prevSelected) stillValid = true;
        btn.textContent = format12Hour(val);
        btn.addEventListener("click", function () {
            selectedBookingTime = val;
            timesBox.querySelectorAll("button").forEach(function (b) { b.classList.remove("active"); });
            btn.classList.add("active");
        });
        timesBox.appendChild(btn);
    }

    selectedBookingTime = stillValid ? prevSelected : "";

    if (openCount === 0) {
        const msg = document.createElement("span");
        msg.className = "muted";
        msg.textContent = "All time slots are booked or passed for this day. Pick another day above.";
        timesBox.appendChild(msg);
    }
}

document.getElementById("pb-open-maps").addEventListener("click", function () {
    const loc = findLocation(selectedBookingLocationId);
    openLocationInGoogleMaps(loc);
});

document.getElementById("pb-calc-distance").addEventListener("click", function () {
    if (!navigator.geolocation) {
        return showError("pb-error", "Your browser does not support GPS location.");
    }
    showInfo("pb-info", "Detecting your location to show distances...");
    navigator.geolocation.getCurrentPosition(
        function (pos) {
            userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            showInfo("pb-info", "Locations sorted by distance from you — click your preferred clinic!");
            renderPatientLocationPicker(true);
        },
        function (err) {
            showInfo("pb-info", "");
            showError("pb-error", "Could not get GPS location (" + err.message + "). You can still pick your clinic manually.");
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
});

document.getElementById("pb-doctor").addEventListener("change", function () {
    selectedBookingDate = "";
    selectedBookingTime = "";
    updatePatientBookingFeeUI();
    renderPatientBookingDates(false);
});

document.getElementById("pb-reason").addEventListener("change", function () {
    const otherInput = document.getElementById("pb-reason-other");
    if (!otherInput) return;
    otherInput.hidden = this.value !== "Other";
    if (this.value === "Other") otherInput.focus();
    else otherInput.value = "";
});

/* ---------------- PAYMENT HELPERS & PATIENT CHECKOUT (FULL OR 25% DEPOSIT + VISA, INSTAPAY, FAWRY, VODAFONE CASH) ---------------- */

function doctorFee(doc) {
    if (!doc || doc.consultation_fee == null || doc.consultation_fee === "") return 300;
    const n = Number(doc.consultation_fee);
    return Number.isFinite(n) && n >= 0 ? n : 300;
}

function roundMoney(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
}

function calcDepositAmount(total) {
    return roundMoney((Number(total) || 0) * 0.25);
}

function formatFee(amount) {
    const cur = (paymentSettings && paymentSettings.currency) || "EGP";
    const n = roundMoney(amount);
    return n + " " + cur;
}

function getApptTotalFee(a) {
    if (a && a.total_fee != null && Number(a.total_fee) > 0) return roundMoney(a.total_fee);
    if (a && a.payment_amount != null && Number(a.payment_amount) > 0) {
        if ((a.payment_plan || "Full") === "Deposit") return roundMoney(Number(a.payment_amount) * 4);
        return roundMoney(a.payment_amount);
    }
    return doctorFee(findById(doctors, a && a.doctor_id));
}

function getApptPaidAmount(a) {
    const total = getApptTotalFee(a);
    const ps = (a && a.payment_status) || "Pending";
    if ((a && a.status) === "Cancelled" || ps === "Refunded") return 0;
    if (ps === "Paid") return total;
    if (a && a.paid_amount != null && Number(a.paid_amount) > 0) return roundMoney(a.paid_amount);
    if (ps === "Deposit Paid") return calcDepositAmount(total);
    return 0;
}

function getApptRemaining(a) {
    if (!a) return 0;
    const st = a.status || "Scheduled";
    const ps = a.payment_status || "Pending";
    if (st === "Cancelled" || ps === "Paid" || ps === "Refunded") return 0;
    const total = getApptTotalFee(a);
    const paid = getApptPaidAmount(a);
    return Math.max(0, roundMoney(total - paid));
}

function paymentStatusBadgeClass(st) {
    if (st === "Paid") return "completed";
    if (st === "Refunded" || st === "Unpaid") return "danger";
    return "scheduled";
}

function formatApptPaymentCell(a) {
    const method = (a && a.payment_method) || "Visa";
    const plan = (a && a.payment_plan) || "Full";
    const total = getApptTotalFee(a);
    const paid = getApptPaidAmount(a);
    const rem = getApptRemaining(a);
    const apptSt = (a && a.status) || "Scheduled";
    const ps = apptSt === "Cancelled" ? "Refunded" : ((a && a.payment_status) || "Pending");
    if (apptSt === "Cancelled") {
        return {
            badge: "danger",
            text: method + " · " + t("cancelledRefundedBadge")
        };
    }
    const planTag = plan === "Deposit" ? " · 25% Deposit" : "";
    const duePart = rem > 0 ? " · Paid " + formatFee(paid) + " / Due " + formatFee(rem) : " · " + formatFee(total);
    const refPart = a && a.payment_ref ? " (" + a.payment_ref + ")" : "";
    return {
        badge: paymentStatusBadgeClass(ps),
        text: method + planTag + duePart + " · " + ps + refPart
    };
}

function generateFawryCode() {
    const merch = ((paymentSettings && paymentSettings.fawry_merchant_code) || "78842").replace(/\s+/g, "");
    const rand = Math.floor(100000 + Math.random() * 900000);
    return "FWR-" + merch + "-" + rand;
}

function updatePatientBookingFeeUI() {
    const docSel = document.getElementById("pb-doctor");
    const doc = docSel ? findById(doctors, docSel.value) : null;
    updateSelectedDoctorPreview(doc);
    const totalFee = doctorFee(doc);
    const depositAmt = calcDepositAmount(totalFee);
    const isDeposit = selectedPayPlan === "Deposit";
    const payNow = isDeposit ? depositAmt : totalFee;
    const remAfterNow = roundMoney(Math.max(0, totalFee - payNow));

    const pill = document.getElementById("pb-fee-pill");
    if (pill) pill.textContent = formatFee(totalFee);

    const fullSub = document.getElementById("pb-plan-full-amt");
    if (fullSub) fullSub.textContent = formatFee(totalFee) + " online now · " + formatFee(0) + " remaining";

    const depSub = document.getElementById("pb-plan-dep-amt");
    if (depSub) depSub.textContent = formatFee(depositAmt) + " online deposit now · " + formatFee(roundMoney(totalFee - depositAmt)) + " Cash/Online after";

    const bkTotal = document.getElementById("pb-bk-total");
    if (bkTotal) bkTotal.textContent = formatFee(totalFee);

    const bkNow = document.getElementById("pb-bk-now");
    if (bkNow) bkNow.textContent = formatFee(payNow);

    const bkRem = document.getElementById("pb-bk-rem");
    if (bkRem) {
        bkRem.textContent = formatFee(remAfterNow);
        bkRem.classList.toggle("due-highlight", remAfterNow > 0);
    }

    setHidden("pb-rem-mode-box", !isDeposit);

    const methodLabel = document.getElementById("pb-online-method-label");
    if (methodLabel) {
        methodLabel.textContent = isDeposit ? t("onlineDepositMethodLabel") : t("onlineMethodLabel");
    }

    const submitBtn = document.getElementById("pb-submit");
    if (submitBtn) {
        if (isDeposit) {
            const remTag = selectedRemainingMode === "Cash" ? "Cash after" : "Online after";
            submitBtn.textContent = t("bookAppointmentAction") + " · Pay " + formatFee(payNow) + " Deposit (" + remTag + ")";
        } else {
            submitBtn.textContent = t("bookAppointmentAction") + " · Pay " + formatFee(payNow);
        }
    }
}

function selectPaymentPlan(plan) {
    selectedPayPlan = plan === "Deposit" ? "Deposit" : "Full";
    document.querySelectorAll("#pb-pay-plan-group .pay-plan-btn").forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.plan === selectedPayPlan);
    });
    updatePatientBookingFeeUI();
}

document.querySelectorAll("#pb-rem-mode-group .pay-method-tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
        selectedRemainingMode = btn.dataset.remMode === "Online" ? "Online" : "Cash";
        document.querySelectorAll("#pb-rem-mode-group .pay-method-tile").forEach(function (b) {
            b.classList.toggle("active", b.dataset.remMode === selectedRemainingMode);
        });
        updatePatientBookingFeeUI();
    });
});

document.querySelectorAll("#pb-pay-plan-group .pay-plan-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
        selectPaymentPlan(btn.dataset.plan);
    });
});

function syncPaymentCheckoutUI() {
    const ps = paymentSettings || {};
    const ipaTarget = document.getElementById("pb-instapay-target");
    if (ipaTarget) ipaTarget.textContent = ps.instapay_handle || "healthhub@instapay";

    const ipaPhoneRow = document.getElementById("pb-instapay-phone-row");
    if (ipaPhoneRow) {
        if (ps.instapay_phone) {
            ipaPhoneRow.textContent = "Phone: " + ps.instapay_phone;
            ipaPhoneRow.hidden = false;
        } else {
            ipaPhoneRow.hidden = true;
        }
    }

    const vfTarget = document.getElementById("pb-vodafone-target");
    if (vfTarget) vfTarget.textContent = ps.vodafone_cash_number || "01000000000";

    const fawryMerch = document.getElementById("pb-fawry-merchant");
    if (fawryMerch) fawryMerch.textContent = "Merchant Code: " + (ps.fawry_merchant_code || "78842");

    if (!generatedFawryCode) generatedFawryCode = generateFawryCode();
    const fawryCodeEl = document.getElementById("pb-fawry-code");
    if (fawryCodeEl) fawryCodeEl.textContent = generatedFawryCode;

    const visaNoteEl = document.getElementById("pb-visa-note");
    if (visaNoteEl && ps.visa_note) visaNoteEl.textContent = ps.visa_note;

    updatePatientBookingFeeUI();
}

function selectPaymentMethod(method) {
    selectedPayMethod = method || "Visa";
    if (selectedPayMethod === "Cash") {
        selectedPayMethod = "Visa";
    }
    document.querySelectorAll("#pb-pay-methods .pay-method-tile").forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.pay === selectedPayMethod);
    });
    setHidden("pb-pay-visa", selectedPayMethod !== "Visa");
    setHidden("pb-pay-instapay", selectedPayMethod !== "InstaPay");
    setHidden("pb-pay-fawry", selectedPayMethod !== "Fawry");
    setHidden("pb-pay-vodafone", selectedPayMethod !== "Vodafone Cash");
    if (selectedPayMethod === "Fawry" && !generatedFawryCode) {
        generatedFawryCode = generateFawryCode();
    }
    syncPaymentCheckoutUI();
}

document.querySelectorAll("#pb-pay-methods .pay-method-tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
        selectPaymentMethod(btn.dataset.pay);
    });
});

// Auto-format Visa card number & MM/YY expiry cleanly on desktop & mobile
["pb-visa-number", "pbm-visa-number"].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", function () {
        const digits = this.value.replace(/\D/g, "").slice(0, 16);
        this.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    });
});
["pb-visa-exp", "pbm-visa-exp"].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", function () {
        const digits = this.value.replace(/\D/g, "").slice(0, 4);
        this.value = digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
    });
});

function wireCopyTarget(btnId, sourceId) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener("click", function () {
        const src = document.getElementById(sourceId);
        const val = src ? src.textContent.trim() : "";
        if (!val) return;
        const orig = btn.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(val).catch(function () {});
        }
        btn.textContent = "✓ Copied";
        setTimeout(function () { btn.textContent = orig; }, 1400);
    });
}
wireCopyTarget("pb-copy-instapay", "pb-instapay-target");
wireCopyTarget("pb-copy-fawry", "pb-fawry-code");
wireCopyTarget("pb-copy-vodafone", "pb-vodafone-target");
wireCopyTarget("pbm-copy-btn", "pbm-target-value");

function validateAndBuildPayment(totalFee) {
    const method = selectedPayMethod || "Visa";
    const plan = selectedPayPlan === "Deposit" ? "Deposit" : "Full";
    const payNow = plan === "Deposit" ? calcDepositAmount(totalFee) : roundMoney(totalFee);
    let ref = "";

    if (method === "Visa") {
        const holder = (document.getElementById("pb-visa-name").value || "").trim();
        const cardDigits = (document.getElementById("pb-visa-number").value || "").replace(/\D/g, "");
        const exp = (document.getElementById("pb-visa-exp").value || "").trim();
        const cvv = (document.getElementById("pb-visa-cvv").value || "").replace(/\D/g, "");

        if (!holder) return { error: "Please enter the Visa cardholder name." };
        if (cardDigits.length < 13 || cardDigits.length > 19) return { error: "Please enter a valid 16-digit Visa card number." };
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) return { error: "Please enter a valid expiry date (MM/YY)." };
        if (cvv.length < 3 || cvv.length > 4) return { error: "Please enter a valid 3 or 4 digit CVV." };

        // Security: NEVER save full card number or CVV — only masked last 4 digits!
        ref = "VISA •••• " + cardDigits.slice(-4);
    } else if (method === "InstaPay") {
        const ipaRef = (document.getElementById("pb-instapay-ref").value || "").trim();
        if (!ipaRef) return { error: "Please enter your InstaPay address or transaction reference." };
        ref = ipaRef;
    } else if (method === "Fawry") {
        const customRef = (document.getElementById("pb-fawry-ref").value || "").trim();
        if (!generatedFawryCode) generatedFawryCode = generateFawryCode();
        ref = customRef || generatedFawryCode;
    } else if (method === "Vodafone Cash") {
        const vfRef = (document.getElementById("pb-vodafone-ref").value || "").trim();
        if (!vfRef) return { error: "Please enter your Vodafone Cash wallet number or transfer reference." };
        ref = vfRef;
    }

    if (plan === "Deposit") {
        const remLabel = selectedRemainingMode === "Cash" ? "Cash at Clinic" : "Online";
        ref = ref + " | Remaining 75%: " + remLabel;
    }

    return {
        payment_method: method,
        payment_plan: plan,
        total_fee: roundMoney(totalFee),
        payment_amount: payNow,
        paid_amount: 0,
        remaining_amount: roundMoney(totalFee),
        payment_status: "Pending",
        payment_ref: ref
    };
}

function clearPatientPaymentInputs() {
    ["pb-visa-name", "pb-visa-number", "pb-visa-exp", "pb-visa-cvv", "pb-instapay-ref", "pb-fawry-ref", "pb-vodafone-ref"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    generatedFawryCode = generateFawryCode();
    syncPaymentCheckoutUI();
}

/* ---------------- PATIENT: PAY REMAINING BALANCE MODAL ---------------- */

function updatePayBalanceMethodUI() {
    const method = (document.getElementById("pbm-method") && document.getElementById("pbm-method").value) || "Visa";
    document.querySelectorAll("#pbm-method-grid .pay-method-tile").forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.pbmPay === method);
    });
    const ps = paymentSettings || {};
    setHidden("pbm-visa-box", method !== "Visa");
    setHidden("pbm-ref-box", method === "Visa");
    setHidden("pbm-target-box", method === "Visa");

    const labelEl = document.getElementById("pbm-target-label");
    const valEl = document.getElementById("pbm-target-value");
    const refLabel = document.getElementById("pbm-ref-label");

    if (method === "InstaPay") {
        if (labelEl) labelEl.textContent = t("sendToInstapay");
        if (valEl) valEl.textContent = ps.instapay_handle || "healthhub@instapay";
        if (refLabel) refLabel.textContent = t("instapayRefLabel");
    } else if (method === "Vodafone Cash") {
        if (labelEl) labelEl.textContent = t("sendToVodafone");
        if (valEl) valEl.textContent = ps.vodafone_cash_number || "01000000000";
        if (refLabel) refLabel.textContent = t("vodafoneRefLabel");
    } else if (method === "Fawry") {
        if (labelEl) labelEl.textContent = t("fawryCodeLabel");
        if (valEl) valEl.textContent = generateFawryCode();
        if (refLabel) refLabel.textContent = t("fawryReceiptLabel");
    }
}

function openPayBalanceModal(a) {
    if (!a) return;
    payingBalanceAppt = a;
    showError("pbm-error", "");
    const form = document.getElementById("pay-balance-form");
    if (form) form.reset();

    const total = getApptTotalFee(a);
    const paid = getApptPaidAmount(a);
    const rem = getApptRemaining(a);

    const titleEl = document.getElementById("pbm-title");
    if (titleEl) titleEl.textContent = t("payRemainingTitle") + " · #" + a.id;

    const sumBox = document.getElementById("pbm-summary");
    if (sumBox) {
        sumBox.innerHTML = "";
        [
            [t("totalFeeLabel"), formatFee(total), false],
            [t("paidAmountLabel"), formatFee(paid), false],
            [t("remainingBalanceLabel"), formatFee(rem), true]
        ].forEach(function (row) {
            const item = document.createElement("div");
            item.className = "pay-bk-item";
            const sm = document.createElement("small");
            sm.textContent = row[0];
            const st = document.createElement("strong");
            st.textContent = row[1];
            if (row[2]) st.className = "due-highlight";
            item.appendChild(sm);
            item.appendChild(st);
            sumBox.appendChild(item);
        });
    }

    const subBtn = document.getElementById("pbm-submit");
    if (subBtn) subBtn.textContent = t("submitRemainingBtn") + " · " + formatFee(rem);

    document.getElementById("pbm-method").value = a.payment_method || "Visa";
    updatePayBalanceMethodUI();
    setHidden("pay-balance-modal", false);
}

function closePayBalanceModal() {
    payingBalanceAppt = null;
    setHidden("pay-balance-modal", true);
}

const pbmMethodSel = document.getElementById("pbm-method");
if (pbmMethodSel) pbmMethodSel.addEventListener("change", updatePayBalanceMethodUI);
document.querySelectorAll("#pbm-method-grid .pay-method-tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
        if (pbmMethodSel) pbmMethodSel.value = btn.dataset.pbmPay || "Visa";
        updatePayBalanceMethodUI();
    });
});
const pbmCloseBtn = document.getElementById("pbm-close");
if (pbmCloseBtn) pbmCloseBtn.addEventListener("click", closePayBalanceModal);
const pbmCancelBtn = document.getElementById("pbm-cancel");
if (pbmCancelBtn) pbmCancelBtn.addEventListener("click", closePayBalanceModal);

const payBalanceForm = document.getElementById("pay-balance-form");
if (payBalanceForm) {
    payBalanceForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (!payingBalanceAppt) return;
        if (!navigator.onLine) return showError("pbm-error", "Please reconnect to the internet to submit your remaining balance payment.");
        showError("pbm-error", "");

        const method = document.getElementById("pbm-method").value || "Visa";
        let ref = "";

        if (method === "Visa") {
            const holder = (document.getElementById("pbm-visa-name").value || "").trim();
            const digits = (document.getElementById("pbm-visa-number").value || "").replace(/\D/g, "");
            const exp = (document.getElementById("pbm-visa-exp").value || "").trim();
            const cvv = (document.getElementById("pbm-visa-cvv").value || "").replace(/\D/g, "");
            if (!holder) return showError("pbm-error", "Please enter the Visa cardholder name.");
            if (digits.length < 13 || digits.length > 19) return showError("pbm-error", "Please enter a valid 16-digit Visa card number.");
            if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) return showError("pbm-error", "Please enter a valid expiry date (MM/YY).");
            if (cvv.length < 3 || cvv.length > 4) return showError("pbm-error", "Please enter a valid 3 or 4 digit CVV.");
            ref = "VISA •••• " + digits.slice(-4);
        } else if (method === "Fawry") {
            const entered = (document.getElementById("pbm-ref").value || "").trim();
            const genCode = (document.getElementById("pbm-target-value").textContent || "").trim();
            ref = entered || genCode;
        } else {
            ref = (document.getElementById("pbm-ref").value || "").trim();
            if (!ref) return showError("pbm-error", "Please enter your payment reference or wallet number.");
        }

        const { error } = await db.rpc("submit_remaining_payment", {
            p_appointment_id: payingBalanceAppt.id,
            p_method: method,
            p_ref: ref
        });
        if (error) return showError("pbm-error", error.message);

        const apptId = payingBalanceAppt.id;
        closePayBalanceModal();
        showInfo("pb-info", "Remaining balance payment submitted for Appointment #" + apptId + " (" + method + ") — pending clinic confirmation!");
        lastDataHash = "";
        await loadAll();
    });
}

document.getElementById("pp-book-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!myPatient) return;
    showError("pb-error", "");
    showInfo("pb-info", "");

    const doctorId = document.getElementById("pb-doctor").value;
    const reasonSel = document.getElementById("pb-reason").value;
    const otherEl = document.getElementById("pb-reason-other");
    const reasonOther = otherEl ? otherEl.value.trim() : "";
    const reason = reasonSel === "Other" ? reasonOther : reasonSel;

    if (locations.length > 0 && !selectedBookingLocationId) return showError("pb-error", "Please choose a clinic location.");
    if (!doctorId) return showError("pb-error", "Please select a doctor.");
    if (!selectedBookingDate) return showError("pb-error", "Please choose an available day.");
    if (!selectedBookingTime) return showError("pb-error", "Please click an available time slot.");

    const docObj = findById(doctors, doctorId);
    const feeAmount = doctorFee(docObj);
    const payCheck = validateAndBuildPayment(feeAmount);
    if (payCheck.error) return showError("pb-error", payCheck.error);

    const bookedDate = selectedBookingDate;
    const bookedTime = selectedBookingTime;
    const locIdVal = selectedBookingLocationId ? Number(selectedBookingLocationId) : null;

    const res = await dbMutate("appointments", "insert", {
        patient_id: myPatient.id,
        doctor_id: doctorId,
        location_id: locIdVal,
        date: bookedDate,
        appt_time: bookedTime,
        reason: reason,
        status: "Scheduled",
        report: "",
        notes: "",
        payment_method: payCheck.payment_method,
        payment_plan: payCheck.payment_plan,
        total_fee: payCheck.total_fee,
        payment_amount: payCheck.payment_amount,
        paid_amount: payCheck.paid_amount,
        remaining_amount: payCheck.remaining_amount,
        payment_status: payCheck.payment_status,
        payment_ref: payCheck.payment_ref
    });

    if (res.error) return showError("pb-error", res.error.message);
    document.getElementById("pb-reason").value = "";
    if (otherEl) {
        otherEl.value = "";
        otherEl.hidden = true;
    }
    clearPatientPaymentInputs();
    selectedBookingTime = "";
    const locLabel = locIdVal ? " at " + locationName(locIdVal) : "";
    const remNote = payCheck.payment_plan === "Deposit"
        ? " — 25% Online Deposit: " + formatFee(payCheck.payment_amount) + ", Remaining 75%: " + formatFee(roundMoney(payCheck.total_fee - payCheck.payment_amount)) + " (" + (selectedRemainingMode === "Cash" ? "Cash at Clinic" : "Online") + " after visit)"
        : " — " + formatFee(payCheck.payment_amount);
    showInfo("pb-info", res.offline ? t("savedOfflineMsg") : ("Appointment booked for " + bookedDate + " at " + format12Hour(bookedTime) + locLabel + " (" + payCheck.payment_method + remNote + ")!"));
    lastDataHash = "";
    await loadAll();
});

/* ---------------- DOCTOR PORTAL & AVAILABILITY ---------------- */

let editingDoctorAvailId = null;

function goToDoctorTab(sectionId, bgKey) {
    showSection(sectionId, bgKey);
    const nav = document.getElementById("app-nav");
    if (nav) {
        nav.querySelectorAll("button").forEach(function (b) {
            b.classList.toggle("active", b.dataset.section === sectionId);
        });
    }
}

document.getElementById("dh-go-avail").addEventListener("click", function () {
    goToDoctorTab("doctor-avail-sec", "doctors");
});
document.getElementById("dh-edit-schedule").addEventListener("click", function () {
    goToDoctorTab("doctor-avail-sec", "doctors");
});
document.getElementById("dh-view-all-appts").addEventListener("click", function () {
    goToDoctorTab("doctor-appts-sec", "appointments");
});
document.getElementById("dh-view-patients").addEventListener("click", function () {
    goToDoctorTab("doctor-patients-sec", "doctors");
});
document.getElementById("dh-go-edit").addEventListener("click", function () {
    openProfileModal("edit");
});

const dhSetFeeBtn = document.getElementById("dh-set-fee");
if (dhSetFeeBtn) {
    dhSetFeeBtn.addEventListener("click", async function () {
        if (!myDoctor) return;
        const currentFee = doctorFee(myDoctor);
        const raw = prompt("Set your Consultation Fee (EGP):", String(currentFee));
        if (raw === null) return;
        const val = Number(raw.trim());
        if (!Number.isFinite(val) || val < 0) {
            alert("Please enter a valid amount (0 or greater).");
            return;
        }
        let err = null;
        if (currentProfile && currentProfile.role === "admin" && canCurrentAdminEdit()) {
            const r = await dbMutate("doctors", "update", { consultation_fee: val }, "id", myDoctor.id);
            err = r.error;
        } else {
            const r = await db.rpc("update_my_doctor_fee", { p_fee: val });
            err = r.error;
        }
        if (err) {
            alert("Could not update fee: " + err.message);
            return;
        }
        lastDataHash = "";
        await loadAll();
    });
}

document.querySelectorAll("#dp-filters button").forEach(function (btn) {
    btn.addEventListener("click", function () {
        document.querySelectorAll("#dp-filters button").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        doctorFilter = btn.dataset.filter;
        renderDoctorPortal();
    });
});

function renderDoctorHomeDashboard(myAppts, myPatients) {
    const docName = myDoctor ? myDoctor.name : (currentProfile ? currentProfile.full_name : "Doctor");
    const docId = myDoctor ? myDoctor.id : "—";
    const docSpec = myDoctor ? myDoctor.specialty : "General Practice";
    const feeBtn = document.getElementById("dh-set-fee");
    if (feeBtn) feeBtn.textContent = "💰 " + t("colFee") + ": " + formatFee(doctorFee(myDoctor));

    const todayIso = toLocalIsoDate(new Date());
    const completedList = myAppts.filter(function (a) { return a.status === "Completed"; });
    const upcomingList = myAppts.filter(function (a) { return (a.status || "Scheduled") === "Scheduled"; });
    const todayList = upcomingList.filter(function (a) { return a.date === todayIso; });
    const myAvail = myDoctor
        ? availability.filter(function (av) { return av.doctor_id === myDoctor.id; })
        : [];

    const hour = new Date().getHours();
    const greeting = hour < 12 ? t("goodMorning") : (hour < 18 ? t("goodAfternoon") : t("goodEvening"));
    document.getElementById("dh-greeting-pill").textContent = greeting + (myDoctor ? " · ID " + myDoctor.id : "");
    document.getElementById("dh-heading").textContent = t("welcomeWord") + " Dr. " + docName;
    document.getElementById("dh-subtitle").textContent =
        "Specialty: " + docSpec +
        (upcomingList.length > 0
            ? " · You have " + upcomingList.length + " upcoming appointment" + (upcomingList.length === 1 ? "" : "s") + (todayList.length > 0 ? " (" + todayList.length + " today)" : "") + "."
            : " · Your schedule is currently clear. Set or update your clinic hours anytime.");

    // 6-Card Stats Grid
    const dhStats = document.getElementById("dh-stats");
    dhStats.innerHTML = "";
    [
        ["Doctor ID", docId],
        ["Specialty", docSpec],
        ["Today's Visits", String(todayList.length)],
        ["Scheduled", String(upcomingList.length)],
        ["Completed", String(completedList.length)],
        ["My Patients", String(myPatients.length)]
    ].forEach(function (pair) {
        const card = document.createElement("div");
        card.className = "report-stat";
        const label = document.createElement("small");
        label.textContent = pair[0];
        const val = document.createElement("strong");
        val.textContent = pair[1];
        card.appendChild(label);
        card.appendChild(val);
        dhStats.appendChild(card);
    });

    // Completion Progress Bar
    const total = myAppts.length;
    const pct = total > 0 ? Math.round((completedList.length / total) * 100) : 0;
    const progBadge = document.getElementById("dh-progress-badge");
    progBadge.textContent = pct + "% Completed";
    progBadge.className = "badge " + (pct >= 70 || total === 0 ? "completed" : "scheduled");
    document.getElementById("dh-progress-fill").style.width = pct + "%";
    document.getElementById("dh-progress-text").textContent = total > 0
        ? completedList.length + " of " + total + " total appointments completed (" + upcomingList.length + " remaining scheduled)."
        : "No appointments recorded yet. Once patients book with you, your completion progress will track automatically here.";

    // Next Upcoming Patient Spotlight
    const nextBox = document.getElementById("dh-next-appt");
    nextBox.innerHTML = "";
    if (upcomingList.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = "<span>No upcoming patient appointments right now.</span>";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "accent-btn small-btn";
        btn.textContent = "🕒 Set Available Hours";
        btn.addEventListener("click", function () { goToDoctorTab("doctor-avail-sec", "doctors"); });
        empty.appendChild(btn);
        nextBox.appendChild(empty);
    } else {
        const next = upcomingList[0];
        const p = findById(patients, next.patient_id);
        const loc = findLocation(next.location_id);
        const wrap = document.createElement("div");
        wrap.className = "spotlight-box";

        const line1 = document.createElement("strong");
        line1.textContent = p ? p.name + " (" + p.id + ")" : next.patient_id;
        const line2 = document.createElement("div");
        line2.className = "muted";
        line2.textContent = "📅 " + next.date + " at " + format12Hour(next.appt_time) + (next.reason ? " · " + next.reason : "");
        wrap.appendChild(line1);
        wrap.appendChild(line2);

        if (p) {
            const vit = document.createElement("div");
            vit.className = "muted";
            vit.textContent = "🩺 Age " + p.age + "y · " + p.weight + " Kg · BMI " + bmi(p).toFixed(1) + " (" + category(bmi(p)) + ")";
            wrap.appendChild(vit);
        }

        const meta = document.createElement("div");
        meta.className = "spotlight-meta";
        const completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.className = "accent-btn small-btn";
        completeBtn.textContent = "📝 Complete & Write Report";
        completeBtn.addEventListener("click", function () { openDoctorReport(next); });
        meta.appendChild(completeBtn);

        if (p && p.phone) {
            const waBtn = document.createElement("button");
            waBtn.type = "button";
            waBtn.className = "cancel small-btn";
            waBtn.textContent = "💬 WhatsApp";
            waBtn.addEventListener("click", function () { openWhatsAppAppointment(next, "reminder"); });
            meta.appendChild(waBtn);
        }
        if (loc) {
            const mapBtn = document.createElement("button");
            mapBtn.type = "button";
            mapBtn.className = "cancel small-btn";
            mapBtn.textContent = "📍 " + loc.name + " · Maps";
            mapBtn.addEventListener("click", function () { openLocationInGoogleMaps(loc); });
            meta.appendChild(mapBtn);
        }
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "danger-btn small-btn";
        cancelBtn.textContent = t("cancelApptAction");
        cancelBtn.addEventListener("click", function () { cancelAppointment(next); });
        meta.appendChild(cancelBtn);
        wrap.appendChild(meta);
        nextBox.appendChild(wrap);
    }

    // Upcoming Queue List (up to 3 scheduled visits)
    const queueBox = document.getElementById("dh-queue-list");
    queueBox.innerHTML = "";
    if (upcomingList.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "You're all caught up! New patient bookings will appear here in real time.";
        queueBox.appendChild(empty);
    } else {
        const listEl = document.createElement("div");
        listEl.className = "queue-list";
        upcomingList.slice(0, 3).forEach(function (a) {
            const p = findById(patients, a.patient_id);
            const loc = findLocation(a.location_id);
            const item = document.createElement("div");
            item.className = "queue-item";

            const info = document.createElement("div");
            info.className = "queue-item-info";
            const nameEl = document.createElement("strong");
            nameEl.textContent = (p ? p.name : a.patient_id) + " · " + format12Hour(a.appt_time);
            const subEl = document.createElement("small");
            subEl.textContent = a.date + (loc ? " @ " + loc.name : "") + (a.reason ? " · " + a.reason : "");
            info.appendChild(nameEl);
            info.appendChild(subEl);

            const actBtn = document.createElement("button");
            actBtn.type = "button";
            actBtn.className = "cancel small-btn";
            actBtn.textContent = "Report";
            actBtn.addEventListener("click", function () { openDoctorReport(a); });

            item.appendChild(info);
            item.appendChild(actBtn);
            listEl.appendChild(item);
        });
        queueBox.appendChild(listEl);
    }

    // My Weekly Clinic Schedule Cards
    const schedBox = document.getElementById("dh-schedule-list");
    schedBox.innerHTML = "";
    if (myAvail.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = "<span>You haven't set your available clinic hours yet. Patients can only book after you choose your days and clinic location.</span>";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "accent-btn small-btn";
        btn.textContent = "🕒 Add Clinic Hours Now";
        btn.addEventListener("click", function () { goToDoctorTab("doctor-avail-sec", "doctors"); });
        empty.appendChild(btn);
        schedBox.appendChild(empty);
    } else {
        myAvail.forEach(function (av) {
            const loc = findLocation(av.location_id);
            const card = document.createElement("div");
            card.className = "clinic-card";

            const dayTitle = document.createElement("strong");
            dayTitle.textContent = "📅 " + DAY_NAMES[av.day_of_week] + " · " + format12Hour(av.start_time) + " – " + format12Hour(av.end_time);
            card.appendChild(dayTitle);

            const detail = document.createElement("small");
            detail.textContent = (loc ? "📍 " + loc.name : "No branch assigned") + " · " + av.slot_minutes + " min slots";
            card.appendChild(detail);

            if (loc) {
                const url = googleMapsUrl(loc);
                if (url) {
                    const link = document.createElement("a");
                    link.href = url;
                    link.target = "_blank";
                    link.rel = "noopener";
                    link.className = "map-link";
                    link.textContent = "🗺️ Open in Google Maps ↗";
                    card.appendChild(link);
                }
            }
            schedBox.appendChild(card);
        });
    }

    // Quick Practice Guide Tips
    const tipsBox = document.getElementById("dh-tips-grid");
    tipsBox.innerHTML = "";
    [
        {
            title: "📍 Choose Your Branches",
            text: "Open My Availability to pick which clinic branch you work at on each day of the week and your appointment slot length."
        },
        {
            title: "📝 Complete & Write Reports",
            text: "Use the ⋯ menu on any appointment to write a patient-visible Doctor's Report plus private Clinical Notes."
        },
        {
            title: "❤️ Review Patient Vitals",
            text: "Open My Patients and click ⋯ → Full Report to check any patient's BMI, vitals, and past visit history before seeing them."
        }
    ].forEach(function (t) {
        const card = document.createElement("div");
        card.className = "tip-card";
        const h = document.createElement("strong");
        h.textContent = t.title;
        const p = document.createElement("p");
        p.textContent = t.text;
        card.appendChild(h);
        card.appendChild(p);
        tipsBox.appendChild(card);
    });
}

function renderDoctorPortal() {
    if (myDoctor) {
        document.getElementById("dp-heading").textContent = "Dr. " + myDoctor.name + " (" + myDoctor.id + ")";
        document.getElementById("dp-subtitle").textContent = "Specialty: " + myDoctor.specialty;
    }

    const myAppts = myDoctor
        ? appointments.filter(function (a) { return a.doctor_id === myDoctor.id; })
        : appointments;

    const myPatientIds = {};
    myAppts.forEach(function (a) { myPatientIds[a.patient_id] = true; });
    const myPatients = (currentProfile && currentProfile.role === "admin" && myDoctor)
        ? patients.filter(function (p) { return !!myPatientIds[p.id]; })
        : patients;

    renderDoctorHomeDashboard(myAppts, myPatients);

    const completedCount = myAppts.filter(function (a) { return a.status === "Completed"; }).length;
    const scheduledCount = myAppts.filter(function (a) { return (a.status || "Scheduled") === "Scheduled"; }).length;

    const grid = document.getElementById("dp-stats");
    grid.innerHTML = "";
    [
        ["Total Appointments", String(myAppts.length)],
        ["Scheduled", String(scheduledCount)],
        ["Completed", String(completedCount)],
        ["My Patients", String(myPatients.length)]
    ].forEach(function (pair) {
        const card = document.createElement("div");
        card.className = "report-stat";
        const label = document.createElement("small");
        label.textContent = pair[0];
        const val = document.createElement("strong");
        val.textContent = pair[1];
        card.appendChild(label);
        card.appendChild(val);
        grid.appendChild(card);
    });

    const filtered = myAppts.filter(function (a) {
        if (doctorFilter === "All") return true;
        return (a.status || "Scheduled") === doctorFilter;
    });

    const body = document.getElementById("dp-appts-body");
    body.innerHTML = "";
    if (filtered.length === 0) {
        addRow(body, ["—", "No appointments found.", "", "", "", "", "", "", "", "", "", ""]);
    } else {
        filtered.forEach(function (a) {
            const p = findById(patients, a.patient_id);
            const loc = findLocation(a.location_id);
            const st = a.status || "Scheduled";
            const isDone = st === "Completed";
            const isCancelled = st === "Cancelled";
            const badgeCls = isDone ? "completed" : (isCancelled ? "danger" : "scheduled");
            const vitals = p ? p.age + "y · " + p.weight + "Kg · BMI " + bmi(p).toFixed(1) : "—";
            const actions = [];
            if (!isCancelled) {
                actions.push({
                    label: isDone ? "Edit Report & Rx" : "Complete & Write Rx",
                    className: "success",
                    onClick: function () { openDoctorReport(a); }
                });
            }
            actions.push({
                label: t("viewReceiptAction"),
                className: "success",
                onClick: function () { openReceiptModal(a); }
            });
            if (p && p.phone) {
                actions.push({
                    label: t("waConfirmAction"),
                    className: "success",
                    onClick: function () { openWhatsAppAppointment(a, "confirm"); }
                });
                actions.push({
                    label: t("waReminderAction"),
                    onClick: function () { openWhatsAppAppointment(a, "reminder"); }
                });
            }
            actions.push({
                label: "Patient Details",
                onClick: function () { if (p) openHealthReport(p, true); }
            });
            if (st === "Scheduled") {
                actions.push({
                    label: t("cancelApptAction"),
                    className: "danger",
                    onClick: function () { cancelAppointment(a); }
                });
            }
            if (loc) {
                actions.push({
                    label: "🗺️ Open in Google Maps",
                    onClick: function () { openLocationInGoogleMaps(loc); }
                });
            }
            addRow(
                body,
                [
                    "#" + a.id,
                    a.date,
                    format12Hour(a.appt_time),
                    loc ? { mapLoc: loc, text: "📍 " + loc.name } : "—",
                    p ? makeAvatarCell(p.auth_user_id, p.name, p.name + " (" + p.id + ")") : a.patient_id,
                    vitals,
                    a.reason || "—",
                    { badge: badgeCls, text: st },
                    formatApptPaymentCell(a),
                    a.prescription ? ("Rx: " + a.prescription) : (a.report ? a.report : "—"),
                    a.notes ? a.notes : "—"
                ],
                actions
            );
        });
    }

    const pBody = document.getElementById("dp-patients-body");
    pBody.innerHTML = "";
    if (myPatients.length === 0) {
        addRow(pBody, ["—", "No patients assigned yet.", "", "", "", "", "", "", ""]);
    } else {
        myPatients.forEach(function (p) {
            const b = bmi(p);
            const pActs = [
                { label: "Full Report", className: "success", onClick: function () { openHealthReport(p, true); } }
            ];
            if (p.phone) {
                pActs.push({
                    label: "💬 WhatsApp Patient",
                    className: "success",
                    onClick: function () { openWhatsAppDirect(p.phone, "Hello " + p.name + ", this is Dr. " + (myDoctor ? myDoctor.name : "") + " from " + getClinicDisplayName() + "."); }
                });
            }
            addRow(
                pBody,
                [p.id, makeAvatarCell(p.auth_user_id, p.name, p.name), p.phone || "—", p.age, p.weight + " " + t("unitKg"), heightToCm(p.height) + " " + t("unitCm"), b.toFixed(1), category(b)],
                pActs
            );
        });
    }
}

function stopEditDoctorAvail() {
    editingDoctorAvailId = null;
    document.getElementById("av-submit-btn").textContent = "Save Day Hours";
    setHidden("av-cancel-btn", true);
}

document.getElementById("av-cancel-btn").addEventListener("click", function () {
    stopEditDoctorAvail();
    showInfo("av-info", "");
});

function renderDoctorAvailability() {
    if (!myDoctor) return;
    const body = document.getElementById("av-body");
    body.innerHTML = "";
    const mine = availability.filter(function (av) { return av.doctor_id === myDoctor.id; });
    if (mine.length === 0) {
        addRow(body, ["No available days set yet.", "", "", "", "", ""]);
        return;
    }
    mine.forEach(function (av) {
        const loc = findLocation(av.location_id);
        const actions = [
            {
                label: "Edit",
                onClick: function () {
                    editingDoctorAvailId = av.id;
                    if (av.location_id) document.getElementById("av-location").value = String(av.location_id);
                    document.getElementById("av-day").value = String(av.day_of_week);
                    document.getElementById("av-start").value = hhmm(av.start_time);
                    document.getElementById("av-end").value = hhmm(av.end_time);
                    document.getElementById("av-slot").value = String(av.slot_minutes);
                    document.getElementById("av-submit-btn").textContent = "Update Day Hours";
                    setHidden("av-cancel-btn", false);
                    showError("av-error", "");
                    showInfo("av-info", "Editing " + DAY_NAMES[av.day_of_week] + " — adjust location/hours and click Update Day Hours.");
                }
            },
            {
                label: "Delete",
                onClick: async function () {
                    const { error } = await db.from("doctor_availability").delete().eq("id", av.id);
                    if (error) return showError("av-error", error.message);
                    if (editingDoctorAvailId === av.id) stopEditDoctorAvail();
                    showInfo("av-info", DAY_NAMES[av.day_of_week] + " removed.");
                    await loadAll();
                }
            }
        ];
        if (loc) {
            actions.unshift({
                label: "🗺️ Open in Google Maps",
                className: "success",
                onClick: function () { openLocationInGoogleMaps(loc); }
            });
        }
        addRow(
            body,
            [
                loc ? { mapLoc: loc, text: "📍 " + loc.name } : "—",
                DAY_NAMES[av.day_of_week],
                format12Hour(av.start_time),
                format12Hour(av.end_time),
                av.slot_minutes + " min"
            ],
            actions
        );
    });
}

async function saveAvailabilityRecord(doctorId, locVal, day, startTime, endTime, slotMin, existingId) {
    const locId = locVal ? Number(locVal) : null;
    const rowData = {
        doctor_id: doctorId,
        location_id: locId,
        day_of_week: day,
        start_time: startTime,
        end_time: endTime,
        slot_minutes: slotMin
    };

    if (existingId) {
        return await dbMutate("doctor_availability", "update", rowData, "id", existingId);
    }

    // Check if doctor already has an entry for this same day + location
    const existing = availability.find(function (av) {
        return av.doctor_id === doctorId && av.day_of_week === day && String(av.location_id || "") === String(locId || "");
    });
    if (existing) {
        return await dbMutate("doctor_availability", "update", rowData, "id", existing.id);
    }
    return await dbMutate("doctor_availability", "insert", rowData);
}

document.getElementById("avail-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!myDoctor) return;
    showError("av-error", "");
    showInfo("av-info", "");

    const locVal = document.getElementById("av-location").value;
    const day = Number(document.getElementById("av-day").value);
    const startTime = document.getElementById("av-start").value;
    const endTime = document.getElementById("av-end").value;
    const slotMin = Number(document.getElementById("av-slot").value);

    if (locations.length > 0 && !locVal) {
        return showError("av-error", "Please choose which clinic location you will be at.");
    }
    if (!startTime || !endTime || timeToMinutes(endTime) <= timeToMinutes(startTime)) {
        return showError("av-error", "End time must be after start time.");
    }

    const { error } = await saveAvailabilityRecord(myDoctor.id, locVal, day, startTime, endTime, slotMin, editingDoctorAvailId);
    if (error) return showError("av-error", error.message);
    stopEditDoctorAvail();
    showInfo("av-info", "Saved " + DAY_NAMES[day] + (locVal ? " at " + locationName(locVal) : "") + " (" + format12Hour(startTime) + " - " + format12Hour(endTime) + ")!");
    await loadAll();
});

/* ---------------- SHARED MODALS (HEALTH REPORT & DOCTOR REPORT) ---------------- */

function openHealthReport(p, showNotes) {
    const b = bmi(p);
    const catKey = categoryKey(b);
    const cat = category(b);
    const pAppts = appointments.filter(function (a) { return a.patient_id === p.id; });
    const completedCount = pAppts.filter(function (a) { return a.status === "Completed"; }).length;
    const scheduledCount = pAppts.length - completedCount;

    document.getElementById("hr-title").textContent = "Health Report: " + p.name + " (" + p.id + ")";
    const container = document.getElementById("hr-body");
    container.innerHTML = "";

    const grid = document.createElement("div");
    grid.className = "report-grid";
    [
        [t("colPhone"), p.phone || "—"],
        [t("colAge"), p.age + " " + t("unitYrs")],
        [t("colWeight"), p.weight + " " + t("unitKg")],
        [t("colHeight"), heightToCm(p.height) + " " + t("unitCm")],
        [t("colBmi"), b.toFixed(1) + " (" + cat + ")"],
        [t("statusScheduled"), String(scheduledCount)],
        [t("statusCompleted"), String(completedCount)]
    ].forEach(function (pair) {
        const card = document.createElement("div");
        card.className = "report-stat";
        const label = document.createElement("small");
        label.textContent = pair[0];
        const val = document.createElement("strong");
        val.textContent = pair[1];
        card.appendChild(label);
        card.appendChild(val);
        grid.appendChild(card);
    });
    container.appendChild(grid);

    const advice = document.createElement("p");
    advice.className = "muted";
    advice.textContent = healthAdvice(catKey);
    container.appendChild(advice);

    const pLogs = patientProgressLogs.filter(function (l) { return l.patient_id === p.id; });
    const pPkgs = patientPackages.filter(function (pk) { return pk.patient_id === p.id; });
    if (pLogs.length > 0) {
        const pgHead = document.createElement("h3");
        pgHead.textContent = "📈 Health Progress Timeline (" + pLogs.length + " Check-Ins)";
        container.appendChild(pgHead);
        const pgChart = document.createElement("div");
        pgChart.className = "progress-chart-wrap";
        const pgDelta = document.createElement("span");
        const pgList = document.createElement("div");
        pgList.className = "progress-log-list";
        container.appendChild(pgChart);
        container.appendChild(pgList);
        renderProgressChartInto(pgChart, pgDelta, pgList, p, false);
    }
    if (pPkgs.length > 0) {
        const pkHead = document.createElement("h3");
        pkHead.textContent = "🎟️ Session Packages";
        container.appendChild(pkHead);
        pPkgs.forEach(function (pk) {
            const rem = Math.max(0, Number(pk.total_sessions || 0) - Number(pk.used_sessions || 0));
            const row = document.createElement("div");
            row.className = "report-item";
            row.textContent = pk.title + " — " + pk.used_sessions + "/" + pk.total_sessions + " used (" + rem + " remaining · " + (pk.status || "Active") + ")";
            container.appendChild(row);
        });
    }

    const heading = document.createElement("h3");
    heading.textContent = "Appointments & Doctor Reports";
    container.appendChild(heading);

    if (pAppts.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "No appointments recorded for this patient yet.";
        container.appendChild(empty);
    } else {
        pAppts.forEach(function (a) {
            const doc = findById(doctors, a.doctor_id);
            const loc = findLocation(a.location_id);
            const item = document.createElement("div");
            item.className = "report-item";

            const top = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = "#" + a.id + " · " + a.date + " " + format12Hour(a.appt_time) + " · Dr. " + (doc ? doc.name : "?") + (loc ? " @ " + loc.name : "") + " ";
            const badge = document.createElement("span");
            const st = a.status || "Scheduled";
            badge.className = "badge " + (st === "Completed" ? "completed" : "scheduled");
            badge.textContent = st;
            top.appendChild(title);
            top.appendChild(badge);
            item.appendChild(top);

            const reason = document.createElement("p");
            reason.className = "muted";
            reason.textContent = "Reason: " + (a.reason || "—");
            item.appendChild(reason);

            const rep = document.createElement("p");
            rep.textContent = "Doctor's Report: " + (a.report ? a.report : "No report added yet.");
            item.appendChild(rep);

            if (showNotes) {
                const n = document.createElement("p");
                n.className = "muted";
                n.textContent = "Clinical Notes: " + (a.notes ? a.notes : "None");
                item.appendChild(n);
            }

            container.appendChild(item);
        });
    }

    setHidden("health-modal", false);
}

function closeHealthReport() { setHidden("health-modal", true); }
document.getElementById("hr-close").addEventListener("click", closeHealthReport);

let reportingAppt = null;

function openDoctorReport(a) {
    reportingAppt = a;
    const p = findById(patients, a.patient_id);
    const d = findById(doctors, a.doctor_id);
    const loc = findLocation(a.location_id);
    document.getElementById("dr-title").textContent = "Appointment #" + a.id + " — Report & Notes";
    document.getElementById("dr-subtitle").textContent =
        (p ? p.name + " (" + p.id + ")" : a.patient_id) +
        " with Dr. " + (d ? d.name : a.doctor_id) +
        (loc ? " @ " + loc.name : "") +
        " on " + a.date + " at " + format12Hour(a.appt_time) + " (" + (a.reason || "No reason") + ")";
    document.getElementById("dr-status").value = "Completed";
    const diagEl = document.getElementById("dr-diagnosis");
    const rxEl = document.getElementById("dr-prescription");
    const fuEl = document.getElementById("dr-followup");
    if (diagEl) diagEl.value = a.diagnosis || "";
    if (rxEl) rxEl.value = a.prescription || "";
    if (fuEl) fuEl.value = a.followup_date || "";
    document.getElementById("dr-report").value = a.report || "";
    document.getElementById("dr-notes").value = a.notes || "";

    const pkgWrap = document.getElementById("dr-pkg-wrap");
    const pkgChk = document.getElementById("dr-deduct-pkg");
    const pkgLbl = document.getElementById("dr-pkg-label");
    activeDrPkgId = null;
    if (pkgWrap && pkgChk && pkgLbl) {
        const activePkg = patientPackages.find(function (pk) {
            const rem = Number(pk.total_sessions || 0) - Number(pk.used_sessions || 0);
            return pk.patient_id === a.patient_id && rem > 0 && (pk.status || "Active") === "Active" && (!pk.doctor_id || pk.doctor_id === a.doctor_id);
        }) || patientPackages.find(function (pk) {
            const rem = Number(pk.total_sessions || 0) - Number(pk.used_sessions || 0);
            return pk.patient_id === a.patient_id && rem > 0 && (pk.status || "Active") === "Active";
        });
        if (activePkg && (a.status || "Scheduled") !== "Completed") {
            const rem = Math.max(0, Number(activePkg.total_sessions || 0) - Number(activePkg.used_sessions || 0));
            activeDrPkgId = activePkg.id;
            pkgLbl.textContent = "Auto-deduct 1 session from '" + activePkg.title + "' (" + rem + " left)";
            pkgChk.checked = true;
            pkgWrap.hidden = false;
        } else {
            pkgChk.checked = false;
            pkgWrap.hidden = true;
        }
    }

    showError("dr-error", "");
    setHidden("dr-modal", false);
}

function closeDoctorReport() {
    reportingAppt = null;
    activeDrPkgId = null;
    setHidden("dr-modal", true);
}

document.getElementById("dr-close").addEventListener("click", closeDoctorReport);
document.getElementById("dr-cancel").addEventListener("click", closeDoctorReport);

document.getElementById("dr-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!reportingAppt) return;

    const status = document.getElementById("dr-status").value;
    const diagnosis = (document.getElementById("dr-diagnosis") && document.getElementById("dr-diagnosis").value.trim()) || "";
    const prescription = (document.getElementById("dr-prescription") && document.getElementById("dr-prescription").value.trim()) || "";
    const followupDate = (document.getElementById("dr-followup") && document.getElementById("dr-followup").value) || null;
    const report = document.getElementById("dr-report").value.trim();
    const notes = document.getElementById("dr-notes").value.trim();

    if (status === "Completed" && report === "" && diagnosis === "" && prescription === "") {
        return showError("dr-error", "Please write a diagnosis, prescription, or doctor's report before marking Completed.");
    }

    const fullPayload = {
        status: status,
        diagnosis: diagnosis,
        prescription: prescription,
        followup_date: followupDate || null,
        report: report,
        notes: notes
    };
    if (status === "Completed" && reportingAppt.queue_status === "Serving") {
        fullPayload.queue_status = "Done";
    }
    const pkgToDeduct = (status === "Completed" && activeDrPkgId && document.getElementById("dr-deduct-pkg") && document.getElementById("dr-deduct-pkg").checked)
        ? activeDrPkgId
        : null;
    let res = await dbMutate("appointments", "update", fullPayload, "id", reportingAppt.id);
    if (res.error && String(res.error.message || "").toLowerCase().includes("column")) {
        const combinedReport = [
            diagnosis ? "Diagnosis: " + diagnosis : "",
            prescription ? "Rx: " + prescription : "",
            report
        ].filter(Boolean).join("\n");
        res = await dbMutate("appointments", "update", { status: status, report: combinedReport, notes: notes }, "id", reportingAppt.id);
    }

    if (res.error) return showError("dr-error", res.error.message);
    if (pkgToDeduct) {
        await usePackageSessionAction(pkgToDeduct, 1, true);
    }
    closeDoctorReport();
    lastDataHash = "";
    await loadAll();
});

/* ---------------- ADMIN: PATIENTS (POPUP MODAL + THREE-DOTS MENU) ---------------- */

let editingPatient = null;

function openPatientModal(p) {
    editingPatient = p || null;
    showError("p-form-error", "");
    if (editingPatient) {
        document.getElementById("pm-patient-title").textContent = "Edit Patient (" + editingPatient.id + ")";
        document.getElementById("p-id").value = editingPatient.id;
        document.getElementById("p-name").value = editingPatient.name;
        document.getElementById("p-phone").value = editingPatient.phone || "";
        document.getElementById("p-age").value = editingPatient.age;
        document.getElementById("p-weight").value = editingPatient.weight;
        document.getElementById("p-height").value = heightToCm(editingPatient.height);
        document.getElementById("p-submit-btn").textContent = "Save Changes";
    } else {
        document.getElementById("pm-patient-title").textContent = "Add New Patient";
        document.getElementById("patient-form").reset();
        document.getElementById("p-id").value = "";
        document.getElementById("p-phone").value = "";
        document.getElementById("p-submit-btn").textContent = "Add Patient";
    }
    setHidden("patient-modal", false);
}

function closePatientModal() {
    editingPatient = null;
    document.getElementById("patient-form").reset();
    setHidden("patient-modal", true);
}

document.getElementById("open-add-patient-btn").addEventListener("click", function () { openPatientModal(null); });
document.getElementById("p-modal-close").addEventListener("click", closePatientModal);
document.getElementById("p-cancel").addEventListener("click", closePatientModal);

const pSearchInput = document.getElementById("p-search");
const pSearchClear = document.getElementById("p-search-clear");
if (pSearchInput) {
    pSearchInput.addEventListener("input", function () {
        patientSearchQuery = this.value.trim().toLowerCase();
        if (pSearchClear) pSearchClear.hidden = patientSearchQuery === "";
        renderPatients();
    });
}
if (pSearchClear) {
    pSearchClear.addEventListener("click", function () {
        patientSearchQuery = "";
        if (pSearchInput) pSearchInput.value = "";
        this.hidden = true;
        renderPatients();
    });
}

function renderPatients() {
    const canEdit = canCurrentAdminEdit();
    setHidden("open-add-patient-btn", !canEdit);

    const body = document.getElementById("p-body");
    body.innerHTML = "";
    const filtered = patientSearchQuery
        ? patients.filter(function (p) {
            return String(p.id || "").toLowerCase().includes(patientSearchQuery) ||
                String(p.name || "").toLowerCase().includes(patientSearchQuery) ||
                String(p.phone || "").toLowerCase().includes(patientSearchQuery);
        })
        : patients;

    if (filtered.length === 0) {
        addRow(body, ["—", patientSearchQuery ? "No matching patients found." : "No patients yet.", "", "", "", "", "", ""]);
        return;
    }
    filtered.forEach(function (p) {
        const actions = [
            { label: "Health Report", className: "success", onClick: function () { openHealthReport(p, true); } }
        ];
        if (p.phone) {
            actions.push({
                label: "💬 WhatsApp Patient",
                className: "success",
                onClick: function () { openWhatsAppDirect(p.phone, "Hello " + p.name + ", this is " + getClinicDisplayName() + "."); }
            });
        }
        if (canEdit) {
            actions.push({ label: "Edit", onClick: function () { openPatientModal(p); } });
            if (!isAdminTestRecord(p, "P1")) {
                actions.push({ label: "Delete", className: "danger", onClick: function () { deletePatient(p); } });
            }
        }
        addRow(
            body,
            [p.id, makeAvatarCell(p.auth_user_id, p.name, p.name), p.phone || "—", p.age, p.weight + " Kg", bmi(p).toFixed(1), category(bmi(p))],
            actions
        );
    });
}

async function deletePatient(p) {
    if (isAdminTestRecord(p, "P1")) {
        alert("TestPatient (P1) is a protected Admin test record.");
        return;
    }
    if (appointments.some(function (a) { return a.patient_id === p.id; })) {
        alert("Cannot delete: this patient has appointments. Delete them first.");
        return;
    }
    if (!confirm("Delete " + p.name + "?")) return;

    const { error } = await db.from("patients").delete().eq("id", p.id);
    if (error) return showError("p-error", error.message);
    await loadAll();
}

document.getElementById("patient-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const name = document.getElementById("p-name").value.trim();
    const phone = document.getElementById("p-phone").value.trim();
    const age = num("p-age");
    const weight = num("p-weight");
    const heightCm = num("p-height");

    if (name === "") return showError("p-form-error", "Name cannot be empty.");
    if (!validPhoneNumber(phone)) return showError("p-form-error", t("errPhoneRequired"));
    if (!Number.isInteger(age) || age < 0 || age > 120) return showError("p-form-error", "Age must be a whole number between 0 and 120.");
    if (!(weight >= 2 && weight <= 400)) return showError("p-form-error", "Weight must be between 2 and 400 Kg.");
    if (!(heightCm >= 40 && heightCm <= 250)) return showError("p-form-error", t("errHeightCm"));
    const height = cmToMeters(heightCm);

    let result;
    if (editingPatient) {
        result = await dbMutate("patients", "update", { name: name, phone: phone, age: age, weight: weight, height: height }, "id", editingPatient.id);
    } else {
        result = await dbMutate("patients", "insert", { name: name, phone: phone, age: age, weight: weight, height: height });
    }

    if (result.error) return showError("p-form-error", result.error.message);
    showError("p-error", "");
    closePatientModal();
    lastDataHash = "";
    await loadAll();
});

/* ---------------- ADMIN: DOCTORS & AVAILABILITY MODAL ---------------- */

let editingDoctor = null;
let managingAvailDoctor = null;
let editingAdminAvailId = null;

function openDoctorModal(d) {
    editingDoctor = d || null;
    showError("d-form-error", "");
    if (editingDoctor) {
        document.getElementById("dm-doctor-title").textContent = "Edit Doctor (" + editingDoctor.id + ")";
        document.getElementById("d-id").value = editingDoctor.id;
        document.getElementById("d-name").value = editingDoctor.name;
        document.getElementById("d-spec").value = editingDoctor.specialty;
        document.getElementById("d-fee").value = doctorFee(editingDoctor);
        document.getElementById("d-submit-btn").textContent = "Save Changes";
    } else {
        document.getElementById("dm-doctor-title").textContent = "Add New Doctor";
        document.getElementById("doctor-form").reset();
        document.getElementById("d-id").value = "";
        document.getElementById("d-fee").value = "300";
        document.getElementById("d-submit-btn").textContent = "Add Doctor";
    }
    setHidden("doctor-modal", false);
}

function closeDoctorModal() {
    editingDoctor = null;
    document.getElementById("doctor-form").reset();
    setHidden("doctor-modal", true);
}

document.getElementById("open-add-doctor-btn").addEventListener("click", function () { openDoctorModal(null); });
document.getElementById("d-modal-close").addEventListener("click", closeDoctorModal);
document.getElementById("d-cancel").addEventListener("click", closeDoctorModal);

function stopEditAdminAvail() {
    editingAdminAvailId = null;
    document.getElementById("am-submit-btn").textContent = "Save Day Hours";
    setHidden("am-cancel-btn", true);
}

document.getElementById("am-cancel-btn").addEventListener("click", function () {
    stopEditAdminAvail();
    showInfo("am-info", "");
});

function openAvailModal(d) {
    managingAvailDoctor = d;
    stopEditAdminAvail();
    document.getElementById("am-title").textContent = "Availability — Dr. " + d.name + " (" + d.id + ")";
    fillLocationSelect("am-location", true);
    showError("am-error", "");
    showInfo("am-info", "");
    renderAvailModalTable();
    setHidden("avail-modal", false);
}

function closeAvailModal() {
    managingAvailDoctor = null;
    stopEditAdminAvail();
    setHidden("avail-modal", true);
}

function renderAvailModalTable() {
    if (!managingAvailDoctor) return;
    const body = document.getElementById("am-body");
    body.innerHTML = "";
    const list = availability.filter(function (av) { return av.doctor_id === managingAvailDoctor.id; });
    if (list.length === 0) {
        addRow(body, ["No available days set yet.", "", "", "", "", ""]);
        return;
    }
    list.forEach(function (av) {
        const loc = findLocation(av.location_id);
        const actions = [
            {
                label: "Edit",
                onClick: function () {
                    editingAdminAvailId = av.id;
                    if (av.location_id) document.getElementById("am-location").value = String(av.location_id);
                    document.getElementById("am-day").value = String(av.day_of_week);
                    document.getElementById("am-start").value = hhmm(av.start_time);
                    document.getElementById("am-end").value = hhmm(av.end_time);
                    document.getElementById("am-slot").value = String(av.slot_minutes);
                    document.getElementById("am-submit-btn").textContent = "Update Day Hours";
                    setHidden("am-cancel-btn", false);
                    showError("am-error", "");
                    showInfo("am-info", "Editing " + DAY_NAMES[av.day_of_week] + " — adjust location/hours and click Update Day Hours.");
                }
            },
            {
                label: "Delete",
                className: "danger",
                onClick: async function () {
                    const { error } = await db.from("doctor_availability").delete().eq("id", av.id);
                    if (error) return showError("am-error", error.message);
                    if (editingAdminAvailId === av.id) stopEditAdminAvail();
                    showInfo("am-info", DAY_NAMES[av.day_of_week] + " removed.");
                    await loadAll();
                    renderAvailModalTable();
                }
            }
        ];
        addRow(
            body,
            [
                loc ? { mapLoc: loc, text: "📍 " + loc.name } : "—",
                DAY_NAMES[av.day_of_week],
                format12Hour(av.start_time),
                format12Hour(av.end_time),
                av.slot_minutes + " min"
            ],
            actions
        );
    });
}

document.getElementById("am-close").addEventListener("click", closeAvailModal);

document.getElementById("am-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!managingAvailDoctor) return;
    showError("am-error", "");
    showInfo("am-info", "");

    const locVal = document.getElementById("am-location").value;
    const day = Number(document.getElementById("am-day").value);
    const startTime = document.getElementById("am-start").value;
    const endTime = document.getElementById("am-end").value;
    const slotMin = Number(document.getElementById("am-slot").value);

    if (locations.length > 0 && !locVal) {
        return showError("am-error", "Please pick a clinic location.");
    }
    if (!startTime || !endTime || timeToMinutes(endTime) <= timeToMinutes(startTime)) {
        return showError("am-error", "End time must be after start time.");
    }

    const { error } = await saveAvailabilityRecord(managingAvailDoctor.id, locVal, day, startTime, endTime, slotMin, editingAdminAvailId);
    if (error) return showError("am-error", error.message);
    stopEditAdminAvail();
    showInfo("am-info", "Saved " + DAY_NAMES[day] + (locVal ? " at " + locationName(locVal) : "") + "!");
    await loadAll();
    renderAvailModalTable();
});

const dSearchInput = document.getElementById("d-search");
const dSearchClear = document.getElementById("d-search-clear");
if (dSearchInput) {
    dSearchInput.addEventListener("input", function () {
        doctorSearchQuery = this.value.trim().toLowerCase();
        if (dSearchClear) dSearchClear.hidden = doctorSearchQuery === "";
        renderDoctors();
    });
}
if (dSearchClear) {
    dSearchClear.addEventListener("click", function () {
        doctorSearchQuery = "";
        if (dSearchInput) dSearchInput.value = "";
        this.hidden = true;
        renderDoctors();
    });
}

function renderDoctors() {
    const canEdit = canCurrentAdminEdit();
    setHidden("open-add-doctor-btn", !canEdit);

    const body = document.getElementById("d-body");
    body.innerHTML = "";
    const filtered = doctorSearchQuery
        ? doctors.filter(function (d) {
            return String(d.id || "").toLowerCase().includes(doctorSearchQuery) ||
                String(d.name || "").toLowerCase().includes(doctorSearchQuery) ||
                String(d.specialty || "").toLowerCase().includes(doctorSearchQuery);
        })
        : doctors;

    if (filtered.length === 0) {
        addRow(body, ["—", doctorSearchQuery ? "No matching doctors found." : "No doctors yet.", "", "", "", ""]);
        return;
    }
    filtered.forEach(function (d) {
        const actions = [];
        if (canEdit) {
            actions.push({ label: "Availability & Locations", className: "success", onClick: function () { openAvailModal(d); } });
            actions.push({ label: "Edit", onClick: function () { openDoctorModal(d); } });
            if (!isAdminTestRecord(d, "D1")) {
                actions.push({ label: "Delete", className: "danger", onClick: function () { deleteDoctor(d); } });
            }
        }
        addRow(
            body,
            [d.id, makeAvatarCell(d.auth_user_id, d.name, d.name), d.specialty, formatFee(doctorFee(d)), doctorScheduleSummary(d.id)],
            actions
        );
    });
}

async function deleteDoctor(d) {
    if (isAdminTestRecord(d, "D1")) {
        alert("TestDoctor (D1) is a protected Admin test record.");
        return;
    }
    if (appointments.some(function (a) { return a.doctor_id === d.id; })) {
        alert("Cannot delete: this doctor has appointments. Delete them first.");
        return;
    }
    if (!confirm("Delete " + d.name + "?")) return;

    const { error } = await db.from("doctors").delete().eq("id", d.id);
    if (error) return showError("d-error", error.message);
    await loadAll();
}

document.getElementById("doctor-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const name = document.getElementById("d-name").value.trim();
    const spec = document.getElementById("d-spec").value.trim();
    const fee = num("d-fee");

    if (name === "") return showError("d-form-error", "Name cannot be empty.");
    if (spec === "") return showError("d-form-error", "Specialty cannot be empty.");
    if (Number.isNaN(fee) || fee < 0) return showError("d-form-error", "Consultation fee must be 0 or greater.");

    let result;
    if (editingDoctor) {
        const keepAge = Number.isInteger(editingDoctor.age) ? editingDoctor.age : 30;
        result = await dbMutate("doctors", "update", { name: name, age: keepAge, specialty: spec, consultation_fee: fee }, "id", editingDoctor.id);
    } else {
        result = await dbMutate("doctors", "insert", { name: name, age: 30, specialty: spec, consultation_fee: fee });
    }

    if (result.error) return showError("d-form-error", result.error.message);
    showError("d-error", "");
    closeDoctorModal();
    lastDataHash = "";
    await loadAll();
});

/* ---------------- ADMIN: APPOINTMENTS (POPUP MODAL + THREE-DOTS MENU) ---------------- */

let editingAppt = null;

function fillApptSelects() {
    const ps = document.getElementById("a-patient");
    const ds = document.getElementById("a-doctor");
    const prevP = ps.value;
    const prevD = ds.value;
    ps.innerHTML = "";
    ds.innerHTML = "";
    patients.forEach(function (p) { ps.add(new Option(p.name + " (" + p.id + ")", p.id)); });
    doctors.forEach(function (d) { ds.add(new Option("Dr. " + d.name + " (" + d.id + ")", d.id)); });
    if (prevP && findById(patients, prevP)) ps.value = prevP;
    if (prevD && findById(doctors, prevD)) ds.value = prevD;
    fillLocationSelect("a-location", true);
}

function syncApptModalRemaining() {
    const totalEl = document.getElementById("a-total-fee");
    const paidEl = document.getElementById("a-paid-amount");
    const remEl = document.getElementById("a-rem-amount");
    if (!totalEl || !paidEl || !remEl) return;
    const total = Math.max(0, Number(totalEl.value) || 0);
    const paid = Math.max(0, Number(paidEl.value) || 0);
    remEl.value = roundMoney(Math.max(0, total - paid));
}

["a-total-fee", "a-paid-amount"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", syncApptModalRemaining);
});

const aPayStatusSel = document.getElementById("a-pay-status");
if (aPayStatusSel) {
    aPayStatusSel.addEventListener("change", function () {
        const total = Math.max(0, Number(document.getElementById("a-total-fee").value) || 0);
        if (this.value === "Paid") {
            document.getElementById("a-paid-amount").value = total;
        } else if (this.value === "Deposit Paid") {
            document.getElementById("a-paid-amount").value = calcDepositAmount(total);
        } else if (this.value === "Refunded" || this.value === "Unpaid") {
            document.getElementById("a-paid-amount").value = 0;
        }
        syncApptModalRemaining();
    });
}

async function openApptModal(a) {
    editingAppt = a || null;
    showError("a-form-error", "");
    fillApptSelects();

    if (editingAppt) {
        document.getElementById("am-appt-title").textContent = "Edit Appointment #" + editingAppt.id;
        document.getElementById("a-patient").value = editingAppt.patient_id;
        document.getElementById("a-location").value = editingAppt.location_id ? String(editingAppt.location_id) : "";
        document.getElementById("a-doctor").value = editingAppt.doctor_id;
        document.getElementById("a-date").value = editingAppt.date;
        document.getElementById("a-reason").value = editingAppt.reason || "";
        document.getElementById("a-status").value = editingAppt.status || "Scheduled";
        document.getElementById("a-pay-plan").value = editingAppt.payment_plan || "Full";
        document.getElementById("a-pay-method").value = editingAppt.payment_method || "Visa";
        document.getElementById("a-total-fee").value = getApptTotalFee(editingAppt);
        document.getElementById("a-paid-amount").value = getApptPaidAmount(editingAppt);
        document.getElementById("a-pay-status").value = editingAppt.payment_status || "Pending";
        document.getElementById("a-pay-ref").value = editingAppt.payment_ref || "";
        syncApptModalRemaining();
        document.getElementById("a-report").value = editingAppt.report || "";
        document.getElementById("a-notes").value = editingAppt.notes || "";
        document.getElementById("a-submit-btn").textContent = "Save Changes";
        await refreshTimeSlots("a-doctor", "a-date", "a-time", "a-avail-hint", hhmm(editingAppt.appt_time), "a-location");
    } else {
        document.getElementById("am-appt-title").textContent = "Book Appointment";
        document.getElementById("appt-form").reset();
        fillApptSelects();
        const firstDoc = findById(doctors, document.getElementById("a-doctor").value);
        document.getElementById("a-pay-plan").value = "Full";
        document.getElementById("a-pay-method").value = "Visa";
        document.getElementById("a-total-fee").value = doctorFee(firstDoc);
        document.getElementById("a-paid-amount").value = 0;
        document.getElementById("a-pay-status").value = "Pending";
        document.getElementById("a-pay-ref").value = "";
        syncApptModalRemaining();
        document.getElementById("a-submit-btn").textContent = "Book Appointment";
        await refreshTimeSlots("a-doctor", "a-date", "a-time", "a-avail-hint", null, "a-location");
    }
    setHidden("appt-modal", false);
}

function closeApptModal() {
    editingAppt = null;
    document.getElementById("appt-form").reset();
    setHidden("appt-modal", true);
}

document.getElementById("open-add-appt-btn").addEventListener("click", function () { openApptModal(null); });
document.getElementById("a-modal-close").addEventListener("click", closeApptModal);
document.getElementById("a-cancel").addEventListener("click", closeApptModal);

["a-doctor", "a-date", "a-location"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function () {
        if (id === "a-doctor" && !editingAppt) {
            const dObj = findById(doctors, document.getElementById("a-doctor").value);
            if (dObj) {
                document.getElementById("a-total-fee").value = doctorFee(dObj);
                syncApptModalRemaining();
            }
        }
        refreshTimeSlots("a-doctor", "a-date", "a-time", "a-avail-hint", editingAppt ? hhmm(editingAppt.appt_time) : null, "a-location");
    });
});

async function markAppointmentPayment(a, newStatus) {
    if (!a || !canCurrentAdminEdit()) return;
    const total = getApptTotalFee(a);
    let paidAmt = getApptPaidAmount(a);
    let remAmt = getApptRemaining(a);

    if (newStatus === "Deposit Paid") {
        paidAmt = calcDepositAmount(total);
        remAmt = roundMoney(Math.max(0, total - paidAmt));
    } else if (newStatus === "Paid") {
        paidAmt = total;
        remAmt = 0;
    } else if (newStatus === "Refunded") {
        paidAmt = 0;
        remAmt = 0;
    }

    const res = await dbMutate("appointments", "update", {
        payment_status: newStatus,
        total_fee: total,
        paid_amount: paidAmt,
        remaining_amount: remAmt
    }, "id", a.id);

    if (res.error) {
        showError("a-error", res.error.message);
        showError("pay-tx-error", res.error.message);
        return;
    }
    showError("a-error", "");
    showError("pay-tx-error", "");
    lastDataHash = "";
    await loadAll();
}

function renderAppointments() {
    const canEdit = canCurrentAdminEdit();
    setHidden("open-add-appt-btn", !canEdit);

    const body = document.getElementById("a-body");
    body.innerHTML = "";
    if (appointments.length === 0) {
        addRow(body, ["—", "No appointments yet.", "", "", "", "", "", "", "", "", "", ""]);
        return;
    }
    appointments.forEach(function (a) {
        const p = findById(patients, a.patient_id);
        const d = findById(doctors, a.doctor_id);
        const loc = findLocation(a.location_id);
        const st = a.status || "Scheduled";
        const isDone = st === "Completed";
        const isCancelled = st === "Cancelled";
        const badgeCls = isDone ? "completed" : (isCancelled ? "danger" : "scheduled");
        const payStatus = a.payment_status || "Pending";
        const payPlan = a.payment_plan || "Full";
        const total = getApptTotalFee(a);
        const rem = getApptRemaining(a);
        const actions = [];
        if (canEdit) {
            if (!isCancelled) {
                actions.push({
                    label: isDone ? "Report & Notes" : "Complete",
                    className: "success",
                    onClick: function () { openDoctorReport(a); }
                });
            }
            if (st !== "Cancelled") {
                actions.push({
                    label: t("recordPaymentAction"),
                    className: "success",
                    onClick: function () { openRecordPaymentModal(a); }
                });
            }
            if (payPlan === "Deposit" && payStatus === "Pending" && getApptPaidAmount(a) === 0) {
                actions.push({
                    label: t("confirmDepositAction") + " (" + formatFee(calcDepositAmount(total)) + ")",
                    className: "success",
                    onClick: function () { markAppointmentPayment(a, "Deposit Paid"); }
                });
            }
            if (payStatus !== "Paid") {
                actions.push({
                    label: (payStatus === "Deposit Paid" && rem > 0 ? t("collectRemainingAction") + " (" + formatFee(rem) + ")" : t("markPaidAction") + " (" + formatFee(total) + ")"),
                    className: "success",
                    onClick: function () { markAppointmentPayment(a, "Paid"); }
                });
            } else {
                actions.push({
                    label: t("markRefundedAction"),
                    className: "danger",
                    onClick: function () { markAppointmentPayment(a, "Refunded"); }
                });
            }
            if (st === "Scheduled") {
                actions.push({
                    label: t("cancelApptAction"),
                    className: "danger",
                    onClick: function () { cancelAppointment(a); }
                });
            }
            actions.push({ label: "Edit", onClick: function () { openApptModal(a); } });
            actions.push({ label: "Delete", className: "danger", onClick: function () { deleteAppt(a); } });
        }
        actions.push({
            label: t("viewReceiptAction"),
            className: "success",
            onClick: function () { openReceiptModal(a); }
        });
        if (p && p.phone) {
            actions.push({
                label: t("waConfirmAction"),
                className: "success",
                onClick: function () { openWhatsAppAppointment(a, "confirm"); }
            });
            actions.push({
                label: t("waReminderAction"),
                onClick: function () { openWhatsAppAppointment(a, "reminder"); }
            });
            if (!isCancelled && rem > 0) {
                actions.push({
                    label: t("waBalanceAction"),
                    onClick: function () { openWhatsAppAppointment(a, "balance"); }
                });
            }
        }
        if (loc) {
            actions.push({
                label: "🗺️ Open in Google Maps",
                onClick: function () { openLocationInGoogleMaps(loc); }
            });
        }
        addRow(
            body,
            [
                "#" + a.id,
                a.date,
                format12Hour(a.appt_time),
                loc ? { mapLoc: loc, text: "📍 " + loc.name } : "—",
                p ? makeAvatarCell(p.auth_user_id, p.name, p.name + " (" + p.id + ")") : a.patient_id,
                d ? makeAvatarCell(d.auth_user_id, d.name, "Dr. " + d.name) : a.doctor_id,
                a.reason || "—",
                { badge: badgeCls, text: st },
                formatApptPaymentCell(a),
                a.prescription ? ("Rx: " + a.prescription) : (a.report ? a.report : "—"),
                a.notes ? a.notes : "—"
            ],
            actions
        );
    });
}

async function deleteAppt(a) {
    if (!confirm("Delete appointment #" + a.id + "?")) return;
    const { error } = await db.from("appointments").delete().eq("id", a.id);
    if (error) return showError("a-error", error.message);
    await loadAll();
}

document.getElementById("appt-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const patientId = document.getElementById("a-patient").value.trim();
    const doctorId = document.getElementById("a-doctor").value.trim();
    const locVal = document.getElementById("a-location").value;
    const date = document.getElementById("a-date").value;
    const apptTime = document.getElementById("a-time").value;
    const reason = document.getElementById("a-reason").value.trim();
    const status = document.getElementById("a-status").value;
    const payPlan = document.getElementById("a-pay-plan").value || "Full";
    const payMethod = document.getElementById("a-pay-method").value || "Visa";
    const totalFeeRaw = num("a-total-fee");
    const totalFee = Number.isNaN(totalFeeRaw) || totalFeeRaw < 0 ? doctorFee(findById(doctors, doctorId)) : roundMoney(totalFeeRaw);
    const paidRaw = num("a-paid-amount");
    const payStatus = document.getElementById("a-pay-status").value || "Pending";
    let paidAmt = Number.isNaN(paidRaw) || paidRaw < 0 ? 0 : roundMoney(paidRaw);
    let finalPayStatus = payStatus;
    if (status === "Cancelled") {
        finalPayStatus = "Refunded";
        paidAmt = 0;
    } else if (finalPayStatus === "Paid") {
        paidAmt = totalFee;
    } else if (finalPayStatus === "Refunded") {
        paidAmt = 0;
    }
    const remAmt = (finalPayStatus === "Refunded" || status === "Cancelled") ? 0 : roundMoney(Math.max(0, totalFee - paidAmt));
    const payNowAmt = payPlan === "Deposit" ? calcDepositAmount(totalFee) : totalFee;
    const payRef = document.getElementById("a-pay-ref").value.trim();
    const report = document.getElementById("a-report").value.trim();
    const notes = document.getElementById("a-notes").value.trim();

    if (patientId === "" || doctorId === "") return showError("a-form-error", "Add at least one patient and one doctor first.");
    if (!validDate(date)) return showError("a-form-error", "Please choose a valid date.");
    if (!apptTime) return showError("a-form-error", "Please pick an available time slot.");

    // If Admin left Location as "Any", auto-fill from that doctor's availability on that weekday
    let locId = locVal ? Number(locVal) : null;
    if (!locId) {
        const dow = dayOfWeekFromDate(date);
        const av = availability.find(function (x) { return x.doctor_id === doctorId && x.day_of_week === dow && x.location_id; });
        if (av) locId = Number(av.location_id);
    }

    const rowData = {
        patient_id: patientId,
        doctor_id: doctorId,
        location_id: locId,
        date: date,
        appt_time: apptTime,
        reason: reason,
        status: status,
        payment_plan: payPlan,
        payment_method: payMethod,
        total_fee: totalFee,
        payment_amount: payNowAmt,
        paid_amount: paidAmt,
        remaining_amount: remAmt,
        payment_status: finalPayStatus,
        payment_ref: payRef,
        report: report,
        notes: notes
    };

    let result;
    let cancelRpcData = null;
    const isCancellingViaEdit = !!(
        editingAppt &&
        (editingAppt.status || "Scheduled") === "Scheduled" &&
        status === "Cancelled" &&
        navigator.onLine
    );

    if (editingAppt) {
        if (isCancellingViaEdit) {
            const rpcRes = await db.rpc("cancel_appointment", {
                p_appointment_id: editingAppt.id,
                p_reason: notes || ""
            });
            if (rpcRes.error) return showError("a-form-error", rpcRes.error.message);
            cancelRpcData = rpcRes.data;
            dispatchCancellationEmails(cancelRpcData, editingAppt.id);
        }
        result = await dbMutate("appointments", "update", rowData, "id", editingAppt.id);
    } else {
        result = await dbMutate("appointments", "insert", rowData);
    }

    if (result.error) return showError("a-form-error", result.error.message);
    showError("a-error", "");
    closeApptModal();
    lastDataHash = "";
    await loadAll();
});

/* ---------------- ADMIN: PAYMENTS & CLINIC RECEIVING ACCOUNTS ---------------- */

function renderPaymentsAdmin() {
    const canEdit = canCurrentAdminEdit();
    const ps = paymentSettings || {};

    const ipaEl = document.getElementById("ps-instapay-handle");
    const ipaPhoneEl = document.getElementById("ps-instapay-phone");
    const vfEl = document.getElementById("ps-vodafone-number");
    const fawryEl = document.getElementById("ps-fawry-code");
    const visaNoteEl = document.getElementById("ps-visa-note");
    const saveBtn = document.getElementById("ps-save-btn");

    if (ipaEl && document.activeElement !== ipaEl) ipaEl.value = ps.instapay_handle || "";
    if (ipaPhoneEl && document.activeElement !== ipaPhoneEl) ipaPhoneEl.value = ps.instapay_phone || "";
    if (vfEl && document.activeElement !== vfEl) vfEl.value = ps.vodafone_cash_number || "";
    if (fawryEl && document.activeElement !== fawryEl) fawryEl.value = ps.fawry_merchant_code || "";
    if (visaNoteEl && document.activeElement !== visaNoteEl) visaNoteEl.value = ps.visa_note || "";

    [ipaEl, ipaPhoneEl, vfEl, fawryEl, visaNoteEl].forEach(function (el) {
        if (el) el.disabled = !canEdit;
    });
    if (saveBtn) saveBtn.hidden = !canEdit;

    let totalCollected = 0;
    let totalRemaining = 0;
    let pendingCount = 0;
    const methodCounts = { "Visa": 0, "InstaPay": 0, "Fawry": 0, "Vodafone Cash": 0, "Cash": 0 };

    appointments.forEach(function (a) {
        const st = a.payment_status || "Pending";
        const m = a.payment_method || "Visa";
        if (methodCounts[m] != null) methodCounts[m]++;
        totalCollected += getApptPaidAmount(a);
        totalRemaining += getApptRemaining(a);
        if (st === "Pending" && (a.status || "Scheduled") !== "Cancelled") {
            pendingCount++;
        }
    });

    const statsGrid = document.getElementById("pay-stats");
    if (statsGrid) {
        statsGrid.innerHTML = "";
        const topMethod = Object.keys(methodCounts).sort(function (x, y) { return methodCounts[y] - methodCounts[x]; })[0] || "Visa";
        [
            ["Collected (Verified)", formatFee(totalCollected)],
            ["Remaining Balance Due", formatFee(totalRemaining)],
            ["Pending Verification", String(pendingCount)],
            ["Top Method", topMethod + " (" + (methodCounts[topMethod] || 0) + ")"]
        ].forEach(function (pair) {
            const card = document.createElement("div");
            card.className = "report-stat";
            const label = document.createElement("small");
            label.textContent = pair[0];
            const val = document.createElement("strong");
            val.textContent = pair[1];
            card.appendChild(label);
            card.appendChild(val);
            statsGrid.appendChild(card);
        });
    }

    renderAdminAnalyticsCharts();

    const body = document.getElementById("pay-tx-body");
    if (!body) return;
    body.innerHTML = "";
    const filtered = appointments.filter(function (a) {
        const effectivePayStatus = (a.status || "Scheduled") === "Cancelled" ? "Refunded" : (a.payment_status || "Pending");
        if (payTxFilter === "All") return true;
        return effectivePayStatus === payTxFilter;
    });

    if (filtered.length === 0) {
        addRow(body, ["—", "No payment records found.", "", "", "", "", "", "", "", ""]);
        return;
    }

    filtered.forEach(function (a) {
        const p = findById(patients, a.patient_id);
        const d = findById(doctors, a.doctor_id);
        const total = getApptTotalFee(a);
        const paid = getApptPaidAmount(a);
        const rem = getApptRemaining(a);
        const plan = a.payment_plan || "Full";
        const isCancelled = (a.status || "Scheduled") === "Cancelled";
        const psVal = isCancelled ? "Refunded" : (a.payment_status || "Pending");
        const actions = [];
        if (canEdit) {
            if (!isCancelled) {
                actions.push({
                    label: t("recordPaymentAction"),
                    className: "success",
                    onClick: function () { openRecordPaymentModal(a); }
                });
                if (plan === "Deposit" && psVal === "Pending" && paid === 0) {
                    actions.push({
                        label: t("confirmDepositAction") + " (" + formatFee(calcDepositAmount(total)) + ")",
                        className: "success",
                        onClick: function () { markAppointmentPayment(a, "Deposit Paid"); }
                    });
                }
                if (psVal !== "Paid") {
                    actions.push({
                        label: (psVal === "Deposit Paid" && rem > 0 ? t("collectRemainingAction") + " (" + formatFee(rem) + ")" : t("markPaidAction") + " (" + formatFee(total) + ")"),
                        className: "success",
                        onClick: function () { markAppointmentPayment(a, "Paid"); }
                    });
                }
                if (psVal !== "Refunded") {
                    actions.push({
                        label: t("markRefundedAction"),
                        className: "danger",
                        onClick: function () { markAppointmentPayment(a, "Refunded"); }
                    });
                }
            }
            actions.push({ label: "Edit", onClick: function () { openApptModal(a); } });
        }
        actions.push({
            label: t("viewReceiptAction"),
            className: "success",
            onClick: function () { openReceiptModal(a); }
        });
        if (p && p.phone && !isCancelled) {
            actions.push({
                label: rem > 0 ? t("waBalanceAction") : t("waConfirmAction"),
                className: "success",
                onClick: function () { openWhatsAppAppointment(a, rem > 0 ? "balance" : "confirm"); }
            });
        }
        const breakdownText = isCancelled
            ? formatFee(total) + " · " + t("cancelledRefundedSummary")
            : formatFee(total) + " · Paid " + formatFee(paid) + " · Due " + formatFee(rem);
        addRow(
            body,
            [
                "#" + a.id,
                a.date,
                p ? makeAvatarCell(p.auth_user_id, p.name, p.name + " (" + p.id + ")") : a.patient_id,
                d ? makeAvatarCell(d.auth_user_id, d.name, "Dr. " + d.name) : a.doctor_id,
                plan === "Deposit" ? "25% Deposit" : "Full (100%)",
                a.payment_method || "Visa",
                breakdownText,
                a.payment_ref || "—",
                { badge: paymentStatusBadgeClass(psVal), text: isCancelled ? t("cancelledRefundedBadge") : psVal }
            ],
            actions
        );
    });
}

document.querySelectorAll("#pay-tx-filters button").forEach(function (btn) {
    btn.addEventListener("click", function () {
        payTxFilter = btn.dataset.pfilter || "All";
        document.querySelectorAll("#pay-tx-filters button").forEach(function (b) {
            b.classList.toggle("active", b === btn);
        });
        renderPaymentsAdmin();
    });
});

/* ---------------- ADMIN: RECORD POST-APPOINTMENT PAYMENT (CASH OR ONLINE) ---------------- */

function updateRecordPaymentPreview() {
    if (!recordingPayAppt) return;
    const toggle = (document.getElementById("rp-paid-toggle") && document.getElementById("rp-paid-toggle").value) || "yes";
    setHidden("rp-amount-fields", toggle !== "yes");
    const preview = document.getElementById("rp-after-preview");
    if (!preview) return;

    const total = getApptTotalFee(recordingPayAppt);
    const alreadyPaid = getApptPaidAmount(recordingPayAppt);
    const addNow = Math.max(0, Number(document.getElementById("rp-amount").value) || 0);
    const newPaid = roundMoney(Math.min(total, alreadyPaid + addNow));
    const newRem = roundMoney(Math.max(0, total - newPaid));
    const newSt = newRem === 0 ? "Paid" : (newPaid > 0 ? "Deposit Paid" : "Unpaid");
    preview.textContent = "After saving → Total Paid: " + formatFee(newPaid) + " · Remaining: " + formatFee(newRem) + " · Status: " + newSt;
}

function openRecordPaymentModal(a) {
    if (!a || !canCurrentAdminEdit()) return;
    recordingPayAppt = a;
    showError("rp-error", "");

    const p = findById(patients, a.patient_id);
    const d = findById(doctors, a.doctor_id);
    const total = getApptTotalFee(a);
    const alreadyPaid = getApptPaidAmount(a);
    const rem = getApptRemaining(a);

    document.getElementById("rp-title").textContent = t("recordPaymentTitle") + " · #" + a.id;
    document.getElementById("rp-subtitle").textContent =
        (p ? p.name + " (" + p.id + ")" : a.patient_id) + " · " +
        (d ? "Dr. " + d.name : a.doctor_id) + " · " + a.date + " " + format12Hour(a.appt_time);

    const sumBox = document.getElementById("rp-summary");
    if (sumBox) {
        sumBox.innerHTML = "";
        [
            [t("totalFeeLabel"), formatFee(total), false],
            [t("paidAmountLabel"), formatFee(alreadyPaid), false],
            [t("remainingBalanceLabel"), formatFee(rem), rem > 0]
        ].forEach(function (row) {
            const item = document.createElement("div");
            item.className = "pay-bk-item";
            const sm = document.createElement("small");
            sm.textContent = row[0];
            const st = document.createElement("strong");
            st.textContent = row[1];
            if (row[2]) st.className = "due-highlight";
            item.appendChild(sm);
            item.appendChild(st);
            sumBox.appendChild(item);
        });
    }

    document.getElementById("rp-paid-toggle").value = "yes";
    document.getElementById("rp-method").value = "Cash";
    document.getElementById("rp-amount").value = rem > 0 ? rem : 0;
    document.getElementById("rp-note").value = "";

    const fillRemBtn = document.getElementById("rp-fill-remaining");
    if (fillRemBtn) fillRemBtn.textContent = "Full Remaining (" + formatFee(rem) + ")";
    const fillDepBtn = document.getElementById("rp-fill-deposit");
    if (fillDepBtn) fillDepBtn.textContent = "25% Deposit (" + formatFee(calcDepositAmount(total)) + ")";

    updateRecordPaymentPreview();
    setHidden("record-payment-modal", false);
}

function closeRecordPaymentModal() {
    recordingPayAppt = null;
    setHidden("record-payment-modal", true);
}

const rpCloseBtn = document.getElementById("rp-close");
if (rpCloseBtn) rpCloseBtn.addEventListener("click", closeRecordPaymentModal);
const rpCancelBtn = document.getElementById("rp-cancel");
if (rpCancelBtn) rpCancelBtn.addEventListener("click", closeRecordPaymentModal);
const rpToggleEl = document.getElementById("rp-paid-toggle");
if (rpToggleEl) rpToggleEl.addEventListener("change", updateRecordPaymentPreview);
const rpAmtEl = document.getElementById("rp-amount");
if (rpAmtEl) rpAmtEl.addEventListener("input", updateRecordPaymentPreview);

const rpFillRem = document.getElementById("rp-fill-remaining");
if (rpFillRem) {
    rpFillRem.addEventListener("click", function () {
        if (!recordingPayAppt) return;
        document.getElementById("rp-amount").value = getApptRemaining(recordingPayAppt);
        updateRecordPaymentPreview();
    });
}
const rpFillDep = document.getElementById("rp-fill-deposit");
if (rpFillDep) {
    rpFillDep.addEventListener("click", function () {
        if (!recordingPayAppt) return;
        document.getElementById("rp-amount").value = calcDepositAmount(getApptTotalFee(recordingPayAppt));
        updateRecordPaymentPreview();
    });
}

const recordPaymentForm = document.getElementById("record-payment-form");
if (recordPaymentForm) {
    recordPaymentForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (!recordingPayAppt || !canCurrentAdminEdit()) return;
        showError("rp-error", "");

        const a = recordingPayAppt;
        const total = getApptTotalFee(a);
        const alreadyPaid = getApptPaidAmount(a);
        const toggle = document.getElementById("rp-paid-toggle").value;

        let updateObj;
        if (toggle === "no") {
            updateObj = {
                total_fee: total,
                paid_amount: 0,
                remaining_amount: total,
                payment_status: "Unpaid"
            };
        } else {
            const method = document.getElementById("rp-method").value || "Cash";
            const addNow = num("rp-amount");
            const note = document.getElementById("rp-note").value.trim();
            if (Number.isNaN(addNow) || addNow <= 0) {
                return showError("rp-error", "Please enter how much the patient paid (greater than 0), or choose 'No — Mark as Unpaid'.");
            }
            const newPaid = roundMoney(Math.min(total, alreadyPaid + addNow));
            const newRem = roundMoney(Math.max(0, total - newPaid));
            const newStatus = newRem === 0 ? "Paid" : "Deposit Paid";
            const logEntry = "Collected " + formatFee(addNow) + " (" + method + ")" + (note ? ": " + note : "");
            const combinedRef = a.payment_ref && a.payment_ref !== "Cash at clinic"
                ? a.payment_ref + " | " + logEntry
                : logEntry;

            updateObj = {
                payment_method: method,
                total_fee: total,
                payment_amount: roundMoney(addNow),
                paid_amount: newPaid,
                remaining_amount: newRem,
                payment_status: newStatus,
                payment_ref: combinedRef
            };
        }

        const res = await dbMutate("appointments", "update", updateObj, "id", a.id);
        if (res.error) return showError("rp-error", res.error.message);

        closeRecordPaymentModal();
        lastDataHash = "";
        await loadAll();
    });
}

const paySettingsForm = document.getElementById("pay-settings-form");
if (paySettingsForm) {
    paySettingsForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (!canCurrentAdminEdit()) return;
        showError("ps-error", "");
        showInfo("ps-info", "");

        const payload = {
            id: 1,
            instapay_handle: document.getElementById("ps-instapay-handle").value.trim(),
            instapay_phone: document.getElementById("ps-instapay-phone").value.trim(),
            vodafone_cash_number: document.getElementById("ps-vodafone-number").value.trim(),
            fawry_merchant_code: document.getElementById("ps-fawry-code").value.trim() || "78842",
            visa_note: document.getElementById("ps-visa-note").value.trim(),
            currency: "EGP",
            updated_at: new Date().toISOString()
        };

        const { error } = await db.from("payment_settings").upsert(payload, { onConflict: "id" });
        if (error) return showError("ps-error", error.message);

        paymentSettings = payload;
        syncPaymentCheckoutUI();
        showInfo("ps-info", "Payment accounts saved and updated for all patients!");
        lastDataHash = "";
        await loadAll();
    });
}

/* ---------------- ADMIN: CLINIC LOCATIONS (GPS + SEARCH + GOOGLE MAPS) ---------------- */

let editingLocation = null;

function openLocationModal(loc, autoGps) {
    editingLocation = loc || null;
    showError("lm-error", "");
    showInfo("lm-info", "");
    document.getElementById("lm-search-results").innerHTML = "";
    document.getElementById("lm-search-input").value = "";

    if (editingLocation) {
        document.getElementById("lm-title").textContent = "Edit Clinic Location";
        document.getElementById("lm-name").value = editingLocation.name || "";
        document.getElementById("lm-address").value = editingLocation.address || "";
        document.getElementById("lm-lat").value = editingLocation.latitude !== null && editingLocation.latitude !== undefined ? editingLocation.latitude : "";
        document.getElementById("lm-lng").value = editingLocation.longitude !== null && editingLocation.longitude !== undefined ? editingLocation.longitude : "";
        document.getElementById("lm-submit-btn").textContent = "Save Changes";
        setHidden("lm-search-box", false);
    } else {
        document.getElementById("lm-title").textContent = autoGps ? "Add Current Device Location" : "Search / Add Clinic Location";
        document.getElementById("location-form").reset();
        document.getElementById("lm-submit-btn").textContent = "Save Location";
        setHidden("lm-search-box", !!autoGps);
    }

    setHidden("location-modal", false);

    if (autoGps) {
        fillCurrentDeviceGps();
    } else if (!editingLocation) {
        document.getElementById("lm-search-input").focus();
    }
}

function closeLocationModal() {
    editingLocation = null;
    document.getElementById("location-form").reset();
    document.getElementById("lm-search-results").innerHTML = "";
    setHidden("location-modal", true);
}

async function fillCurrentDeviceGps() {
    if (!navigator.geolocation) {
        return showError("lm-error", "GPS is not supported by this browser. Enter or search the address below.");
    }
    showError("lm-error", "");
    showInfo("lm-info", "Detecting your device location...");

    navigator.geolocation.getCurrentPosition(
        async function (pos) {
            const lat = Number(pos.coords.latitude.toFixed(6));
            const lng = Number(pos.coords.longitude.toFixed(6));
            document.getElementById("lm-lat").value = lat;
            document.getElementById("lm-lng").value = lng;
            showInfo("lm-info", "GPS detected (" + lat + ", " + lng + ")! Looking up address...");

            try {
                const res = await fetch("https://nominatim.openstreetmap.org/reverse?format=json&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lng));
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.display_name) {
                        document.getElementById("lm-address").value = data.display_name;
                    }
                    if (!document.getElementById("lm-name").value.trim() && data && data.address) {
                        const shortName = data.address.suburb || data.address.neighbourhood || data.address.city || data.address.town || "";
                        if (shortName) document.getElementById("lm-name").value = "Health Hub — " + shortName;
                    }
                }
                showInfo("lm-info", "Location ready! Give it a branch name and click Save Location.");
            } catch (_err) {
                showInfo("lm-info", "GPS coordinates filled (" + lat + ", " + lng + "). Enter a name & address and click Save Location.");
            }
            document.getElementById("lm-name").focus();
        },
        function (err) {
            showInfo("lm-info", "");
            showError("lm-error", "Could not read device GPS (" + err.message + "). Please allow Location access or use Search.");
            setHidden("lm-search-box", false);
        },
        { enableHighAccuracy: true, timeout: 12000 }
    );
}

async function searchPlacesByText() {
    const q = document.getElementById("lm-search-input").value.trim();
    const resultsBox = document.getElementById("lm-search-results");
    resultsBox.innerHTML = "";
    showError("lm-error", "");
    if (!q) return showError("lm-error", "Type a place, street, or city to search.");

    showInfo("lm-info", "Searching locations...");
    try {
        const res = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=5&q=" + encodeURIComponent(q));
        if (!res.ok) throw new Error("Search service returned HTTP " + res.status);
        const list = await res.json();
        showInfo("lm-info", "");

        if (!list || list.length === 0) {
            resultsBox.innerHTML = "<span class='muted'>No matches found. Try a broader city/street name, or type the address manually below.</span>";
            return;
        }

        list.forEach(function (item) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "search-result-btn";
            btn.textContent = "📍 " + item.display_name;
            btn.addEventListener("click", function () {
                const firstPart = String(item.display_name || "").split(",")[0].trim();
                if (!document.getElementById("lm-name").value.trim()) {
                    document.getElementById("lm-name").value = firstPart;
                }
                document.getElementById("lm-address").value = item.display_name || "";
                document.getElementById("lm-lat").value = Number(item.lat).toFixed(6);
                document.getElementById("lm-lng").value = Number(item.lon).toFixed(6);
                resultsBox.innerHTML = "";
                showInfo("lm-info", "Location selected! Review the Branch Name and click Save Location.");
            });
            resultsBox.appendChild(btn);
        });
    } catch (err) {
        showInfo("lm-info", "");
        showError("lm-error", "Search failed (" + err.message + "). You can still type Name, Address, and Coordinates manually.");
    }
}

document.getElementById("btn-add-current-loc").addEventListener("click", function () { openLocationModal(null, true); });
document.getElementById("btn-search-add-loc").addEventListener("click", function () { openLocationModal(null, false); });
document.getElementById("lm-close").addEventListener("click", closeLocationModal);
document.getElementById("lm-use-gps").addEventListener("click", fillCurrentDeviceGps);
document.getElementById("lm-search-btn").addEventListener("click", searchPlacesByText);
document.getElementById("lm-search-input").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        searchPlacesByText();
    }
});

document.getElementById("lm-preview-map").addEventListener("click", function () {
    const previewLoc = {
        name: document.getElementById("lm-name").value.trim(),
        address: document.getElementById("lm-address").value.trim(),
        latitude: document.getElementById("lm-lat").value.trim(),
        longitude: document.getElementById("lm-lng").value.trim()
    };
    openLocationInGoogleMaps(previewLoc);
});

function renderLocations() {
    const canEdit = canCurrentAdminEdit();
    setHidden("btn-add-current-loc", !canEdit);
    setHidden("btn-search-add-loc", !canEdit);

    const body = document.getElementById("loc-body");
    if (!body) return;
    body.innerHTML = "";
    if (locations.length === 0) {
        addRow(body, ["No clinic locations yet.", "", "", "", ""]);
        return;
    }
    locations.forEach(function (loc) {
        const coords = (loc.latitude != null && loc.longitude != null)
            ? Number(loc.latitude).toFixed(5) + ", " + Number(loc.longitude).toFixed(5)
            : "—";
        const actions = [
            { label: "🗺️ Open in Google Maps", className: "success", onClick: function () { openLocationInGoogleMaps(loc); } }
        ];
        if (canEdit) {
            actions.push({ label: "Edit", onClick: function () { openLocationModal(loc, false); } });
            actions.push({ label: "Delete", className: "danger", onClick: function () { deleteLocation(loc); } });
        }
        addRow(
            body,
            [
                loc.name,
                loc.address || "—",
                coords,
                { mapLoc: loc, text: "🗺️ Open Google Maps ↗" }
            ],
            actions
        );
    });
}

async function deleteLocation(loc) {
    if (!confirm("Delete location \"" + loc.name + "\"?")) return;
    const { error } = await db.from("clinic_locations").delete().eq("id", loc.id);
    if (error) return showError("loc-error", error.message);
    showInfo("loc-info", "Deleted " + loc.name + ".");
    await loadAll();
}

document.getElementById("location-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const name = document.getElementById("lm-name").value.trim();
    const address = document.getElementById("lm-address").value.trim();
    const latRaw = document.getElementById("lm-lat").value.trim();
    const lngRaw = document.getElementById("lm-lng").value.trim();

    if (!name) return showError("lm-error", "Branch / Location Name cannot be empty.");
    const lat = latRaw === "" ? null : Number(latRaw);
    const lng = lngRaw === "" ? null : Number(lngRaw);
    if ((lat !== null && isNaN(lat)) || (lng !== null && isNaN(lng))) {
        return showError("lm-error", "Latitude and Longitude must be valid numbers.");
    }

    const rowData = { name: name, address: address, latitude: lat, longitude: lng };
    let result;
    if (editingLocation) {
        result = await dbMutate("clinic_locations", "update", rowData, "id", editingLocation.id);
    } else {
        result = await dbMutate("clinic_locations", "insert", rowData);
    }

    if (result.error) return showError("lm-error", result.error.message);
    showError("loc-error", "");
    showInfo("loc-info", result.offline ? t("savedOfflineMsg") : (editingLocation ? "Updated " + name + "!" : "Added location " + name + "!"));
    closeLocationModal();
    lastDataHash = "";
    await loadAll();
});

/* ---------------- PRIMARY ADMIN APPROVALS ---------------- */

async function loadAdminRequests() {
    if (!currentProfile || !currentProfile.is_primary_admin) return;
    const { data, error } = await db.rpc("get_admin_requests");
    if (error) return showError("aa-error", error.message);
    adminRequests = data || [];
    renderAdminRequests();
}

function renderAdminRequests() {
    const body = document.getElementById("aa-body");
    if (!body) return;
    body.innerHTML = "";
    showError("aa-error", "");

    const pendingCount = adminRequests.filter(function (r) { return r.approval_status === "pending"; }).length;
    const navBtn = document.querySelector('#app-nav button[data-section="admin-approvals"]');
    if (navBtn) {
        const base = navBtn.dataset.baseLabel || "🛡️  Admin Approvals";
        navBtn.textContent = pendingCount > 0 ? base + " (" + pendingCount + ")" : base;
    }

    if (adminRequests.length === 0) {
        addRow(body, ["No other admin requests yet.", "", "", "", "", ""]);
        return;
    }

    adminRequests.forEach(function (req) {
        const badgeType = req.approval_status === "approved"
            ? "completed"
            : (req.approval_status === "pending" ? "scheduled" : "danger");
        const statusText = req.approval_status.charAt(0).toUpperCase() + req.approval_status.slice(1);
        const hasEdit = !!req.can_edit;
        const permBadge = {
            badge: hasEdit ? "completed" : "scheduled",
            text: hasEdit ? t("canEditBadge") : t("viewOnlyBadge")
        };
        const dateStr = req.created_at ? new Date(req.created_at).toLocaleString() : "—";

        const actions = [];
        if (req.approval_status !== "approved") {
            actions.push({
                label: "Approve",
                className: "success",
                onClick: async function () {
                    const { error } = await db.rpc("review_admin_request", {
                        p_target_user_id: req.user_id,
                        p_decision: "approved"
                    });
                    if (error) return showError("aa-error", error.message);
                    showInfo("aa-info", "Approved " + req.full_name + " (" + req.email + ").");
                    sendAdminDecisionEmail(req.email, req.full_name, "approved");
                    await loadAdminRequests();
                }
            });
        }
        if (req.approval_status === "approved") {
            actions.push({
                label: hasEdit ? t("revokeEditAction") : t("grantEditAction"),
                className: hasEdit ? "" : "success",
                onClick: async function () {
                    const { error } = await db.rpc("set_admin_edit_access", {
                        p_target_user_id: req.user_id,
                        p_can_edit: !hasEdit
                    });
                    if (error) return showError("aa-error", error.message);
                    showInfo("aa-info", (!hasEdit ? "Granted" : "Revoked") + " edit access for " + req.full_name + ".");
                    await loadAdminRequests();
                }
            });
        }
        if (req.approval_status !== "rejected") {
            actions.push({
                label: req.approval_status === "approved" ? "Revoke" : "Deny",
                className: "danger",
                onClick: async function () {
                    const { error } = await db.rpc("review_admin_request", {
                        p_target_user_id: req.user_id,
                        p_decision: "rejected"
                    });
                    if (error) return showError("aa-error", error.message);
                    showInfo("aa-info", "Denied/revoked " + req.full_name + " (" + req.email + ").");
                    sendAdminDecisionEmail(req.email, req.full_name, "rejected");
                    await loadAdminRequests();
                }
            });
        }

        addRow(
            body,
            [req.full_name, req.email, { badge: badgeType, text: statusText }, permBadge, dateStr],
            actions
        );
    });
}

document.getElementById("pending-refresh-btn").addEventListener("click", async function () {
    showInfo("pending-info", "Checking...");
    if (currentUser) await loadUserPortal(currentUser);
});

document.getElementById("pending-logout-btn").addEventListener("click", async function () {
    await db.auth.signOut();
});

/* ---------------- CUSTOMER SERVICE (ALL PORTALS, ADMIN MANAGES) ---------------- */

let editingCsContact = null;

function openCsModal(contact) {
    editingCsContact = contact || null;
    showError("cs-form-error", "");
    if (editingCsContact) {
        document.getElementById("cs-modal-title").textContent = t("editCsNumberTitle");
        document.getElementById("cs-label").value = editingCsContact.label || "";
        document.getElementById("cs-phone").value = editingCsContact.phone || "";
        document.getElementById("cs-notes").value = editingCsContact.notes || "";
        document.getElementById("cs-submit-btn").textContent = t("saveChanges");
    } else {
        document.getElementById("cs-modal-title").textContent = t("addCsNumberTitle");
        document.getElementById("cs-form").reset();
        document.getElementById("cs-submit-btn").textContent = t("saveNumberBtn");
    }
    setHidden("cs-modal", false);
}

function closeCsModal() {
    editingCsContact = null;
    const f = document.getElementById("cs-form");
    if (f) f.reset();
    setHidden("cs-modal", true);
}

document.getElementById("open-add-cs-btn").addEventListener("click", function () { openCsModal(null); });
document.getElementById("cs-modal-close").addEventListener("click", closeCsModal);
document.getElementById("cs-cancel").addEventListener("click", closeCsModal);

function renderCustomerService() {
    const grid = document.getElementById("cs-cards-grid");
    if (!grid) return;

    const viewRole = activeViewRole || (currentProfile ? currentProfile.role : "");
    const canManage = !!(viewRole === "admin" && canCurrentAdminEdit());
    setHidden("open-add-cs-btn", !canManage);

    grid.innerHTML = "";
    if (csContacts.length === 0) {
        const empty = document.createElement("div");
        empty.className = "dash-card empty-state";
        empty.textContent = t("noCsNumbers");
        if (canManage) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "accent-btn small-btn";
            btn.textContent = t("addNumberBtn");
            btn.addEventListener("click", function () { openCsModal(null); });
            empty.appendChild(btn);
        }
        grid.appendChild(empty);
        return;
    }

    csContacts.forEach(function (c) {
        const card = document.createElement("div");
        card.className = "cs-card";

        const head = document.createElement("div");
        head.className = "cs-card-head";

        const title = document.createElement("div");
        title.className = "cs-card-title";
        title.textContent = "📞 " + c.label;
        head.appendChild(title);

        if (canManage) {
            const dots = document.createElement("button");
            dots.type = "button";
            dots.className = "dots-btn";
            dots.setAttribute("aria-label", "Contact actions");
            dots.innerHTML = "&#8943;";
            dots.addEventListener("click", function (ev) {
                ev.stopPropagation();
                openRowMenu(dots, [
                    { label: "Edit", onClick: function () { openCsModal(c); } },
                    { label: "Delete", className: "danger", onClick: function () { deleteCsContact(c); } }
                ]);
            });
            head.appendChild(dots);
        }
        card.appendChild(head);

        const cleanTel = String(c.phone || "").replace(/[^+\d]/g, "");
        const digitsOnly = String(c.phone || "").replace(/\D/g, "");

        const phoneLink = document.createElement("a");
        phoneLink.className = "cs-phone-link";
        phoneLink.href = "tel:" + (cleanTel || c.phone);
        phoneLink.textContent = c.phone;
        card.appendChild(phoneLink);

        if (c.notes && c.notes.trim() !== "") {
            const notesEl = document.createElement("p");
            notesEl.className = "cs-notes";
            notesEl.textContent = c.notes;
            card.appendChild(notesEl);
        }

        const actions = document.createElement("div");
        actions.className = "cs-actions";

        const callA = document.createElement("a");
        callA.className = "cs-action-link cs-call-btn";
        callA.href = "tel:" + (cleanTel || c.phone);
        callA.textContent = t("callNow");
        actions.appendChild(callA);

        if (digitsOnly.length >= 8) {
            const waA = document.createElement("a");
            waA.className = "cs-action-link cs-wa-btn";
            waA.href = "https://wa.me/" + digitsOnly;
            waA.target = "_blank";
            waA.rel = "noopener";
            waA.textContent = t("whatsappBtn");
            actions.appendChild(waA);
        }

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "cancel small-btn";
        copyBtn.textContent = t("copyNumber");
        copyBtn.addEventListener("click", function () {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(c.phone).catch(function () {});
            }
            copyBtn.textContent = t("copiedLabel");
            setTimeout(function () { copyBtn.textContent = t("copyNumber"); }, 1500);
        });
        actions.appendChild(copyBtn);

        card.appendChild(actions);
        grid.appendChild(card);
    });
}

async function deleteCsContact(c) {
    if (!confirm("Delete \"" + c.label + "\" (" + c.phone + ")?")) return;
    const { error } = await db.from("customer_service_contacts").delete().eq("id", c.id);
    if (error) return showError("cs-error", error.message);
    showInfo("cs-info", "Deleted " + c.label + ".");
    await loadAll();
}

document.getElementById("cs-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const label = document.getElementById("cs-label").value.trim();
    const phone = document.getElementById("cs-phone").value.trim();
    const notes = document.getElementById("cs-notes").value.trim();

    if (!label) return showError("cs-form-error", "Label cannot be empty.");
    if (!phone) return showError("cs-form-error", "Phone number cannot be empty.");

    const rowData = { label: label, phone: phone, notes: notes };
    let result;
    if (editingCsContact) {
        result = await dbMutate("customer_service_contacts", "update", rowData, "id", editingCsContact.id);
    } else {
        result = await dbMutate("customer_service_contacts", "insert", rowData);
    }

    if (result.error) return showError("cs-form-error", result.error.message);
    showError("cs-error", "");
    showInfo("cs-info", result.offline ? t("savedOfflineMsg") : (editingCsContact ? "Updated " + label + "!" : "Added " + label + "!"));
    closeCsModal();
    lastDataHash = "";
    await loadAll();
});

/* ---------------- PWA SERVICE WORKER & INSTALL APP PROMPT ---------------- */

let deferredPwaPrompt = null;

function isRunningStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function isIosDevice() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent || "") ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function showPwaInstallUi() {
    if (isRunningStandalone()) {
        setHidden("pwa-install-banner", true);
        setHidden("pwa-sidebar-install", true);
        return;
    }
    setHidden("pwa-sidebar-install", false);
    if (!sessionStorage.getItem("healthhub-pwa-dismissed")) {
        setHidden("pwa-install-banner", false);
    }
}

async function triggerPwaInstall() {
    if (deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        const choice = await deferredPwaPrompt.userChoice;
        deferredPwaPrompt = null;
        if (choice && choice.outcome === "accepted") {
            setHidden("pwa-install-banner", true);
            setHidden("pwa-sidebar-install", true);
        }
        return;
    }
    setHidden("ios-install-modal", false);
}

window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPwaPrompt = e;
    showPwaInstallUi();
});

window.addEventListener("appinstalled", function () {
    deferredPwaPrompt = null;
    setHidden("pwa-install-banner", true);
    setHidden("pwa-sidebar-install", true);
});

const pwaGoBtn = document.getElementById("pwa-install-go");
if (pwaGoBtn) pwaGoBtn.addEventListener("click", triggerPwaInstall);

const pwaSidebarBtn = document.getElementById("pwa-sidebar-install");
if (pwaSidebarBtn) {
    pwaSidebarBtn.addEventListener("click", function () {
        closeMobileSidebar();
        triggerPwaInstall();
    });
}

const pwaDismissBtn = document.getElementById("pwa-install-dismiss");
if (pwaDismissBtn) {
    pwaDismissBtn.addEventListener("click", function () {
        sessionStorage.setItem("healthhub-pwa-dismissed", "1");
        setHidden("pwa-install-banner", true);
    });
}

["ios-install-close", "ios-install-ok"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { setHidden("ios-install-modal", true); });
});

if (isIosDevice() && !isRunningStandalone()) {
    showPwaInstallUi();
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
}

/* ---------------- PRO CLINIC SUITE: BRANDING, AVATARS, WHATSAPP, RECEIPTS, ANALYTICS, CSV & AUTH MODALS ---------------- */

function getClinicDisplayName() {
    return (clinicSettings && clinicSettings.clinic_name && clinicSettings.clinic_name.trim()) || "Health Hub";
}

function getAvatarForUser(authUserId) {
    if (!authUserId) return "";
    if (currentUser && currentUser.id === authUserId && currentProfile && currentProfile.avatar_url) {
        return currentProfile.avatar_url;
    }
    return (directoryAvatars && directoryAvatars[authUserId]) || "";
}

function makeAvatarCell(authUserId, avatarName, text) {
    return {
        avatarCell: true,
        avatarUrl: getAvatarForUser(authUserId),
        avatarName: avatarName || text || "U",
        text: text || ""
    };
}

function updateSelectedDoctorPreview(doc) {
    const card = document.getElementById("pb-doctor-preview-card");
    if (!card) return;
    if (!doc) {
        card.hidden = true;
        return;
    }
    renderAvatarElement(document.getElementById("pb-doctor-avatar"), doc.name, getAvatarForUser(doc.auth_user_id));
    const nameEl = document.getElementById("pb-doctor-preview-name");
    const metaEl = document.getElementById("pb-doctor-preview-meta");
    const feeEl = document.getElementById("pb-doctor-preview-fee");
    if (nameEl) nameEl.textContent = "Dr. " + doc.name;
    if (metaEl) metaEl.textContent = doc.specialty || "General";
    if (feeEl) feeEl.textContent = formatFee(doctorFee(doc));
    card.hidden = false;
}

/* White-Label Clinic Branding Engine */
function applyClinicBranding(settings) {
    const s = settings || clinicSettings || {};
    const name = (s.clinic_name && s.clinic_name.trim()) || "Health Hub";
    const logo = (s.clinic_logo && isSafeAvatarUrl(s.clinic_logo)) ? s.clinic_logo.trim() : "";

    document.title = name;
    document.querySelectorAll(".brand-title-text").forEach(function (el) {
        el.textContent = name;
    });
    document.querySelectorAll(".brand-logo-default").forEach(function (el) {
        el.hidden = !!logo;
    });
    document.querySelectorAll(".brand-logo-custom").forEach(function (img) {
        if (logo) {
            img.src = logo;
            img.alt = name;
            img.hidden = false;
        } else {
            img.hidden = true;
            img.removeAttribute("src");
        }
    });

    if (s.brand_color && /^#[0-9a-fA-F]{6}$/.test(s.brand_color) && !localStorage.getItem("healthhub-accent")) {
        currentThemeColor = s.brand_color;
        applyTheme();
    }

    try {
        localStorage.setItem("healthhub-clinic-branding", JSON.stringify({
            clinic_name: name,
            clinic_tagline: s.clinic_tagline || "",
            clinic_logo: logo,
            brand_color: s.brand_color || "#15A9B5",
            clinic_phone: s.clinic_phone || "",
            clinic_address: s.clinic_address || ""
        }));
    } catch (_e) {}
}

async function loadPublicClinicBranding() {
    try {
        const cached = JSON.parse(localStorage.getItem("healthhub-clinic-branding") || "null");
        if (cached && cached.clinic_name) {
            clinicSettings = Object.assign({}, clinicSettings, cached);
            applyClinicBranding(clinicSettings);
        }
    } catch (_e) {}

    if (!navigator.onLine) return;
    try {
        const res = await db.from("clinic_branding").select("*").eq("id", 1).maybeSingle();
        if (res && !res.error && res.data) {
            clinicSettings = Object.assign({}, clinicSettings, res.data);
            applyClinicBranding(clinicSettings);
        }
    } catch (_e) {}
}

function renderClinicBrandingAdmin() {
    const canEdit = canCurrentAdminEdit();
    const s = clinicSettings || {};
    const nameEl = document.getElementById("cb-name");
    const tagEl = document.getElementById("cb-tagline");
    const colorEl = document.getElementById("cb-color");
    const hexEl = document.getElementById("cb-color-hex");
    const phoneEl = document.getElementById("cb-phone");
    const addrEl = document.getElementById("cb-address");
    const saveBtn = document.getElementById("cb-save-btn");
    const pickBtn = document.getElementById("cb-logo-pick");
    const resetBtn = document.getElementById("cb-logo-reset");

    const activeLogo = pendingBrandingLogo !== null ? pendingBrandingLogo : (s.clinic_logo || "");
    renderAvatarElement(document.getElementById("cb-logo-preview"), s.clinic_name || "H", activeLogo);
    if (resetBtn) resetBtn.hidden = !activeLogo || !canEdit;
    if (pickBtn) pickBtn.hidden = !canEdit;

    if (nameEl && document.activeElement !== nameEl) nameEl.value = s.clinic_name || "Health Hub";
    if (tagEl && document.activeElement !== tagEl) tagEl.value = s.clinic_tagline || "";
    if (colorEl && document.activeElement !== colorEl) colorEl.value = s.brand_color || "#15A9B5";
    if (hexEl) hexEl.textContent = (colorEl && colorEl.value) || s.brand_color || "#15A9B5";
    if (phoneEl && document.activeElement !== phoneEl) phoneEl.value = s.clinic_phone || "";
    if (addrEl && document.activeElement !== addrEl) addrEl.value = s.clinic_address || "";

    [nameEl, tagEl, colorEl, phoneEl, addrEl].forEach(function (el) {
        if (el) el.disabled = !canEdit;
    });
    if (saveBtn) saveBtn.hidden = !canEdit;
}

(function wireClinicBrandingForm() {
    const pickBtn = document.getElementById("cb-logo-pick");
    const resetBtn = document.getElementById("cb-logo-reset");
    const fileInput = document.getElementById("cb-logo-file");
    const colorEl = document.getElementById("cb-color");
    const hexEl = document.getElementById("cb-color-hex");
    const form = document.getElementById("clinic-branding-form");

    if (colorEl && hexEl) {
        colorEl.addEventListener("input", function () { hexEl.textContent = colorEl.value; });
    }

    if (pickBtn && fileInput) {
        pickBtn.addEventListener("click", function () { fileInput.click(); });
        fileInput.addEventListener("change", async function () {
            const file = fileInput.files && fileInput.files[0];
            fileInput.value = "";
            if (!file) return;
            showError("cb-error", "");
            try {
                const rawUrl = await readImageFileAsDataUrl(file);
                const img = new Image();
                img.onload = function () {
                    const size = 192;
                    const canvas = document.createElement("canvas");
                    canvas.width = size;
                    canvas.height = size;
                    const ctx = canvas.getContext("2d");
                    const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
                    const sx = Math.floor(((img.naturalWidth || img.width) - side) / 2);
                    const sy = Math.floor(((img.naturalHeight || img.height) - side) / 2);
                    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
                    pendingBrandingLogo = canvas.toDataURL("image/png");
                    renderClinicBrandingAdmin();
                };
                img.src = rawUrl;
            } catch (err) {
                showError("cb-error", (err && err.message) || t("errInvalidImage"));
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", function () {
            pendingBrandingLogo = "";
            renderClinicBrandingAdmin();
        });
    }

    if (form) {
        form.addEventListener("submit", async function (e) {
            e.preventDefault();
            showError("cb-error", "");
            showInfo("cb-info", "");
            const nameVal = (document.getElementById("cb-name").value || "").trim() || "Health Hub";
            const tagVal = (document.getElementById("cb-tagline").value || "").trim();
            const colorVal = (document.getElementById("cb-color").value || "#15A9B5").trim();
            const phoneVal = (document.getElementById("cb-phone").value || "").trim();
            const addrVal = (document.getElementById("cb-address").value || "").trim();
            const logoVal = pendingBrandingLogo !== null ? pendingBrandingLogo : (clinicSettings.clinic_logo || "");

            let res;
            try {
                res = await db.rpc("save_clinic_branding", {
                    p_clinic_name: nameVal,
                    p_clinic_tagline: tagVal,
                    p_clinic_logo: logoVal,
                    p_brand_color: colorVal,
                    p_clinic_phone: phoneVal,
                    p_clinic_address: addrVal
                });
            } catch (err) {
                res = { error: err };
            }

            if (res && res.error) {
                return showError("cb-error", (res.error.message || "Could not save clinic branding. Make sure supabase_pro_clinic_suite_upgrade.sql was run in Supabase."));
            }

            clinicSettings = {
                id: 1,
                clinic_name: nameVal,
                clinic_tagline: tagVal,
                clinic_logo: logoVal,
                brand_color: colorVal,
                clinic_phone: phoneVal,
                clinic_address: addrVal
            };
            pendingBrandingLogo = null;
            applyClinicBranding(clinicSettings);
            setThemeColor(colorVal);
            renderClinicBrandingAdmin();
            showInfo("cb-info", "Clinic branding saved and applied live!");
        });
    }
})();

/* 1-Click WhatsApp Integration (Egypt + International Numbers) */
function formatWhatsAppNumber(rawPhone) {
    let digits = String(rawPhone || "").replace(/[^0-9]/g, "");
    if (!digits) return "";
    if (digits.startsWith("00")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("01")) {
        digits = "2" + digits;
    } else if (digits.length === 10 && digits.startsWith("1")) {
        digits = "20" + digits;
    }
    return digits;
}

function openWhatsAppDirect(rawPhone, messageText) {
    const waNum = formatWhatsAppNumber(rawPhone);
    if (!waNum) {
        alert("No valid patient phone number is saved for this record.");
        return;
    }
    const url = "https://wa.me/" + waNum + "?text=" + encodeURIComponent(messageText || "");
    window.open(url, "_blank", "noopener");
}

function openWhatsAppAppointment(a, mode) {
    const p = findById(patients, a.patient_id);
    const d = findById(doctors, a.doctor_id);
    const loc = findLocation(a.location_id);
    if (!p || !p.phone) {
        alert("This patient does not have a phone number saved.");
        return;
    }
    const clinicName = getClinicDisplayName();
    const docName = d ? "Dr. " + d.name : a.doctor_id;
    const timeStr = format12Hour(a.appt_time);
    const mapsLink = loc ? googleMapsUrl(loc) : "";
    const total = getApptTotalFee(a);
    const paid = getApptPaidAmount(a);
    const rem = getApptRemaining(a);
    const isAr = currentLang === "ar";

    let msg = "";
    if (mode === "balance") {
        msg = isAr
            ? "مرحباً " + p.name + "،\nتذكير من *" + clinicName + "* بخصوص موعدك رقم #" + a.id + " مع " + docName + " بتاريخ " + a.date + " الساعة " + timeStr + ".\nالإجمالي: " + formatFee(total) + "\nالمدفوع: " + formatFee(paid) + "\nالمتبقي: *" + formatFee(rem) + "*\nنتشرف بزيارتك!"
            : "Hello " + p.name + ",\nFriendly payment reminder from *" + clinicName + "* for Appointment #" + a.id + " with " + docName + " on " + a.date + " at " + timeStr + ".\nTotal: " + formatFee(total) + "\nPaid: " + formatFee(paid) + "\nRemaining Due: *" + formatFee(rem) + "*\nThank you!";
    } else if (mode === "reminder") {
        msg = isAr
            ? "مرحباً " + p.name + "،\nتذكير بموعدك القادم في *" + clinicName + "*:\n• الطبيب: " + docName + "\n• التاريخ: " + a.date + "\n• الوقت: " + timeStr + (loc ? "\n• الفرع: " + loc.name : "") + (mapsLink ? "\n• الموقع على الخريطة: " + mapsLink : "") + "\nنراك قريباً!"
            : "Hello " + p.name + ",\nReminder for your upcoming appointment at *" + clinicName + "*:\n• Doctor: " + docName + "\n• Date: " + a.date + "\n• Time: " + timeStr + (loc ? "\n• Branch: " + loc.name : "") + (mapsLink ? "\n• Location Map: " + mapsLink : "") + "\nSee you soon!";
    } else {
        msg = isAr
            ? "مرحباً " + p.name + "،\nتم تأكيد حجزك في *" + clinicName + "* (#" + a.id + "):\n• الطبيب: " + docName + "\n• التاريخ: " + a.date + "\n• الوقت: " + timeStr + (loc ? "\n• الفرع: " + loc.name : "") + (mapsLink ? "\n• الخريطة: " + mapsLink : "") + "\n• الدفع: " + formatFee(paid) + " مدفوع / " + formatFee(rem) + " متبقي"
            : "Hello " + p.name + ",\nYour appointment at *" + clinicName + "* (#" + a.id + ") is confirmed:\n• Doctor: " + docName + "\n• Date: " + a.date + "\n• Time: " + timeStr + (loc ? "\n• Branch: " + loc.name : "") + (mapsLink ? "\n• Map: " + mapsLink : "") + "\n• Payment: " + formatFee(paid) + " paid / " + formatFee(rem) + " due";
    }
    openWhatsAppDirect(p.phone, msg);
}

/* Printable Visit Summary, Prescription & Payment Receipt */
function openReceiptModal(a) {
    viewingReceiptAppt = a;
    const p = findById(patients, a.patient_id);
    const d = findById(doctors, a.doctor_id);
    const loc = findLocation(a.location_id);
    const clinicName = getClinicDisplayName();
    const clinicTag = (clinicSettings && clinicSettings.clinic_tagline) || "";
    const clinicPhone = (clinicSettings && clinicSettings.clinic_phone) || "";
    const isCancelled = (a.status || "Scheduled") === "Cancelled";
    const total = getApptTotalFee(a);
    const paid = getApptPaidAmount(a);
    const rem = getApptRemaining(a);
    const psVal = isCancelled ? "Refunded" : (a.payment_status || "Pending");

    const body = document.getElementById("rc-body");
    if (!body) return;
    body.innerHTML = "";

    const head = document.createElement("div");
    head.className = "receipt-head";
    const brand = document.createElement("div");
    brand.className = "receipt-brand";
    const logoBox = document.createElement("div");
    logoBox.className = "avatar avatar-md branding-logo-preview";
    renderAvatarElement(logoBox, clinicName, (clinicSettings && clinicSettings.clinic_logo) || "");
    const brandTxt = document.createElement("div");
    const bName = document.createElement("strong");
    bName.textContent = clinicName;
    const bSub = document.createElement("small");
    bSub.textContent = [clinicTag, clinicPhone].filter(Boolean).join(" · ") || "Official Clinic Receipt & Visit Summary";
    brandTxt.appendChild(bName);
    brandTxt.appendChild(bSub);
    brand.appendChild(logoBox);
    brand.appendChild(brandTxt);

    const badge = document.createElement("span");
    badge.className = "badge " + paymentStatusBadgeClass(psVal);
    badge.textContent = "#" + a.id + " · " + (a.status || "Scheduled");
    head.appendChild(brand);
    head.appendChild(badge);
    body.appendChild(head);

    const grid = document.createElement("div");
    grid.className = "receipt-grid";
    [
        ["Patient", p ? (p.name + " (" + p.id + ")" + (p.phone ? "\n" + p.phone : "")) : a.patient_id],
        ["Doctor", d ? ("Dr. " + d.name + "\n" + (d.specialty || "")) : a.doctor_id],
        ["Date & Time", a.date + " at " + format12Hour(a.appt_time)],
        ["Clinic Branch", loc ? (loc.name + (loc.address ? "\n" + loc.address : "")) : ((clinicSettings && clinicSettings.clinic_address) || "Main Clinic")],
        ["Payment Summary", (a.payment_method || "Visa") + " (" + (a.payment_plan === "Deposit" ? "25% Deposit" : "Full") + ")\nTotal: " + formatFee(total) + " · Paid: " + formatFee(paid) + " · Due: " + formatFee(rem)],
        ["Payment Status & Ref", (isCancelled ? "Cancelled · Refunded" : psVal) + (a.payment_ref ? "\nRef: " + a.payment_ref : "")]
    ].forEach(function (pair) {
        const box = document.createElement("div");
        box.className = "receipt-box";
        const sm = document.createElement("small");
        sm.textContent = pair[0];
        const st = document.createElement("strong");
        st.textContent = pair[1];
        box.appendChild(sm);
        box.appendChild(st);
        grid.appendChild(box);
    });
    body.appendChild(grid);

    if (a.diagnosis || a.prescription || a.report || a.followup_date) {
        if (a.diagnosis) {
            const b = document.createElement("div");
            b.className = "receipt-rx-block";
            b.innerHTML = "<h4>🩺 Diagnosis</h4><p></p>";
            b.querySelector("p").textContent = a.diagnosis;
            body.appendChild(b);
        }
        if (a.prescription) {
            const b = document.createElement("div");
            b.className = "receipt-rx-block";
            b.innerHTML = "<h4>💊 Prescription / Rehab Plan</h4><p></p>";
            b.querySelector("p").textContent = a.prescription;
            body.appendChild(b);
        }
        if (a.report) {
            const b = document.createElement("div");
            b.className = "receipt-rx-block";
            b.innerHTML = "<h4>📋 Doctor's Report & Instructions</h4><p></p>";
            b.querySelector("p").textContent = a.report;
            body.appendChild(b);
        }
        if (a.followup_date) {
            const b = document.createElement("div");
            b.className = "receipt-rx-block";
            b.innerHTML = "<h4>📅 Recommended Follow-Up Date</h4><p></p>";
            b.querySelector("p").textContent = a.followup_date;
            body.appendChild(b);
        }
    }

    const activePkgs = patientPackages.filter(function (pk) {
        const remPkg = Number(pk.total_sessions || 0) - Number(pk.used_sessions || 0);
        return pk.patient_id === a.patient_id && remPkg > 0 && (pk.status || "Active") === "Active";
    });
    if (activePkgs.length > 0) {
        const pkgBlock = document.createElement("div");
        pkgBlock.className = "receipt-rx-block";
        pkgBlock.innerHTML = "<h4>🎟️ Active Session Package Balance</h4><p></p>";
        pkgBlock.querySelector("p").textContent = activePkgs.map(function (pk) {
            const left = Math.max(0, Number(pk.total_sessions || 0) - Number(pk.used_sessions || 0));
            return pk.title + ": " + left + " of " + pk.total_sessions + " sessions remaining";
        }).join(" · ");
        body.appendChild(pkgBlock);
    }

    const qrRow = document.createElement("div");
    qrRow.className = "receipt-qr-row";
    const qrHolder = document.createElement("div");
    qrHolder.className = "mc-qr-box";
    qrHolder.innerHTML = buildQrSvg("HEALTHHUB:APPT:" + a.id, 78);
    const qrTxt = document.createElement("div");
    const qrStrong = document.createElement("strong");
    qrStrong.textContent = "Express Check-In QR · HEALTHHUB:APPT:" + a.id;
    const qrSub = document.createElement("small");
    qrSub.textContent = "Show this QR code or Appointment #" + a.id + " at reception for instant 1-second waiting-room check-in." + (a.queue_number ? " (Assigned Token #" + a.queue_number + ")" : "");
    qrTxt.appendChild(qrStrong);
    qrTxt.appendChild(qrSub);
    qrRow.appendChild(qrHolder);
    qrRow.appendChild(qrTxt);
    body.appendChild(qrRow);

    const waBtn = document.getElementById("rc-wa-btn");
    if (waBtn) {
        const isStaff = currentProfile && (currentProfile.role === "admin" || currentProfile.role === "doctor");
        waBtn.hidden = !(isStaff && p && p.phone);
    }

    setHidden("receipt-modal", false);
}

function escapePrintHtml(str) {
    return String(str || "")
        .split("&").join("&amp;")
        .split("<").join("&lt;")
        .split(">").join("&gt;")
        .split('"').join("&quot;");
}

function printVisitReceipt(a) {
    if (!a) return;
    const p = findById(patients, a.patient_id);
    const d = findById(doctors, a.doctor_id);
    const loc = findLocation(a.location_id);
    const clinicName = getClinicDisplayName();
    const clinicTag = (clinicSettings && clinicSettings.clinic_tagline) || "";
    const clinicPhone = (clinicSettings && clinicSettings.clinic_phone) || "";
    const clinicAddr = (loc && (loc.name + (loc.address ? " — " + loc.address : ""))) || (clinicSettings && clinicSettings.clinic_address) || "";
    const logo = (clinicSettings && isSafeAvatarUrl(clinicSettings.clinic_logo)) ? clinicSettings.clinic_logo : "";
    const accent = (clinicSettings && clinicSettings.brand_color) || currentThemeColor || "#15A9B5";
    const isCancelled = (a.status || "Scheduled") === "Cancelled";
    const total = getApptTotalFee(a);
    const paid = getApptPaidAmount(a);
    const rem = getApptRemaining(a);
    const psVal = isCancelled ? "Cancelled · Refunded" : (a.payment_status || "Pending");

    const win = window.open("", "_blank", "width=820,height=920");
    if (!win) {
        alert("Please allow popups to print or save the PDF receipt.");
        return;
    }

    const rxHtml = [
        a.diagnosis ? '<div class="blk"><h3>Diagnosis</h3><p>' + escapePrintHtml(a.diagnosis) + "</p></div>" : "",
        a.prescription ? '<div class="blk"><h3>Prescription / Treatment Plan</h3><p>' + escapePrintHtml(a.prescription) + "</p></div>" : "",
        a.report ? '<div class="blk"><h3>Doctor\'s Report &amp; Instructions</h3><p>' + escapePrintHtml(a.report) + "</p></div>" : "",
        a.followup_date ? '<div class="blk"><h3>Recommended Follow-Up Date</h3><p>' + escapePrintHtml(a.followup_date) + "</p></div>" : ""
    ].join("");

    const htmlDoc = "<!DOCTYPE html><html><head><meta charset='utf-8'><title>" + escapePrintHtml(clinicName) + " — Receipt #" + a.id + "</title>"
        + "<style>"
        + "body{font-family:Arial,Helvetica,sans-serif;color:#111827;margin:0;padding:28px;background:#fff;}"
        + ".sheet{max-width:740px;margin:0 auto;border:1px solid #d1d5db;border-radius:12px;padding:26px;}"
        + ".top{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid " + accent + ";padding-bottom:14px;margin-bottom:18px;}"
        + ".brand{display:flex;align-items:center;gap:12px;}"
        + ".logo{width:50px;height:50px;border-radius:10px;object-fit:cover;background:" + accent + ";color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;}"
        + "h1{margin:0;font-size:20px;color:#0f172a;} .sub{margin:2px 0 0;font-size:12px;color:#4b5563;}"
        + ".pill{background:#f1f5f9;border:1px solid #cbd5e1;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;}"
        + ".grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;}"
        + ".box{border:1px solid #e5e7eb;border-radius:8px;padding:10px 12px;}"
        + ".box small{display:block;font-size:10px;text-transform:uppercase;color:#6b7280;margin-bottom:3px;}"
        + ".box strong{font-size:13px;white-space:pre-wrap;}"
        + ".blk{border:1px solid #e5e7eb;border-radius:8px;padding:12px 14px;margin-bottom:12px;}"
        + ".blk h3{margin:0 0 6px;font-size:13px;color:" + accent + ";text-transform:uppercase;}"
        + ".blk p{margin:0;font-size:13px;line-height:1.55;white-space:pre-wrap;}"
        + ".pay{width:100%;border-collapse:collapse;margin-top:10px;}"
        + ".pay th,.pay td{border:1px solid #e5e7eb;padding:8px 10px;font-size:13px;text-align:left;}"
        + ".pay th{background:#f8fafc;color:#334155;}"
        + ".foot{margin-top:22px;display:flex;justify-content:space-between;font-size:11px;color:#6b7280;border-top:1px solid #e5e7eb;padding-top:10px;}"
        + "@media print{body{padding:0;}.sheet{border:none;}}"
        + "</style></head><body><div class='sheet'>"
        + "<div class='top'><div class='brand'>"
        + (logo ? "<img class='logo' src='" + escapePrintHtml(logo) + "' alt='Logo'>" : "<div class='logo'>" + escapePrintHtml(clinicName.charAt(0).toUpperCase()) + "</div>")
        + "<div><h1>" + escapePrintHtml(clinicName) + "</h1><div class='sub'>" + escapePrintHtml([clinicTag, clinicPhone, clinicAddr].filter(Boolean).join(" · ")) + "</div></div></div>"
        + "<div class='pill'>Receipt #" + a.id + " · " + escapePrintHtml(a.status || "Scheduled") + "</div></div>"
        + "<div class='grid'>"
        + "<div class='box'><small>Patient</small><strong>" + escapePrintHtml(p ? (p.name + " (" + p.id + ")" + (p.phone ? "\nPhone: " + p.phone : "")) : a.patient_id) + "</strong></div>"
        + "<div class='box'><small>Doctor</small><strong>" + escapePrintHtml(d ? ("Dr. " + d.name + "\n" + (d.specialty || "")) : a.doctor_id) + "</strong></div>"
        + "<div class='box'><small>Visit Date &amp; Time</small><strong>" + escapePrintHtml(a.date + " at " + format12Hour(a.appt_time)) + "</strong></div>"
        + "<div class='box'><small>Reason</small><strong>" + escapePrintHtml(a.reason || "General Consultation") + "</strong></div>"
        + "</div>"
        + rxHtml
        + "<table class='pay'><thead><tr><th>Method</th><th>Plan</th><th>Total Fee</th><th>Paid</th><th>Remaining</th><th>Status</th></tr></thead>"
        + "<tbody><tr><td>" + escapePrintHtml(a.payment_method || "Visa") + "</td><td>" + escapePrintHtml(a.payment_plan === "Deposit" ? "25% Deposit" : "Full") + "</td>"
        + "<td>" + escapePrintHtml(formatFee(total)) + "</td><td>" + escapePrintHtml(formatFee(paid)) + "</td><td>" + escapePrintHtml(formatFee(rem)) + "</td><td>" + escapePrintHtml(psVal) + "</td></tr></tbody></table>"
        + (a.payment_ref ? "<p style='font-size:12px;color:#4b5563;margin-top:8px;'>Reference: " + escapePrintHtml(a.payment_ref) + "</p>" : "")
        + "<div style='display:flex;align-items:center;gap:14px;margin-top:16px;padding:12px;border:1px dashed #cbd5e1;border-radius:10px;background:#f8fafc;'>"
        + "<div style='width:78px;height:78px;background:#fff;padding:4px;border-radius:8px;border:1px solid #e2e8f0;flex:0 0 auto;'>" + buildQrSvg("HEALTHHUB:APPT:" + a.id, 70) + "</div>"
        + "<div><strong style='font-size:13px;display:block;margin-bottom:3px;'>Express Check-In QR · HEALTHHUB:APPT:" + escapePrintHtml(a.id) + "</strong>"
        + "<span style='font-size:12px;color:#4b5563;'>Present this QR code at reception for instant waiting-room queue check-in.</span></div></div>"
        + "<div class='foot'><span>Generated by " + escapePrintHtml(clinicName) + "</span><span>Printed on " + escapePrintHtml(new Date().toLocaleString()) + "</span></div>"
        + "</div></body></html>";

    win.document.open();
    win.document.write(htmlDoc);
    win.document.close();
    setTimeout(function () {
        try { win.focus(); win.print(); } catch (_e) {}
    }, 250);
}

const rcCloseBtn = document.getElementById("rc-close");
if (rcCloseBtn) {
    rcCloseBtn.addEventListener("click", function () { viewingReceiptAppt = null; setHidden("receipt-modal", true); });
}
const rcPrintBtn = document.getElementById("rc-print-btn");
if (rcPrintBtn) {
    rcPrintBtn.addEventListener("click", function () { if (viewingReceiptAppt) printVisitReceipt(viewingReceiptAppt); });
}
const rcWaBtn = document.getElementById("rc-wa-btn");
if (rcWaBtn) {
    rcWaBtn.addEventListener("click", function () {
        if (!viewingReceiptAppt) return;
        const rem = getApptRemaining(viewingReceiptAppt);
        openWhatsAppAppointment(viewingReceiptAppt, rem > 0 ? "balance" : "confirm");
    });
}

/* Admin Visual Analytics Charts & 1-Click Excel (.csv) Export */
function renderAdminAnalyticsCharts() {
    const revChart = document.getElementById("chart-monthly-rev");
    const docChart = document.getElementById("chart-doctors-list");
    const mixChart = document.getElementById("chart-pay-mix");
    const revTotalBadge = document.getElementById("chart-rev-total");
    if (!revChart || !docChart || !mixChart) return;

    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const ym = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0");
        const label = dt.toLocaleDateString("en-US", { month: "short" });
        months.push({ ym: ym, label: label, revenue: 0 });
    }
    let sixMonthSum = 0;
    appointments.forEach(function (a) {
        if (!a.date || (a.status || "Scheduled") === "Cancelled") return;
        const ym = String(a.date).slice(0, 7);
        const paid = getApptPaidAmount(a);
        const bucket = months.find(function (m) { return m.ym === ym; });
        if (bucket) {
            bucket.revenue += paid;
            sixMonthSum += paid;
        }
    });
    if (revTotalBadge) revTotalBadge.textContent = formatFee(sixMonthSum);

    const maxRev = Math.max.apply(null, months.map(function (m) { return m.revenue; }).concat([1]));
    revChart.innerHTML = "";
    months.forEach(function (m) {
        const col = document.createElement("div");
        col.className = "vbar-col";
        const val = document.createElement("span");
        val.className = "vbar-val";
        val.textContent = m.revenue >= 1000 ? (m.revenue / 1000).toFixed(1) + "k" : String(Math.round(m.revenue));
        const track = document.createElement("div");
        track.className = "vbar-track";
        const fill = document.createElement("div");
        fill.className = "vbar-fill";
        fill.style.height = (m.revenue > 0 ? Math.max(8, Math.round((m.revenue / maxRev) * 100)) : 3) + "%";
        fill.title = m.label + ": " + formatFee(m.revenue);
        track.appendChild(fill);
        const lbl = document.createElement("span");
        lbl.className = "vbar-label";
        lbl.textContent = m.label;
        col.appendChild(val);
        col.appendChild(track);
        col.appendChild(lbl);
        revChart.appendChild(col);
    });

    const docStats = {};
    appointments.forEach(function (a) {
        if (!a.doctor_id) return;
        if (!docStats[a.doctor_id]) docStats[a.doctor_id] = { id: a.doctor_id, count: 0, rev: 0 };
        docStats[a.doctor_id].count++;
        docStats[a.doctor_id].rev += getApptPaidAmount(a);
    });
    const topDocs = Object.keys(docStats).map(function (k) { return docStats[k]; })
        .sort(function (x, y) { return y.count - x.count || y.rev - x.rev; })
        .slice(0, 5);
    docChart.innerHTML = "";
    if (topDocs.length === 0) {
        docChart.innerHTML = '<small class="muted">No booking data yet.</small>';
    } else {
        const maxCnt = Math.max.apply(null, topDocs.map(function (x) { return x.count; }).concat([1]));
        topDocs.forEach(function (item) {
            const d = findById(doctors, item.id);
            const row = document.createElement("div");
            row.className = "hbar-item";
            const top = document.createElement("div");
            top.className = "hbar-top";
            const nm = document.createElement("strong");
            nm.textContent = d ? "Dr. " + d.name : item.id;
            const info = document.createElement("span");
            info.textContent = item.count + " · " + formatFee(item.rev);
            top.appendChild(nm);
            top.appendChild(info);
            const track = document.createElement("div");
            track.className = "hbar-track";
            const fill = document.createElement("div");
            fill.className = "hbar-fill";
            fill.style.width = Math.max(8, Math.round((item.count / maxCnt) * 100)) + "%";
            track.appendChild(fill);
            row.appendChild(top);
            row.appendChild(track);
            docChart.appendChild(row);
        });
    }

    const mixCounts = { "Paid": 0, "Deposit Paid": 0, "Pending": 0, "Unpaid": 0, "Refunded": 0 };
    appointments.forEach(function (a) {
        const eff = (a.status || "Scheduled") === "Cancelled" ? "Refunded" : (a.payment_status || "Pending");
        if (mixCounts[eff] != null) mixCounts[eff]++;
    });
    const totalAppts = Math.max(1, appointments.length);
    mixChart.innerHTML = "";
    [
        { key: "Paid", cls: "paid" },
        { key: "Deposit Paid", cls: "deposit" },
        { key: "Pending", cls: "pending" },
        { key: "Unpaid", cls: "unpaid" },
        { key: "Refunded", cls: "refunded" }
    ].forEach(function (st) {
        const cnt = mixCounts[st.key] || 0;
        const pct = appointments.length > 0 ? Math.round((cnt / totalAppts) * 100) : 0;
        const row = document.createElement("div");
        row.className = "hbar-item";
        const top = document.createElement("div");
        top.className = "hbar-top";
        const nm = document.createElement("strong");
        nm.textContent = st.key;
        const info = document.createElement("span");
        info.textContent = cnt + " (" + pct + "%)";
        top.appendChild(nm);
        top.appendChild(info);
        const track = document.createElement("div");
        track.className = "hbar-track";
        const fill = document.createElement("div");
        fill.className = "hbar-fill " + st.cls;
        fill.style.width = (cnt > 0 ? Math.max(6, pct) : 0) + "%";
        track.appendChild(fill);
        row.appendChild(top);
        row.appendChild(track);
        mixChart.appendChild(row);
    });
}

/* Native Styled Excel (.xlsx) Workbook Generator (Zero External Libraries, 100% Offline) */
const XLSX_CRC_TABLE = (function () {
    const tbl = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        tbl[n] = c >>> 0;
    }
    return tbl;
})();

function xlsxCrc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
        crc = XLSX_CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

function xlsxBuildZip(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    entries.forEach(function (entry) {
        const nameBytes = enc.encode(entry.name);
        const dataBytes = enc.encode(entry.content);
        const crc = xlsxCrc32(dataBytes);
        const size = dataBytes.length;

        const local = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034B50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0x5421, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, size, true);
        lv.setUint32(22, size, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        local.set(nameBytes, 30);
        localParts.push(local, dataBytes);

        const central = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014B50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0x5421, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        central.set(nameBytes, 46);
        centralParts.push(central);

        offset += local.length + dataBytes.length;
    });

    let centralSize = 0;
    centralParts.forEach(function (p) { centralSize += p.length; });

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(localParts.concat(centralParts, [eocd]), {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
}

function xlsxColLetter(idx) {
    let n = idx + 1;
    let out = "";
    while (n > 0) {
        const rem = (n - 1) % 26;
        out = String.fromCharCode(65 + rem) + out;
        n = Math.floor((n - 1) / 26);
    }
    return out;
}

function xlsxEscape(val) {
    const raw = String(val == null ? "" : val);
    let clean = "";
    for (let i = 0; i < raw.length; i++) {
        const code = raw.charCodeAt(i);
        if (code === 9 || code === 10 || code === 13 || code >= 32) {
            clean += raw.charAt(i);
        }
    }
    return clean
        .split("&").join("&amp;")
        .split("<").join("&lt;")
        .split(">").join("&gt;")
        .split('"').join("&quot;")
        .split("'").join("&apos;");
}

function xlsxStatusStyleIndex(val) {
    const v = String(val || "").trim().toLowerCase();
    if (v === "paid" || v === "completed" || v === "normal") return 14;
    if (v === "deposit paid" || v === "scheduled") return 15;
    if (v === "pending" || v === "overweight" || v === "unpaid" || v === "underweight") return 16;
    if (v === "cancelled" || v === "refunded" || v === "obese") return 17;
    return -1;
}

function downloadProfessionalExcel(opts) {
    const filename = opts.filename || "health-hub-report.xlsx";
    const sheetName = String(opts.sheetName || "Report").replace(/[:\\\/\?\*\[\]]/g, "").slice(0, 31) || "Report";
    const title = opts.title || (getClinicDisplayName() + " — Report");
    const subtitle = opts.subtitle || ("Generated on " + new Date().toLocaleString());
    const columns = opts.columns || [];
    const rows = opts.rows || [];
    const totalsRow = opts.totalsRow || null;
    const colCount = Math.max(1, columns.length);
    const lastCol = xlsxColLetter(colCount - 1);

    // Brand color (strip # for OOXML ARGB)
    const rawBrand = ((clinicSettings && clinicSettings.brand_color) || "#0E7490").replace("#", "").toUpperCase();
    const brandHex = /^[0-9A-F]{6}$/.test(rawBrand) ? rawBrand : "0E7490";

    // Auto-calculate generous column widths so zero names or headers get truncated
    const widths = columns.map(function (c) {
        return Math.max(c.minWidth || 10, String(c.header || "").length + 5);
    });
    rows.forEach(function (r) {
        r.forEach(function (val, ci) {
            if (ci >= widths.length) return;
            const len = String(val == null ? "" : val).length + 4;
            if (len > widths[ci]) widths[ci] = Math.min(columns[ci].maxWidth || 38, len);
        });
    });

    const colsXml = "<cols>" + widths.map(function (w, i) {
        return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w.toFixed(1) + '" customWidth="1"/>';
    }).join("") + "</cols>";

    function inlineStrCell(ref, styleIdx, text) {
        return '<c r="' + ref + '" s="' + styleIdx + '" t="inlineStr"><is><t xml:space="preserve">' + xlsxEscape(text) + "</t></is></c>";
    }
    function numCell(ref, styleIdx, numVal) {
        return '<c r="' + ref + '" s="' + styleIdx + '"><v>' + numVal + "</v></c>";
    }
    function formulaCell(ref, styleIdx, formulaStr) {
        return '<c r="' + ref + '" s="' + styleIdx + '"><f>' + xlsxEscape(formulaStr) + "</f></c>";
    }

    const sheetRows = [];
    // Row 1: Branded Title Banner
    let r1 = '<row r="1" ht="32" customHeight="1">' + inlineStrCell("A1", 1, title);
    for (let c = 1; c < colCount; c++) r1 += '<c r="' + xlsxColLetter(c) + '1" s="1"/>';
    r1 += "</row>";
    sheetRows.push(r1);

    // Row 2: Subtitle & Metadata Banner
    let r2 = '<row r="2" ht="20" customHeight="1">' + inlineStrCell("A2", 2, subtitle);
    for (let c = 1; c < colCount; c++) r2 += '<c r="' + xlsxColLetter(c) + '2" s="2"/>';
    r2 += "</row>";
    sheetRows.push(r2);

    // Row 3: Clean Spacer
    sheetRows.push('<row r="3" ht="8" customHeight="1"/>');

    // Row 4: Styled Column Headers
    let r4 = '<row r="4" ht="26" customHeight="1">';
    columns.forEach(function (col, ci) {
        r4 += inlineStrCell(xlsxColLetter(ci) + "4", 3, col.header);
    });
    r4 += "</row>";
    sheetRows.push(r4);

    // Rows 5..N: Zebra-Striped Styled Data Rows
    const firstDataRow = 5;
    rows.forEach(function (row, ri) {
        const rowNum = firstDataRow + ri;
        const isAlt = (ri % 2) === 1;
        let rowXml = '<row r="' + rowNum + '" ht="22" customHeight="1">';
        columns.forEach(function (col, ci) {
            const ref = xlsxColLetter(ci) + rowNum;
            const val = row[ci];
            const type = col.type || "text";

            if (type === "status") {
                const stIdx = xlsxStatusStyleIndex(val);
                const sIdx = stIdx >= 0 ? stIdx : (isAlt ? 7 : 6);
                rowXml += inlineStrCell(ref, sIdx, val == null ? "" : String(val));
            } else if (type === "id") {
                rowXml += inlineStrCell(ref, isAlt ? 22 : 21, val == null ? "" : String(val));
            } else if (type === "phone" || type === "center") {
                rowXml += inlineStrCell(ref, isAlt ? 7 : 6, val == null || val === "" ? "—" : String(val));
            } else if (type === "number" && val !== "" && val != null && !Number.isNaN(Number(val))) {
                rowXml += numCell(ref, isAlt ? 9 : 8, Number(val));
            } else if (type === "bmi" && val !== "" && val != null && !Number.isNaN(Number(val))) {
                rowXml += numCell(ref, isAlt ? 11 : 10, Number(val));
            } else if (type === "currency" && val !== "" && val != null && !Number.isNaN(Number(val))) {
                rowXml += numCell(ref, isAlt ? 13 : 12, Number(val));
            } else {
                rowXml += inlineStrCell(ref, isAlt ? 5 : 4, val == null ? "" : String(val));
            }
        });
        rowXml += "</row>";
        sheetRows.push(rowXml);
    });

    const lastDataRow = rows.length > 0 ? (firstDataRow + rows.length - 1) : firstDataRow;

    // Optional Summary / Totals Row with Live Excel Formulas!
    if (totalsRow && rows.length > 0) {
        const totNum = lastDataRow + 1;
        let totXml = '<row r="' + totNum + '" ht="25" customHeight="1">';
        columns.forEach(function (col, ci) {
            const colL = xlsxColLetter(ci);
            const ref = colL + totNum;
            const spec = totalsRow[ci];
            if (spec && spec.formula === "SUM") {
                totXml += formulaCell(ref, col.type === "currency" ? 20 : 19, "SUM(" + colL + firstDataRow + ":" + colL + lastDataRow + ")");
            } else if (spec && spec.formula === "AVERAGE") {
                totXml += formulaCell(ref, 19, "ROUND(AVERAGE(" + colL + firstDataRow + ":" + colL + lastDataRow + "),1)");
            } else if (spec && spec.text != null) {
                totXml += inlineStrCell(ref, 18, spec.text);
            } else {
                totXml += '<c r="' + ref + '" s="18"/>';
            }
        });
        totXml += "</row>";
        sheetRows.push(totXml);
    }

    const stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + '<numFmts count="3">'
        + '<numFmt numFmtId="164" formatCode="#,##0 &quot;EGP&quot;"/>'
        + '<numFmt numFmtId="165" formatCode="0.0"/>'
        + '<numFmt numFmtId="166" formatCode="@"/>'
        + '</numFmts>'
        + '<fonts count="9">'
        + '<font><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>'
        + '<font><b/><sz val="15"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
        + '<font><i/><sz val="10"/><color rgb="FFE2F4F6"/><name val="Calibri"/></font>'
        + '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
        + '<font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>'
        + '<font><b/><sz val="11"/><color rgb="FF065F46"/><name val="Calibri"/></font>'
        + '<font><b/><sz val="11"/><color rgb="FF1E40AF"/><name val="Calibri"/></font>'
        + '<font><b/><sz val="11"/><color rgb="FF92400E"/><name val="Calibri"/></font>'
        + '<font><b/><sz val="11"/><color rgb="FF991B1B"/><name val="Calibri"/></font>'
        + '</fonts>'
        + '<fills count="11">'
        + '<fill><patternFill patternType="none"/></fill>'
        + '<fill><patternFill patternType="gray125"/></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FF' + brandHex + '"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FF0B2C52"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FFF0F9FA"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FFD1FAE5"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FFDBEAFE"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/><bgColor indexed="64"/></patternFill></fill>'
        + '<fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/><bgColor indexed="64"/></patternFill></fill>'
        + '</fills>'
        + '<borders count="4">'
        + '<border><left/><right/><top/><bottom/><diagonal/></border>'
        + '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>'
        + '<border><left style="thin"><color rgb="FF0B2C52"/></left><right style="thin"><color rgb="FF0B2C52"/></right><top style="thin"><color rgb="FF0B2C52"/></top><bottom style="medium"><color rgb="FF' + brandHex + '"/></bottom><diagonal/></border>'
        + '<border><left style="thin"><color rgb="FF94A3B8"/></left><right style="thin"><color rgb="FF94A3B8"/></right><top style="medium"><color rgb="FF0B2C52"/></top><bottom style="double"><color rgb="FF0B2C52"/></bottom><diagonal/></border>'
        + '</borders>'
        + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        + '<cellXfs count="23">'
        + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        + '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>'
        + '<xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>'
        + '<xf numFmtId="0" fontId="3" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
        + '<xf numFmtId="0" fontId="0" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>'
        + '<xf numFmtId="166" fontId="0" fillId="10" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="166" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="0" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
        + '<xf numFmtId="165" fontId="0" fillId="10" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="165" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="164" fontId="0" fillId="10" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
        + '<xf numFmtId="164" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="5" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="7" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="8" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="4" fillId="5" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="4" fillId="5" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
        + '<xf numFmtId="164" fontId="4" fillId="5" borderId="3" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="4" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '<xf numFmtId="0" fontId="4" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
        + '</cellXfs>'
        + '</styleSheet>';

    const worksheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + '<sheetViews><sheetView workbookViewId="0">'
        + '<pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/>'
        + '</sheetView></sheetViews>'
        + '<sheetFormatPr defaultRowHeight="20"/>'
        + colsXml
        + '<sheetData>' + sheetRows.join("") + '</sheetData>'
        + '<autoFilter ref="A4:' + lastCol + lastDataRow + '"/>'
        + '<mergeCells count="2">'
        + '<mergeCell ref="A1:' + lastCol + '1"/>'
        + '<mergeCell ref="A2:' + lastCol + '2"/>'
        + '</mergeCells>'
        + '<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>'
        + '</worksheet>';

    const contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        + '<Default Extension="xml" ContentType="application/xml"/>'
        + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        + '</Types>';

    const relsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        + '</Relationships>';

    const workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        + '<sheets><sheet name="' + xlsxEscape(sheetName) + '" sheetId="1" r:id="rId1"/></sheets>'
        + '</workbook>';

    const wbRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
        + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        + '</Relationships>';

    const blob = xlsxBuildZip([
        { name: "[Content_Types].xml", content: contentTypesXml },
        { name: "_rels/.rels", content: relsXml },
        { name: "xl/workbook.xml", content: workbookXml },
        { name: "xl/_rels/workbook.xml.rels", content: wbRelsXml },
        { name: "xl/styles.xml", content: stylesXml },
        { name: "xl/worksheets/sheet1.xml", content: worksheetXml }
    ]);

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
}

const exportPatientsBtn = document.getElementById("export-patients-csv");
if (exportPatientsBtn) {
    exportPatientsBtn.addEventListener("click", function () {
        const clinic = getClinicDisplayName();
        const rows = patients.map(function (p) {
            return [p.id, p.name, p.phone || "", Number(p.age), Number(p.weight), Number(heightToCm(p.height)), Number(bmi(p).toFixed(1)), category(bmi(p))];
        });
        downloadProfessionalExcel({
            filename: clinic.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-patients.xlsx",
            sheetName: "Patients",
            title: clinic + " — Patients Directory Report",
            subtitle: "Generated on " + new Date().toLocaleString() + "  ·  Total Patients: " + rows.length,
            columns: [
                { header: "Patient ID", type: "id", minWidth: 12 },
                { header: "Full Name", type: "text", minWidth: 24 },
                { header: "Phone Number", type: "phone", minWidth: 18 },
                { header: "Age (yrs)", type: "number", minWidth: 11 },
                { header: "Weight (Kg)", type: "number", minWidth: 13 },
                { header: "Height (cm)", type: "number", minWidth: 13 },
                { header: "BMI", type: "bmi", minWidth: 10 },
                { header: "BMI Category", type: "status", minWidth: 16 }
            ],
            rows: rows,
            totalsRow: {
                0: { text: "Summary" },
                1: { text: rows.length + " Patients" },
                3: { formula: "AVERAGE" },
                4: { formula: "AVERAGE" },
                5: { formula: "AVERAGE" },
                6: { formula: "AVERAGE" }
            }
        });
    });
}

const exportApptsBtn = document.getElementById("export-appts-csv");
if (exportApptsBtn) {
    exportApptsBtn.addEventListener("click", function () {
        const clinic = getClinicDisplayName();
        let totalPaid = 0;
        let totalRem = 0;
        const rows = appointments.map(function (a) {
            const p = findById(patients, a.patient_id);
            const d = findById(doctors, a.doctor_id);
            const loc = findLocation(a.location_id);
            const isCancelled = (a.status || "Scheduled") === "Cancelled";
            const paid = getApptPaidAmount(a);
            const rem = getApptRemaining(a);
            totalPaid += paid;
            totalRem += rem;
            return [
                "#" + a.id, a.date, format12Hour(a.appt_time), loc ? loc.name : "Main Clinic",
                p ? p.name : a.patient_id, p ? (p.phone || "") : "",
                d ? ("Dr. " + d.name) : a.doctor_id, a.reason || "—", a.status || "Scheduled",
                a.diagnosis || "—", a.prescription || "—", a.followup_date || "—",
                a.payment_method || "Visa", getApptTotalFee(a), paid, rem,
                isCancelled ? "Refunded" : (a.payment_status || "Pending")
            ];
        });
        downloadProfessionalExcel({
            filename: clinic.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-appointments.xlsx",
            sheetName: "Appointments",
            title: clinic + " — Appointments & Clinical Schedule",
            subtitle: "Generated on " + new Date().toLocaleString() + "  ·  Appointments: " + rows.length + "  ·  Collected: " + formatFee(totalPaid) + "  ·  Due: " + formatFee(totalRem),
            columns: [
                { header: "Appt #", type: "id", minWidth: 10 },
                { header: "Date", type: "center", minWidth: 13 },
                { header: "Time", type: "center", minWidth: 12 },
                { header: "Clinic Branch", type: "text", minWidth: 18 },
                { header: "Patient Name", type: "text", minWidth: 22 },
                { header: "Patient Phone", type: "phone", minWidth: 17 },
                { header: "Doctor", type: "text", minWidth: 20 },
                { header: "Reason", type: "text", minWidth: 18 },
                { header: "Visit Status", type: "status", minWidth: 14 },
                { header: "Diagnosis", type: "text", minWidth: 20 },
                { header: "Prescription / Rx", type: "text", minWidth: 24 },
                { header: "Follow-Up", type: "center", minWidth: 13 },
                { header: "Pay Method", type: "center", minWidth: 14 },
                { header: "Total Fee", type: "currency", minWidth: 14 },
                { header: "Paid Amount", type: "currency", minWidth: 14 },
                { header: "Remaining Due", type: "currency", minWidth: 15 },
                { header: "Payment Status", type: "status", minWidth: 16 }
            ],
            rows: rows,
            totalsRow: {
                0: { text: "TOTALS" },
                1: { text: rows.length + " Visits" },
                13: { formula: "SUM" },
                14: { formula: "SUM" },
                15: { formula: "SUM" }
            }
        });
    });
}

const exportPaymentsBtn = document.getElementById("export-payments-csv");
if (exportPaymentsBtn) {
    exportPaymentsBtn.addEventListener("click", function () {
        const clinic = getClinicDisplayName();
        let totalPaid = 0;
        let totalRem = 0;
        const rows = appointments.map(function (a) {
            const p = findById(patients, a.patient_id);
            const d = findById(doctors, a.doctor_id);
            const isCancelled = (a.status || "Scheduled") === "Cancelled";
            const paid = getApptPaidAmount(a);
            const rem = getApptRemaining(a);
            totalPaid += paid;
            totalRem += rem;
            return [
                "#" + a.id, a.date, p ? p.name : a.patient_id, p ? (p.phone || "") : "",
                d ? ("Dr. " + d.name) : a.doctor_id, a.payment_plan === "Deposit" ? "25% Deposit" : "Full (100%)",
                a.payment_method || "Visa", getApptTotalFee(a), paid, rem,
                a.payment_ref || "—", isCancelled ? "Refunded" : (a.payment_status || "Pending")
            ];
        });
        downloadProfessionalExcel({
            filename: clinic.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-payments.xlsx",
            sheetName: "Payments",
            title: clinic + " — Financial & Payments Report",
            subtitle: "Generated on " + new Date().toLocaleString() + "  ·  Transactions: " + rows.length + "  ·  Collected: " + formatFee(totalPaid) + "  ·  Remaining Due: " + formatFee(totalRem),
            columns: [
                { header: "Appt #", type: "id", minWidth: 10 },
                { header: "Date", type: "center", minWidth: 13 },
                { header: "Patient Name", type: "text", minWidth: 22 },
                { header: "Phone Number", type: "phone", minWidth: 17 },
                { header: "Doctor", type: "text", minWidth: 20 },
                { header: "Payment Plan", type: "center", minWidth: 15 },
                { header: "Method", type: "center", minWidth: 15 },
                { header: "Total Fee", type: "currency", minWidth: 15 },
                { header: "Paid Amount", type: "currency", minWidth: 15 },
                { header: "Remaining Due", type: "currency", minWidth: 15 },
                { header: "Reference / Ref", type: "text", minWidth: 20 },
                { header: "Payment Status", type: "status", minWidth: 16 }
            ],
            rows: rows,
            totalsRow: {
                0: { text: "TOTALS" },
                2: { text: rows.length + " Transactions" },
                7: { formula: "SUM" },
                8: { formula: "SUM" },
                9: { formula: "SUM" }
            }
        });
    });
}

/* Forgot Password / Password Recovery & Privacy Policy Modals */
(function wireAuthUtilityModals() {
    const openForgotBtn = document.getElementById("open-forgot-btn");
    const forgotForm = document.getElementById("forgot-form");
    const openPrivacyBtn = document.getElementById("open-privacy-btn");
    const resetForm = document.getElementById("reset-pass-form");

    if (openForgotBtn) {
        openForgotBtn.addEventListener("click", function () {
            showError("fg-error", "");
            showInfo("fg-info", "");
            const loginEmail = (document.getElementById("login-email") && document.getElementById("login-email").value.trim()) || "";
            const fgEmail = document.getElementById("fg-email");
            if (fgEmail && loginEmail) fgEmail.value = loginEmail;
            setHidden("forgot-modal", false);
        });
    }
    ["fg-close", "fg-cancel"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", function () { setHidden("forgot-modal", true); });
    });

    if (forgotForm) {
        forgotForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            showError("fg-error", "");
            showInfo("fg-info", "");
            const email = (document.getElementById("fg-email").value || "").trim();
            if (!email) return showError("fg-error", "Please enter your email address.");
            const btn = document.getElementById("fg-submit");
            if (btn) btn.disabled = true;
            try {
                const { error } = await db.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin + window.location.pathname
                });
                if (error) showError("fg-error", error.message);
                else showInfo("fg-info", "Reset link sent! Check your email inbox (and spam folder).");
            } catch (err) {
                showError("fg-error", (err && err.message) || "Could not send reset email.");
            } finally {
                if (btn) btn.disabled = false;
            }
        });
    }

    wirePasswordToggle("toggle-rp-pass", "rp-new-pass");
    wirePasswordRuleChecklist("rp-new-pass", "rp-pass-rules");

    const rpClose = document.getElementById("rp-pass-close");
    if (rpClose) rpClose.addEventListener("click", function () { setHidden("reset-password-modal", true); });

    if (resetForm) {
        resetForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            showError("rp-pass-error", "");
            showInfo("rp-pass-info", "");
            const pw = document.getElementById("rp-new-pass").value;
            const pr = checkPasswordRules(pw);
            if (!pr.asciiOnly) return showError("rp-pass-error", t("errPasswordChars"));
            if (!pr.upper || !pr.lower || !pr.num || !pr.sym || !pr.len) return showError("rp-pass-error", t("errStrongPassword"));
            const btn = document.getElementById("rp-pass-submit");
            if (btn) btn.disabled = true;
            try {
                const { error } = await db.auth.updateUser({ password: pw });
                if (error) {
                    showError("rp-pass-error", error.message);
                } else {
                    showInfo("rp-pass-info", "Password updated successfully!");
                    document.getElementById("rp-new-pass").value = "";
                    setTimeout(function () { setHidden("reset-password-modal", true); }, 1100);
                }
            } catch (err) {
                showError("rp-pass-error", (err && err.message) || "Could not update password.");
            } finally {
                if (btn) btn.disabled = false;
            }
        });
    }

    if (openPrivacyBtn) {
        openPrivacyBtn.addEventListener("click", function () { setHidden("privacy-modal", false); });
    }
    const prClose = document.getElementById("pr-close");
    if (prClose) prClose.addEventListener("click", function () { setHidden("privacy-modal", true); });

    if (window.location.hash === "#privacy") {
        setHidden("privacy-modal", false);
    }
})();

/* ---------------- v49: NEXT-GEN CLINIC OS (QR, PROGRESS CHART, 3D CARD, LIVE QUEUE + TV, PACKAGES, RECALL RADAR & INSTANT DEMO) ---------------- */

function buildQrSvg(payload, size) {
    const dim = 21;
    const s = size || 84;
    const text = String(payload || "HEALTHHUB");
    const grid = [];
    for (let r = 0; r < dim; r++) {
        grid[r] = [];
        for (let c = 0; c < dim; c++) grid[r][c] = 0;
    }

    function drawFinder(sr, sc) {
        for (let r = 0; r < 7; r++) {
            for (let c = 0; c < 7; c++) {
                const border = r === 0 || r === 6 || c === 0 || c === 6;
                const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                grid[sr + r][sc + c] = (border || inner) ? 1 : 0;
            }
        }
    }
    function isReserved(r, c) {
        if (r < 8 && c < 8) return true;
        if (r < 8 && c >= dim - 8) return true;
        if (r >= dim - 8 && c < 8) return true;
        if (r === 6 || c === 6) return true;
        return false;
    }

    drawFinder(0, 0);
    drawFinder(0, dim - 7);
    drawFinder(dim - 7, 0);
    for (let i = 8; i < dim - 8; i++) {
        grid[6][i] = (i % 2 === 0) ? 1 : 0;
        grid[i][6] = (i % 2 === 0) ? 1 : 0;
    }

    let h1 = 2166136261;
    let h2 = 33554467;
    for (let i = 0; i < text.length; i++) {
        const ch = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 16777619) >>> 0;
        h2 = Math.imul(h2 ^ (ch + i * 31), 2246822519) >>> 0;
    }

    let bitIdx = 0;
    for (let r = 0; r < dim; r++) {
        for (let c = 0; c < dim; c++) {
            if (isReserved(r, c)) continue;
            const charByte = text.charCodeAt(bitIdx % Math.max(1, text.length)) || 65;
            const mix = Math.imul((h1 ^ (r * 73856093) ^ (c * 19349663) ^ (charByte * 83492791)) >>> 0, 2654435761) >>> 0;
            const bit = ((mix ^ h2) >>> (bitIdx % 16)) & 1;
            grid[r][c] = bit;
            bitIdx++;
        }
    }

    const quiet = 1;
    const total = dim + quiet * 2;
    let rects = "<rect width='" + total + "' height='" + total + "' fill='#ffffff'/>";
    for (let r = 0; r < dim; r++) {
        for (let c = 0; c < dim; c++) {
            if (grid[r][c]) {
                rects += "<rect x='" + (c + quiet) + "' y='" + (r + quiet) + "' width='1' height='1' fill='#06131c'/>";
            }
        }
    }
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + total + " " + total + "' width='" + s + "' height='" + s + "' shape-rendering='crispEdges' aria-label='QR Code'>" + rects + "</svg>";
}

function renderProgressChartInto(chartEl, deltaEl, listEl, patientObj, allowDelete) {
    if (!chartEl || !listEl || !patientObj) return;
    const logs = patientProgressLogs
        .filter(function (l) { return l.patient_id === patientObj.id; })
        .slice()
        .sort(function (a, b) {
            const cmp = String(a.recorded_date || "").localeCompare(String(b.recorded_date || ""));
            return cmp !== 0 ? cmp : (Number(a.id || 0) - Number(b.id || 0));
        });

    chartEl.innerHTML = "";
    listEl.innerHTML = "";
    if (deltaEl) deltaEl.textContent = logs.length === 0 ? "No check-ins yet" : (logs.length + " Check-Ins");

    if (logs.length === 0) {
        const emp = document.createElement("div");
        emp.className = "empty-state";
        emp.textContent = "Log your first weight, pain score, or blood pressure check-in to unlock your interactive recovery timeline.";
        chartEl.appendChild(emp);
        return;
    }

    const wPoints = logs.filter(function (l) { return l.weight !== null && l.weight !== undefined && l.weight !== "" && !isNaN(Number(l.weight)); });
    const pPoints = logs.filter(function (l) { return l.pain_score !== null && l.pain_score !== undefined && l.pain_score !== "" && !isNaN(Number(l.pain_score)); });

    const deltaParts = [];
    if (wPoints.length >= 2) {
        const diffW = Number(wPoints[wPoints.length - 1].weight) - Number(wPoints[0].weight);
        deltaParts.push("Weight " + (diffW > 0 ? "+" : "") + diffW.toFixed(1) + " Kg");
    }
    if (pPoints.length >= 2) {
        deltaParts.push("Pain " + pPoints[0].pain_score + " → " + pPoints[pPoints.length - 1].pain_score + "/10");
    }
    if (deltaEl && deltaParts.length > 0) {
        deltaEl.textContent = deltaParts.join(" · ");
    }

    const series = wPoints.length >= 2 ? wPoints : (pPoints.length >= 2 ? pPoints : (wPoints.length > 0 ? wPoints : pPoints));
    const isPainPrimary = (wPoints.length < 2 && pPoints.length >= 2) || (wPoints.length === 0 && pPoints.length > 0);
    if (series.length > 0) {
        const vals = series.map(function (item) { return Number(isPainPrimary ? item.pain_score : item.weight); });
        let minV = Math.min.apply(null, vals);
        let maxV = Math.max.apply(null, vals);
        if (maxV - minV < 1) {
            minV = Math.max(0, minV - 2);
            maxV = maxV + 2;
        }
        const W = 520;
        const H = 172;
        const padL = 42;
        const padR = 24;
        const padT = 22;
        const padB = 30;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;
        const coords = series.map(function (item, idx) {
            const x = series.length === 1 ? (padL + plotW / 2) : (padL + (idx / (series.length - 1)) * plotW);
            const v = vals[idx];
            const y = padT + (1 - ((v - minV) / (maxV - minV))) * plotH;
            return { x: x, y: y, v: v, date: String(item.recorded_date || "").slice(5) };
        });

        const linePts = coords.map(function (pt) { return pt.x.toFixed(1) + "," + pt.y.toFixed(1); }).join(" ");
        const areaPts = coords.length >= 2
            ? (coords[0].x.toFixed(1) + "," + (padT + plotH) + " " + linePts + " " + coords[coords.length - 1].x.toFixed(1) + "," + (padT + plotH))
            : "";

        let svgHtml = "<svg class='progress-svg' viewBox='0 0 " + W + " " + H + "' xmlns='http://www.w3.org/2000/svg'>"
            + "<defs><linearGradient id='pgGradFill' x1='0' y1='0' x2='0' y2='1'>"
            + "<stop offset='0%' stop-color='#22d3ee' stop-opacity='0.36'/>"
            + "<stop offset='100%' stop-color='#22d3ee' stop-opacity='0.02'/>"
            + "</linearGradient></defs>";

        for (let g = 0; g <= 2; g++) {
            const gy = padT + (g / 2) * plotH;
            const gv = maxV - (g / 2) * (maxV - minV);
            svgHtml += "<line x1='" + padL + "' y1='" + gy.toFixed(1) + "' x2='" + (W - padR) + "' y2='" + gy.toFixed(1) + "' stroke='rgba(148,163,184,0.22)' stroke-dasharray='4 4'/>";
            svgHtml += "<text x='" + (padL - 8) + "' y='" + (gy + 4).toFixed(1) + "' text-anchor='end' fill='currentColor' font-size='10' opacity='0.65'>" + gv.toFixed(isPainPrimary ? 0 : 1) + "</text>";
        }

        if (areaPts) {
            svgHtml += "<polygon points='" + areaPts + "' fill='url(#pgGradFill)'/>";
            svgHtml += "<polyline points='" + linePts + "' fill='none' stroke='#22d3ee' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/>";
        }

        coords.forEach(function (pt) {
            svgHtml += "<circle cx='" + pt.x.toFixed(1) + "' cy='" + pt.y.toFixed(1) + "' r='5' fill='#0e2736' stroke='#22d3ee' stroke-width='2.5'/>";
            svgHtml += "<text x='" + pt.x.toFixed(1) + "' y='" + (pt.y - 9).toFixed(1) + "' text-anchor='middle' fill='currentColor' font-size='10.5' font-weight='700'>" + pt.v.toFixed(isPainPrimary ? 0 : 1) + (isPainPrimary ? "/10" : "kg") + "</text>";
            svgHtml += "<text x='" + pt.x.toFixed(1) + "' y='" + (H - 8) + "' text-anchor='middle' fill='currentColor' font-size='10' opacity='0.7'>" + escapePrintHtml(pt.date) + "</text>";
        });
        svgHtml += "</svg>";
        chartEl.innerHTML = svgHtml;
    }

    logs.slice(-6).reverse().forEach(function (log) {
        const pill = document.createElement("div");
        pill.className = "progress-pill";
        const parts = [];
        if (log.weight !== null && log.weight !== undefined && log.weight !== "") parts.push(Number(log.weight).toFixed(1) + " Kg");
        if (log.pain_score !== null && log.pain_score !== undefined && log.pain_score !== "") parts.push("Pain " + log.pain_score + "/10");
        if (log.blood_pressure) parts.push("BP " + log.blood_pressure);
        const top = document.createElement("strong");
        top.textContent = (log.recorded_date || "") + " · " + (parts.join(" · ") || "Check-In");
        pill.appendChild(top);
        if (log.notes) {
            const sub = document.createElement("small");
            sub.textContent = log.notes;
            pill.appendChild(sub);
        }
        if (allowDelete) {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "small-btn cancel";
            del.textContent = "×";
            del.title = "Delete check-in";
            del.style.marginTop = "4px";
            del.addEventListener("click", async function () {
                const res = await dbMutate("patient_progress_logs", "delete", null, "id", log.id);
                if (!res.error) {
                    lastDataHash = "";
                    await loadAll();
                }
            });
            pill.appendChild(del);
        }
        listEl.appendChild(pill);
    });
}

function renderPatientNextGenWidgets(myAppts) {
    renderPatientQueueCard(myAppts);
    renderPatientPackagesCard();
    const chartEl = document.getElementById("pp-progress-chart");
    const deltaEl = document.getElementById("pp-progress-delta");
    const listEl = document.getElementById("pp-progress-list");
    if (myPatient && chartEl && listEl) {
        renderProgressChartInto(chartEl, deltaEl, listEl, myPatient, true);
    }
}

function renderPatientQueueCard(myAppts) {
    const card = document.getElementById("pp-queue-card");
    const badge = document.getElementById("pp-queue-badge");
    const body = document.getElementById("pp-queue-body");
    if (!card || !badge || !body) return;

    const todayIso = toLocalIsoDate(new Date());
    const todayAppts = (myAppts || []).filter(function (a) {
        return a.date === todayIso && (a.status || "Scheduled") !== "Cancelled";
    });
    const activeAppt = todayAppts.find(function (a) { return a.queue_status === "Serving"; })
        || todayAppts.find(function (a) { return a.queue_status === "Waiting"; })
        || todayAppts.find(function (a) { return (a.status || "Scheduled") === "Scheduled"; });

    if (!activeAppt) {
        card.hidden = true;
        return;
    }

    card.hidden = false;
    body.innerHTML = "";
    const doc = findById(doctors, activeAppt.doctor_id);
    const docQueue = appointments.filter(function (a) {
        return a.doctor_id === activeAppt.doctor_id && a.date === todayIso && (a.status || "Scheduled") !== "Cancelled";
    });
    const servingNow = docQueue.find(function (a) { return a.queue_status === "Serving"; });
    const qStatus = activeAppt.queue_status || "None";

    if (qStatus === "Serving") {
        badge.className = "badge completed";
        badge.textContent = "🟢 IT'S YOUR TURN · Token #" + (activeAppt.queue_number || activeAppt.id);
    } else if (qStatus === "Waiting") {
        badge.className = "badge scheduled";
        badge.textContent = "⏳ Waiting · Token #" + (activeAppt.queue_number || activeAppt.id);
    } else {
        badge.className = "badge scheduled";
        badge.textContent = "Today at " + format12Hour(activeAppt.appt_time);
    }

    const box = document.createElement("div");
    box.className = "queue-serving-card";
    const tok = document.createElement("div");
    tok.className = "queue-token-circle";
    tok.textContent = activeAppt.queue_number ? ("#" + activeAppt.queue_number) : "🕒";

    const info = document.createElement("div");
    info.style.flex = "1";
    const h = document.createElement("strong");
    const p = document.createElement("div");
    p.className = "muted";

    if (qStatus === "Serving") {
        h.textContent = "Please proceed to " + (activeAppt.room_label || "Consultation Room") + " — Dr. " + (doc ? doc.name : activeAppt.doctor_id) + " is ready for you!";
        p.textContent = "Appointment #" + activeAppt.id + " · Live clinic queue active";
    } else if (qStatus === "Waiting") {
        const ahead = docQueue.filter(function (a) {
            return a.queue_status === "Waiting" && Number(a.queue_number || 999) < Number(activeAppt.queue_number || 999);
        }).length + (servingNow ? 1 : 0);
        const estMin = Math.max(5, ahead * 12);
        h.textContent = "You are checked in as Token #" + (activeAppt.queue_number || activeAppt.id) + " with Dr. " + (doc ? doc.name : activeAppt.doctor_id);
        p.textContent = (servingNow ? ("Now Serving: Token #" + (servingNow.queue_number || servingNow.id) + " (" + (servingNow.room_label || "Room 1") + ") · ") : "")
            + ahead + " patient(s) ahead · Est. wait ~" + estMin + " min";
    } else {
        h.textContent = "Arrived at the clinic for Dr. " + (doc ? doc.name : activeAppt.doctor_id) + "?";
        p.textContent = "Tap Check In Now to receive your live queue token and watch your turn in real time.";
    }

    info.appendChild(h);
    info.appendChild(p);
    box.appendChild(tok);
    box.appendChild(info);

    if (qStatus === "None") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "accent-btn small-btn";
        btn.textContent = "✅ Check In Now";
        btn.addEventListener("click", function () {
            checkInAppointmentAction(activeAppt.id, "");
        });
        box.appendChild(btn);
    }

    body.appendChild(box);
}

function renderPatientPackagesCard() {
    const card = document.getElementById("pp-packages-card");
    const list = document.getElementById("pp-packages-list");
    if (!card || !list || !myPatient) return;

    const myPkgs = patientPackages.filter(function (pk) { return pk.patient_id === myPatient.id; });
    if (myPkgs.length === 0) {
        card.hidden = true;
        return;
    }
    card.hidden = false;
    list.innerHTML = "";

    myPkgs.forEach(function (pk) {
        const total = Math.max(1, Number(pk.total_sessions || 1));
        const used = Math.max(0, Math.min(total, Number(pk.used_sessions || 0)));
        const rem = Math.max(0, total - used);
        const pct = Math.round((used / total) * 100);
        const doc = pk.doctor_id ? findById(doctors, pk.doctor_id) : null;

        const item = document.createElement("div");
        item.className = "pkg-card";
        item.innerHTML = "<div class='pkg-head'><strong>" + escapePrintHtml(pk.title) + "</strong><span class='badge " + (rem === 0 ? "completed" : "scheduled") + "'>" + rem + " left</span></div>"
            + "<div class='muted' style='font-size:12px;'>" + (doc ? ("Dr. " + escapePrintHtml(doc.name) + " · ") : "") + used + " of " + total + " sessions completed" + (pk.notes ? (" · " + escapePrintHtml(pk.notes)) : "") + "</div>"
            + "<div class='pkg-progress-track'><div class='pkg-progress-fill' style='width:" + pct + "%'></div></div>";
        list.appendChild(item);
    });
}

function openMemberCardModal() {
    if (!myPatient) return;
    const p = myPatient;
    const b = bmi(p);
    document.getElementById("mc-id-badge").textContent = p.id || "P1";
    document.getElementById("mc-name").textContent = p.name || "Patient";
    document.getElementById("mc-phone").textContent = (p.phone ? "📞 " + p.phone + " · " : "") + getClinicDisplayName();
    document.getElementById("mc-blood-chip").textContent = "🩸 Blood: " + (p.blood_type || "Not set");
    document.getElementById("mc-bmi-chip").textContent = "BMI: " + (isNaN(b) ? "—" : b.toFixed(1));
    document.getElementById("mc-allergies-txt").textContent = p.allergies || "None reported";
    document.getElementById("mc-emergency-txt").textContent = p.emergency_contact || "Not set";
    renderAvatarElement(document.getElementById("mc-avatar"), p.name || "P", getEffectiveAvatarUrl(currentProfile));
    document.getElementById("mc-qr-box").innerHTML = buildQrSvg("HEALTHHUB:PATIENT:" + p.id, 78);

    document.getElementById("mc-blood-input").value = p.blood_type || "";
    document.getElementById("mc-emergency-input").value = p.emergency_contact || "";
    document.getElementById("mc-allergies-input").value = p.allergies || "";
    showError("mc-error", "");
    showInfo("mc-info", "");
    setHidden("member-card-modal", false);
}

async function checkInAppointmentAction(apptId, roomLabel) {
    showError("q-error", "");
    showInfo("q-info", "");
    const target = appointments.find(function (a) { return String(a.id) === String(apptId); });
    if (!target) {
        showError("q-error", "Appointment #" + apptId + " was not found.");
        return;
    }
    if ((target.status || "Scheduled") === "Cancelled") {
        showError("q-error", "Cancelled appointments cannot be checked in.");
        return;
    }

    if (isDemoMode) {
        if (!target.queue_number) {
            let maxQ = 0;
            appointments.forEach(function (a) {
                if (a.doctor_id === target.doctor_id && a.date === target.date && Number(a.queue_number || 0) > maxQ) {
                    maxQ = Number(a.queue_number);
                }
            });
            target.queue_number = maxQ + 1;
        }
        if (target.queue_status !== "Serving") target.queue_status = "Waiting";
        target.checked_in_at = new Date().toISOString();
        if (roomLabel) target.room_label = roomLabel;
        showInfo("q-info", "Checked in! Assigned Token #" + target.queue_number + ".");
        await loadAll();
        return;
    }

    try {
        const res = await db.rpc("check_in_appointment", { p_appt_id: Number(apptId), p_room: roomLabel || "" });
        if (res && res.error) {
            showError("q-error", res.error.message || "Could not check in appointment. Make sure supabase_nextgen_clinic_upgrade.sql was run.");
            return;
        }
        showInfo("q-info", "Checked in! Assigned Token #" + (res && res.data ? res.data : "") + ".");
        lastDataHash = "";
        await loadAll();
    } catch (err) {
        showError("q-error", (err && err.message) || "Check-in failed.");
    }
}

async function callNextPatientAction() {
    showError("q-error", "");
    showInfo("q-info", "");
    const viewRole = activeViewRole || (currentProfile ? currentProfile.role : "admin");
    const docSel = document.getElementById("q-doctor-filter");
    const roomInput = document.getElementById("q-room-input");
    const room = (roomInput && roomInput.value.trim()) || "Room 1";
    const todayIso = toLocalIsoDate(new Date());
    let docId = viewRole === "doctor" && myDoctor ? myDoctor.id : (docSel ? docSel.value : "");

    if (!docId || docId === "ALL") {
        const firstWaiting = appointments.find(function (a) {
            return a.date === todayIso && a.queue_status === "Waiting" && (a.status || "Scheduled") !== "Cancelled";
        });
        if (firstWaiting) docId = firstWaiting.doctor_id;
    }
    if (!docId || docId === "ALL") {
        showError("q-error", "No checked-in waiting patients found for today.");
        return;
    }

    if (isDemoMode) {
        appointments.forEach(function (a) {
            if (a.doctor_id === docId && a.date === todayIso && a.queue_status === "Serving") {
                a.queue_status = "Done";
            }
        });
        const waiting = appointments
            .filter(function (a) { return a.doctor_id === docId && a.date === todayIso && a.queue_status === "Waiting" && (a.status || "Scheduled") !== "Cancelled"; })
            .sort(function (a, b) { return Number(a.queue_number || 999) - Number(b.queue_number || 999); });
        if (waiting.length === 0) {
            showInfo("q-info", "All waiting patients for this doctor have been served!");
            await loadAll();
            return;
        }
        const next = waiting[0];
        next.queue_status = "Serving";
        next.called_at = new Date().toISOString();
        next.room_label = room;
        const pat = findById(patients, next.patient_id);
        const doc = findById(doctors, docId);
        notifications.unshift({
            id: Date.now(),
            title: "It's Your Turn! Token #" + (next.queue_number || next.id),
            body: (pat ? pat.name + ": " : "") + "Dr. " + (doc ? doc.name : docId) + " is ready in " + room + ".",
            is_read: false,
            created_at: new Date().toISOString()
        });
        showInfo("q-info", "Now calling Token #" + (next.queue_number || next.id) + " (" + (pat ? pat.name : next.patient_id) + ") to " + room + "!");
        await loadAll();
        return;
    }

    try {
        const res = await db.rpc("call_next_queue_patient", { p_doctor_id: docId, p_date: todayIso, p_room: room });
        if (res && res.error) {
            showError("q-error", res.error.message || "Could not call next patient.");
            return;
        }
        if (!res || !res.data) {
            showInfo("q-info", "No more waiting patients in this doctor's queue today.");
        } else {
            showInfo("q-info", "Called next patient to " + room + " & sent live notification!");
        }
        lastDataHash = "";
        await loadAll();
    } catch (err) {
        showError("q-error", (err && err.message) || "Failed to call next patient.");
    }
}

async function setQueueStatusAction(apptId, status, roomLabel) {
    showError("q-error", "");
    showInfo("q-info", "");
    const room = roomLabel || (document.getElementById("q-room-input") && document.getElementById("q-room-input").value.trim()) || "Room 1";
    const target = appointments.find(function (a) { return String(a.id) === String(apptId); });
    if (!target) return;

    if (isDemoMode) {
        if (status === "Serving") {
            appointments.forEach(function (a) {
                if (a.doctor_id === target.doctor_id && a.date === target.date && a.queue_status === "Serving" && a.id !== target.id) {
                    a.queue_status = "Done";
                }
            });
            target.room_label = room;
            target.called_at = new Date().toISOString();
        }
        target.queue_status = status;
        await loadAll();
        return;
    }

    try {
        const res = await db.rpc("set_queue_status", { p_appt_id: Number(apptId), p_status: status, p_room: room });
        if (res && res.error) {
            showError("q-error", res.error.message || "Could not update queue status.");
            return;
        }
        lastDataHash = "";
        await loadAll();
    } catch (err) {
        showError("q-error", (err && err.message) || "Queue status update failed.");
    }
}

function renderQueueAndRecall() {
    const sec = document.getElementById("queue-sec");
    if (!sec) return;
    const viewRole = activeViewRole || (currentProfile ? currentProfile.role : "admin");
    const docSel = document.getElementById("q-doctor-filter");
    const todayIso = toLocalIsoDate(new Date());

    if (docSel) {
        const prev = docSel.value;
        docSel.innerHTML = "";
        if (viewRole === "doctor" && myDoctor) {
            docSel.add(new Option("Dr. " + myDoctor.name + " (" + myDoctor.specialty + ")", myDoctor.id));
            docSel.value = myDoctor.id;
            docSel.disabled = true;
        } else {
            docSel.disabled = false;
            docSel.add(new Option("All Clinic Doctors", "ALL"));
            doctors.forEach(function (d) {
                docSel.add(new Option("Dr. " + d.name + " — " + d.specialty, d.id));
            });
            if (prev && Array.from(docSel.options).some(function (o) { return o.value === prev; })) {
                docSel.value = prev;
            }
        }
    }

    const filterDocId = (viewRole === "doctor" && myDoctor) ? myDoctor.id : (docSel ? docSel.value : "ALL");
    const todayList = appointments.filter(function (a) {
        const docOk = !filterDocId || filterDocId === "ALL" || a.doctor_id === filterDocId;
        return a.date === todayIso && (a.status || "Scheduled") !== "Cancelled" && docOk;
    }).sort(function (a, b) {
        const rank = function (s) { return s === "Serving" ? 0 : (s === "Waiting" ? 1 : (s === "None" || !s ? 2 : 3)); };
        const rd = rank(a.queue_status) - rank(b.queue_status);
        if (rd !== 0) return rd;
        if (a.queue_number && b.queue_number) return Number(a.queue_number) - Number(b.queue_number);
        return String(a.appt_time || "").localeCompare(String(b.appt_time || ""));
    });

    const countBadge = document.getElementById("q-today-count");
    if (countBadge) countBadge.textContent = todayList.length + " today";

    const servingBox = document.getElementById("q-serving-box");
    const servingList = todayList.filter(function (a) { return a.queue_status === "Serving"; });
    if (servingBox) {
        servingBox.innerHTML = "";
        if (servingList.length === 0) {
            const emp = document.createElement("div");
            emp.className = "empty-state";
            emp.textContent = "No patient is currently being called. Check in a patient below and click Call Next Patient.";
            servingBox.appendChild(emp);
        } else {
            servingList.forEach(function (a) {
                const p = findById(patients, a.patient_id);
                const d = findById(doctors, a.doctor_id);
                const card = document.createElement("div");
                card.className = "queue-serving-card";
                const tok = document.createElement("div");
                tok.className = "queue-token-circle";
                tok.textContent = "#" + (a.queue_number || a.id);
                const meta = document.createElement("div");
                meta.style.flex = "1";
                const nm = document.createElement("strong");
                nm.textContent = "NOW SERVING: " + (p ? p.name + " (" + p.id + ")" : a.patient_id);
                const sub = document.createElement("div");
                sub.className = "muted";
                sub.textContent = "Dr. " + (d ? d.name : a.doctor_id) + " · " + (a.room_label || "Room 1") + " · Appt #" + a.id;
                meta.appendChild(nm);
                meta.appendChild(sub);

                const acts = document.createElement("div");
                acts.className = "row-inline";
                if (p && p.phone) {
                    const wa = document.createElement("button");
                    wa.type = "button";
                    wa.className = "small-btn cancel";
                    wa.textContent = "💬 WhatsApp Turn";
                    wa.addEventListener("click", function () {
                        const clinicName = getClinicDisplayName();
                        const msg = currentLang === "ar"
                            ? "مرحباً " + p.name + "، حان دورك الآن (رقم #" + (a.queue_number || a.id) + ") مع د. " + (d ? d.name : a.doctor_id) + " في " + (a.room_label || "غرفة الكشف") + " — *" + clinicName + "*."
                            : "Hello " + p.name + ", it is your turn now! Token #" + (a.queue_number || a.id) + " with Dr. " + (d ? d.name : a.doctor_id) + " in " + (a.room_label || "Room 1") + " — *" + clinicName + "*.";
                        openWhatsAppDirect(p.phone, msg);
                    });
                    acts.appendChild(wa);
                }
                const repBtn = document.createElement("button");
                repBtn.type = "button";
                repBtn.className = "small-btn accent-btn";
                repBtn.textContent = "🩺 Report & Finish";
                repBtn.addEventListener("click", function () { openDoctorReport(a); });
                acts.appendChild(repBtn);

                card.appendChild(tok);
                card.appendChild(meta);
                card.appendChild(acts);
                servingBox.appendChild(card);
            });
        }
    }

    const listBody = document.getElementById("q-list-body");
    if (listBody) {
        listBody.innerHTML = "";
        if (todayList.length === 0) {
            const emp = document.createElement("div");
            emp.className = "empty-state";
            emp.textContent = "No appointments scheduled for today (" + todayIso + ").";
            listBody.appendChild(emp);
        } else {
            todayList.forEach(function (a) {
                const p = findById(patients, a.patient_id);
                const d = findById(doctors, a.doctor_id);
                const qs = a.queue_status || "None";
                const row = document.createElement("div");
                row.className = "queue-row-item";

                const left = document.createElement("div");
                left.className = "queue-row-left";
                const tok = document.createElement("span");
                tok.className = "badge " + (qs === "Serving" ? "completed" : (qs === "Waiting" ? "scheduled" : "muted"));
                tok.textContent = a.queue_number ? ("Token #" + a.queue_number) : ("#" + a.id);

                const txt = document.createElement("div");
                const t1 = document.createElement("strong");
                t1.textContent = (p ? p.name + " (" + p.id + ")" : a.patient_id) + " · " + format12Hour(a.appt_time);
                const t2 = document.createElement("div");
                t2.className = "muted";
                t2.style.fontSize = "12px";
                t2.textContent = "Dr. " + (d ? d.name : a.doctor_id) + " · Status: " + (qs === "None" ? "Not Checked In" : qs) + (a.room_label ? (" · " + a.room_label) : "");
                txt.appendChild(t1);
                txt.appendChild(t2);
                left.appendChild(tok);
                left.appendChild(txt);

                const right = document.createElement("div");
                right.className = "row-inline";
                if (qs === "None") {
                    const ciBtn = document.createElement("button");
                    ciBtn.type = "button";
                    ciBtn.className = "small-btn accent-btn";
                    ciBtn.textContent = "✅ Check In";
                    ciBtn.addEventListener("click", function () { checkInAppointmentAction(a.id, ""); });
                    right.appendChild(ciBtn);
                } else if (qs === "Waiting") {
                    const callBtn = document.createElement("button");
                    callBtn.type = "button";
                    callBtn.className = "small-btn accent-btn";
                    callBtn.textContent = "📣 Call Now";
                    callBtn.addEventListener("click", function () { setQueueStatusAction(a.id, "Serving"); });
                    right.appendChild(callBtn);
                } else if (qs === "Serving") {
                    const doneBtn = document.createElement("button");
                    doneBtn.type = "button";
                    doneBtn.className = "small-btn cancel";
                    doneBtn.textContent = "✓ Mark Done";
                    doneBtn.addEventListener("click", function () { setQueueStatusAction(a.id, "Done"); });
                    right.appendChild(doneBtn);
                }
                row.appendChild(left);
                row.appendChild(right);
                listBody.appendChild(row);
            });
        }
    }

    // Follow-Up Recall Radar
    const recallBadge = document.getElementById("recall-count-badge");
    const recallBody = document.getElementById("recall-list-body");
    if (recallBody) {
        const horizon = new Date();
        horizon.setDate(horizon.getDate() + 14);
        const horizonIso = toLocalIsoDate(horizon);

        const dueItems = appointments.filter(function (a) {
            if (!a.followup_date || (a.status || "") === "Cancelled") return false;
            if (filterDocId && filterDocId !== "ALL" && a.doctor_id !== filterDocId) return false;
            if (a.followup_date > horizonIso) return false;
            const hasNewerBooking = appointments.some(function (other) {
                return other.patient_id === a.patient_id
                    && other.id !== a.id
                    && (other.status || "Scheduled") !== "Cancelled"
                    && other.date >= todayIso
                    && other.date > a.date;
            });
            return !hasNewerBooking;
        }).sort(function (a, b) {
            return String(a.followup_date).localeCompare(String(b.followup_date));
        });

        if (recallBadge) recallBadge.textContent = dueItems.length + " due";
        recallBody.innerHTML = "";
        if (dueItems.length === 0) {
            const emp = document.createElement("div");
            emp.className = "empty-state";
            emp.textContent = "No overdue or upcoming follow-ups due in the next 14 days — all patients are up to date!";
            recallBody.appendChild(emp);
        } else {
            dueItems.forEach(function (a) {
                const p = findById(patients, a.patient_id);
                const d = findById(doctors, a.doctor_id);
                const isOverdue = a.followup_date < todayIso;
                const row = document.createElement("div");
                row.className = "queue-row-item";

                const left = document.createElement("div");
                left.className = "queue-row-left";
                const b = document.createElement("span");
                b.className = "badge " + (isOverdue ? "danger" : "scheduled");
                b.textContent = isOverdue ? ("Overdue · " + a.followup_date) : ("Due " + a.followup_date);
                const txt = document.createElement("div");
                const t1 = document.createElement("strong");
                t1.textContent = (p ? p.name + " (" + p.id + ")" : a.patient_id);
                const t2 = document.createElement("div");
                t2.className = "muted";
                t2.style.fontSize = "12px";
                t2.textContent = "Last visit " + a.date + " with Dr. " + (d ? d.name : a.doctor_id) + (a.diagnosis ? (" · " + a.diagnosis) : "");
                txt.appendChild(t1);
                txt.appendChild(t2);
                left.appendChild(b);
                left.appendChild(txt);

                const right = document.createElement("div");
                right.className = "row-inline";
                if (p && p.phone) {
                    const waBtn = document.createElement("button");
                    waBtn.type = "button";
                    waBtn.className = "small-btn accent-btn";
                    waBtn.textContent = "💬 WhatsApp Recall";
                    waBtn.addEventListener("click", function () {
                        const clinicName = getClinicDisplayName();
                        const docName = d ? "Dr. " + d.name : a.doctor_id;
                        const msg = currentLang === "ar"
                            ? "مرحباً " + p.name + "،\nتذكير لطيف من *" + clinicName + "* بموعد المتابعة الموصى به مع " + docName + " بتاريخ " + a.followup_date + ".\nيمكنك حجز موعدك بسهولة من تطبيق العيادة أو الرد علينا هنا!"
                            : "Hello " + p.name + ",\nFriendly follow-up reminder from *" + clinicName + "*! Your recommended follow-up with " + docName + " is due on " + a.followup_date + ".\nBook your slot anytime on our clinic portal or reply here!";
                        openWhatsAppDirect(p.phone, msg);
                    });
                    right.appendChild(waBtn);
                }
                row.appendChild(left);
                row.appendChild(right);
                recallBody.appendChild(row);
            });
        }
    }
}

function renderLobbyTvOverlay() {
    const ov = document.getElementById("tv-queue-overlay");
    if (!ov || ov.hidden) return;
    const todayIso = toLocalIsoDate(new Date());
    const servingWrap = document.getElementById("tv-serving-cards");
    const waitingWrap = document.getElementById("tv-waiting-cards");
    const clockEl = document.getElementById("tv-live-clock");
    if (clockEl) {
        clockEl.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }
    const todayActive = appointments.filter(function (a) {
        return a.date === todayIso && (a.status || "Scheduled") !== "Cancelled";
    });
    const serving = todayActive.filter(function (a) { return a.queue_status === "Serving"; });
    const waiting = todayActive
        .filter(function (a) { return a.queue_status === "Waiting"; })
        .sort(function (a, b) { return Number(a.queue_number || 999) - Number(b.queue_number || 999); });

    if (servingWrap) {
        servingWrap.innerHTML = "";
        if (serving.length === 0) {
            servingWrap.innerHTML = "<div class='tv-now-card'><span class='tv-token-big'>—</span><div><strong>Waiting for Next Call</strong><p>Please check in at reception with your QR code</p></div></div>";
        } else {
            serving.forEach(function (a) {
                const p = findById(patients, a.patient_id);
                const d = findById(doctors, a.doctor_id);
                const card = document.createElement("div");
                card.className = "tv-now-card";
                card.innerHTML = "<span class='tv-token-big'>#" + escapePrintHtml(a.queue_number || a.id) + "</span>"
                    + "<div><strong>" + escapePrintHtml(p ? p.name : a.patient_id) + "</strong>"
                    + "<p>Dr. " + escapePrintHtml(d ? d.name : a.doctor_id) + " · " + escapePrintHtml(a.room_label || "Room 1") + "</p></div>";
                servingWrap.appendChild(card);
            });
        }
    }
    if (waitingWrap) {
        waitingWrap.innerHTML = "";
        if (waiting.length === 0) {
            waitingWrap.innerHTML = "<div class='tv-wait-chip'>No patients currently waiting</div>";
        } else {
            waiting.forEach(function (a) {
                const p = findById(patients, a.patient_id);
                const d = findById(doctors, a.doctor_id);
                const chip = document.createElement("div");
                chip.className = "tv-wait-chip";
                chip.innerHTML = "<span class='tv-wait-tok'>#" + escapePrintHtml(a.queue_number || a.id) + "</span>"
                    + "<span>" + escapePrintHtml(p ? p.name : a.patient_id) + " · Dr. " + escapePrintHtml(d ? d.name : a.doctor_id) + "</span>";
                waitingWrap.appendChild(chip);
            });
        }
    }
}

function openLobbyTvOverlay() {
    const ov = document.getElementById("tv-queue-overlay");
    if (!ov) return;
    ov.hidden = false;
    renderLobbyTvOverlay();
    if (tvClockTimer) clearInterval(tvClockTimer);
    tvClockTimer = setInterval(renderLobbyTvOverlay, 1000);
}

function closeLobbyTvOverlay() {
    const ov = document.getElementById("tv-queue-overlay");
    if (ov) ov.hidden = true;
    if (tvClockTimer) {
        clearInterval(tvClockTimer);
        tvClockTimer = null;
    }
}

async function usePackageSessionAction(pkgId, delta, silent) {
    if (!silent) showError("pkg-error", "");
    const target = patientPackages.find(function (pk) { return String(pk.id) === String(pkgId); });
    if (!target) return;

    if (isDemoMode) {
        const total = Math.max(1, Number(target.total_sessions || 1));
        const nextUsed = Math.max(0, Math.min(total, Number(target.used_sessions || 0) + Number(delta || 1)));
        target.used_sessions = nextUsed;
        target.status = nextUsed >= total ? "Completed" : "Active";
        if (!silent) await loadAll();
        return;
    }

    try {
        const res = await db.rpc("use_package_session", { p_package_id: Number(pkgId), p_delta: Number(delta || 1) });
        if (res && res.error && !silent) {
            showError("pkg-error", res.error.message || "Could not update package sessions.");
            return;
        }
        if (!silent) {
            lastDataHash = "";
            await loadAll();
        }
    } catch (err) {
        if (!silent) showError("pkg-error", (err && err.message) || "Package update failed.");
    }
}

function renderPackagesSection() {
    const grid = document.getElementById("pkg-cards-grid");
    if (!grid) return;
    const viewRole = activeViewRole || (currentProfile ? currentProfile.role : "admin");
    const canEdit = viewRole === "doctor" || canCurrentAdminEdit();
    const addBtn = document.getElementById("open-add-package-btn");
    if (addBtn) addBtn.hidden = !canEdit;

    const list = patientPackages.filter(function (pk) {
        const st = pk.status || "Active";
        if (pkgFilter === "Active" && st !== "Active") return false;
        if (pkgFilter === "Completed" && st !== "Completed") return false;
        if (viewRole === "doctor" && myDoctor && pk.doctor_id && pk.doctor_id !== myDoctor.id) return false;
        return true;
    });

    grid.innerHTML = "";
    if (list.length === 0) {
        const emp = document.createElement("div");
        emp.className = "empty-state";
        emp.textContent = "No " + (pkgFilter === "All" ? "" : pkgFilter.toLowerCase() + " ") + "multi-session packages yet. Click + Assign Package to create one.";
        grid.appendChild(emp);
        return;
    }

    list.forEach(function (pk) {
        const p = findById(patients, pk.patient_id);
        const d = pk.doctor_id ? findById(doctors, pk.doctor_id) : null;
        const total = Math.max(1, Number(pk.total_sessions || 1));
        const used = Math.max(0, Math.min(total, Number(pk.used_sessions || 0)));
        const rem = Math.max(0, total - used);
        const pct = Math.round((used / total) * 100);

        const card = document.createElement("div");
        card.className = "pkg-card";

        const head = document.createElement("div");
        head.className = "pkg-head";
        const title = document.createElement("strong");
        title.textContent = pk.title;
        const badge = document.createElement("span");
        badge.className = "badge " + (rem === 0 ? "completed" : "scheduled");
        badge.textContent = rem === 0 ? "Completed" : (rem + " left");
        head.appendChild(title);
        head.appendChild(badge);

        const sub = document.createElement("div");
        sub.className = "muted";
        sub.style.fontSize = "12.5px";
        sub.textContent = (p ? p.name + " (" + p.id + ")" : pk.patient_id)
            + (d ? " · Dr. " + d.name : "")
            + (Number(pk.price || 0) > 0 ? " · " + formatFee(pk.price) : "");

        const track = document.createElement("div");
        track.className = "pkg-progress-track";
        const fill = document.createElement("div");
        fill.className = "pkg-progress-fill";
        fill.style.width = pct + "%";
        track.appendChild(fill);

        const stat = document.createElement("div");
        stat.className = "pkg-meta-line";
        stat.textContent = used + " / " + total + " sessions used (" + pct + "%)" + (pk.notes ? " · " + pk.notes : "");

        card.appendChild(head);
        card.appendChild(sub);
        card.appendChild(track);
        card.appendChild(stat);

        if (canEdit) {
            const actions = document.createElement("div");
            actions.className = "row-inline";
            const useBtn = document.createElement("button");
            useBtn.type = "button";
            useBtn.className = "small-btn accent-btn";
            useBtn.textContent = "−1 Use Session";
            useBtn.disabled = rem === 0;
            useBtn.addEventListener("click", function () { usePackageSessionAction(pk.id, 1, false); });

            const undoBtn = document.createElement("button");
            undoBtn.type = "button";
            undoBtn.className = "small-btn cancel";
            undoBtn.textContent = "+1 Undo";
            undoBtn.disabled = used === 0;
            undoBtn.addEventListener("click", function () { usePackageSessionAction(pk.id, -1, false); });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "small-btn danger-btn";
            delBtn.textContent = "Delete";
            delBtn.addEventListener("click", async function () {
                if (!confirm("Delete package '" + pk.title + "'?")) return;
                const res = await dbMutate("patient_packages", "delete", null, "id", pk.id);
                if (res.error) return showError("pkg-error", res.error.message);
                lastDataHash = "";
                await loadAll();
            });

            actions.appendChild(useBtn);
            actions.appendChild(undoBtn);
            actions.appendChild(delBtn);
            card.appendChild(actions);
        }

        grid.appendChild(card);
    });
}

function seedDemoClinicData() {
    const today = new Date();
    const todayIso = toLocalIsoDate(today);
    const dMinus = function (days) {
        const x = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days);
        return toLocalIsoDate(x);
    };
    const dPlus = function (days) {
        const x = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
        return toLocalIsoDate(x);
    };

    locations = [
        { id: 1, name: "Maadi Flagship Clinic", address: "Road 9, Maadi, Cairo", latitude: 29.9602, longitude: 31.2569 },
        { id: 2, name: "New Cairo Medical Center", address: "South 90th Street, 5th Settlement, Cairo", latitude: 30.0169, longitude: 31.4316 }
    ];

    doctors = [
        { id: "D1", name: "Karim El-Sayed", specialty: "Orthopedics & Sports Rehab", age: 36, consultation_fee: 500, auth_user_id: "demo-doc-1" },
        { id: "D2", name: "Laila Hassan", specialty: "Physiotherapy & Spine Care", age: 32, consultation_fee: 400, auth_user_id: "demo-doc-2" },
        { id: "D3", name: "Tarek Nabil", specialty: "Cardiology & Internal Medicine", age: 41, consultation_fee: 600, auth_user_id: "demo-doc-3" }
    ];

    patients = [
        { id: "P1", name: "Ahmed Farhan", phone: "01012345678", age: 24, weight: 81.8, height: 179, blood_type: "O+", allergies: "Penicillin (Mild rash)", emergency_contact: "Mostafa Farhan · 01098765432", auth_user_id: "demo-pat-1" },
        { id: "P2", name: "Sara Mansour", phone: "01123456789", age: 29, weight: 64, height: 166, blood_type: "A+", allergies: "None", emergency_contact: "Heba Mansour · 01111223344", auth_user_id: "demo-pat-2" },
        { id: "P3", name: "Omar Khaled", phone: "01234567890", age: 35, weight: 88, height: 181, blood_type: "B+", allergies: "Aspirin", emergency_contact: "Youssef Khaled · 01200998877", auth_user_id: "demo-pat-3" },
        { id: "P4", name: "Nadia Youssef", phone: "01555667788", age: 42, weight: 71, height: 164, blood_type: "AB-", allergies: "Latex", emergency_contact: "Tamer Youssef · 01544332211", auth_user_id: "demo-pat-4" }
    ];

    availability = [];
    let avId = 1;
    [0, 1, 2, 3, 4, 6].forEach(function (dow) {
        availability.push({ id: avId++, doctor_id: "D1", location_id: 1, day_of_week: dow, start_time: "10:00", end_time: "18:00", slot_minutes: 30 });
        availability.push({ id: avId++, doctor_id: "D2", location_id: 1, day_of_week: dow, start_time: "11:00", end_time: "19:00", slot_minutes: 30 });
        availability.push({ id: avId++, doctor_id: "D3", location_id: 2, day_of_week: dow, start_time: "12:00", end_time: "20:00", slot_minutes: 30 });
    });

    appointments = [
        {
            id: 101, patient_id: "P2", doctor_id: "D1", location_id: 1, date: todayIso, appt_time: "11:00",
            reason: "Follow-up Visit", status: "Scheduled", queue_number: 1, queue_status: "Serving", room_label: "Room 1",
            payment_method: "InstaPay", payment_plan: "Full", amount: 500, paid_amount: 500, payment_status: "Paid", payment_ref: "IPA-904812"
        },
        {
            id: 102, patient_id: "P1", doctor_id: "D1", location_id: 1, date: todayIso, appt_time: "11:30",
            reason: "Knee Rehab Session #7", status: "Scheduled", queue_number: 2, queue_status: "Waiting", room_label: "Room 1",
            payment_method: "Visa", payment_plan: "Deposit", amount: 500, paid_amount: 125, payment_status: "Deposit Paid", payment_ref: "VISA-4242"
        },
        {
            id: 103, patient_id: "P3", doctor_id: "D1", location_id: 1, date: todayIso, appt_time: "12:00",
            reason: "New Symptoms / Consultation", status: "Scheduled", queue_number: 3, queue_status: "Waiting", room_label: "Room 1",
            payment_method: "Vodafone Cash", payment_plan: "Full", amount: 500, paid_amount: 500, payment_status: "Paid", payment_ref: "VF-774120"
        },
        {
            id: 104, patient_id: "P4", doctor_id: "D2", location_id: 1, date: todayIso, appt_time: "13:00",
            reason: "General Checkup", status: "Scheduled", queue_number: null, queue_status: "None", room_label: "",
            payment_method: "Cash", payment_plan: "Full", amount: 400, paid_amount: 0, payment_status: "Unpaid", payment_ref: ""
        },
        {
            id: 99, patient_id: "P1", doctor_id: "D1", location_id: 1, date: dMinus(14), appt_time: "15:00",
            reason: "Post-Injury Assessment", status: "Completed", queue_number: 4, queue_status: "Done", room_label: "Room 1",
            diagnosis: "Mild Right Knee Patellar Tendinitis (Stage 1)",
            prescription: "10-Session Physiotherapy & Eccentric Quad Strengthening · Ice 15 min post-session",
            report: "Range of motion improved to 135°. Continue rehab bundle twice weekly and track pain score.",
            followup_date: dPlus(3),
            payment_method: "InstaPay", payment_plan: "Full", amount: 500, paid_amount: 500, payment_status: "Paid", payment_ref: "IPA-881203"
        },
        {
            id: 98, patient_id: "P3", doctor_id: "D3", location_id: 2, date: dMinus(28), appt_time: "16:30",
            reason: "Lab / Test Results", status: "Completed", queue_number: 2, queue_status: "Done", room_label: "Room 3",
            diagnosis: "Borderline Hypertension (134/86 mmHg)",
            prescription: "Low-sodium DASH nutrition plan + 30 min daily brisk walk + 2-week BP log",
            report: "ECG normal sinus rhythm. Re-check lipid profile and blood pressure on follow-up.",
            followup_date: dMinus(2),
            payment_method: "Visa", payment_plan: "Full", amount: 600, paid_amount: 600, payment_status: "Paid", payment_ref: "VISA-8811"
        },
        {
            id: 97, patient_id: "P2", doctor_id: "D2", location_id: 1, date: dMinus(45), appt_time: "14:00",
            reason: "Lower Back Mobility", status: "Completed", queue_number: 1, queue_status: "Done", room_label: "Room 2",
            diagnosis: "Lumbar Muscle Strain — Resolved",
            prescription: "Core stability home routine 10 min/day",
            report: "Full pain-free flexion restored.",
            followup_date: null,
            payment_method: "Fawry", payment_plan: "Full", amount: 400, paid_amount: 400, payment_status: "Paid", payment_ref: "FWR-33219"
        }
    ];

    patientPackages = [
        { id: 1, patient_id: "P1", doctor_id: "D1", title: "10-Session Knee Rehab Bundle", total_sessions: 10, used_sessions: 6, price: 3800, status: "Active", notes: "Includes laser therapy & mobility drills" },
        { id: 2, patient_id: "P2", doctor_id: "D2", title: "6-Session Spine Decompression", total_sessions: 6, used_sessions: 2, price: 2100, status: "Active", notes: "Twice weekly" },
        { id: 3, patient_id: "P4", doctor_id: "D2", title: "5-Session Post-Op Care", total_sessions: 5, used_sessions: 5, price: 1800, status: "Completed", notes: "Completed with full recovery" }
    ];

    patientProgressLogs = [
        { id: 1, patient_id: "P1", recorded_date: dMinus(42), weight: 84.6, bmi: 26.4, pain_score: 7, blood_pressure: "124/80", notes: "Initial assessment" },
        { id: 2, patient_id: "P1", recorded_date: dMinus(30), weight: 83.8, bmi: 26.2, pain_score: 6, blood_pressure: "122/79", notes: "Started rehab bundle" },
        { id: 3, patient_id: "P1", recorded_date: dMinus(21), weight: 83.0, bmi: 25.9, pain_score: 4, blood_pressure: "120/78", notes: "Stairs much easier" },
        { id: 4, patient_id: "P1", recorded_date: dMinus(10), weight: 82.3, bmi: 25.7, pain_score: 3, blood_pressure: "118/76", notes: "Light jogging resumed" },
        { id: 5, patient_id: "P1", recorded_date: dMinus(2), weight: 81.8, bmi: 25.5, pain_score: 2, blood_pressure: "118/75", notes: "Almost pain-free!" },
        { id: 6, patient_id: "P3", recorded_date: dMinus(28), weight: 90.2, bmi: 27.5, pain_score: 5, blood_pressure: "134/86", notes: "Baseline cardio check" },
        { id: 7, patient_id: "P3", recorded_date: dMinus(7), weight: 88.0, bmi: 26.9, pain_score: 2, blood_pressure: "124/80", notes: "Responding great to diet" }
    ];

    csContacts = [
        { id: 1, label: "Main Clinic Reception", phone: "+20 100 555 0192", notes: "Sat–Thu · 9:00 AM – 10:00 PM" },
        { id: 2, label: "WhatsApp Appointment Concierge", phone: "+20 111 444 0821", notes: "Instant booking & rehab inquiries" }
    ];

    notifications = [
        { id: 1, title: "Live Queue Active · Token #1 Serving", body: "Maadi Flagship Clinic waiting room is running on schedule.", is_read: false, created_at: new Date().toISOString() },
        { id: 2, title: "Follow-Up Recall Ready", body: "2 patients have follow-up dates due in the next 14 days.", is_read: false, created_at: new Date().toISOString() }
    ];
}

function updateDemoBannerUI(role) {
    const banner = document.getElementById("demo-banner");
    const txt = document.getElementById("demo-banner-role-text");
    if (!banner) return;
    banner.hidden = !isDemoMode;
    if (txt) {
        const rName = role === "patient" ? "Patient (Ahmed Farhan)" : (role === "doctor" ? "Doctor (Dr. Karim El-Sayed)" : "Primary Admin");
        txt.textContent = "Interactive Demo Mode · Viewing as " + rName + " (in-memory sandbox)";
    }
    ["patient", "doctor", "admin"].forEach(function (r) {
        const b = document.getElementById("demo-switch-" + r);
        if (b) b.classList.toggle("active", role === r);
    });
}

async function startDemoMode(role) {
    const chosen = (role === "doctor" || role === "admin") ? role : "patient";
    if (!isDemoMode) {
        stopLiveSync();
        stopPendingApprovalWatch();
        seedDemoClinicData();
        isDemoMode = true;
    }
    activeViewRole = chosen;
    actingAsId = null;
    if (chosen === "patient") {
        currentUser = { id: "demo-pat-1", email: "ahmed.demo@healthhub.app" };
        currentProfile = { user_id: "demo-pat-1", full_name: "Ahmed Farhan", role: "patient", approval_status: "approved", is_primary_admin: false, avatar_url: "" };
        myPatient = patients[0];
        myDoctor = null;
    } else if (chosen === "doctor") {
        currentUser = { id: "demo-doc-1", email: "dr.karim.demo@healthhub.app" };
        currentProfile = { user_id: "demo-doc-1", full_name: "Dr. Karim El-Sayed", role: "doctor", approval_status: "approved", is_primary_admin: false, avatar_url: "" };
        myDoctor = doctors[0];
        myPatient = null;
    } else {
        currentUser = { id: "demo-admin-1", email: "admin.demo@healthhub.app" };
        currentProfile = { user_id: "demo-admin-1", full_name: "Clinic Director (Demo)", role: "admin", approval_status: "approved", is_primary_admin: true, can_edit: true, avatar_url: "" };
        myPatient = null;
        myDoctor = null;
    }

    setHidden("auth-header", true);
    setHidden("auth-section", true);
    setHidden("setup-section", true);
    setHidden("pending-section", true);
    setHidden("app-shell", false);
    setHidden("app-nav", false);
    setHidden("app-main", false);
    updateDemoBannerUI(chosen);
    updateProfileButton();
    applyPortalView();
    applyLanguage(false);
    await loadAll(false);
}

function exitDemoMode() {
    isDemoMode = false;
    closeLobbyTvOverlay();
    setHidden("demo-banner", true);
    handleSession(null);
}

(function wireNextGenClinicOsEvents() {
    // 1. Instant Demo Launch & Switcher
    const dPat = document.getElementById("demo-start-patient");
    const dDoc = document.getElementById("demo-start-doctor");
    const dAdm = document.getElementById("demo-start-admin");
    if (dPat) dPat.addEventListener("click", function () { startDemoMode("patient"); });
    if (dDoc) dDoc.addEventListener("click", function () { startDemoMode("doctor"); });
    if (dAdm) dAdm.addEventListener("click", function () { startDemoMode("admin"); });

    const sPat = document.getElementById("demo-switch-patient");
    const sDoc = document.getElementById("demo-switch-doctor");
    const sAdm = document.getElementById("demo-switch-admin");
    const sExit = document.getElementById("demo-exit-btn");
    if (sPat) sPat.addEventListener("click", function () { startDemoMode("patient"); });
    if (sDoc) sDoc.addEventListener("click", function () { startDemoMode("doctor"); });
    if (sAdm) sAdm.addEventListener("click", function () { startDemoMode("admin"); });
    if (sExit) sExit.addEventListener("click", exitDemoMode);

    // 2. 3D Digital Patient Member Card Modal
    const openMcBtn = document.getElementById("open-member-card-btn");
    const closeMcBtn = document.getElementById("mc-close");
    if (openMcBtn) openMcBtn.addEventListener("click", openMemberCardModal);
    if (closeMcBtn) closeMcBtn.addEventListener("click", function () { setHidden("member-card-modal", true); });

    const mcForm = document.getElementById("mc-med-form");
    if (mcForm) {
        mcForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            if (!myPatient) return;
            showError("mc-error", "");
            showInfo("mc-info", "");
            const blood = document.getElementById("mc-blood-input").value.trim();
            const emerg = document.getElementById("mc-emergency-input").value.trim();
            const allerg = document.getElementById("mc-allergies-input").value.trim();

            if (isDemoMode) {
                myPatient.blood_type = blood;
                myPatient.emergency_contact = emerg;
                myPatient.allergies = allerg;
                openMemberCardModal();
                showInfo("mc-info", "3D Health Card updated!");
                return;
            }

            try {
                const res = await db.rpc("update_my_medical_card", {
                    p_blood_type: blood,
                    p_allergies: allerg,
                    p_emergency_contact: emerg
                });
                if (res && res.error) {
                    showError("mc-error", res.error.message || "Could not save medical card info.");
                    return;
                }
                myPatient.blood_type = blood;
                myPatient.emergency_contact = emerg;
                myPatient.allergies = allerg;
                openMemberCardModal();
                showInfo("mc-info", "3D Health Card saved to your profile!");
                lastDataHash = "";
                await loadAll(true);
            } catch (err) {
                showError("mc-error", (err && err.message) || "Save failed.");
            }
        });
    }

    // 3. Health Progress Check-In Modal
    const openPgBtn = document.getElementById("open-progress-modal-btn");
    const closePgBtn = document.getElementById("pg-close");
    const cancelPgBtn = document.getElementById("pg-cancel");
    if (openPgBtn) {
        openPgBtn.addEventListener("click", function () {
            if (!myPatient) return;
            document.getElementById("pg-patient-id").value = myPatient.id;
            document.getElementById("pg-date").value = toLocalIsoDate(new Date());
            document.getElementById("pg-weight").value = myPatient.weight || "";
            document.getElementById("pg-pain").value = "";
            document.getElementById("pg-bp").value = "";
            document.getElementById("pg-notes").value = "";
            showError("pg-error", "");
            setHidden("progress-modal", false);
        });
    }
    if (closePgBtn) closePgBtn.addEventListener("click", function () { setHidden("progress-modal", true); });
    if (cancelPgBtn) cancelPgBtn.addEventListener("click", function () { setHidden("progress-modal", true); });

    const pgForm = document.getElementById("progress-form");
    if (pgForm) {
        pgForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const pid = document.getElementById("pg-patient-id").value || (myPatient ? myPatient.id : "");
            const recDate = document.getElementById("pg-date").value || toLocalIsoDate(new Date());
            const wRaw = document.getElementById("pg-weight").value.trim();
            const pRaw = document.getElementById("pg-pain").value.trim();
            const bp = document.getElementById("pg-bp").value.trim();
            const notes = document.getElementById("pg-notes").value.trim();
            if (!pid) return showError("pg-error", "No patient selected.");
            if (!wRaw && !pRaw && !bp && !notes) {
                return showError("pg-error", "Please enter at least one measurement (weight, pain score, BP, or note).");
            }
            const pat = findById(patients, pid);
            const wVal = wRaw !== "" ? Number(wRaw) : null;
            const painVal = pRaw !== "" ? Math.max(0, Math.min(10, parseInt(pRaw, 10))) : null;
            let calcBmi = null;
            if (wVal && pat && pat.height) {
                const hM = heightToMeters(pat.height);
                if (hM > 0) calcBmi = Number((wVal / (hM * hM)).toFixed(1));
            }
            const payload = {
                patient_id: pid,
                recorded_date: recDate,
                weight: wVal,
                bmi: calcBmi,
                pain_score: painVal,
                blood_pressure: bp,
                notes: notes
            };
            const res = await dbMutate("patient_progress_logs", "insert", payload);
            if (res.error) return showError("pg-error", res.error.message || "Could not save check-in.");
            setHidden("progress-modal", true);
            lastDataHash = "";
            await loadAll();
        });
    }

    // 4. Live Queue & Lobby TV Mode controls
    const qDocFilter = document.getElementById("q-doctor-filter");
    if (qDocFilter) qDocFilter.addEventListener("change", renderQueueAndRecall);
    const callNextBtn = document.getElementById("q-call-next-btn");
    if (callNextBtn) callNextBtn.addEventListener("click", callNextPatientAction);

    const quickBtn = document.getElementById("q-quick-checkin-btn");
    const quickInp = document.getElementById("q-quick-checkin");
    function handleQuickCheckin() {
        if (!quickInp) return;
        const raw = quickInp.value.trim();
        if (!raw) return;
        const room = (document.getElementById("q-room-input") && document.getElementById("q-room-input").value.trim()) || "";
        const todayIso = toLocalIsoDate(new Date());
        const upper = raw.toUpperCase();
        let matched = null;

        if (upper.startsWith("HEALTHHUB:APPT:")) {
            const aid = upper.slice("HEALTHHUB:APPT:".length).trim();
            matched = appointments.find(function (a) { return String(a.id) === aid; });
        } else if (upper.startsWith("HEALTHHUB:PATIENT:")) {
            const pid = upper.slice("HEALTHHUB:PATIENT:".length).trim();
            matched = appointments.find(function (a) { return String(a.patient_id).toUpperCase() === pid && a.date === todayIso && (a.status || "Scheduled") !== "Cancelled"; });
        } else {
            const cleanNum = raw.split("#").join("").trim();
            matched = appointments.find(function (a) { return String(a.id) === cleanNum; })
                || appointments.find(function (a) { return String(a.patient_id).toUpperCase() === upper && a.date === todayIso && (a.status || "Scheduled") !== "Cancelled"; });
        }

        if (!matched) {
            showError("q-error", "No matching appointment found for '" + raw + "'. Try an Appointment # or Patient ID (e.g. P4) scheduled today.");
            return;
        }
        quickInp.value = "";
        checkInAppointmentAction(matched.id, room);
    }
    if (quickBtn) quickBtn.addEventListener("click", handleQuickCheckin);
    if (quickInp) {
        quickInp.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                handleQuickCheckin();
            }
        });
    }

    const openTvBtn = document.getElementById("open-tv-mode-btn");
    const exitTvBtn = document.getElementById("tv-exit-btn");
    if (openTvBtn) openTvBtn.addEventListener("click", openLobbyTvOverlay);
    if (exitTvBtn) exitTvBtn.addEventListener("click", closeLobbyTvOverlay);
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            const ov = document.getElementById("tv-queue-overlay");
            if (ov && !ov.hidden) closeLobbyTvOverlay();
        }
    });

    // 5. Multi-Session Packages Filter & Modal
    const pkgFilters = document.getElementById("pkg-filters");
    if (pkgFilters) {
        pkgFilters.querySelectorAll("button").forEach(function (btn) {
            btn.addEventListener("click", function () {
                pkgFilter = btn.dataset.pkgFilter || "Active";
                pkgFilters.querySelectorAll("button").forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                renderPackagesSection();
            });
        });
    }

    const openPkgBtn = document.getElementById("open-add-package-btn");
    const closePkgBtn = document.getElementById("pkg-close");
    const cancelPkgBtn = document.getElementById("pkg-cancel");
    if (openPkgBtn) {
        openPkgBtn.addEventListener("click", function () {
            const pSel = document.getElementById("pkg-patient");
            const dSel = document.getElementById("pkg-doctor");
            pSel.innerHTML = "";
            patients.forEach(function (p) {
                pSel.add(new Option(p.name + " (" + p.id + ")", p.id));
            });
            dSel.innerHTML = "";
            dSel.add(new Option("Any Clinic Doctor", ""));
            doctors.forEach(function (d) {
                dSel.add(new Option("Dr. " + d.name + " — " + d.specialty, d.id));
            });
            if (activeViewRole === "doctor" && myDoctor) dSel.value = myDoctor.id;
            document.getElementById("pkg-title").value = "";
            document.getElementById("pkg-total").value = "10";
            document.getElementById("pkg-price").value = "0";
            document.getElementById("pkg-notes").value = "";
            showError("pkg-form-error", "");
            setHidden("package-modal", false);
        });
    }
    if (closePkgBtn) closePkgBtn.addEventListener("click", function () { setHidden("package-modal", true); });
    if (cancelPkgBtn) cancelPkgBtn.addEventListener("click", function () { setHidden("package-modal", true); });

    const pkgForm = document.getElementById("package-form");
    if (pkgForm) {
        pkgForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const pid = document.getElementById("pkg-patient").value;
            const did = document.getElementById("pkg-doctor").value || null;
            const title = document.getElementById("pkg-title").value.trim();
            const total = parseInt(document.getElementById("pkg-total").value, 10);
            const price = Number(document.getElementById("pkg-price").value || 0);
            const notes = document.getElementById("pkg-notes").value.trim();
            if (!pid || !title || isNaN(total) || total < 1) {
                return showError("pkg-form-error", "Please select a patient, package name, and at least 1 session.");
            }
            const res = await dbMutate("patient_packages", "insert", {
                patient_id: pid,
                doctor_id: did,
                title: title,
                total_sessions: total,
                used_sessions: 0,
                price: isNaN(price) ? 0 : price,
                status: "Active",
                notes: notes
            });
            if (res.error) return showError("pkg-form-error", res.error.message || "Could not create package.");
            setHidden("package-modal", true);
            lastDataHash = "";
            await loadAll();
        });
    }
})();

/* ---------------- INTERACTIVE 3D TILT, SPATIAL PARALLAX & RIPPLES (v48) ---------------- */

(function init3DMotionEngine() {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // 3D Auth form flip transition when toggling Login <-> Create Account
    function animateAuthForm(formId) {
        const form = document.getElementById(formId);
        if (!form || prefersReduced) return;
        form.classList.remove("auth-flip-3d");
        void form.offsetWidth;
        form.classList.add("auth-flip-3d");
    }
    const tabSu = document.getElementById("tab-signup");
    const tabLi = document.getElementById("tab-login");
    if (tabSu) tabSu.addEventListener("click", function () { animateAuthForm("signup-form"); });
    if (tabLi) tabLi.addEventListener("click", function () { animateAuthForm("login-form"); });

    if (prefersReduced) return;

    // Tactile 3D click ripple on buttons (works on BOTH Desktop & Mobile!)
    document.addEventListener("pointerdown", function (ev) {
        const btn = ev.target && ev.target.closest
            ? ev.target.closest("button.accent-btn, form button[type='submit'], .oauth-btn, .auth-switch-btn, .slot-btn, .time-btn")
            : null;
        if (!btn || btn.disabled) return;
        const rect = btn.getBoundingClientRect();
        const rip = document.createElement("span");
        rip.className = "ripple-3d";
        rip.style.left = (ev.clientX - rect.left) + "px";
        rip.style.top = (ev.clientY - rect.top) + "px";
        btn.appendChild(rip);
        setTimeout(function () { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 580);
    }, { passive: true });

    if (!isFinePointer) return;

    const TILT_SELECTOR = ".auth-card, .report-stat, .hero-card, .dash-card, .pay-method-tile, .pay-plan-btn, .doctor-preview-card, .analytics-card, .cs-card, .spotlight-box, .member-id-card-3d, .pkg-card, .queue-serving-card";
    let activeCard = null;
    let rafId = 0;
    let lastEvent = null;

    function isInputFocusedInside(card) {
        if (!card) return false;
        const ae = document.activeElement;
        if (!ae || !card.contains(ae)) return false;
        const tag = (ae.tagName || "").toUpperCase();
        return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    }

    function clearTilt(card) {
        if (!card) return;
        card.classList.remove("tilt-3d-active");
        card.style.transform = "";
        card.style.removeProperty("--mx");
        card.style.removeProperty("--my");
        card.style.removeProperty("--sx");
        card.style.removeProperty("--sy");
    }

    function applyTiltFrame() {
        rafId = 0;
        if (!lastEvent) return;

        // Spatial 3D background depth parallax following cursor
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        const bgX = (((lastEvent.clientX / vw) - 0.5) * -36).toFixed(1);
        const bgY = (((lastEvent.clientY / vh) - 0.5) * -28).toFixed(1);
        document.documentElement.style.setProperty("--bg-x", bgX + "px");
        document.documentElement.style.setProperty("--bg-y", bgY + "px");

        if (!activeCard) return;
        if (isInputFocusedInside(activeCard)) {
            clearTilt(activeCard);
            return;
        }
        const rect = activeCard.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 30) return;

        const x = Math.max(0, Math.min(rect.width, lastEvent.clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, lastEvent.clientY - rect.top));
        const px = (x / rect.width) - 0.5;
        const py = (y / rect.height) - 0.5;

        // Noticeable, weighty 3D perspective angle + dynamic directional shadow
        const isAuth = activeCard.classList.contains("auth-card");
        const maxDeg = isAuth ? 6.5 : (rect.width > 420 ? 7.5 : 13.5);
        const rotY = (px * maxDeg * 2).toFixed(2);
        const rotX = (-py * maxDeg * 2).toFixed(2);
        const lift = isAuth ? 6 : (rect.width > 420 ? 8 : 11);
        const shadowX = (-px * 24).toFixed(1);
        const shadowY = (-py * 16).toFixed(1);

        activeCard.classList.add("tilt-3d-active");
        activeCard.style.setProperty("--mx", Math.round((x / rect.width) * 100) + "%");
        activeCard.style.setProperty("--my", Math.round((y / rect.height) * 100) + "%");
        activeCard.style.setProperty("--sx", shadowX + "px");
        activeCard.style.setProperty("--sy", shadowY + "px");
        activeCard.style.transform = "perspective(850px) rotateX(" + rotX + "deg) rotateY(" + rotY + "deg) translate3d(0, -" + lift + "px, 18px) scale(1.015)";
    }

    document.addEventListener("pointermove", function (ev) {
        let target = ev.target && ev.target.closest ? ev.target.closest(TILT_SELECTOR) : null;
        if (target && !target.classList.contains("auth-card") && target.querySelector("form")) {
            target = null;
        }
        if (target !== activeCard) {
            clearTilt(activeCard);
            activeCard = target;
        }
        lastEvent = ev;
        if (!rafId) rafId = window.requestAnimationFrame(applyTiltFrame);
    }, { passive: true });

    document.addEventListener("focusin", function () {
        if (activeCard && isInputFocusedInside(activeCard)) {
            clearTilt(activeCard);
        }
    });

    document.addEventListener("pointerleave", function () {
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
        clearTilt(activeCard);
        activeCard = null;
        lastEvent = null;
    });

    window.addEventListener("scroll", function () {
        if (activeCard) {
            clearTilt(activeCard);
            activeCard = null;
        }
    }, { passive: true });
})();

/* ---------------- STARTUP ---------------- */

applyTheme();
applyLanguage(false);
updateOfflineBanner(false);
loadPublicClinicBranding();

db.auth.onAuthStateChange(function (event, session) {
    if (event === "PASSWORD_RECOVERY") {
        showError("rp-pass-error", "");
        showInfo("rp-pass-info", "");
        setHidden("reset-password-modal", false);
    }
    if (!session && !navigator.onLine) {
        const snap = loadOfflineSnapshot(null);
        if (snap && snap.user) {
            loadUserPortal(snap.user);
            return;
        }
    }
    handleSession(session);
});

db.auth.getSession().then(function (res) {
    if (res && res.data && res.data.session) {
        handleSession(res.data.session);
    } else if (!navigator.onLine) {
        const snap = loadOfflineSnapshot(null);
        if (snap && snap.user) {
            loadUserPortal(snap.user);
            return;
        }
        handleSession(null);
    } else {
        handleSession(null);
    }
}).catch(function () {
    const snap = loadOfflineSnapshot(null);
    if (snap && snap.user) {
        loadUserPortal(snap.user);
    } else {
        handleSession(null);
    }
});
