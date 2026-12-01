const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// The OpenAPI document lives in /swagger/openapi.yaml so it can also be
// imported directly into SwaggerHub or Postman.
const specPath = path.join(__dirname, '..', '..', 'swagger', 'openapi.yaml');

module.exports = yaml.load(fs.readFileSync(specPath, 'utf8'));
