const crypto = require('crypto');

const stableHash = (value) => crypto.createHash('sha256').update(value).digest('hex');

module.exports = { stableHash };
