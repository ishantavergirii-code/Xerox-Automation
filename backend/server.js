
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();
console.log("PrintFlow server file is executing...");
const PORT = 3000;

// Create uploads folder if it doesn't exist
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// File storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            crypto.randomUUID() + ".pdf";

        cb(null, uniqueName);
    }
});

// Accept PDF files only
const upload = multer({
    storage: storage,

    limits: {
        fileSize: 20 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        if (
            file.mimetype === "application/pdf" &&
            path.extname(file.originalname).toLowerCase() === ".pdf"
        ) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF files are allowed."));
        }
    }
});

// Receive print request
app.post(
    "/api/print-jobs",
    upload.single("document"),
    (req, res) => {

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF document."
            });
        }

        const {
            copies,
            printType,
            pageMode,
            pages,
            sides
        } = req.body;

        const copyCount = Number(copies);

        if (
            !Number.isInteger(copyCount) ||
            copyCount < 1 ||
            copyCount > 20 ||
            !["black-white", "colour"].includes(printType) ||
            !["all", "custom"].includes(pageMode) ||
            !["single", "double"].includes(sides)
        ) {
            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Invalid printing preferences."
            });
        }

        const jobId = crypto.randomUUID();

        // For now, save job information in memory.
        // We will add a database later.
        const job = {
            jobId,
            originalName: req.file.originalname,
            storedFile: req.file.filename,
            copies: copyCount,
            printType,
            pageMode,
            pages,
            sides,
            status: "Pending Approval",
            createdAt: new Date()
        };

        console.log("New Print Job:", job);

        res.status(201).json({
            message: "Document uploaded successfully.",
            jobId: job.jobId,
            status: job.status
        });
    }
);

// Handle upload errors
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: err.code === "LIMIT_FILE_SIZE"
                ? "File size cannot exceed 20 MB."
                : err.message
        });
    }

    if (err) {
        return res.status(400).json({
            message: err.message
        });
    }

    next();
});

app.listen(PORT, () => {
    console.log(`PrintFlow running at http://localhost:${PORT}`);
});
