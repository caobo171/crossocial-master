# Crossocial

An end-to-end marketing and go-to-market suite. Each product is its own git
repository and deploys on its own; this folder only groups them.

| Folder | Product | Role in the funnel | Repo |
|---|---|---|---|
| `social/` | Crossocial Social | Schedule and publish social posts | caobo171/crossocial |
| `social-workspace/` | (git worktree of `social/`) | Second checkout for parallel work | same repo |
| `seo/` | Crossocial SEO | SEO research, rank tracking, AI visibility | caobo171/crosseo |
| `email/` | Crossocial Email | Transactional email, campaigns, automation | caobo171/plunk |
| `newsletter/` | Crossocial Newsletter | Newsletters, pay per email sent | caobo171/mailcheap |
| `insights/` | Crossocial Insights | Feedback, roadmap, changelog, help center and the customer widget | caobo171/insights, branch crossocial (fork of QuackbackIO/quackback, AGPL-3.0) |
| `addons/care/` | Crossocial Care (add-on) | Customer care: conversations, inbox | caobo171/chatwoot |

Customer care is an add-on, not part of the core suite.

`social-workspace/` and `social/.claude/worktrees/*` are worktrees of
`social/`. If you move any of them, run `git worktree repair` from `social/`.

## Cloning

Every product is a git submodule pointing at its own private repository, so
cloning needs access to each of them:

    git clone --recurse-submodules git@github.com:caobo171/crossocial-master.git

Work and deploy inside each product folder as before; commit there and push
to that product's repository. Commit here only to move a product's pinned
commit (`git add <folder>`) or to change suite-level files.

## Deploying

Each product deploys on its own. After a deploy, move its pin here
(`git add <folder>`), so this repo always points at what is live.

| Product | Host | How |
|---|---|---|
| Social | `wele_eu`, `/root/crossocial` | `git push origin master`, then on the server run `script.sh` in a login shell (see below). The script pulls, builds, migrates and restarts. |
| SEO | `xuongjoke`, `/srv/open-seo` | `git push xuongjoke main`. The repo's post-receive hook runs `/srv/open-seo/deploy.sh`. Also push `main` to `crosseo` on GitHub. |
| Email | `xuongjoke`, `/srv/plunk` | `git push xuongjoke next:main`. The hook runs `/srv/plunk/deploy.sh`. Also push `next` to `caobo171` on GitHub. |
| Newsletter | `xuongjoke`, `/srv/mailcheap` | `git push xuongjoke main`. The hook runs `/srv/mailcheap/deploy.sh`. Also push `main` to `caobo171` on GitHub. |
| Insights | `xuongjoke`, `/srv/insights`, https://insights.crossocial.com | Build locally with Bun 1.4.0, upload the bundle to `/srv/insights/releases/<commit>`, point `/srv/insights/app` at it and `systemctl restart insights` (migrations run on start). Steps in `insights/CROSSOCIAL.md`. Push `crossocial` to `caobo171/insights`. |
| Care | `xuongjoke`, `/srv/chatwoot` | `git push server <branch>`, then as root on the server `/srv/chatwoot/deploy.sh <commit>`. Also push to `fork` on GitHub. The asset build takes a long time. |

Social's deploy needs Node 22. A plain `ssh wele_eu '...'` gets the system
Node 18, and `script.sh` stops at preflight. Run it in a login shell so nvm
loads, and log to `_ops`, per the `/root` rules on that server:

    ssh wele_eu 'cd /root/crossocial && nohup bash -lic "cd /root/crossocial && ./script.sh" \
      > /root/_ops/logs/deploy/crossocial-$(date +%Y%m%d-%H%M).log 2>&1 < /dev/null &'

`xuongjoke` has 4 GB of RAM. Deploy its four products one at a time, and wait
for each deploy to finish before you push the next. Builds that run in
parallel run out of memory. On 2026-12-11, Care's Vite build was killed while
SEO, Email and Newsletter were building. Check that nothing is running first:

    ssh xuongjoke 'pgrep -af "/srv/[a-z-]*/deploy.sh"'
