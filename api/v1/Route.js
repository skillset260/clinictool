const express = require("express");
const router = express.Router();
const docsRoute = require("./DocRoute");
const config = require("../../config/config");

/* define all routes */
const accessModuleRoute = require("../v1/src/accessModule/route.accessModule");
const countryRoute = require("../v1/src/country/route.country");
const drSpecializationRoute = require("./src/drSpecializationWithQualification/route.drSpecialization");
const userRoleRoute = require("../v1/src/userRole/route.userRole");
const organizationRoute = require("../v1/src/organization/route.organization");
const adminRoute = require("../v1/src/admins/route.admin");
const clinicRoute = require("../v1/src/clinic/route.clinic");
const doctorRoute = require("../v1/src/doctor/route.doctor");
const patientRoute = require("../v1/src/patient/route.patient");
const complaintRoute = require("../v1/src/complaint/route.complaint");
const diagnosisRoute = require("../v1/src/diagnosis/route.diagnosis");
const vitalsRoute = require("../v1/src/vitals/route.vitals");
const medicationRoute = require("../v1/src/medication/route.medication");
const treatmentRoute = require("../v1/src/treatment/route.treatment");
const guidelineRoute = require("../v1/src/guidelines/route.guidelines");
const orgClinicDoctorRoute = require("../v1/src/orgClinicDoctors/route.orgClinicDoctors");
const orgClinicDrTreatmentsRoute = require("../v1/src/orgClinicDrTreatments/route.orgClinicDrTreatments");
const appointmentRoute = require("../v1/src/appointment/route.appointment");
const visitRoute = require("../v1/src/visit/route.visit");
const investigationRoute = require("../v1/src/investigation/route.investigation");
const followupRoute = require("../v1/src/followup/route.followup");
const ledgerRoute = require("../v1/src/ledger/route.ledger");
const reportsRoute = require("../v1/src/reports/route.reports");

const devRoutes = [
  // routes available only in development mode
  {
    path: "/api-docs",
    route: docsRoute,
  },
];

const defaultRoutes = [
  {
    path: "/access-module",
    route: accessModuleRoute,
  },
  {
    path: "/country",
    route: countryRoute,
  },
  {
    path: "/dr-specialization",
    route: drSpecializationRoute,
  },
  {
    path: "/user-role",
    route: userRoleRoute,
  },
  {
    path: "/organization",
    route: organizationRoute,
  },
  {
    path: "/admin",
    route: adminRoute,
  },
  {
    path: "/clinic",
    route: clinicRoute,
  },
  {
    path: "/doctor",
    route: doctorRoute,
  },
  {
    path: "/patient",
    route: patientRoute,
  },
  {
    path: "/complaint",
    route: complaintRoute,
  },
  {
    path: "/diagnosis",
    route: diagnosisRoute,
  },
  {
    path: "/vitals",
    route: vitalsRoute,
  },
  {
    path: "/medication",
    route: medicationRoute,
  },
  {
    path: "/treatment",
    route: treatmentRoute,
  },
  {
    path: "/guideline",
    route: guidelineRoute,
  },
  {
    path: "/investigation",
    route: investigationRoute,
  },
  {
    path: "/org-clinic-doctor",
    route: orgClinicDoctorRoute,
  },
  {
    path: "/clinic-dr-treatments",
    route: orgClinicDrTreatmentsRoute,
  },
  {
    path: "/appointment",
    route: appointmentRoute,
  },
  {
    path: "/visit",
    route: visitRoute,
  },
  {
    path: "/followup",
    route: followupRoute,
  },
  {
    path: "/ledger",
    route: ledgerRoute,
  },
  {
    path: "/reports",
    route: reportsRoute,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

/* ignore next */
if (config.env === "development") {
  devRoutes.forEach((route) => {
    router.use(route.path, route.route);
  });
}

module.exports = router;
