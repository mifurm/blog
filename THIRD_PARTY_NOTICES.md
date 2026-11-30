# Third-party notices

The diagrams and the website use these open-source assets. Thank you to their authors.

## Inter (typeface)

Copyright 2016 The Inter Project Authors (<https://github.com/rsms/inter>). Licensed under the SIL Open Font License, Version 1.1; see [site/static/fonts/OFL.txt](site/static/fonts/OFL.txt).

- The website serves Inter as a self-hosted web font.
- The diagram SVGs contain glyph outlines of Inter, so they render identically on every device without any font installed.

## Lucide (icons)

Licensed under the ISC License (parts derived from Feather under the MIT License); see [licenses/lucide-LICENSE.txt](licenses/lucide-LICENSE.txt). Icon geometry from <https://lucide.dev> is embedded in the diagram SVGs.

## Build tooling

The diagram generator uses [fontkit](https://github.com/foliojs/fontkit) (MIT) for text shaping and [Playwright](https://playwright.dev) (Apache-2.0) for PNG previews. The site generator uses [markdown-it-py](https://github.com/executablebooks/markdown-it-py) (MIT), [Beautiful Soup](https://www.crummy.com/software/BeautifulSoup/) (MIT) and [Jinja](https://jinja.palletsprojects.com/) (BSD-3-Clause). None of these are redistributed in this repository.
