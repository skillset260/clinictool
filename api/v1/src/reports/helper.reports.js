const Tesseract = require("tesseract.js");
const pdf = require("pdf-parse");
const fs = require("fs");
const { fromPath } = require("pdf2pic");
const sharp = require("sharp");

/* ==========================
   SAFE DELETE
========================== */

const safeDelete = (filePath) => {
  if (!filePath) return;

  const tryDelete = (retry = 0) => {
    fs.unlink(filePath, (err) => {
      if (!err) return;

      if (err.code === "EPERM" || err.code === "EBUSY") {
        if (retry < 5) {
          return setTimeout(() => tryDelete(retry + 1), 1000);
        }
      }

      if (err.code !== "ENOENT") {
        console.log("Delete error:", err.message);
      }
    });
  };

  tryDelete();
};

/* ==========================
   IMAGE PREPROCESS
========================== */

const preprocessImage = async (input) => {
  const output = input.replace(/\.(jpg|jpeg|png)$/i, "") + "_processed.png";

  await sharp(input)
    .resize(2500)
    .grayscale()
    .sharpen()
    .normalize()
    .toFile(output);

  return output;
};

/* ==========================
   PDF → IMAGE
========================== */

const convertPdfToImages = async (pdfPath) => {
  try {
    const options = {
      density: 300,
      saveFilename: "page",
      savePath: "./uploads/tmp",
      format: "png",
      width: 2000,
      height: 2000,
    };

    const convert = fromPath(pdfPath, options);
    const pages = await convert.bulk(-1);

    return pages.map((p) => p.path);
  } catch (err) {
    console.log("PDF → IMAGE ERROR:", err);
    return [];
  }
};

/* ==========================
   OCR
========================== */

const runOCR = async (filePath) => {
  try {
    const processed = await preprocessImage(filePath);

    const { data } = await Tesseract.recognize(processed, "eng", {
      tessedit_pageseg_mode: 4,
      tessedit_ocr_engine_mode: 1,
      preserve_interword_spaces: 1,
    });

    safeDelete(processed);

    return data.text || "";
  } catch (err) {
    console.log("OCR ERROR:", err);
    return "";
  }
};

/* ==========================
   PDF TEXT
========================== */

const runPDFExtraction = async (filePath) => {
  try {
    const buffer = fs.readFileSync(filePath);
    const data = await pdf(buffer);

    return data.text || "";
  } catch (err) {
    console.log("PDF PARSE ERROR:", err);
    return "";
  }
};

/* ==========================
   MEDICAL PARSER
========================== */

const parseMedicalReport = (text) => {
  const extracted = [];
  if (!text) return extracted;

  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const match = line.match(
      /^([A-Za-z().\s]+?)\s+(\d+(?:\.\d+)?)\s*(%|g\/dl|mg\/dl|pg|fl|x10\^?\d+\/?l)?/i,
    );

    if (!match) continue;

    const testName = match[1].trim();
    const value = parseFloat(match[2]);
    const unit = match[3] || "";

    if (testName.length < 3) continue;

    extracted.push({
      testName,
      value,
      unit,
    });
  }

  return extracted;
};

module.exports = {
  convertPdfToImages,
  runOCR,
  runPDFExtraction,
  parseMedicalReport,
  safeDelete,
};
