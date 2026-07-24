const pdfParse = require("pdf-parse");
const StlPdfData = require("../models/StlPdfData");

const getPdfjsLib = () => {
  try {
    return require("pdfjs-dist/legacy/build/pdf.js");
  } catch (error) {
    return null;
  }
};

const getOcrDependencies = () => {
  try {
    const pdfjsLib = getPdfjsLib();
    if (!pdfjsLib) {
      return null;
    }

    const { createCanvas } = require("canvas");
    const Tesseract = require("tesseract.js");

    return { pdfjsLib, createCanvas, Tesseract };
  } catch (error) {
    return null;
  }
};

const NUMBER_PATTERN = "[0-9,]+(?:\\.[0-9]+)?";
const NUMBER_REGEX = new RegExp(NUMBER_PATTERN, "g");

const isHeaderLine = (line) =>
  /S\\.?\\s*No|Name of Tenderer|Quoted Amount|Discount|Opening Report/i.test(line);

const normalizeNumberString = (value) => value.replace(/,/g, "");

const normalizeLine = (line) => {
  if (!line) return "";

  let output = line;

  // Pattern 0: Serial number stuck to name - add space
  // "1Md." → "1 Md."
  output = output.replace(/^(\d+)([A-Za-z])/g, "$1 $2");

  // Pattern 1: Name stuck to number - add space
  // "Alam8862196" → "Alam 8862196"
  output = output.replace(/([A-Za-z])(\d{7,})/g, "$1 $2");

  // Pattern 2c: Split 4 concatenated numbers (amount.XXX discount%.XXX discount_amt.XXX final.XXX)
  // MUST run BEFORE Pattern 2 to prevent partial splitting
  // "14602540.4203.100452678.75314149861.666" → "14602540.420 3.100 452678.753 14149861.666"
  // "15000000.0006.510976500.00014023500.000" → "15000000.000 6.510 976500.000 14023500.000"
  output = output.replace(/(\d+\.\d{3})(\d{1,2}\.\d{2,3})(\d+\.\d{3})(\d+\.\d{3})/g, "$1 $2 $3 $4");

  // Pattern 2: Fix concatenated pattern WITHOUT space (for 2-number sequences)
  // "8862196.57014.9801327557.0467534639.524" → "8862196.570 14.980 1327557.046 7534639.524"
  // Match: (7+digits.3digits)(2+digits.3+digits)
  output = output.replace(/(\d{7,}\.\d{3})(\d{2,}\.\d{3,})/g, "$1 $2");

  // Pattern 2b: Handle zero discount pattern
  // "7660751.0000.0000.0007660751.000" → "7660751.000 0.000 0.000 7660751.000"
  // "7779282.4850.00.07779282.485" → "7779282.485 0.0 0.0 7779282.485"

  // Step 1: Add space after .XXX when followed by 0
  output = output.replace(/(\.\d{3})0\./g, "$1 0.");
  output = output.replace(/(\.\d{3})0\./g, "$1 0.");

  // Step 2: Add space between 0.X patterns
  output = output.replace(/0\.00\./g, "0.0 0.");
  output = output.replace(/0\.000\./g, "0.000 0.");

  // Step 3: Fix patterns like 0.07779282.485 → 0.0 7779282.485
  output = output.replace(/0\.0(\d{7}\.\d+)/g, "0.0 $1");

  // Step 4: Fix patterns like 0.0007660751.000 → 0.000 7660751.000
  output = output.replace(/0\.000(\d{7}\.\d+)/g, "0.000 $1");

  // Pattern 3: Split concatenated decimals (no space between them)
  // "14.9801327557.046" → "14.980 1327557.046"
  output = output.replace(/(\d+\.\d{3})(\d{7,}\.\d+)/g, "$1 $2");

  // Pattern 4: Split more concatenated decimals
  // "1327557.0467534639.524" → "1327557.046 7534639.524"
  output = output.replace(/(\d+\.\d{3})(\d{7,}\.\d+)/g, "$1 $2");

  // Pattern 5: Fix split numbers like "7 660751.000" → "7660751.000"
  // Match: single NON-ZERO digit + space + 6+digits.digits (exclude 0 to avoid breaking "0.0 0 XXXX")
  output = output.replace(/\b([1-9])\s+(\d{6,}\.\d+)/g, "$1$2");

  // Normalize whitespace
  output = output.replace(/\s+/g, " ").trim();

  return output;
};

const parseBufferRow = (buffer) => {
  const normalized = normalizeLine(buffer);
  const matches = [...normalized.matchAll(NUMBER_REGEX)];

  // Need at least: serial + 4 numeric columns
  if (matches.length < 5) {
    return null;
  }

  const serialMatch = matches[0];
  const lastFour = matches.slice(-4);

  const serialNo = serialMatch[0];
  const amountWithoutDiscount = lastFour[0][0];
  const discountPercentage = lastFour[1][0];
  const discountAmount = lastFour[2][0];
  const amountWithDiscount = lastFour[3][0];

  const nameStart = serialMatch.index + serialMatch[0].length;
  const nameEnd = lastFour[0].index;
  const nameOfTenderer = normalized
    .slice(nameStart, nameEnd)
    .replace(/\s+/g, " ")
    .trim();

  if (!nameOfTenderer) {
    return null;
  }

  const normalizedAmountWithDiscount = normalizeNumberString(
    amountWithDiscount
  );

  const parsedAmountWithoutDiscount = parseFloat(normalizeNumberString(amountWithoutDiscount));
  const parsedDiscountPercentage = parseFloat(normalizeNumberString(discountPercentage));
  const parsedDiscountAmount = parseFloat(normalizeNumberString(discountAmount));
  const parsedAmountWithDiscount = parseFloat(normalizedAmountWithDiscount);

  // Reject rows where any critical numeric field failed to parse
  if (
    isNaN(parsedAmountWithoutDiscount) ||
    isNaN(parsedAmountWithDiscount)
  ) {
    return null;
  }

  return {
    serialNo: serialNo.trim(),
    nameOfTenderer: nameOfTenderer.trim(),
    quotedAmountWithoutDiscount: parsedAmountWithoutDiscount,
    discountPercentage: isNaN(parsedDiscountPercentage) ? 0 : parsedDiscountPercentage,
    discountAmount: isNaN(parsedDiscountAmount) ? 0 : parsedDiscountAmount,
    quotedAmountWithDiscount: parsedAmountWithDiscount,
    normalizedAmountWithDiscount,
  };
};

const OCR_MAX_PAGES = 20;
const OCR_SCALE = 2.0;

const extractTextWithOcr = async (buffer) => {
  const deps = getOcrDependencies();
  if (!deps) {
    throw new Error("OCR dependencies are not installed");
  }

  const { pdfjsLib, createCanvas, Tesseract } = deps;
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  let text = "";
  const totalPages = Math.min(pdf.numPages, OCR_MAX_PAGES);

  for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: OCR_SCALE });
    const canvas = createCanvas(viewport.width, viewport.height);
    const context = canvas.getContext("2d");

    await page.render({ canvasContext: context, viewport }).promise;
    const imageBuffer = canvas.toBuffer("image/png");

    const result = await Tesseract.recognize(imageBuffer, "eng", {
      tessedit_pageseg_mode: 6,
    });

    text += `${result.data.text || ""}\n`;
  }

  return text;
};

const parseOpeningReportRowsFromLines = (lines) => {
  const normalizedLines = lines
    .map((line) => line.trim())
    .filter(Boolean);


  const extractedData = [];
  const bidders = [];

  let buffer = "";
  let bufferLineCount = 0;
  let foundOpeningReportHeader = false;

  for (let i = 0; i < normalizedLines.length; i += 1) {
    const rawLine = normalizedLines[i];

    // Look for "Opening Report Header" OR any table header to start parsing
    if (/Opening Report Header/i.test(rawLine) || isHeaderLine(rawLine)) {
      foundOpeningReportHeader = true;
      // Don't reset buffer if it's just a header line within the table (unlikely but safe)
      if (/Opening Report Header/i.test(rawLine)) {
        buffer = "";
        bufferLineCount = 0;
      }
      continue;
    }

    // Skip everything until we find Opening Report Header
    if (!foundOpeningReportHeader) {
      continue;
    }

    if (isHeaderLine(rawLine)) {
      continue;
    }

    const line = normalizeLine(rawLine);

    // Check if this line starts a new bidder row (starts with serial number)
    const startsNewRow = /^\d+(\s|$)/.test(line);

    // If we have a buffer and this line starts a new row, try to complete the current buffer
    if (buffer && startsNewRow) {
      // Try to parse current buffer without this new line
      const parsedRow = parseBufferRow(buffer);
      if (parsedRow) {
        const serialNum = parseInt(parsedRow.serialNo, 10);
        if (serialNum >= 1 && serialNum <= 100 && parsedRow.quotedAmountWithDiscount >= 1000) {
          extractedData.push({
            serialNo: parsedRow.serialNo,
            nameOfTenderer: parsedRow.nameOfTenderer,
            quotedAmountWithoutDiscount: parsedRow.quotedAmountWithoutDiscount,
            discountPercentage: parsedRow.discountPercentage,
            discountAmount: parsedRow.discountAmount,
            quotedAmountWithDiscount: parsedRow.quotedAmountWithDiscount,
          });

          bidders.push({
            name: parsedRow.nameOfTenderer,
            price: parsedRow.normalizedAmountWithDiscount,
          });

        }
      }
      // Reset buffer for next row
      buffer = "";
      bufferLineCount = 0;
    }

    // Start or continue a candidate row if it begins with a serial number or we have an active buffer
    if (startsNewRow || buffer) {
      buffer = buffer ? `${buffer} ${line}` : line;
      bufferLineCount++;

      const parsedRow = parseBufferRow(buffer);
      if (parsedRow) {
        // Filter out invalid rows (dates, years, wrong table data)
        const serialNum = parseInt(parsedRow.serialNo, 10);
        if (serialNum > 100 || serialNum < 1) {
          buffer = "";
          bufferLineCount = 0;
          continue;
        }

        // Filter out rows with very small amounts (likely parsing errors)
        if (parsedRow.quotedAmountWithDiscount < 1000) {
          buffer = "";
          bufferLineCount = 0;
          continue;
        }

        extractedData.push({
          serialNo: parsedRow.serialNo,
          nameOfTenderer: parsedRow.nameOfTenderer,
          quotedAmountWithoutDiscount: parsedRow.quotedAmountWithoutDiscount,
          discountPercentage: parsedRow.discountPercentage,
          discountAmount: parsedRow.discountAmount,
          quotedAmountWithDiscount: parsedRow.quotedAmountWithDiscount,
        });

        bidders.push({
          name: parsedRow.nameOfTenderer,
          price: parsedRow.normalizedAmountWithDiscount,
        });


        buffer = "";
        bufferLineCount = 0;
      } else if (bufferLineCount > 10) {
        buffer = "";
        bufferLineCount = 0;
      }
    }
  }

  return { extractedData, bidders };
};

const parseOpeningReportRows = (text) =>
  parseOpeningReportRowsFromLines(text.split(/\r?\n/));

const buildLinesFromPdfItems = async (buffer) => {
  const pdfjsLib = getPdfjsLib();
  if (!pdfjsLib) {
    throw new Error("pdfjs-dist is not installed");
  }

  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  const rows = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const items = content.items
      .filter((item) => item.str && item.str.trim())
      .map((item) => ({
        text: item.str.trim(),
        x: item.transform[4],
        y: item.transform[5],
      }));

    const rowMap = new Map();
    const tolerance = 2;

    items.forEach((item) => {
      const key = Math.round(item.y / tolerance) * tolerance;
      if (!rowMap.has(key)) {
        rowMap.set(key, []);
      }
      rowMap.get(key).push(item);
    });

    const pageRows = Array.from(rowMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([, rowItems]) =>
        rowItems
          .sort((a, b) => a.x - b.x)
          .map((item) => item.text)
          .join(" ")
      );

    rows.push(...pageRows);
  }

  return rows;
};

const extractTextWithPdfjs = async (buffer) => {
  const pdfjsLib = getPdfjsLib();
  if (!pdfjsLib) {
    throw new Error("pdfjs-dist is not installed");
  }

  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  let text = "";

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(" ");
    text += `${pageText}\n`;
  }

  return text;
};

// Main service function to parse STL PDF
exports.parseStlPdf = async (pdfBuffer, fileName, userId, options = {}) => {
  try {
    const pdfFilename =
      fileName && String(fileName).trim() ? String(fileName).trim() : "uploaded.pdf";

    let parsed;
    // ... (rest of parsing logic remains same)
    try {
      parsed = await pdfParse(pdfBuffer, { max: 0 });
    } catch (parseError) {
      try {
        const fallbackText = await extractTextWithPdfjs(pdfBuffer);
        parsed = { text: fallbackText };
      } catch (fallbackError) {
        throw new Error("Failed to parse PDF file.");
      }
    }

    let extractedData = [];
    let bidders = [];

    if (parsed.text && parsed.text.trim().length > 0) {
      const parsedRows = parseOpeningReportRows(parsed.text || "");
      extractedData = parsedRows.extractedData;
      bidders = parsedRows.bidders;
    }

    // Check if we found data but missed the first item (Serial No 1)
    // This often happens when the header/first row is visually at the top but text stream puts it later
    const hasSerialOne = extractedData.some((d) => parseInt(d.serialNo) === 1);

    // If no data found OR we missed the start of the list, try layout-based parsing
    if (!extractedData.length || !hasSerialOne) {
      try {
        const layoutLines = await buildLinesFromPdfItems(pdfBuffer);
        const parsedRows = parseOpeningReportRowsFromLines(layoutLines);

        // Only use fallback results if they are better (more items or found serial #1 when we didn't before)
        const fallbackHasSerialOne = parsedRows.extractedData.some((d) => parseInt(d.serialNo) === 1);

        if (parsedRows.extractedData.length > extractedData.length || (!hasSerialOne && fallbackHasSerialOne)) {
          extractedData = parsedRows.extractedData;
          bidders = parsedRows.bidders;
        }
      } catch (e) { }
    }

    if (!extractedData.length) {
      try {
        const ocrText = await extractTextWithOcr(pdfBuffer);
        const parsedRows = parseOpeningReportRows(ocrText || "");
        extractedData = parsedRows.extractedData;
        bidders = parsedRows.bidders;
      } catch (e) { }
    }

    // Extract Organization/Agency Name from PDF text
    let organizationName = null;
    if (parsed.text) {
      const tenderIdMatch = parsed.text.match(/Tender\/Proposal\s*ID\s*:\s*(\d+)/i);
      if (tenderIdMatch && tenderIdMatch[1]) {
        parsed.tenderId = tenderIdMatch[1];
      }

      const orgMatch = parsed.text.match(/Organization\/Agency\s*Name\s*:\s*([\s\S]*?)(?=\n\s*(?:Procuring|Tender\s+Package|Lot\s+No|Tender\s+Date|$))/i);
      if (orgMatch && orgMatch[1]) {
        organizationName = orgMatch[1].replace(/\s+/g, " ").trim();
      }
    }

    // Final safety filter: remove any rows that still contain NaN numeric values
    // (guards against edge PDF formats that pass parsing but produce NaN)
    extractedData = extractedData.filter(
      (row) =>
        !isNaN(row.quotedAmountWithoutDiscount) &&
        !isNaN(row.quotedAmountWithDiscount)
    );

    if (!extractedData.length) {
      throw new Error("No opening report rows found in PDF.");
    }

    // Save to database with values from options if provided
    const saved = await StlPdfData.create({
      pdfFilename,
      extractedData,
      tenderId: options.tenderId || parsed.tenderId || null,
      organizationName: organizationName || null,
      estimateCost: options.estimateCost || options.xoce || null,
      xoce: options.xoce || options.estimateCost || null,
      priceIndex: options.priceIndex || null,
      uploadedAt: new Date(),
      ...(userId ? { uploadedBy: userId } : {}),
    });

    return {
      success: true,
      message: "PDF parsed successfully",
      data: {
        bidders,
        totalBidders: bidders.length,
        storedDataId: saved._id,
        tenderId: saved.tenderId,
        organizationName: saved.organizationName,
      },
    };
  } catch (error) {
    throw error;
  }
};

exports.updateStlData = async (id, data) => {
  try {
    // Robustly update all fields provided in body
    const updatePayload = { ...data };

    // Safety aliases
    if (data.xoce && !data.estimateCost) updatePayload.estimateCost = data.xoce;
    if (data.estimateCost && !data.xoce) updatePayload.xoce = data.estimateCost;

    const updatedData = await StlPdfData.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );
    return updatedData;
  } catch (error) {
    throw error;
  }
};
