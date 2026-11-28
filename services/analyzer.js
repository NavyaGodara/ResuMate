
const natural = require("natural");

const tokenizer = new natural.WordTokenizer();

// Skills database
const skillDatabase = [
    "javascript",
    "html",
    "css",
    "react",
    "node.js",
    "express",
    "mongodb",
    "mysql",
    "sql",
    "python",
    "java",
    "c++",
    "machine learning",
    "deep learning",
    "artificial intelligence",
    "data analysis",
    "data structures",
    "algorithms",
    "git",
    "github",
    "bootstrap",
    "tailwind",
    "typescript",
    "rest api",
    "api",
    "problem solving",
    "communication",
    "teamwork",
    "leadership"
];

// Extract skills from text
function extractSkills(text) {
    const lowerText = text.toLowerCase();

    return skillDatabase.filter(skill => {
        const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(`\\b${escapedSkill}\\b`, "i");

        return regex.test(lowerText);
    });
}

// Calculate keyword similarity using TF-IDF
function calculateSimilarity(resumeText, jobText) {
    if (!jobText.trim()) {
        return 0;
    }

    const tfidf = new natural.TfIdf();

    tfidf.addDocument(resumeText.toLowerCase());
    tfidf.addDocument(jobText.toLowerCase());

    const resumeTerms = new Set(tokenizer.tokenize(resumeText.toLowerCase()));
    const jobTerms = new Set(tokenizer.tokenize(jobText.toLowerCase()));

    const commonTerms = [...resumeTerms].filter(term =>
        jobTerms.has(term)
    );

    if (jobTerms.size === 0) {
        return 0;
    }

    return Math.round((commonTerms.length / jobTerms.size) * 100);
}

// Count words
function countWords(text) {
    return tokenizer.tokenize(text).length;
}

// Generate suggestions
function generateSuggestions(resumeSkills, missingSkills, resumeText) {
    const suggestions = [];

    if (missingSkills.length > 0) {
        suggestions.push(
            `Consider adding relevant skills such as ${missingSkills.slice(0, 4).join(", ")} if you genuinely have them.`
        );
    }

    if (!/education/i.test(resumeText)) {
        suggestions.push("Add a clear Education section.");
    }

    if (!/project/i.test(resumeText)) {
        suggestions.push("Include academic or personal projects to demonstrate practical experience.");
    }

    if (!/experience/i.test(resumeText)) {
        suggestions.push("Add relevant internship, work, or volunteer experience if available.");
    }

    if (!/achievement|certification/i.test(resumeText)) {
        suggestions.push("Highlight relevant certifications and achievements.");
    }

    if (suggestions.length === 0) {
        suggestions.push("Your resume looks well structured. Keep your achievements specific and measurable.");
    }

    return suggestions;
}

// Main analyzer function
function analyzeResume(resumeText, jobDescription = "") {
    const resumeSkills = extractSkills(resumeText);

    const jobSkills = extractSkills(jobDescription);

    const missingSkills = jobSkills.filter(
        skill => !resumeSkills.includes(skill)
    );

    const matchScore = calculateSimilarity(
        resumeText,
        jobDescription
    );

    const wordCount = countWords(resumeText);

    // Basic resume score
    let resumeScore = 40;

    if (wordCount >= 150) resumeScore += 15;
    if (wordCount >= 300) resumeScore += 10;
    if (resumeSkills.length >= 3) resumeScore += 10;
    if (resumeSkills.length >= 6) resumeScore += 10;
    if (/education/i.test(resumeText)) resumeScore += 5;
    if (/project/i.test(resumeText)) resumeScore += 5;
    if (/experience/i.test(resumeText)) resumeScore += 5;

    resumeScore = Math.min(resumeScore, 100);

    const suggestions = generateSuggestions(
        resumeSkills,
        missingSkills,
        resumeText
    );

    return {
        resumeScore,
        matchScore,
        skills: resumeSkills,
        missingSkills,
        suggestions,
        analysisNote: jobDescription.trim()
            ? "Resume analyzed against the provided job description."
            : "General resume analysis completed. Add a job description for a job-specific match.",
        wordCount
    };
}

module.exports = analyzeResume;
