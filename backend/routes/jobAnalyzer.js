const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");

const router = express.Router();

router.post("/analyze", async (req, res) => {
  try {
    const { url } = req.body;

    // =========================
    // 1. VALIDATE URL
    // =========================

    if (!url || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job URL is required",
      });
    }

    let targetUrl;

    try {
      targetUrl = new URL(url.trim()).href;
    } catch {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid URL",
      });
    }

    // =========================
    // 2. FETCH WEBSITE
    // =========================

    let response;

    try {
      response = await axios.get(targetUrl, {
        timeout: 15000,

        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",

          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",

          "Accept-Language": "en-US,en;q=0.9",
        },
      });
    } catch (error) {
      console.error(
        "Website fetch error:",
        error.response?.status || error.message
      );

      return res.status(502).json({
        success: false,
        message:
          "This website blocked automated access or could not be reached.",
      });
    }

    // =========================
    // 3. LOAD HTML
    // =========================

    const $ = cheerio.load(response.data);

    // =========================
    // 4. EXTRACT JSON-LD
    // =========================

    const structuredJobs = [];

    $('script[type="application/ld+json"]').each(
      (index, element) => {
        try {
          const raw = $(element).html();

          if (!raw) return;

          const data = JSON.parse(raw);

          const processData = (item) => {
            if (!item) return;

            if (Array.isArray(item)) {
              item.forEach(processData);
              return;
            }

            if (item["@graph"]) {
              item["@graph"].forEach(processData);
            }

            if (
              item["@type"] === "JobPosting" ||
              (Array.isArray(item["@type"]) &&
                item["@type"].includes("JobPosting"))
            ) {
              structuredJobs.push(item);
            }
          };

          processData(data);
        } catch {
          // Ignore invalid JSON-LD
        }
      }
    );

    const jobData = structuredJobs[0] || null;

    // =========================
    // 5. SAVE PAGE INFORMATION
    // =========================

    const pageTitle =
      jobData?.title ||
      $("meta[property='og:title']").attr("content") ||
      $("title").text() ||
      $("h1").first().text() ||
      "Job Title Not Detected";

    // =========================
    // 6. COMPANY DETECTION
    // =========================

    let company = "Company Not Detected";

    if (jobData?.hiringOrganization) {
      if (typeof jobData.hiringOrganization === "string") {
        company = jobData.hiringOrganization;
      } else {
        company =
          jobData.hiringOrganization.name ||
          company;
      }
    }

    // Greenhouse fallback
    if (company === "Company Not Detected") {
      const greenhouseMatch = targetUrl.match(
        /greenhouse\.io\/([^/]+)/i
      );

      if (greenhouseMatch) {
        company = greenhouseMatch[1]
          .replace(/-/g, " ")
          .replace(/\b\w/g, (letter) =>
            letter.toUpperCase()
          );
      }
    }

    // Meta fallback
    if (company === "Company Not Detected") {
      const siteName =
        $("meta[property='og:site_name']").attr(
          "content"
        );

      if (siteName) {
        company = siteName.trim();
      }
    }

    // =========================
    // 7. DESCRIPTION
    // =========================

    let description = "";

    if (jobData?.description) {
      description = String(jobData.description)
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    // Try common job description containers
    if (!description) {
      const descriptionSelectors = [
        "[class*='job-description']",
        "[class*='jobDescription']",
        "[id*='job-description']",
        "[id*='jobDescription']",
        "[class*='description']",
        "article",
      ];

      for (const selector of descriptionSelectors) {
        const text = $(selector)
          .first()
          .text()
          .replace(/\s+/g, " ")
          .trim();

        if (text.length > 150) {
          description = text;
          break;
        }
      }
    }

    // Fallback: use paragraphs instead of entire body
    if (!description) {
      const paragraphs = [];

      $("p").each((index, element) => {
        const text = $(element)
          .text()
          .replace(/\s+/g, " ")
          .trim();

        if (text.length > 40) {
          paragraphs.push(text);
        }
      });

      description = paragraphs
        .slice(0, 15)
        .join(" ");
    }

    // =========================
    // 8. CREATE CLEAN BODY TEXT
    // =========================

    // Remove application form BEFORE extracting
    $(
      "form, input, textarea, select, button, script, style, noscript, svg"
    ).remove();

    const bodyText = $("body")
      .text()
      .replace(/\s+/g, " ")
      .trim();

    // =========================
    // 9. LOCATION
    // =========================

    let location = "Location Not Detected";

    if (jobData?.jobLocation) {
      const locations = Array.isArray(jobData.jobLocation)
        ? jobData.jobLocation
        : [jobData.jobLocation];

      const locationParts = locations
        .map((loc) => {
          const address = loc?.address;

          if (!address) return "";

          if (typeof address === "string") {
            return address;
          }

          return [
            address.streetAddress,
            address.addressLocality,
            address.addressRegion,
            address.addressCountry,
          ]
            .filter(Boolean)
            .join(", ");
        })
        .filter(Boolean);

      if (locationParts.length > 0) {
        location = [
          ...new Set(locationParts),
        ].join(" | ");
      }
    }

    // IMPORTANT:
    // Only use controlled location patterns as fallback
    if (location === "Location Not Detected") {
      const knownLocations = [
        "Hyderabad",
        "Bangalore",
        "Bengaluru",
        "Chennai",
        "Pune",
        "Mumbai",
        "Delhi",
        "New Delhi",
        "Gurugram",
        "Gurgaon",
        "Noida",
        "Kolkata",
        "Ahmedabad",
        "Remote",
      ];

      for (const city of knownLocations) {
        if (
          new RegExp(`\\b${city}\\b`, "i").test(
            bodyText
          )
        ) {
          location = city;
          break;
        }
      }
    }

    // =========================
    // 10. EMPLOYMENT TYPE
    // =========================

    let employmentType = "Not Specified";

    if (jobData?.employmentType) {
      const types = Array.isArray(
        jobData.employmentType
      )
        ? jobData.employmentType
        : [jobData.employmentType];

      employmentType = types.join(", ");
    }

    if (employmentType === "Not Specified") {
      const employmentTypes = [
        "Full-time",
        "Part-time",
        "Contract",
        "Temporary",
        "Internship",
        "Freelance",
      ];

      for (const type of employmentTypes) {
        if (
          new RegExp(`\\b${type}\\b`, "i").test(
            bodyText
          )
        ) {
          employmentType = type;
          break;
        }
      }
    }

    // =========================
    // 11. EXPERIENCE
    // =========================

    let experience = "Not Specified";

    const experiencePatterns = [
      /\b\d+\s*[-–]\s*\d+\s+years?\b/i,
      /\b\d+\s*\+\s*years?\b/i,
      /\b\d+\s+to\s+\d+\s+years?\b/i,
      /\bminimum\s+\d+\s+years?\b/i,
      /\b\d+\s+years?\s+of\s+experience\b/i,
    ];

    for (const pattern of experiencePatterns) {
      const match = bodyText.match(pattern);

      if (match) {
        experience = match[0].trim();
        break;
      }
    }

    // =========================
    // 12. SALARY
    // =========================

    let salary = [];

    if (jobData?.baseSalary) {
      const baseSalary = jobData.baseSalary;

      if (baseSalary.value) {
        if (
          typeof baseSalary.value === "object"
        ) {
          const min = baseSalary.value.minValue;
          const max = baseSalary.value.maxValue;
          const currency =
            baseSalary.currency || "";

          if (min && max) {
            salary.push(
              `${currency} ${min} - ${max}`
            );
          } else if (min) {
            salary.push(
              `${currency} ${min}`
            );
          }
        }
      }
    }

    if (salary.length === 0) {
      const salaryPattern =
        /(?:₹|\$|€|£)\s?[\d,]+(?:\s?-\s?(?:₹|\$|€|£)?\s?[\d,]+)?(?:\s?(?:per year|annually|\/year|LPA|lakhs?))?/gi;

      const matches =
        bodyText.match(salaryPattern) || [];

      salary = [
        ...new Set(matches),
      ].slice(0, 5);
    }

    // =========================
    // 13. SKILLS
    // =========================

    const skillList = [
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
      "Angular",
      "Vue.js",
      "Next.js",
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
    ];

    const skills = skillList.filter(
      (skill) =>
        bodyText
          .toLowerCase()
          .includes(skill.toLowerCase())
    );

    // =========================
    // 14. REQUIREMENTS
    // =========================

    const requirements = [];

    $("li").each((index, element) => {
      const text = $(element)
        .text()
        .replace(/\s+/g, " ")
        .trim();

      if (
        text.length >= 20 &&
        text.length <= 500
      ) {
        requirements.push(text);
      }
    });

    // =========================
    // 15. HEADINGS
    // =========================

    const headings = [];

    $("h1, h2, h3, h4").each(
      (index, element) => {
        const text = $(element)
          .text()
          .replace(/\s+/g, " ")
          .trim();

        if (
          text &&
          text.length < 150 &&
          !headings.includes(text)
        ) {
          headings.push(text);
        }
      }
    );

    // =========================
    // 16. APPLICATION LINKS
    // =========================

    const applicationLinks = [];

    $("a").each((index, element) => {
      const href = $(element).attr("href");

      const text = $(element)
        .text()
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

      if (!href) return;

      let fullUrl;

      try {
        fullUrl = new URL(
          href,
          targetUrl
        ).href;
      } catch {
        return;
      }

      const lowerUrl =
        fullUrl.toLowerCase();

      const isApplicationLink =
        text.includes("apply") ||
        text.includes("application") ||
        text.includes(
          "submit application"
        ) ||
        lowerUrl.includes("/apply") ||
        lowerUrl.includes("application");

      if (
        isApplicationLink &&
        !applicationLinks.includes(fullUrl)
      ) {
        applicationLinks.push(fullUrl);
      }
    });

    const applicationUrl =
      applicationLinks.length > 0
        ? applicationLinks[0]
        : null;

    // =========================
    // 17. CATEGORY
    // =========================

    let category = "Other";

    const categoryMap = {
      "Software Development": [
        "software",
        "developer",
        "frontend",
        "backend",
        "full stack",
        "fullstack",
        "web developer",
      ],

      "Data Science": [
        "data scientist",
        "data science",
        "machine learning",
        "artificial intelligence",
        "ai engineer",
      ],

      "DevOps / Cloud": [
        "devops",
        "cloud engineer",
        "aws",
        "azure",
        "kubernetes",
        "docker",
      ],

      "Testing / QA": [
        "qa engineer",
        "quality assurance",
        "test engineer",
        "automation tester",
      ],

      "UI/UX Design": [
        "ui designer",
        "ux designer",
        "product designer",
      ],

      "Product Management": [
        "product manager",
        "product management",
      ],

      "Cybersecurity": [
        "cyber security",
        "cybersecurity",
        "security engineer",
      ],
    };

    const searchableText =
      `${pageTitle} ${description}`.toLowerCase();

    for (
      const [categoryName, keywords] of Object.entries(
        categoryMap
      )
    ) {
      if (
        keywords.some((keyword) =>
          searchableText.includes(
            keyword
          )
        )
      ) {
        category = categoryName;
        break;
      }
    }

    // =========================
    // 18. FINAL RESPONSE
    // =========================

    res.json({
      success: true,

      job: {
        title: String(pageTitle).trim(),

        company,

        category,

        location,

        employmentType,

        experience,

        salary,

        skills,

        requirements: [
          ...new Set(requirements),
        ].slice(0, 20),

        description:
          description.substring(0, 6000),

        headings: [
          ...new Set(headings),
        ].slice(0, 30),
      },

      applicationUrl,

      applicationLinks: [
        ...new Set(applicationLinks),
      ].slice(0, 10),

      sourceUrl: targetUrl,

      analyzer: {
        structuredJobDataFound:
          Boolean(jobData),

        source: jobData
          ? "JobPosting structured data"
          : "HTML page analysis",
      },
    });
  } catch (error) {
    console.error(
      "❌ Job Analyzer Error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message:
        "Unable to analyze this job page.",
    });
  }
});

module.exports = router;