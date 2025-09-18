require('dotenv').config();
const express = require('express');
const multer = require('multer');
const AWS = require('aws-sdk');
const fs = require('fs');

const app = express();
const port = 3000;

// Configure AWS S3
const s3 = new AWS.S3({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
});

// Set up multer
const upload = multer({ dest: 'uploads/' });

// Serve the HTML form
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// Handle file upload
app.post('/upload', upload.single('file'), (req, res) => {
    const file = req.file;

    const fileStream = fs.createReadStream(file.path);

    const uploadParams = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: file.originalname,
        Body: fileStream
    };

    s3.upload(uploadParams, (err, data) => {
        fs.unlinkSync(file.path);
        if (err) {
            return res.status(500).send("Error uploading file: " + err);
        }
        res.send(`File uploaded successfully! <a href="${data.Location}" target="_blank">View File</a>`);
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});