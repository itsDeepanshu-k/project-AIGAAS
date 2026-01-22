const Organization = require("../models/Organization");
const logger = require("../utils/logger");

/**
 * @desc Get existing org or create a new one based on Clerk ID
 */
async function getOrCreateOrg(clerkOrgId, name = "Auto Created Org") {
  try {
    let org = await Organization.findOne({ clerkOrgId });

    if (!org) {
      logger.info(`New Organization detected: ${clerkOrgId}. Creating in DB...`);
      org = await Organization.create({ 
        clerkOrgId, 
        name 
      });
    }
    
    return org;
  } catch (error) {
    logger.error("Error in getOrCreateOrg Service:", error.message);
    throw error;
  }
}

module.exports = { getOrCreateOrg };