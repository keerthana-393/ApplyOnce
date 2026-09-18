const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const router = express.Router();

// ========================================
// MULTER CONFIGURATION
// ========================================

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and DOCX files are allowed."));
    }
  },
});

// ========================================
// SKILLS DATABASE
// ========================================

const skillsList = [
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "React",
  "React.js",
  "Node.js",
  "Express",
  "MongoDB",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "AWS",
  "Azure",
  "Docker",
  "Kubernetes",
  "Git",
  "GitHub",
  "C++",
  "C",
  "HTML",
  "CSS",
  "Machine Learning",
  "Artificial Intelligence",
  "Data Structures",
  "Algorithms",
  "REST API",
  "Spring Boot",
  "Next.js",
  "Angular",
  "Vue.js",
  "Django",
  "Flask",
  "Firebase",
  "Redis",
  "GraphQL",
  "Jenkins",
  "Linux",
  "Figma",
  "Power BI",
  "Tableau",
  "NumPy",
  "Pandas",
  "Scikit-Learn",
  "XGBoost",
  "Matplotlib",
  "Seaborn",
  "Excel",
  "DBMS",
];

// ========================================
// HELPER FUNCTIONS
// ========================================

function cleanText(text) {
  return text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getSection(text, startKeywords, endKeywords) {
  const startRegex = new RegExp(
    `(?:${startKeywords.join("|")})\\s*[:\\-]?`,
    "i"
  );

  const startMatch = text.match(startRegex);

  if (!startMatch) {
    return "";
  }

  const startIndex = startMatch.index + startMatch[0].length;

  const remainingText = text.substring(startIndex);

  const endRegex = new RegExp(
    `(?:${endKeywords.join("|")})\\s*[:\\-]?`,
    "i"
  );

  const endMatch = remainingText.match(endRegex);

  if (endMatch) {
    return remainingText.substring(0, endMatch.index).trim();
  }

  return remainingText.trim();
}

// ========================================
// RESUME ANALYZER
// ========================================

router.post("/analyze", upload.single("resume"), async (req, res) => {
  try {
    // ========================================
    // CHECK FILE
    // ========================================

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF or DOCX resume.",
      });
    }

    console.log("📄 Resume received:", req.file.originalname);

    let extractedText = "";

    // ========================================
    // PDF
    // ========================================

    if (req.file.mimetype === "application/pdf") {
      console.log("📕 Extracting PDF text...");

      const data = await pdfParse(req.file.buffer);

      extractedText = data.text;
    }

    // ========================================
    // DOCX
    // ========================================

    else if (
      req.file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      console.log("📘 Extracting DOCX text...");

      const result = await mammoth.extractRawText({
        buffer: req.file.buffer,
      });

      extractedText = result.value;
    }

    // ========================================
    // CLEAN TEXT
    // ========================================

    extractedText = cleanText(extractedText);

    console.log("📝 Resume text extracted.");

    if (!extractedText) {
      return res.status(400).json({
        success: false,
        message:
          "Could not extract text from this resume. Please upload a text-based PDF or DOCX file.",
      });
    }

    const lowerText = extractedText.toLowerCase();

    // ========================================
    // SKILLS
    // ========================================

    const skills = skillsList.filter((skill) =>
      lowerText.includes(skill.toLowerCase())
    );

    // ========================================
    // EXPERIENCE
    // ========================================

    const experiencePatterns = [
      /\b\d+\s*(?:to|-)\s*\d+\s*years?\b/i,
      /\b\d+\+?\s*years?\s*(?:of\s*)?experience\b/i,
      /\b(?:fresher|entry[- ]level|graduate)\b/i,
    ];

    let experience = "Not Specified";

    for (const pattern of experiencePatterns) {
      const match = extractedText.match(pattern);

      if (match) {
        experience = match[0].trim();
        break;
      }
    }

    // ========================================
    // EDUCATION
    // ========================================

    const educationKeywords = [
      "B.Tech",
      "B.E",
      "Bachelor",
      "Bachelors",
      "M.Tech",
      "M.E",
      "Master",
      "Masters",
      "MCA",
      "BCA",
      "MBA",
      "B.Sc",
      "M.Sc",
      "Computer Science",
      "Information Technology",
    ];

    const education = educationKeywords.filter((item) =>
      lowerText.includes(item.toLowerCase())
    );

    // ========================================
    // EMAIL
    // ========================================

    const emailMatch = extractedText.match(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
    );

    const email = emailMatch
      ? emailMatch[0]
      : "Not Detected";

    // ========================================
    // PHONE
    // ========================================

    const phoneMatch = extractedText.match(
      /(?:\+91[-\s]?)?[6-9]\d{9}/g
    );

    const phone = phoneMatch
      ? phoneMatch[0]
      : "Not Detected";

    // ========================================
    // SUMMARY
    // ========================================

    const summary = getSection(
      extractedText,
      ["summary", "profile", "objective"],
      [
        "education",
        "skills summary",
        "skills",
        "internship experience",
        "experience",
        "project experience",
        "projects",
        "certifications",
        "certifications & achievements",
        "clubs",
      ]
    );

    // ========================================
    // PROJECTS
    // ========================================

    const projectSection = getSection(
      extractedText,
      [
        "project experience",
        "projects",
        "personal projects",
        "academic projects",
      ],
      [
        "certifications",
        "certifications & achievements",
        "clubs",
        "extracurricular",
        "achievements",
      ]
    );

    let projects = [];

    if (projectSection) {
      const lines = projectSection
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 5);

      let currentProject = null;

      for (const line of lines) {
        // Ignore bullet descriptions temporarily
        if (line.startsWith("•") || line.startsWith("-")) {
          continue;
        }

        // Detect likely project title
        if (
          !/^(designed|created|built|developed|applied|evaluated|identified|implemented|used|worked|analyzed)/i.test(
            line
          )
        ) {
          if (currentProject) {
            projects.push(currentProject);
          }

          currentProject = line;
        }
      }

      if (currentProject) {
        projects.push(currentProject);
      }

      projects = [...new Set(projects)]
        .filter((project) => project.length > 5)
        .slice(0, 10);
    }

    // ========================================
    // CERTIFICATIONS
    // ========================================

    const certificationSection = getSection(
      extractedText,
      ["certifications", "certificates", "certifications & achievements"],
      ["clubs", "extracurricular", "references"]
    );

    let certifications = [];

    if (certificationSection) {
      certifications = certificationSection
        .split("\n")
        .map((item) => item.trim())
        .filter(
          (item) =>
            item.length > 5 &&
            !/^(certifications|achievements)$/i.test(item)
        )
        .slice(0, 10);
    }

    // ========================================
    // INTERNSHIPS / EXPERIENCE
    // ========================================

    const experienceSection = getSection(
      extractedText,
      ["internship experience", "experience", "work experience"],
      [
        "project experience",
        "projects",
        "certifications",
        "certifications & achievements",
        "clubs",
        "extracurricular",
      ]
    );

    let internships = [];

    if (experienceSection) {
      internships = experienceSection
        .split("\n")
        .map((item) => item.trim())
        .filter(
          (item) =>
            item.length > 10 &&
            !/^(internship experience|experience|work experience)$/i.test(
              item
            )
        )
        .slice(0, 10);
    }

    // ========================================
    // ATS SCORE
    // ========================================

    let atsScore = 0;

    if (email !== "Not Detected") {
      atsScore += 10;
    }

    if (phone !== "Not Detected") {
      atsScore += 10;
    }

    if (skills.length >= 8) {
      atsScore += 25;
    } else if (skills.length >= 5) {
      atsScore += 20;
    } else if (skills.length >= 3) {
      atsScore += 15;
    }

    if (education.length > 0) {
      atsScore += 15;
    }

    if (experience !== "Not Specified" || internships.length > 0) {
      atsScore += 15;
    }

    if (projects.length > 0) {
      atsScore += 15;
    }

    if (certifications.length > 0) {
      atsScore += 10;
    }

    atsScore = Math.min(atsScore, 100);

    // ========================================
    // ATS SUGGESTIONS
    // ========================================

    const suggestions = [];

    if (email === "Not Detected") {
      suggestions.push("Add a professional email address.");
    }

    if (phone === "Not Detected") {
      suggestions.push("Add a valid contact phone number.");
    }

    if (skills.length < 5) {
      suggestions.push(
        "Add more relevant technical skills and job-specific keywords."
      );
    }

    if (education.length === 0) {
      suggestions.push(
        "Add your educational qualification clearly."
      );
    }

    if (projects.length < 2) {
      suggestions.push(
        "Add more projects with measurable results."
      );
    }

    if (certifications.length === 0) {
      suggestions.push(
        "Add relevant certifications to strengthen your resume."
      );
    }

    if (summary.length < 100) {
      suggestions.push(
        "Add a concise professional summary at the beginning of the resume."
      );
    }

    if (suggestions.length === 0) {
      suggestions.push(
        "Your resume contains strong core sections. Continue tailoring keywords to each job description."
      );
    }

    // ========================================
    // RESPONSE
    // ========================================

    res.json({
      success: true,

      resumeAnalysis: {
        fileName: req.file.originalname,

        contact: {
          email,
          phone,
        },

        skills,

        experience,

        education,

        summary: summary || "Not Detected",

        internships,

        projects,

        certifications,

        atsScore,

        suggestions,

        extractedText,
      },
    });
  } catch (error) {
    console.error(
      "❌ Resume Analyzer Error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Unable to analyze the resume. Please make sure the file is a valid PDF or DOCX.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
});

module.exports = router;