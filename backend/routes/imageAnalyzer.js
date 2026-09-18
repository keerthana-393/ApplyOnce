const express = require("express");
const multer = require("multer");
const Tesseract = require("tesseract.js");
const sharp = require("sharp");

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
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// ========================================
// ANALYZE JOB SCREENSHOT
// ========================================

router.post(
  "/analyze-image",
  upload.single("image"),
  async (req, res) => {
    try {
      // ========================================
      // CHECK IMAGE
      // ========================================

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a job screenshot.",
        });
      }

      console.log(
        "🖼️ Image received:",
        req.file.originalname
      );

      // ========================================
      // IMAGE PREPROCESSING USING SHARP
      // ========================================

      console.log("🔧 Improving image quality for OCR...");

      const processedImage = await sharp(req.file.buffer)
        .resize({
          width: 1800,
          withoutEnlargement: false,
        })
        .grayscale()
        .normalize()
        .sharpen()
        .png()
        .toBuffer();

      console.log("✅ Image preprocessing completed");

      // ========================================
      // OCR
      // ========================================

      console.log("🔍 Starting OCR...");

      const result = await Tesseract.recognize(
        processedImage,
        "eng",
        {
          logger: (info) => {
            if (info.status === "recognizing text") {
              console.log(
                `OCR Progress: ${Math.round(
                  info.progress * 100
                )}%`
              );
            }
          },
        }
      );

      const extractedText = result.data.text
        .replace(/\r/g, "")
        .replace(/[ \t]+/g, " ")
        .trim();

      console.log("📝 Extracted text:");
      console.log(extractedText);

      // ========================================
      // CHECK OCR RESULT
      // ========================================

      if (!extractedText) {
        return res.status(400).json({
          success: false,
          message:
            "Could not read text from this image. Please upload a clearer screenshot.",
        });
      }

      const lowerText = extractedText.toLowerCase();

      // ========================================
      // SKILLS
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
      ];

      const skills = skillsList.filter((skill) =>
        lowerText.includes(skill.toLowerCase())
      );

      // ========================================
      // EXPERIENCE
      // ========================================

      const experiencePatterns = [
        /\b\d+\s*(?:to|-)\s*\d+\s*years?\b/i,
        /\b\d+\+?\s*years?\s*(?:of\s*)?experience\b/i,
        /\b\d+\+?\s*years?\b/i,
      ];

      let experience = "Not Specified";

      for (const pattern of experiencePatterns) {
        const match = extractedText.match(pattern);

        if (match) {
          experience = match[0];
          break;
        }
      }

      // ========================================
      // EMPLOYMENT TYPE
      // ========================================

      let employmentType = "Not Specified";

      if (/internship|intern/i.test(extractedText)) {
        employmentType = "Internship";
      } else if (/full[- ]?time/i.test(extractedText)) {
        employmentType = "Full Time";
      } else if (/part[- ]?time/i.test(extractedText)) {
        employmentType = "Part Time";
      } else if (/contract/i.test(extractedText)) {
        employmentType = "Contract";
      }

      // ========================================
      // LOCATION
      // ========================================

      const locations = [
        "Hyderabad",
        "Bangalore",
        "Bengaluru",
        "Chennai",
        "Pune",
        "Mumbai",
        "Delhi",
        "Gurugram",
        "Gurgaon",
        "Noida",
        "Kolkata",
        "Coimbatore",
        "Mysore",
        "Ahmedabad",
        "Remote",
      ];

      let location = "Not Detected";

      for (const city of locations) {
        if (
          lowerText.includes(city.toLowerCase())
        ) {
          location = city;
          break;
        }
      }

      // ========================================
      // JOB TITLE
      // ========================================

      const jobTitles = [
        "Software Engineer",
        "Software Developer",
        "Full Stack Developer",
        "Frontend Developer",
        "Backend Developer",
        "Web Developer",
        "React Developer",
        "Node.js Developer",
        "Java Developer",
        "Python Developer",
        "Data Analyst",
        "Data Scientist",
        "Machine Learning Engineer",
        "DevOps Engineer",
        "Cloud Engineer",
        "Intern",
      ];

      let title = "Job Title Not Detected";

      for (const jobTitle of jobTitles) {
        if (
          lowerText.includes(
            jobTitle.toLowerCase()
          )
        ) {
          title = jobTitle;
          break;
        }
      }

      // ========================================
      // COMPANY
      // ========================================

      let company = "Company Not Detected";

      const companyPatterns = [
        /company\s*[:\-]\s*([^\n]+)/i,
        /organization\s*[:\-]\s*([^\n]+)/i,
        /at\s+([A-Z][A-Za-z0-9&.\- ]{2,50})/i,
      ];

      for (const pattern of companyPatterns) {
        const match = extractedText.match(pattern);

        if (match && match[1]) {
          company = match[1].trim();
          break;
        }
      }

      // ========================================
      // DESCRIPTION
      // ========================================

      const description =
        extractedText.length > 100
          ? extractedText.substring(0, 1500)
          : extractedText;

      // ========================================
      // APPLICATION LINKS
      // ========================================

      const links =
        extractedText.match(
          /https?:\/\/[^\s]+/gi
        ) || [];

      // ========================================
      // RESPONSE
      // ========================================

      res.json({
        success: true,

        imageAnalysis: {
          extractedText,

          job: {
            title,
            company,
            location,
            experience,
            employmentType,
            skills,
            description,
          },

          applicationLinks: [
            ...new Set(links),
          ],
        },
      });
    } catch (error) {
      console.error(
        "❌ Image Analyzer Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Unable to analyze the uploaded image.",
      });
    }
  }
);

module.exports = router;