
const fileInput = document.getElementById("fileInput");
const uploadBox = document.getElementById("uploadBox");
const fileDetails = document.getElementById("fileDetails");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const removeFile = document.getElementById("removeFile");
const printForm = document.getElementById("printForm");

let selectedFile = null;

// Select and validate file
function handleFile(file) {
    if (!file) return;

    if (file.type !== "application/pdf" ||
        !file.name.toLowerCase().endsWith(".pdf")) {
        alert("Please select a PDF file.");
        return;
    }

    if (file.size > 20 * 1024 * 1024) {
        alert("File size must be less than 20 MB.");
        return;
    }

    selectedFile = file;

    fileName.textContent = file.name;
    fileSize.textContent =
        (file.size / (1024 * 1024)).toFixed(2) + " MB";

    fileDetails.classList.remove("hidden");
}

fileInput.addEventListener("change", () => {
    handleFile(fileInput.files[0]);
});

// Drag and drop
uploadBox.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadBox.classList.add("dragover");
});

uploadBox.addEventListener("dragleave", () => {
    uploadBox.classList.remove("dragover");
});

uploadBox.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadBox.classList.remove("dragover");

    const file = e.dataTransfer.files[0];
    handleFile(file);
});

// Remove selected file
removeFile.addEventListener("click", () => {
    selectedFile = null;
    fileInput.value = "";
    fileDetails.classList.add("hidden");
});

// Custom page selection
document.querySelectorAll('input[name="pageMode"]')
    .forEach(input => {
        input.addEventListener("change", () => {
            const custom =
                document.querySelector(
                    'input[name="pageMode"]:checked'
                ).value === "custom";

            document.getElementById("customPagesGroup")
                .classList.toggle("hidden", !custom);
        });
    });

// Validate page range
function validPageRange(value) {
    if (!/^\d+(-\d+)?(,\s*\d+(-\d+)?)*$/.test(value)) {
        return false;
    }

    return value.split(",").every(part => {
        const numbers = part.trim().split("-").map(Number);

        return numbers.every(n => n > 0) &&
            (numbers.length === 1 || numbers[0] <= numbers[1]);
    });
}

// Submit print request
printForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const status = document.getElementById("statusMessage");
    const submitBtn = document.getElementById("submitBtn");

    if (!selectedFile) {
        status.textContent = "Please upload a PDF first.";
        status.style.color = "red";
        return;
    }

    const copies = Number(document.getElementById("copies").value);

    if (!Number.isInteger(copies) || copies < 1 || copies > 20) {
        status.textContent = "Copies must be between 1 and 20.";
        status.style.color = "red";
        return;
    }

    const pageMode =
        document.querySelector('input[name="pageMode"]:checked').value;

    const pages = document.getElementById("pages").value.trim();

    if (pageMode === "custom" &&
        (!pages || !validPageRange(pages))) {
        status.textContent = "Enter a valid page range.";
        status.style.color = "red";
        return;
    }

    const formData = new FormData();

    formData.append("document", selectedFile);
    formData.append("copies", copies);

    formData.append(
        "printType",
        document.querySelector('input[name="printType"]:checked').value
    );

    formData.append("pageMode", pageMode);
    formData.append("pages", pageMode === "custom" ? pages : "all");

    formData.append(
        "sides",
        document.querySelector('input[name="sides"]:checked').value
    );

    submitBtn.disabled = true;
    submitBtn.textContent = "Uploading...";
    status.textContent = "Sending document to server...";
    status.style.color = "#2563eb";

    try {
        const response = await fetch(
            "/api/print-jobs",
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Upload failed.");
        }

        status.textContent =
            "Success! Your document has been submitted. Job ID: " +
            result.jobId;

        status.style.color = "green";

        selectedFile = null;
        fileInput.value = "";
        fileDetails.classList.add("hidden");
        printForm.reset();

        document.getElementById("customPagesGroup")
            .classList.add("hidden");

    } catch (error) {
        status.textContent = error.message;
        status.style.color = "red";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Print Request";
    }
});
