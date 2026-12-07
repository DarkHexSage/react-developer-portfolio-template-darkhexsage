// Enter all your details in this file
// Logo images
import logogradient from "./assets/logo.svg";
import logo from "./assets/logo2.svg";
// Tech stack images
import html from "./assets/techstack/html.png";
import css from "./assets/techstack/css.png";
import azure from "./assets/techstack/azure.png";
import js from "./assets/techstack/js.png";
import react from "./assets/techstack/react.png";
import python from "./assets/techstack/python.png";
import kali from "./assets/techstack/kali.png";
import vscode from "./assets/techstack/vscode.png";
import github from "./assets/techstack/github.png";
import git from "./assets/techstack/git.png";
import npm from "./assets/techstack/npm.png";
import postman from "./assets/techstack/postman.png";
import prometheus from "./assets/techstack/prometheus.png";
import k8s from "./assets/techstack/k8s.png";
import linux from "./assets/techstack/linux.png";
import jenkins from "./assets/techstack/jenkins.png";
import docker from "./assets/techstack/docker.png";
import ansible from "./assets/techstack/ansible.png";
import terraform from "./assets/techstack/terraform.png";
import aws from "./assets/techstack/aws.png";
import grafana from "./assets/techstack/grafana.png";
import site from "./data/site.json";

// Logos
export const logos = {
  logogradient: logogradient,
  logo: logo,
};

// Profile, links, experience and certifications live in src/data/site.json.
// Edit them from /studio (paste a new photo or cert badge, change text, publish)
// or edit the JSON by hand. Images are served from /public.
export const personalDetails = site.personal;
export const contactDetails = site.contact;
export const workDetails = site.work;
export const certifications = site.certifications;
export const socialMediaUrl = {
  linkdein: site.social.linkedin,
  github: site.social.github,
  twitter: site.social.website,
};

// Tech stack — grouped so the page reads as a toolkit, not a logo wall
export const techStack = [
  {
    group: "Cloud & platform",
    items: [
      { name: "Kubernetes", img: k8s },
      { name: "Docker", img: docker },
      { name: "AWS", img: aws },
      { name: "Azure", img: azure },
      { name: "Terraform", img: terraform },
      { name: "Ansible", img: ansible },
      { name: "Linux", img: linux },
    ],
  },
  {
    group: "Delivery & observability",
    items: [
      { name: "Jenkins", img: jenkins },
      { name: "Prometheus", img: prometheus },
      { name: "Grafana", img: grafana },
      { name: "Git", img: git },
      { name: "GitHub", img: github },
    ],
  },
  {
    group: "Code & testing",
    items: [
      { name: "Python", img: python },
      { name: "JavaScript", img: js },
      { name: "React", img: react },
      { name: "HTML", img: html },
      { name: "CSS", img: css },
      { name: "Kali Linux", img: kali },
      { name: "Postman", img: postman },
      { name: "npm", img: npm },
      { name: "VS Code", img: vscode },
    ],
  },
];

// Projects live in src/data/projects.json — add them from /studio
// (paste an image, fill in the fields, publish) or edit the JSON by hand.
export { default as projectDetails } from "./data/projects.json";

// Where /studio publishes to. Must match the repo Netlify builds from.
export const studioConfig = {
  owner: "DarkHexSage",
  repo: "react-developer-portfolio-template-darkhexsage",
  branch: "main",
  projectsPath: "src/data/projects.json",
  sitePath: "src/data/site.json",
  publicDir: "public",
};

