# Free Islamic geometric patterns

**[Make your own pattern in the browser](https://youdevgomaa.github.io/islamic-patterns-free/)**: pick a grid, turn the star angle, choose colors, and download a seamless PNG. No signup.

Three seamless Islamic geometric patterns as SVG and PNG. Free for personal and commercial work, no credit needed.

| Eight and Four | Garden Star | Small Star |
|---|---|---|
| ![Eight and Four](png/06-eight-and-four-lapis.png) | ![Garden Star](png/18-garden-star-emerald.png) | ![Small Star](png/23-small-star-night.png) |

Each comes in three color sets (lapis, emerald, night) and as black lines on a transparent background. They are drawn from geometry with code, so every tile repeats with no visible seam.

## Use one

```css
body { background: url("06-eight-and-four-lapis.svg"); background-size: 320px; }
```

To change the colors, open the SVG and replace the hex values.

## The full pack

[![30 Islamic geometric patterns](preview/cover.jpg)](https://yoyogomaa.gumroad.com/l/islamic-patterns)

**[30 Islamic Geometric Patterns](https://yoyogomaa.gumroad.com/l/islamic-patterns)** has 30 patterns in 8 color sets, line versions, 36 wallpapers, and Ramadan and Eid frames for social posts.

![All 30 patterns](preview/patterns.jpg)

## How it works

The maker uses the "polygons in contact" method described by E. H. Hankin. It covers the plane with regular shapes, sends two rays from the middle of every edge, and joins them where they meet. Changing the angle of the rays turns one grid into many patterns. The code is plain JavaScript in `maker/`, with no dependencies.

```bash
node --test
```

## License

Patterns you make in the browser are yours to use in any project. The maker's code is free to read and learn from; please ask before you republish it.

The files in `svg` and `png` are free to use and edit in any project, including commercial ones. Please don't resell or repackage the files themselves. The images in `preview` are for display only.
