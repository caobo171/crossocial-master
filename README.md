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
