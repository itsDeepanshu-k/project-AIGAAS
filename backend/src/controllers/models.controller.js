const Model = require("../models/Model");
const { getOrCreateOrg } = require("../services/org.service"); // Service import ki
const logger = require("../utils/logger");

exports.registerModel = async (req, res) => {
  try {
    // 1. Clerk Org ID nikali
    const clerkOrgId = req.user.org_id || "personal_account"; 

    // 2. Service ko bola: "Bhai Org dhoond ke de ya bana de"
    const org = await getOrCreateOrg(clerkOrgId);

    // 3. Model create kiya
    const model = await Model.create({
      orgId: org._id,
      name: req.body.name,
      type: req.body.type,
      version: req.body.version,
      riskLevel: req.body.riskLevel,
      sla: req.body.sla,
      status: "active"
    });

    logger.info(`Model ${model.name} registered for Org: ${org.clerkOrgId}`);

    res.status(201).json({ 
      success: true, 
      message: "Model registered in registry",
      data: model 
    });

  } catch (error) {
    logger.error("Model Registration Error:", error.message);
    res.status(500).json({ success: false, error: "Failed to register model" });
  }
};

exports.listModels = async (req, res) => {
  try {
    const clerkOrgId = req.user.org_id;
    const org = await getOrCreateOrg(clerkOrgId);

    // Sirf is organization ke models dhoondo
    const models = await Model.find({ orgId: org._id });
    
    res.status(200).json({ success: true, data: models });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch models" });
  }
};