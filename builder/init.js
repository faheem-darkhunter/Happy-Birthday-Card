const axios = require("axios").default;
const path = require("path");
const fs = require("fs");
const { preparePic, savePic } = require("./getPic");
const genIndex = require("./genIndex");
const {
  generateMarkupLocal,
  generateMarkupRemote,
} = require("./generateMarkup");

require("dotenv").config();

if (!process.env.NAME) throw new Error("Please specify NAME in environment.");
const picPath = process.env.PIC;
const msgPath = process.env.SCROLL_MSG;
const fallbackPic = path.join(__dirname, "../src/resources/img/cake.jpg");

//Local initialization
const setLocalData = async () => {
  try {
    if (!picPath) throw new Error("Please specify PIC in environment.");
    const pic = path.join(__dirname, "../local/", picPath);
    let markup = "";
    if (msgPath) {
      const text = fs.readFileSync(path.join(__dirname, "../local/", msgPath), {
        encoding: "utf-8",
      });
      markup = generateMarkupLocal(text);
    }
    await savePic(await preparePic(pic));
    genIndex(markup);
  } catch (e) {
    throw new Error(e.message);
  }
};

const prepareRemotePic = async () => {
  if (picPath) {
    try {
      const { data } = await axios.get(picPath, {
        responseType: "arraybuffer",
        timeout: 10000,
        maxContentLength: 20 * 1024 * 1024,
      });
      return await preparePic(data);
    } catch {
      console.warn(
        "Could not download or decode PIC. Using the bundled cake image. " +
          "Set PIC to a direct, publicly accessible JPEG or PNG URL (up to 20 MiB)."
      );
    }
  } else {
    console.warn("PIC is not set. Using the bundled cake image.");
  }

  return preparePic(fallbackPic);
};

//Remote initialization
const setRemoteData = async () => {
  try {
    const pic = await prepareRemotePic();
    let markup = "";
    if (msgPath) {
      const article = msgPath.split("/").pop();
      const res = await axios.get(
        `https://api.telegra.ph/getPage/${article}?return_content=true`
      );
      const { content } = res.data.result;
      markup = content.reduce(
        (string, node) => string + generateMarkupRemote(node),
        ""
      );
    }
    await savePic(pic);
    genIndex(markup);
  } catch (e) {
    throw new Error(e.message);
  }
};

if (process.argv[2] === "--local") setLocalData();
else if (process.argv[2] === "--remote") setRemoteData();
else console.log("Fetch mode not specified.");
