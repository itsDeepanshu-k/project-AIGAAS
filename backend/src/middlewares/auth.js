//Clerk based auth
const jwt = require("jsonwebtoken");
const jwksClient = require("jwks-rsa");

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
    console.log("⚠️ Testing Mode Active: Bypassing Clerk Auth");
    // dummy user
    req.user = {
      id: "test_123",
      email: "testuser@gmail.com",
    };
    console.log("Dummy User: ", req.user);
    return next();
  }

  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    console.log("Auth attempt failed: No token provided");
    return res.status(401).json({ message: "Authentication required" });
  }

  jwt.verify(token, getKey, { algorithms: ["RS256"] }, (err, decoded) => {
    if (err) {
      //if error in verification means user is unauthorized or token is invalid
      console.log("JWT Verification Error:", err.message);
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = decoded;
    console.log("User authenticated successfully",req.user);
    next();
  });
};

module.exports = verifyClerkToken;
