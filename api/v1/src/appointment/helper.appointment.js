const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const Appointment = require("./schema.appointment");
const moment = require("moment");
const mongoose = require("mongoose");

/**
 * generate unique OPD number for each appointment
 */
const generateOpdNumber = async () => {
  const now = new Date();

  const todayStart = new Date(now.setHours(0, 0, 0, 0));
  const todayEnd = new Date(now.setHours(23, 59, 59, 999));

  const todayCount = await Appointment.countDocuments({
    appointmentDateTime: {
      $gte: todayStart,
      $lte: todayEnd,
    },
    isDeleted: false,
  });

  const nextNumber = todayCount + 1;
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const timePart = Date.now(); // full timestamp in ms
  const paddedNumber = String(nextNumber).padStart(4, "0");

  return `OPD-${datePart}-${timePart}-${paddedNumber}`;
};

/**
 * calculate age from date of birth
 */
const calculateAge = async (dob) => {
  try {
    if (dob && dob !== "") {
      const birthDate = moment(dob, "YYYY-MM-DD", true);

      if (!birthDate.isValid()) {
        throw new ApiError(httpStatus.NOT_ACCEPTABLE, "Invalid date of birth.");
      }

      let calculatedAge = moment().diff(birthDate, "years");
      calculatedAge = Math.abs(calculatedAge);
      return calculatedAge;
    }

    throw new ApiError(
      httpStatus.NOT_ACCEPTABLE,
      "Either DOB or age is required.",
    );
  } catch (err) {
    console.log(err);
    throw err;
  }
};

/**
 * validate appointment slot based on visiting schedule and existing appointments
 */
const validateAppointmentSlot = async ({
  appointmentDateTime,
  visitingSchedule,
  doctorId,
  clinicId,
  isWalkIn,
  appointmentService,
  appointmentStatus,
}) => {
  try {
    /**
     * Convert appointmentDateTime into UTC moment object.
     * Extract day (MONDAY, TUESDAY...) and time (HH:mm).
     */
    const appointmentMoment = moment.utc(appointmentDateTime);
    const appointmentDay = appointmentMoment.format("dddd").toUpperCase();
    const appointmentTime = appointmentMoment.format("HH:mm");

    /**
     * Check whether doctor is available on that day.
     * If no schedule found for the given day, throw error.
     */
    const daySchedule = visitingSchedule.find(
      (d) => d.day.toUpperCase() === appointmentDay,
    );

    if (!daySchedule) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Doctor not available on this day.",
      );
    }

    /**
     * Check whether requested appointment time falls
     * within any of the defined time blocks (slots).
     *
     * Example:
     * Schedule block: 09:00 - 17:00
     * If appointmentTime = 10:30 → valid
     */
    let matchedSlot = null;

    for (const slot of daySchedule.slots) {
      if (appointmentTime >= slot.startTime && appointmentTime < slot.endTime) {
        matchedSlot = slot;
        break;
      }
    }
    if (!matchedSlot) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Appointment time is not within visiting hours.",
      );
    }

    /**
     * Calculate the exact slot interval.
     *
     * Example:
     * StartTime = 09:00
     * SlotSize = 20 minutes
     * AppointmentTime = 09:35
     *
     * Slot intervals:
     * 09:00-09:20
     * 09:20-09:40 ← correct slot
     */

    // Base start time for that schedule block
    const slotStartBase = moment.utc(
      appointmentMoment.format("YYYY-MM-DD") +
        "T" +
        matchedSlot.startTime +
        ":00.000Z",
    );

    // Difference in minutes from schedule start
    const diffMinutes = appointmentMoment.diff(slotStartBase, "minutes");

    // Find which slot index this time belongs to
    const slotIndex = Math.floor(diffMinutes / matchedSlot.slotSize);

    // Calculate exact slot start time
    const exactSlotStart = slotStartBase
      .clone()
      .add(slotIndex * matchedSlot.slotSize, "minutes");

    // Calculate exact slot end time
    const exactSlotEnd = exactSlotStart
      .clone()
      .add(matchedSlot.slotSize, "minutes");

    /**
     * Check capacity for that exact slot.
     * Count how many booked appointments
     * already exist for this slot.
     */
    const existingCount = await appointmentService.findCount({
      doctorId: new mongoose.Types.ObjectId(doctorId),
      clinicId: new mongoose.Types.ObjectId(clinicId),
      slotStartTime: exactSlotStart.toDate(),
      status: appointmentStatus.booked,
      isDeleted: false,
    });

    /**
     * If existing bookings >= patientPerSlot,
     * then slot is full.
     */
    const isOverflow = existingCount >= matchedSlot.patientPerSlot;

    /**
     * If appointment is NOT walk-in
     * and slot is already full,
     * then do not allow booking.
     *
     * Walk-in case:
     * Allow but mark as overflow.
     */
    if (!isWalkIn && isOverflow) {
      throw new ApiError(httpStatus.BAD_REQUEST, "This slot is fully booked.");
    }

    return {
      exactSlotStart: exactSlotStart.toDate(),
      exactSlotEnd: exactSlotEnd.toDate(),
      appointmentMoment,
      isOverflow, // indicates if slot exceeded capacity
    };
  } catch (err) {
    console.log(err);
    throw err;
  }
};

/**
 * check slot availability for a given day based on visiting schedule and existing appointments
 */
const checkSlotAvailability = async ({
  doctorId,
  clinicId,
  date,
  visitingSchedule,
  appointmentService,
}) => {
  try {
    /**
     * Convert the given date into UTC moment object and extract the day name (e.g., MONDAY)
     *  Find the doctor's schedule for the given day from visitingSchedule array.
     */
    const selectedDate = moment.utc(date);
    const dayName = selectedDate.format("dddd").toUpperCase();

    const daySchedule = visitingSchedule.find(
      (d) => d.day.toUpperCase() === dayName,
    );

    /**
     * If doctor is not available on that day,
     * return empty array (no slots available).
     */
    if (!daySchedule) {
      return [];
    }

    /**
     * Create start and end of the selected day (00:00 to 23:59)
     * to fetch all appointments of that day from DB.
     */
    const startOfDay = selectedDate.clone().startOf("day").toDate();
    const endOfDay = selectedDate.clone().endOf("day").toDate();

    const bookedAppointments = await appointmentService.aggregateQuery([
      {
        $match: {
          doctorId: new mongoose.Types.ObjectId(doctorId),
          clinicId: new mongoose.Types.ObjectId(clinicId),
          appointmentDateTime: { $gte: startOfDay, $lte: endOfDay },
          isDeleted: false,
        },
      },
    ]);

    /**
     * Create a map (object) where:
     * key = slotStartTime (ISO string)
     * value = number of booked appointments in that slot
     * This helps in quick O(1) lookup instead of filtering each time.
     */
    const slotMap = {};

    bookedAppointments.forEach((apt) => {
      const key = moment(apt.slotStartTime).toISOString();
      slotMap[key] = (slotMap[key] || 0) + 1;
    });

    let responseSlots = [];

    /**
     * Loop through each time range block of the day
     * (Example: 09:00-12:00, 14:00-17:00 etc.)
     */
    for (const slot of daySchedule.slots) {
      /**
       * Create starting and ending time for slot block
       * Example: 2026-02-28T09:00:00Z
       */
      let current = moment.utc(
        selectedDate.format("YYYY-MM-DD") + "T" + slot.startTime + ":00.000Z",
      );
      const endTime = moment.utc(
        selectedDate.format("YYYY-MM-DD") + "T" + slot.endTime + ":00.000Z",
      );

      /**
       * Iterate through the time block in increments
       * of slotSize (e.g., 20 minutes)
       */
      while (current < endTime) {
        /**
         * Define slot start and slot end time
         */
        const slotStart = current.clone();
        const slotEnd = current.clone().add(slot.slotSize, "minutes");

        /**
         * Fetch booked count from slotMap.
         * If no bookings exist, default to 0.
         */
        const count = slotMap[slotStart.toISOString()] || 0;

        /**
         * Push slot availability data into response array.
         */
        responseSlots.push({
          slotStartTime: slotStart.toDate(),
          slotEndTime: slotEnd.toDate(),
          bookedCount: count,
          capacity: slot.patientPerSlot,
          isFull: count >= slot.patientPerSlot, // true if slot capacity reached
        });

        /**
         * Move to next slot interval
         */
        current.add(slot.slotSize, "minutes");
      }
    }

    return responseSlots;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

module.exports = {
  generateOpdNumber,
  calculateAge,
  validateAppointmentSlot,
  checkSlotAvailability,
};
