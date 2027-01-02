const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const ROOT_DIR = path.join(
    process.cwd(),
    "Data Structures & Algorithms"
);

const REPORT_FILE = path.join(
    process.cwd(),
    "complexity-report.md"
);

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const MAX_FILE_SIZE = 30000;

const schema = {
    type: "object",
    properties: {
        time_complexity: {
            type: "string"
        },
        space_complexity: {
            type: "string"
        },
        best_case: {
            type: "string"
        },
        worst_case: {
            type: "string"
        },
        explanation: {
            type: "string"
        },
        confidence: {
            type: "string",
            enum: ["High", "Medium", "Low"]
        }
    },
    required: [
        "time_complexity",
        "space_complexity",
        "best_case",
        "worst_case",
        "explanation",
        "confidence"
    ],
    additionalProperties: false
};

// Find all C++ files recursively.
function getCppFiles(directory) {
    let files = [];

    if (!fs.existsSync(directory)) {
        return files;
    }

    const entries = fs.readdirSync(directory, {
        withFileTypes: true
    });

    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            files = files.concat(getCppFiles(fullPath));
        } else if (entry.isFile() && entry.name.endsWith(".cpp")) {
            files.push(fullPath);
        }
    }

    return files;
}

// Analyze one C++ file using OpenAI.
async function analyzeFile(file) {
    const code = fs.readFileSync(file, "utf8");

    if (code.length > MAX_FILE_SIZE) {
        return {
            skipped: true,
            reason: `File exceeds ${MAX_FILE_SIZE} characters.`
        };
    }

    const response = await client.responses.create({
        model: MODEL,

        instructions: `
You are an expert C++ Data Structures and Algorithms reviewer.

Analyze the actual algorithm implemented in the provided C++ source code.

Determine:

1. Overall time complexity in Big-O notation.
2. Auxiliary space complexity in Big-O notation.
3. Best-case time complexity, where meaningful.
4. Worst-case time complexity.
5. A short explanation of the analysis.

Important rules:

- Do not simply count nested loops.
- Understand the algorithm and its input size.
- Consider sorting, recursion, binary search, hash maps,
  STL operations, and data structures.
- Consider whether loops depend on different input variables.
- Distinguish auxiliary space from input storage.
- Do not assume that every nested loop is O(n^2).
- Consider recursion stack space.
- Mention amortized complexity when relevant.
- If complexity cannot be determined precisely,
  state your assumptions in the explanation.
- Do not invent input constraints.
- Analyze the implementation, not the intended optimal solution.
- Return only the requested structured result.
        `,

        input: `
Analyze this C++ file.

File: ${path.basename(file)}

Source code:

${code}
        `,

        text: {
            format: {
                type: "json_schema",
                name: "complexity_analysis",
                strict: true,
                schema: schema
            }
        }
    });

    if (!response.output_text) {
        throw new Error("The AI returned an empty response.");
    }

    return JSON.parse(response.output_text);
}

// Generate Markdown report.
function generateReport(results) {
    let report = `
# C++ Time and Space Complexity Report

Generated automatically using AI.

**Model:** ${MODEL}

**Total files:** ${results.length}

---

`;

    for (const result of results) {
        report += `
## ${result.file}

`;

        if (result.analysis.skipped) {
            report += `
**Status:** Skipped

**Reason:** ${result.analysis.reason}

---
`;
            continue;
        }

        const a = result.analysis;

        report += `
| Metric | Analysis |
|---|---|
| Time Complexity | \`${a.time_complexity}\` |
| Space Complexity | \`${a.space_complexity}\` |
| Best Case | \`${a.best_case}\` |
| Worst Case | \`${a.worst_case}\` |
| Confidence | ${a.confidence} |

**Explanation:**

${a.explanation}

---

`;
    }

    report += `
> Note: These are AI-generated estimates based on source code.
> They are not formal proofs or execution-time measurements.
`;

    return report;
}

// Main execution.
async function main() {
    console.log("Starting C++ complexity analysis...");

    const files = getCppFiles(ROOT_DIR);

    if (files.length === 0) {
        console.log("No C++ files found.");

        fs.writeFileSync(
            REPORT_FILE,
            "# C++ Complexity Report\n\nNo C++ files found.\n"
        );

        return;
    }

    console.log(`Found ${files.length} C++ files.`);

    const results = [];

    for (const file of files) {
        const relativePath = path.relative(
            process.cwd(),
            file
        );

        console.log(`Analyzing: ${relativePath}`);

        try {
            const analysis = await analyzeFile(file);

            results.push({
                file: relativePath,
                analysis: analysis
            });

            if (analysis.skipped) {
                console.log(`Skipped: ${relativePath}`);
            } else {
                console.log(
                    `Time: ${analysis.time_complexity}`
                );

                console.log(
                    `Space: ${analysis.space_complexity}`
                );
            }

        } catch (error) {
            console.error(
                `Failed to analyze ${relativePath}:`,
                error.message
            );

            results.push({
                file: relativePath,
                analysis: {
                    skipped: true,
                    reason: `Analysis failed: ${error.message}`
                }
            });
        }
    }

    const report = generateReport(results);

    fs.writeFileSync(REPORT_FILE, report);

    // Also display the report in GitHub Actions.
    if (process.env.GITHUB_STEP_SUMMARY) {
        fs.appendFileSync(
            process.env.GITHUB_STEP_SUMMARY,
            report
        );
    }

    console.log("\nComplexity analysis completed.");

    console.log(`Report generated: ${REPORT_FILE}`);

    if (results.some(r =>
        r.analysis.reason?.startsWith("Analysis failed:")
    )) {
        process.exitCode = 1;
    }
}

main().catch(error => {
    console.error("Complexity analysis failed:", error);
    process.exitCode = 1;
});
