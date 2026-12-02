const fs = require("fs/promises");
const path = require("path");
const sharp = require("sharp");

const preparePic = function (pic) {
  return sharp(pic).resize(400, 400).jpeg({ quality: 90 }).toBuffer();
};

const savePic = function (pic) {
  return fs.writeFile(path.join(__dirname, "../src/pic.jpeg"), pic);
};

module.exports = { preparePic, savePic };
