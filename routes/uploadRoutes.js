const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const streamifier = require("streamifier");

const router = express.Router();
require("dotenv").config();

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer setup using memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", upload.single("image"), async (req, res) => {

  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }


    // console.log(req.file); // Check file details

    // Function to handle the stream upload to cloudinary
    const streamUpload = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          (error, result) => {
            if (result) {
              resolve(result);
            } else {
              reject(error);
            }
          }
        );

        // Use streamifier to convert file buffer to a stream
        streamifier.createReadStream(fileBuffer).pipe(stream)
      });
    };


    // Call the streamUpload function
    const result = await streamUpload(req.file.buffer);
    console.log("Cloudinary Response:", result);

    // Response with the uploaded image URL
    res.json({ imageURL: result.secure_url });

  } catch (error) {
    console.error("Upload Error:", error);
    // res.status(500).json({message: "Server Error "})
     res.status(500).json({ message: "Server Error", error: error.message });
  }
});


module.exports = router