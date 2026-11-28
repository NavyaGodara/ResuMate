
const form = document.getElementById("analyzeForm");

const fileInput = document.getElementById("resumeFile");
const dropZone = document.getElementById("dropZone");

const fileTitle = document.getElementById("fileTitle");
const fileHint = document.getElementById("fileHint");

const errorMessage = document.getElementById("errorMessage");

const analyzeButton = document.getElementById("analyzeButton");
const resultsSection = document.getElementById("resultsSection");

// Display errors

function showError(message) {
    errorMessage.textContent = message || "";
}

// Validate selected file

function setSelectedFile(file) {

    if (!file) return;

    const extension = file.name
        .slice(file.name.lastIndexOf("."))
        .toLowerCase();

    const allowedTypes = [".pdf", ".docx"];

    if (!allowedTypes.includes(extension)) {

        fileInput.value = "";

        showError("Please upload a PDF or DOCX file.");

        return;
    }

    if (file.size > 5 * 1024 * 1024) {

        fileInput.value = "";

        showError("File size must be below 5 MB.");

        return;
    }

    fileTitle.textContent = file.name;

    fileHint.textContent =
        `${(file.size / 1024 / 1024).toFixed(2)} MB · Ready to analyze`;

    showError("");
}

// File selection

fileInput.addEventListener("change", () => {

    setSelectedFile(fileInput.files[0]);

});

// Drag and drop

["dragenter", "dragover"].forEach(eventName => {

    dropZone.addEventListener(eventName, event => {

        event.preventDefault();

        dropZone.classList.add("dragging");

    });

});

["dragleave", "drop"].forEach(eventName => {

    dropZone.addEventListener(eventName, event => {

        event.preventDefault();

        dropZone.classList.remove("dragging");

    });

});

dropZone.addEventListener("drop", event => {

    const file = event.dataTransfer.files[0];

    if (!file) return;

    const transfer = new DataTransfer();

    transfer.items.add(file);

    fileInput.files = transfer.files;

    setSelectedFile(file);

});

// Display skill tags

function displaySkills(container, skills, missing = false) {

    container.innerHTML = "";

    skills.forEach(skill => {

        const element = document.createElement("span");

        element.className = missing
            ? "skill missing"
            : "skill";

        element.textContent = skill;

        container.appendChild(element);

    });

}

// Display analysis results

function displayResults(data) {

    document.getElementById("resultFileName").textContent =
        data.fileName;

    document.getElementById("resumeScore").textContent =
        data.resumeScore;

    document.getElementById("resumeMeter").style.width =
        data.resumeScore + "%";

    const matchScore = document.getElementById("matchScore");

    const matchSuffix = document.getElementById("matchSuffix");

    const matchMeter = document.getElementById("matchMeter");

    if (data.matchScore === null) {

        matchScore.textContent = "—";

        matchSuffix.textContent = "Not provided";

        matchMeter.style.width = "0%";

    } else {

        matchScore.textContent = data.matchScore;

        matchSuffix.textContent = "/100";

        matchMeter.style.width = data.matchScore + "%";

    }

    // Skills

    displaySkills(
        document.getElementById("skillsList"),
        data.skills
    );

    document.getElementById("noSkills").hidden =
        data.skills.length > 0;

    // Missing skills

    const missingCard = document.getElementById("missingCard");

    missingCard.hidden = data.matchScore === null ||
        data.missingSkills.length === 0;

    displaySkills(
        document.getElementById("missingSkillsList"),
        data.missingSkills,
        true
    );

    // Suggestions

    const suggestionsList =
        document.getElementById("suggestionsList");

    suggestionsList.innerHTML = "";

    data.suggestions.forEach(suggestion => {

        const item = document.createElement("li");

        item.textContent = suggestion;

        suggestionsList.appendChild(item);

    });

    document.getElementById("analysisNote").textContent =
        data.analysisNote;

    document.getElementById("wordCount").textContent =
        data.wordCount + " words analyzed";

    resultsSection.hidden = false;

    resultsSection.scrollIntoView({
        behavior: "smooth"
    });

}

// Submit form and connect to backend

form.addEventListener("submit", async event => {

    event.preventDefault();

    showError("");

    const file = fileInput.files[0];

    if (!file) {

        showError("Please upload your resume first.");

        return;
    }

    const formData = new FormData();

    formData.append("resume", file);

    formData.append(
        "jobDescription",
        document.getElementById("jobDescription").value
    );

    analyzeButton.disabled = true;

    analyzeButton.querySelector("span:first-child")
        .textContent = "Analyzing your resume...";

    try {

        const response = await fetch("/api/analyze", {

            method: "POST",

            body: formData

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Analysis failed.");

        }

        displayResults(data);

    } catch (error) {

        showError(
            error.message ||
            "Unable to connect to the server."
        );

    } finally {

        analyzeButton.disabled = false;

        analyzeButton.querySelector("span:first-child")
            .textContent = "Analyze my resume";

    }

});

// Review another resume

document.getElementById("reviewAnother")
    .addEventListener("click", () => {

        resultsSection.hidden = true;

        form.reset();

        fileTitle.textContent = "Upload your resume";

        fileHint.innerHTML =
            'Drag and drop or <span>browse files</span>';

        showError("");

        document.getElementById("home")
            .scrollIntoView({ behavior: "smooth" });

    });

// Back to top

document.getElementById("backToTop")
    .addEventListener("click", () => {

        document.getElementById("home")
            .scrollIntoView({ behavior: "smooth" });

    });