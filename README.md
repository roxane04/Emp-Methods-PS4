# Maimonides' Rule Redux — interactive website

A simple multi-page HTML/CSS/JavaScript website for the Problem Set 4 project.

## Files

- `index.html` — research question and overview
- `rule.html` — interactive classroom simulator
- `evidence.html` — results table and coefficient plot
- `quiz.html` — three exam-style questions
- `style.css` — shared design
- `script.js` — simulator and evidence-chart functionality

## Preview locally

Open `index.html` in a browser. The other pages are linked through the navigation bar.

For a local development server, open this folder in VS Code and use the Live Server extension, or run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Push all files to the root of a GitHub repository.
2. Open the repository's **Settings → Pages**.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.

## Important data note

The user supplied the following coefficients and standard errors:
- 1999, specification 3: −0.260 (0.081)
- 1999, specification 9: −0.261 (0.113)
- 2019, November-based enrolment, specification 3: −0.0299 (0.0329)
- 2019, November-based enrolment, specification 7: 0.0158 (0.0436)
- Our baseline RD: reading −0.331 (0.426), mathematics −0.276 (0.549), first stage −3.558 (1.481), N = 503.

**Before submitting:** the user supplied one pair of 1999 coefficients and one pair of 2019 coefficients without explicitly identifying them as reading or mathematics. The website displays these four estimates with the outcome marked 'Outcome label to confirm'. Confirm the outcome mapping before describing them as reading or mathematics results.

Significance labels use an approximate two-sided 5% normal threshold, `abs(estimate / SE) > 1.96`. If the papers use a different inference convention (e.g. clustered finite-sample t critical values), update the labels and confidence intervals accordingly.
