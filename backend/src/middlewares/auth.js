//Clerk based auth (working checked)
const jwt = require("jsonwebtoken");
const jwksClient = require("jwks-rsa");
const logger = require("../utils/logger");

const client = jwksClient({
  jwksUri: process.env.JWKS_URI,
  cache: true, // save keys in cache
  rateLimit: true, // block req that exceed rate limit
  jwksRequestsPerMinute: 5, // 5 requests per minute
});

function getKey(header, callback) {//get public key
  client.getSigningKey(header.kid, function (err, key) {
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

//Auth middleware
const verifyClerkToken = (req, res, next) => {
  // --- Clerk authentication bypass for testing ---
  if (req.headers["x-test-mode"] === "true") {
    logger.info("⚠️ Testing Mode Active: Bypassing Clerk Auth");
    // dummy user
    req.user = {
      id : "test_123", //id for user 
      org_id: "test_GPT123",
      email: "testuser@gmail.com",
    };
    logger.info("Dummy User: ", req.user);
    return next();
  }

  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    logger.warn("Auth attempt failed: No token provided");
    return res.status(401).json({ message: "Authentication required" });
  }

  jwt.verify(token, getKey, { algorithms: ["RS256"] }, (err, decoded) => {
    if (err) {
      //if error in verification means user is unauthorized or token is invalid
      logger.error("JWT Verification Error:", err.message);
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = decoded;
    logger.info("User authenticated successfully",req.user);
    next();
  });
};

module.exports = verifyClerkToken;
