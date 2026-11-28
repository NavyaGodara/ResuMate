
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const analyzeResume = require("./services/analyzer");

const app = express();
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// File upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
    cb(null, uploadDir);
},
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF and DOCX files are allowed."));
        }
    }
});

// Extract text from uploaded resume
async function extractResumeText(filePath, mimetype) {
    const buffer = fs.readFileSync(filePath);

    if (mimetype === "application/pdf") {
        const data = await pdfParse(buffer);
        return data.text;
    }

    if (
        mimetype ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    }

    throw new Error("Unsupported file format.");
}

// Resume analysis API
app.post("/api/analyze", upload.single("resume"), async (req, res) => {
    let uploadedFile = req.file;

    try {
        if (!uploadedFile) {
            return res.status(400).json({
                error: "Please upload a resume."
            });
        }

        const resumeText = await extractResumeText(
            uploadedFile.path,
            uploadedFile.mimetype
        );

        if (!resumeText.trim()) {
            return res.status(400).json({
                error: "Could not extract text from this resume."
            });
        }

        const jobDescription = req.body.jobDescription || "";

        const result = analyzeResume(
            resumeText,
            jobDescription
        );

        res.json({
            fileName: uploadedFile.originalname,
            ...result
        });

    } catch (error) {
        console.error("Analysis error:", error);

        res.status(500).json({
            error: error.message || "Something went wrong during analysis."
        });

    } finally {
        if (uploadedFile && fs.existsSync(uploadedFile.path)) {
            fs.unlinkSync(uploadedFile.path);
        }
    }
});

// Error handling
app.use((error, req, res, next) => {
    console.error(error);

    res.status(400).json({
        error: error.message || "Request failed."
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`ResuMate server running at http://localhost:${PORT}`);
});