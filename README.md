<div align="center">

<a href="https://mifurm.github.io/blog/articles/beyond-data-residency/">
  <img src="articles/beyond-data-residency/images/cover.svg" alt="Beyond Data Residency: Architecting truly disconnected AI with Azure Local. An AI core inside a dashed isolation boundary, disconnected from the cloud." width="100%">
</a>

# Michal Furmankiewicz · Blog

**Architecture notes on Azure, AI and sovereign cloud.**

[**Read the latest article on the web →**](https://mifurm.github.io/blog/articles/beyond-data-residency/)

</div>

## Articles

### [Beyond Data Residency: Architecting Truly Disconnected AI with Azure Local](articles/beyond-data-residency/README.md)

*An architectural perspective on building AI platforms that remain operational when cloud connectivity is no longer an option.*

November 30, 2026 · 14 min read · `Reference architecture` `Azure Local` `Disconnected AI containers` `Air-gapped operations`

A reference architecture for AI that keeps processing, managing and recovering when the cloud is unreachable, illustrated with a fictional European 112 emergency centre. Includes eight purpose-built diagrams with light and dark variants.

- **[Read it as a web page](https://mifurm.github.io/blog/articles/beyond-data-residency/)**: the best reading experience, with click-to-zoom diagrams and a dark theme.
- [Read it on GitHub](articles/beyond-data-residency/README.md): the same Markdown, rendered here.
- [Browse the diagrams](articles/beyond-data-residency/images/): vector SVG, each in a light and a dark variant.

> [!NOTE]
> The views are my own. Nothing here is official Microsoft guidance or a product announcement. Validate supported configurations against [Microsoft Learn](https://learn.microsoft.com/) before implementation.

---

## How this repository works

The Markdown is the single source of truth: GitHub renders it directly, and a small build turns the same files into the website.

| Path | What it is |
| --- | --- |
| [`articles/<slug>/README.md`](articles/beyond-data-residency/README.md) | The article, in GitHub-flavored Markdown. |
| `articles/<slug>/article.json` | Title, date, tags and share image used by the website. |
| `articles/<slug>/images/` | Diagrams (SVG, light and dark) and the social-share card. |
| [`site/`](site/) | Static site generator (Python) that produces the GitHub Pages site. |
| [`tools/diagrams/`](tools/diagrams/) | Diagram generator (Node.js) that lays out and draws every figure. |
| [`.github/workflows/pages.yml`](.github/workflows/pages.yml) | Builds and deploys the site on every push to `main`. |
| [`.github/workflows/diagrams.yml`](.github/workflows/diagrams.yml) | Checks that the committed SVGs match what the generator produces. |

**Preview the site locally**

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r site/requirements.txt
python site/build.py --base-url http://127.0.0.1:8000 --out _site
python -m http.server --directory _site 8000
```

**Regenerate the diagrams**

```bash
cd tools/diagrams
npm ci
npm run build        # writes SVGs into articles/*/images
npm run png          # optional: PNG previews for review
```

Third-party assets (Inter typeface, Lucide icons) are credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
