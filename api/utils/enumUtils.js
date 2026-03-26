const actionType = Object.freeze({
  list: "LIST",
  view: "VIEW",
  edit: "UPDATE",
  add: "ADD",
  delete: "DELETE",
  statusChange: "ACTIVE/DEACTIVE",
});

const moduleType = Object.freeze({
  dashboard: "DASHBOARD",
  organization: "ORGANIZATION",
  admin: "ADMIN",
  clinic: "CLINIC",
  doctor: "DOCTOR",
  complaint: "COMPLAINT",
  diagnosis: "DIAGNOSIS",
  medication: "MEDICATION",
  patient: "PATIENT",
  userRole: "USER_ROLE",
  vitals: "VITALS",
  treatment: "TREATMENT",
  orgClinicDoctors: "ORG_CLINIC_DOCTORS",
  orgClinicDrTreatments: "ORG_CLINIC_DOCTORS_TREATMENTS",
  appointment: "APPOINTMENT",
  visit: "VISIT",
  guidelines: "GUIDELINES",
  investigation: "INVESTIGATION",
  followup: "FOLLOWUP",
  reports: "REPORTS",
});

//token types
const tokenEnum = Object.freeze({ login: "LOGIN", otpverify: "OTP_VERIFY" });

//file types
const allFileEnum = Object.freeze({
  image: "IMAGE",
  document: "DOCUMENT",
  video: "VIDEO",
});

//user types
const userEnum = Object.freeze({
  admin: "ADMIN",
  superAdmin: "SUPER_ADMIN",
});

const genderType = Object.freeze({
  male: "MALE",
  female: "FEMALE",
  other: "OTHER",
  all: "ALL",
  blank: "",
});

const visitType = Object.freeze({
  new: "NEW",
  followUp: "FOLLOW_UP",
  emergency: "EMERGENCY",
  walkIn: "WALK_IN",
  procedure: "PROCEDURE",
  blank: "",
});

const visitStatus = Object.freeze({
  inProgress: "IN_PROGRESS",
  completed: "COMPLETED",
  cancelled: "CANCELLED",
});

const prescriptionStatus = Object.freeze({
  draft: "DRAFT",
  issued: "ISSUED",
  cancelled: "CANCELLED",
});

const dayOfWeek = Object.freeze({
  monday: "MONDAY",
  tuesday: "TUESDAY",
  wednesday: "WEDNESDAY",
  thursday: "THURSDAY",
  friday: "FRIDAY",
  saturday: "SATURDAY",
  sunday: "SUNDAY",
});

const bloodGroupType = Object.freeze({
  aPositive: "A+",
  aNegative: "A-",
  bPositive: "B+",
  bNegative: "B-",
  abPositive: "AB+",
  abNegative: "AB-",
  oPositive: "O+",
  oNegative: "O-",
  blank: "",
});

const dosageFormType = Object.freeze({
  tablet: "TABLET",
  capsule: "CAPSULE",
  syrup: "SYRUP",
  injection: "INJECTION",
  ointment: "OINTMENT",
  drops: "DROPS",
  inhaler: "INHALER",
  blank: "",
});

const medicationRoute = Object.freeze({
  oral: "ORAL",
  iv: "IV",
  im: "IM",
  subcutaneous: "SUBCUTANEOUS",
  topical: "TOPICAL",
});

const diagnosisCategory = Object.freeze({
  acute: "ACUTE",
  chronic: "CHRONIC",
  infectious: "INFECTIOUS",
  congenital: "CONGENITAL",
  injury: "INJURY",
  mental: "MENTAL",
  blank: "",
});

const bodySystemType = Object.freeze({
  general: "GENERAL",
  cardiovascular: "CARDIOVASCULAR",
  respiratory: "RESPIRATORY",
  gastrointestinal: "GASTROINTESTINAL",
  neurological: "NEUROLOGICAL",
  musculoskeletal: "MUSCULOSKELETAL",
  dermatology: "DERMATOLOGY",
  ent: "ENT",
  genitourinary: "GENITOURINARY",
  hematological: "HEMATOLOGICAL",
  endocrine: "ENDOCRINE",
  psychiatric: "PSYCHIATRIC",
  infectious: "INFECTIOUS",
  gynecological: "GYNECOLOGICAL",
  pediatric: "PEDIATRIC",
  dental: "DENTAL",
  ophthalmology: "OPHTHALMOLOGY",
  audiology: "AUDILOGY",
  cosmetic: "COSMETIC",
});

const appointmentStatus = Object.freeze({
  booked: "BOOKED",
  arrived: "ARRIVED",
  completed: "COMPLETED",
  cancelled: "CANCELLED",
  noShow: "NO_SHOW",
});

const appointmentMode = Object.freeze({
  walkIn: "WALK_IN",
  scheduled: "SCHEDULED",
});

const complaintDurationType = Object.freeze({
  hours: "HOURS",
  days: "DAYS",
  week: "WEEKS",
  months: "MONTHS",
});

const complaintSeverityType = Object.freeze({
  mild: "MILD",
  medium: "MEDIUM",
  high: "HIGH",
  severe: "SEVERE",
});

const followupStatus = Object.freeze({
  pending: "PENDING",
  done: "DONE",
});

const reportTypes = Object.freeze({
  lab: "LAB",
  prescription: "PRESCRIPTION",
  other: "OTHER",
});

const ocrStatusEnum = Object.freeze({
  pending: "PENDING",
  completed: "COMPLETED",
  failed: "FAILED",
});

const transactionType = Object.freeze({
  credit: "CREDIT",
  debit: "DEBIT",
});

const paymentModeEnum = Object.freeze({
  cash: "CASH",
  card: "CARD",
  online: "ONLINE",
});

//discount types
const discountType = Object.freeze({
  percentage: "PERCENTAGE",
  flat: "FLAT",
  none: "NONE",
});

//export enums
module.exports = {
  actionType,
  moduleType,
  tokenEnum,
  allFileEnum,
  userEnum,
  genderType,
  visitType,
  visitStatus,
  prescriptionStatus,
  dayOfWeek,
  bloodGroupType,
  dosageFormType,
  medicationRoute,
  diagnosisCategory,
  bodySystemType,
  appointmentStatus,
  appointmentMode,
  complaintDurationType,
  complaintSeverityType,
  followupStatus,
  reportTypes,
  ocrStatusEnum,
  transactionType,
  paymentModeEnum,
  discountType,
};
