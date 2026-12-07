# React Developer Portfolio template
#### Live Demo https://react-portfolio-v1.netlify.app/
#### Figma Design https://www.figma.com/community/file/1116246660507537002
### Preview ( Dark Mode )

<img src="/preview.gif" alt="preview" width="600px" />

## Editing your portfolio (the easy way)

Open **`/studio`** on your deployed site (or `http://localhost:3000/studio` locally). It isn't linked in the nav and is hidden from search engines. It has four tabs:

- **Projects**: add, edit, reorder, remove (steps below)
- **Profile**: photo, name, role, location, tagline, About text, email and social links
- **Certifications**: paste a badge, give it a short and full name, reorder or remove
- **Experience**: add, edit, reorder or remove roles (the top one is your current job)

Every image you paste is resized and converted to WebP in the browser. All tabs publish together in one commit.

### Adding a project

1. **Paste a screenshot** anywhere on the page (Ctrl+V / ⌘V), drop an image, or click the image box. It's resized to 1600px wide and converted to WebP in your browser.
2. Paste the **GitHub link** and press **Autofill** to pull the title, description, homepage and languages from the repo.
3. Adjust the fields, press **Add project**. Reorder, edit or remove projects in the list below.
4. Press **Publish**. Images, `src/data/projects.json` and `src/data/site.json` are committed to GitHub in one commit, and Netlify redeploys.

Publishing needs a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) scoped to *only this repository* with **Contents: Read and write**. The token stays in your browser (only saved if you tick "Remember") and is only sent to `api.github.com`.

No token? Press **Download files**. JSON files go in `src/data/`; each image's name starts with its folder (`certs__oscp.webp` goes to `public/certs/oscp.webp`). Then commit.

Where things live: profile, links, experience and certifications are in `src/data/site.json`; projects in `src/data/projects.json`; images in `public/images/`, `public/certs/` and `public/projects/`. The tech stack logos are still set in `src/Details.js`.

### By hand
Drop the image in `public/projects/` and add an entry to `src/data/projects.json`:

```json
{
  "id": "my-tool",
  "title": "My Tool",
  "image": "/projects/my-tool.webp",
  "description": "What it does.",
  "techstack": ["Go", "Kubernetes"],
  "previewLink": "https://example.com",
  "githubLink": "https://github.com/DarkHexSage/my-tool"
}
```

Projects show in file order; the first three also appear on the home page.

## Follow Below instructions to add your deatils in the portfolio..

### Change and customize every section according to your need, All you need to do is edit `/src/Details.js`

#### Open `/src/Details.js` & modify it as per your need.

```javascript
/ Enter your Personal Details here
export const personalDetails = {
  name: "Pavan MG",
  tagline: "I build things for web",
  img: profile,
  about: `Lorem Ipsum is simply dummy text of the printing and typesetting industry.
  Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, 
  when an unknown printer took a galley of type and scrambled it to make a type specimen book.`,
};

// Enter your Social Media URLs here
export const socialMediaUrl = {
  linkdein: "https://www.linkedin.com/",
  github: "https://www.github.com/",
  twitter: "https://twitter.com/",
  instagram: "https://www.instagram.com/",
};

// Enter your Work Experience here
export const workDetails = [
  {
    Position: "Frontend Web Developer",
    Company: `Company Name here`,
    Location: "Bengaluru",
    Type: "Full Time",
    Duration: "Sep 2021 - Dec 2021",
  }
];

// Enter your Education Details here
export const eduDetails = { ... };

// Tech Stack and Tools
export const techStackDetails = { ... };

// Enter your Project Details here
export const projectDetails = [ ... ];

// Enter your Contact Details here
export const contactDetails = { ... };
```
