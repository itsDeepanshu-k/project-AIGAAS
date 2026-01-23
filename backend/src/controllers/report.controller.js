const path = require("path");
const fs = require("fs");
const { prepareReportData } = require("../services/report.service");
const { createCompliancePDF } = require("../services/pdf.service");

exports.downloadReport = async (req, res) => {
  try {
    const { modelId } = req.params;
    const reportData = await prepareReportData(modelId);
    
    const fileName = `Report-${modelId}-${Date.now()}.pdf`;
    const filePath = path.join(__dirname, "../../reports", fileName);

    // Ensure directory exists
    if (!fs.existsSync(path.join(__dirname, "../../reports"))) {
      fs.mkdirSync(path.join(__dirname, "../../reports"));
    }

    createCompliancePDF(reportData, filePath);

    // Wait for file to be written then send
    setTimeout(() => {
      res.download(filePath);
    }, 500); 

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};