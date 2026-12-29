<p><a href="https://abdulghany-fullstack.vercel.app"><picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="assets/banner-dark-still.webp">
  <source media="(prefers-reduced-motion: reduce) and (min-width: 600px) and (max-width: 767px), (prefers-reduced-motion: reduce) and (min-width: 1012px)" srcset="assets/banner-light-still.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/banner-light-phone-still.webp">
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.webp">
  <source media="(prefers-color-scheme: light) and (min-width: 600px) and (max-width: 767px), (prefers-color-scheme: light) and (min-width: 1012px)" srcset="assets/banner-light.webp">
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light-phone.webp">
  <img src="assets/banner-light.webp" width="100%" alt="Ahmed M. Abd Elghany. In the dark theme, more than 5,000 shipping containers spell the name and a wave runs through them. In the light theme, a machine opens into the layers he works with: TypeScript, NestJS, Docker, Kubernetes and Azure.">
</picture></a></p>

**I'm a backend and platform engineer in Cairo.** I build services with TypeScript and NestJS, and run them on Azure and Kubernetes.

At Mo Works I move client apps to Azure Container Apps with OpenTofu, and build preview environments on AKS with Flux. That code is private, so I'm building a public version: [gitops-platform](https://github.com/Fighteros/gitops-platform). It's still in its first phase, and [its journal](https://github.com/Fighteros/gitops-platform/blob/main/docs/journal.md) starts with everything my own generator got wrong for Kubernetes.

I also have a fix in [openclaude](https://github.com/Twigpine/openclaude), a coding agent for the terminal with over 34,000 stars. [It keeps pasted screenshots from getting lost on Windows](https://github.com/Twigpine/openclaude/pull/1970), and most of its 2,199 lines are tests.

<p>
  <a href="https://abdulghany-fullstack.vercel.app"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-portfolio-dark.svg"><img src="assets/button-portfolio-light.svg" height="46" alt="Open my portfolio"></picture></a>&nbsp;
  <a href="https://abdulghany-fullstack.vercel.app/ar"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-arabic-dark.svg"><img src="assets/button-arabic-light.svg" height="46" alt="العربية: my portfolio in Arabic"></picture></a>&nbsp;
  <a href="https://www.linkedin.com/in/realahmedabdelghany/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-linkedin-dark.svg"><img src="assets/button-linkedin-light.svg" height="46" alt="LinkedIn"></picture></a>&nbsp;
  <a href="mailto:aabdulghany0011@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-email-dark.svg"><img src="assets/button-email-light.svg" height="46" alt="Email me"></picture></a>
</p>

## Projects

Links inside the text open the lines of code that do it.

<a href="https://github.com/Fighteros/SWE-Jobs"><picture><source media="(prefers-color-scheme: dark) and (min-width: 1100px)" srcset="assets/swe-jobs-dark.webp"><source media="(prefers-color-scheme: dark)" srcset="assets/swe-jobs-dark.webp" width="100%"><source media="(prefers-color-scheme: light) and (min-width: 1100px)" srcset="assets/swe-jobs-light.webp"><source media="(prefers-color-scheme: light)" srcset="assets/swe-jobs-light.webp" width="100%"><img src="assets/swe-jobs-light.webp" width="372" align="right" alt="How SWE-Jobs works: fetch from job boards, add country, seniority and topics, filter and deduplicate, queue in PostgreSQL, deliver to Telegram."></picture></a>

### [SWE-Jobs](https://github.com/Fighteros/SWE-Jobs)

A Telegram bot that collects software jobs from [32 sources](https://github.com/Fighteros/SWE-Jobs/blob/cb16c0bb5031e8223123de203da9da9dcfe2a7ff/sources/__init__.py#L39-L72), removes the duplicates and alerts people about the ones that fit. I forked [the original](https://github.com/AbdullahSoudi/SWE-Jobs), moved it to PostgreSQL and rebuilt how it delivers messages.

Every message is a row in the database. Workers [claim rows with `SKIP LOCKED`](https://github.com/Fighteros/SWE-Jobs/blob/cb16c0bb5031e8223123de203da9da9dcfe2a7ff/core/delivery_queue.py#L237-L260), [wait longer after every failure](https://github.com/Fighteros/SWE-Jobs/blob/cb16c0bb5031e8223123de203da9da9dcfe2a7ff/core/delivery_queue.py#L315-L323), and keep what they couldn't deliver. If the connection to Telegram gets stuck, [the bot rebuilds itself](https://github.com/Fighteros/SWE-Jobs/blob/cb16c0bb5031e8223123de203da9da9dcfe2a7ff/bot/polling.py#L140-L216) before it asks Docker for a restart.

<br clear="all">

<a href="https://github.com/Fighteros/NestOps"><picture><source media="(prefers-color-scheme: dark) and (min-width: 1100px)" srcset="assets/nestops-dark.webp"><source media="(prefers-color-scheme: dark)" srcset="assets/nestops-dark.webp" width="100%"><source media="(prefers-color-scheme: light) and (min-width: 1100px)" srcset="assets/nestops-light.webp"><source media="(prefers-color-scheme: light)" srcset="assets/nestops-light.webp" width="100%"><img src="assets/nestops-light.webp" width="372" align="right" alt="How NestOps works: run the command, copy the template, write package.json and .env.example, install dependencies."></picture></a>

### [NestOps](https://github.com/Fighteros/NestOps)

One command starts a NestJS API with [security headers](https://github.com/Fighteros/NestOps/blob/1bf969d707ff6ce525b348cb18003681e6bea4a1/src/main.ts#L25), [validation](https://github.com/Fighteros/NestOps/blob/1bf969d707ff6ce525b348cb18003681e6bea4a1/src/core/pipes/validation.pipe.ts), versioned routes, Swagger docs and [daily JSON logs](https://github.com/Fighteros/NestOps/blob/1bf969d707ff6ce525b348cb18003681e6bea4a1/src/common/logger/logger.config.ts#L8-L22) already set up. It's [on npm](https://www.npmjs.com/package/@fighteros/create-backend).

```sh
npx @fighteros/create-backend my-app
```

<br clear="all">

<a href="https://github.com/Fighteros/filemodule"><picture><source media="(prefers-color-scheme: dark) and (min-width: 1100px)" srcset="assets/filemodule-dark.webp"><source media="(prefers-color-scheme: dark)" srcset="assets/filemodule-dark.webp" width="100%"><source media="(prefers-color-scheme: light) and (min-width: 1100px)" srcset="assets/filemodule-light.webp"><source media="(prefers-color-scheme: light)" srcset="assets/filemodule-light.webp" width="100%"><img src="assets/filemodule-light.webp" width="372" align="right" alt="How Filemodule works: upload to temporary storage, get a temporary ID, commit the IDs to an owner, move to permanent storage."></picture></a>

### [Filemodule](https://github.com/Fighteros/filemodule)

File uploads for NestJS in two steps, so a form that never gets saved doesn't leave its files behind. An upload starts as a temporary record that [expires after a day](https://github.com/Fighteros/filemodule/blob/3a7561055e3f4254e34ff3929fdc1a5a3848bce1/src/modules/files/services/files.service.ts#L38). Saving the form [gives every file its owner in one transaction](https://github.com/Fighteros/filemodule/blob/3a7561055e3f4254e34ff3929fdc1a5a3848bce1/src/modules/files/services/files.service.ts#L61-L113), and [a nightly job](https://github.com/Fighteros/filemodule/blob/3a7561055e3f4254e34ff3929fdc1a5a3848bce1/src/modules/files/services/temp-cleanup.cron.ts#L12-L13) deletes the rest.

<br clear="all">

<p><picture>
  <source media="(prefers-color-scheme: dark) and (min-width: 600px) and (max-width: 767px), (prefers-color-scheme: dark) and (min-width: 1012px)" srcset="assets/chart-dark-wide.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/chart-dark-phone.svg">
  <source media="(prefers-color-scheme: light) and (min-width: 600px) and (max-width: 767px), (prefers-color-scheme: light) and (min-width: 1012px)" srcset="assets/chart-light-wide.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/chart-light-phone.svg">
  <img src="assets/chart-light-wide.svg" width="100%" alt="My GitHub contributions since 2020, private work included, drawn as stacks of containers. 2021 was the busiest year, and military service from February 2022 to November 2024 explains the quiet part.">
</picture></p>

<sub>The pictures come from the 3D code of my portfolio. [A small script](scripts/contributions.mjs) redraws the chart every night.</sub>
