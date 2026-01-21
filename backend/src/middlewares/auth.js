//Clerk based auth
const jwt = require("jsonwebtoken");
const jwksClient = require("jwks-rsa");

const client = jwksClient({
  jwksUri: "https://api.clerk.dev/v1/jwks",
});

function getKey(header, callback) {
  //Finder public key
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
    console.log("Token not found!");
    return res.status(401).json({ message: "No token" });
  }

  jwt.verify(token, getKey, {}, (err, decoded) => {
    if (err) {
      //if error in verification means user is unauthorized or token is invalid
      console.log("Unauthorized!");
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = decoded;
    console.log("Logged in User: ",req.user);
    next();
  });
};

module.exports = verifyClerkToken;
