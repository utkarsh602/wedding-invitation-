/**
 * Automated Server-Side PDF Generator (Node.js + Puppeteer)
 * ---------------------------------------------------------
 * Converts any of the 12 HTML wedding templates into a crisp, full-bleed
 * 3-page WhatsApp-ready PDF (A5 Portrait 148mm x 210mm) with custom couple data.
 *
 * Setup:
 *   npm init -y
 *   npm install puppeteer
 *
 * Run:
 *   node js/puppeteer-batch-pdf.js 01-royal-jaipur-palace
 */

const path = require("path");
const fs = require("fs");
const puppeteer = require("puppeteer");

async function generateWeddingPDF(templateSlug, weddingData, outputPdfPath) {
  const templateFile = path.resolve(__dirname, "..", "templates", `${templateSlug}.html`);
  if (!fs.existsSync(templateFile)) {
    throw new Error(`Template not found: ${templateFile}`);
  }

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  try {
    const page = await browser.newPage();
    await page.goto(`file://${templateFile}`, { waitUntil: "networkidle0" });

    // Inject dynamic couple data directly into the template
    if (weddingData) {
      await page.evaluate((data) => {
        if (typeof window.applyWeddingData === "function") {
          window.applyWeddingData(data);
        }
      }, weddingData);
    }

    // Ensure web fonts finish loading before PDF snapshotting
    await page.evaluate(() => document.fonts.ready);

    await page.pdf({
      path: outputPdfPath,
      preferCSSPageSize: true, // Uses @page { size: 148mm 210mm; margin: 0; }
      printBackground: true
    });

    console.log(`PDF generated successfully -> ${outputPdfPath}`);
  } finally {
    await browser.close();
  }
}

// Example CLI execution
if (require.main === module) {
  const slug = process.argv[2] || "01-royal-jaipur-palace";
  const sampleData = {
    brideName: "Meera",
    brideSurname: "Verma",
    groomName: "Kabir",
    groomSurname: "Malhotra",
    weddingDate: "Sunday, 20 December 2026",
    weddingDayNum: "20",
    weddingMonthYear: "DECEMBER 2026",
    venueName: "City Palace Courtyard",
    venueAddress: "Udaipur, Rajasthan",
    hashtag: "#MeeraWedsKabir"
  };

  generateWeddingPDF(slug, sampleData, path.resolve(__dirname, "..", `${slug}.pdf`))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { generateWeddingPDF };
