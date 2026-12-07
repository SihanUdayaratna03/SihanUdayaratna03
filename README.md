<!-- palette: void #0B0B14 · cyan #00E5FF · violet #9B5CFF · magenta #FF2FD0 -->

<div align="center">

<img width="100%" alt="Sihan Udayaratna — platform engineering · kubernetes · go" src="https://capsule-render.vercel.app/api?type=waving&height=210&section=header&color=0:00E5FF,50:9B5CFF,100:FF2FD0&text=Sihan%20Udayaratna&fontColor=0B0B14&fontSize=52&fontAlignY=36&animation=fadeIn&desc=platform%20engineering%20%C2%B7%20kubernetes%20%C2%B7%20go&descSize=16&descAlignY=56" />

<img alt="Per-PR preview environments on Kubernetes · Go controllers, GitOps, Terraform on AWS · Agents that remember why decisions were made · CS @ SLIIT, Colombo" src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=500&size=17&duration=3000&pause=1600&color=9B5CFF&center=true&vCenter=true&width=600&height=36&lines=Per-PR+preview+environments+on+Kubernetes;Go+controllers+%C2%B7+GitOps+%C2%B7+Terraform+on+AWS;Agents+that+remember+why+decisions+were+made;CS+%40+SLIIT+%C2%B7+Colombo%2C+Sri+Lanka" />

</div>

I build the layer most developers would rather not think about. Right now that's **[Launchpad](https://github.com/SihanUdayaratna03/launchpad)**: open a pull request and it gets its own preview environment on Kubernetes. A Go webhook controller creates it, a TTL reaper tears it down, and Terraform provisions the AWS underneath. Its twin, **[launchpad-config](https://github.com/SihanUdayaratna03/launchpad-config)**, keeps the whole platform as GitOps state (Helm charts, Argo CD apps, Kyverno policies, monitoring), with one switch to run it on OpenChoreo instead. I'm a CS undergraduate at SLIIT in Colombo, working toward platform engineering: the internal tooling that lets a team ship without having to understand the cluster.

<p align="center"><img src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/divider.svg" width="100%" alt="" /></p>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/stack-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/stack-light.svg" />
  <img width="92%" alt="My stack, drawn as a stack. Languages: Python, Go, TypeScript, Java. Tools: React, Docker, Kubernetes, Terraform, Argo CD. Data: PostgreSQL, MongoDB, Redis. Cloud: AWS, Google Cloud." src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/stack-dark.svg" />
</picture>

</div>

<p align="center"><img src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/divider.svg" width="100%" alt="" /></p>

<p align="center">
  <img height="165" alt="GitHub stats" src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/cards/stats.svg" />
  <img height="165" alt="Most used languages" src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/cards/top-langs.svg" />
</p>
<p align="center">
  <img width="60%" alt="Contribution streak" src="https://streak-stats.demolab.com?user=SihanUdayaratna03&hide_border=true&background=0B0B14&stroke=9B5CFF&ring=9B5CFF&fire=FF2FD0&currStreakNum=00E5FF&sideNums=00E5FF&currStreakLabel=FF2FD0&sideLabels=9B5CFF&dates=9B5CFF" />
</p>

<p align="center"><img src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/divider.svg" width="100%" alt="" /></p>

<p align="center">
  <a href="https://github.com/SihanUdayaratna03/launchpad"><img width="49%" alt="launchpad" src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/cards/pin-launchpad.svg" /></a>
  <a href="https://github.com/SihanUdayaratna03/launchpad-config"><img width="49%" alt="launchpad-config" src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/cards/pin-launchpad-config.svg" /></a>
  <a href="https://github.com/SihanUdayaratna03/Praxis-Agents"><img width="49%" alt="Praxis-Agents" src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/cards/pin-praxis-agents.svg" /></a>
  <a href="https://github.com/SihanUdayaratna03/Astro-AI"><img width="49%" alt="Astro-AI" src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/cards/pin-astro-ai.svg" /></a>
</p>

<p align="center"><img src="https://raw.githubusercontent.com/SihanUdayaratna03/SihanUdayaratna03/main/assets/divider.svg" width="100%" alt="" /></p>

<details>
<summary><b>Currently building</b></summary>
<br />

- **[Launchpad](https://github.com/SihanUdayaratna03/launchpad)**: per-PR preview environments on Kubernetes, with OpenChoreo or Argo CD as the backend. Go webhook controller, TTL reaper, Terraform on AWS.
- **[launchpad-config](https://github.com/SihanUdayaratna03/launchpad-config)**: the GitOps desired state behind it. Helm charts, Argo CD applications, Kyverno policies and monitoring.
- **[Praxis-Agents](https://github.com/SihanUdayaratna03/Praxis-Agents)**: an organizational memory and calibration engine. Decisions that invalidate themselves; estimates that learn your bias.

</details>

<details>
<summary><b>How I work</b></summary>
<br />

- **Git is the source of truth.** Clusters converge to what's in the repo, never the other way round.
- **Guardrails are code.** Policies live in Kyverno, not in a wiki page someone forgets to read.
- **Everything I create has an owner and an expiry.** Preview environments get a TTL; nothing is left running on the bill.
- **Infrastructure is reviewed like application code.** Terraform goes through the same pull requests as everything else.

</details>

<details>
<summary><b>Reach me</b></summary>
<br />

<a href="https://sihan-udayaratna-n2lh.vercel.app/"><img alt="Portfolio" src="https://img.shields.io/badge/portfolio-sihan--udayaratna-0B0B14?style=for-the-badge&labelColor=00E5FF&logo=vercel&logoColor=0B0B14" /></a>
<a href="https://www.linkedin.com/in/sihan-udayaratna"><img alt="LinkedIn" src="https://img.shields.io/badge/linkedin-sihan--udayaratna-0B0B14?style=for-the-badge&labelColor=9B5CFF" /></a>
<a href="mailto:sihanudayaratna92@gmail.com"><img alt="Email" src="https://img.shields.io/badge/email-sihanudayaratna92%40gmail.com-0B0B14?style=for-the-badge&labelColor=FF2FD0&logo=gmail&logoColor=white" /></a>

</details>

<img width="100%" alt="" src="https://capsule-render.vercel.app/api?type=waving&height=110&section=footer&color=0:00E5FF,50:9B5CFF,100:FF2FD0" />
