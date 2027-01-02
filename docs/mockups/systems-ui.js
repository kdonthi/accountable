/* ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2023 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2025.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The MIT License (MIT) (for portions derived from Feather)

Copyright (c) 2013-2023 Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
const icons={"House":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-house\" aria-hidden=\"true\"><path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"></path><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"></path></svg>","ChevronDown":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"></path></svg>","ChevronRight":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-right\" aria-hidden=\"true\"><path d=\"m9 18 6-6-6-6\"></path></svg>","Droplets":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-droplets\" aria-hidden=\"true\"><path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\"></path><path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\"></path></svg>","Zap":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-zap\" aria-hidden=\"true\"><path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"></path></svg>","Fan":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-fan\" aria-hidden=\"true\"><path d=\"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z\"></path><path d=\"M12 12v.01\"></path></svg>","Plus":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path></svg>","X":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg>","Trash2":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-trash2 lucide-trash-2\" aria-hidden=\"true\"><path d=\"M10 11v6\"></path><path d=\"M14 11v6\"></path><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"></path><path d=\"M3 6h18\"></path><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"></path></svg>","ArrowRight":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-right\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"m12 5 7 7-7 7\"></path></svg>","CircleCheck":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-circle-check\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"m9 12 2 2 4-4\"></path></svg>","Check":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-check\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"></path></svg>","RotateCcw":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-rotate-ccw\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"></path><path d=\"M3 3v5h5\"></path></svg>","Eye":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-eye\" aria-hidden=\"true\"><path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"></path><circle cx=\"12\" cy=\"12\" r=\"3\"></circle></svg>","EyeOff":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-eye-off\" aria-hidden=\"true\"><path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"></path><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"></path><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"></path><path d=\"m2 2 20 20\"></path></svg>","MousePointer2":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-mouse-pointer2 lucide-mouse-pointer-2\" aria-hidden=\"true\"><path d=\"M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z\"></path></svg>","Cable":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-cable\" aria-hidden=\"true\"><path d=\"M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z\"></path><path d=\"M17 21v-2\"></path><path d=\"M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10\"></path><path d=\"M21 21v-2\"></path><path d=\"M3 5V3\"></path><path d=\"M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z\"></path><path d=\"M7 5V3\"></path></svg>","Plug":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plug\" aria-hidden=\"true\"><path d=\"M12 22v-5\"></path><path d=\"M9 8V2\"></path><path d=\"M15 8V2\"></path><path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\"></path></svg>","Lightbulb":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-lightbulb\" aria-hidden=\"true\"><path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"></path><path d=\"M9 18h6\"></path><path d=\"M10 22h4\"></path></svg>","SwitchCamera":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-switch-camera\" aria-hidden=\"true\"><path d=\"M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5\"></path><path d=\"M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5\"></path><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><path d=\"m18 22-3-3 3-3\"></path><path d=\"m6 2 3 3-3 3\"></path></svg>","ToggleRight":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-toggle-right\" aria-hidden=\"true\"><circle cx=\"15\" cy=\"12\" r=\"3\"></circle><rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"7\"></rect></svg>","PanelTop":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-panel-top\" aria-hidden=\"true\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"></rect><path d=\"M3 9h18\"></path></svg>","AirVent":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-air-vent\" aria-hidden=\"true\"><path d=\"M18 17.5a2.5 2.5 0 1 1-4 2.03V12\"></path><path d=\"M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"></path><path d=\"M6 8h12\"></path><path d=\"M6.6 15.572A2 2 0 1 0 10 17v-5\"></path></svg>","Heater":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-heater\" aria-hidden=\"true\"><path d=\"M11 8c2-3-2-3 0-6\"></path><path d=\"M15.5 8c2-3-2-3 0-6\"></path><path d=\"M6 10h.01\"></path><path d=\"M6 14h.01\"></path><path d=\"M10 16v-4\"></path><path d=\"M14 16v-4\"></path><path d=\"M18 16v-4\"></path><path d=\"M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3\"></path><path d=\"M5 20v2\"></path><path d=\"M19 20v2\"></path></svg>","GitFork":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-git-fork\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"18\" r=\"3\"></circle><circle cx=\"6\" cy=\"6\" r=\"3\"></circle><circle cx=\"18\" cy=\"6\" r=\"3\"></circle><path d=\"M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9\"></path><path d=\"M12 12v3\"></path></svg>","Split":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-split\" aria-hidden=\"true\"><path d=\"M16 3h5v5\"></path><path d=\"M8 3H3v5\"></path><path d=\"M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3\"></path><path d=\"m15 9 6-6\"></path></svg>","Lamp":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-lamp\" aria-hidden=\"true\"><path d=\"M12 12v6\"></path><path d=\"M4.077 10.615A1 1 0 0 0 5 12h14a1 1 0 0 0 .923-1.385l-3.077-7.384A2 2 0 0 0 15 2H9a2 2 0 0 0-1.846 1.23Z\"></path><path d=\"M8 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z\"></path></svg>","PlugZap":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-plug-zap\" aria-hidden=\"true\"><path d=\"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z\"></path><path d=\"m2 22 3-3\"></path><path d=\"M7.5 13.5 10 11\"></path><path d=\"M10.5 16.5 13 14\"></path><path d=\"m18 3-4 4h6l-4 4\"></path></svg>","SquareDashedMousePointer":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-square-dashed-mouse-pointer\" aria-hidden=\"true\"><path d=\"M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z\"></path><path d=\"M5 3a2 2 0 0 0-2 2\"></path><path d=\"M19 3a2 2 0 0 1 2 2\"></path><path d=\"M5 21a2 2 0 0 1-2-2\"></path><path d=\"M9 3h1\"></path><path d=\"M9 21h2\"></path><path d=\"M14 3h1\"></path><path d=\"M3 9v1\"></path><path d=\"M21 9v2\"></path><path d=\"M3 14v1\"></path></svg>","MoveRight":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-move-right\" aria-hidden=\"true\"><path d=\"M18 8L22 12L18 16\"></path><path d=\"M2 12H22\"></path></svg>","CircleDot":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-circle-dot\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><circle cx=\"12\" cy=\"12\" r=\"1\"></circle></svg>","Minus":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-minus\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path></svg>","Layers":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-layers\" aria-hidden=\"true\"><path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"></path><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"></path><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"></path></svg>","Route":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-route\" aria-hidden=\"true\"><circle cx=\"6\" cy=\"19\" r=\"3\"></circle><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"></path><circle cx=\"18\" cy=\"5\" r=\"3\"></circle></svg>","SquareSplitHorizontal":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-square-split-horizontal\" aria-hidden=\"true\"><path d=\"M8 19H5c-1 0-2-1-2-2V7c0-1 1-2 2-2h3\"></path><path d=\"M16 5h3c1 0 2 1 2 2v10c0 1-1 2-2 2h-3\"></path><line x1=\"12\" x2=\"12\" y1=\"4\" y2=\"20\"></line></svg>","ListFilter":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-list-filter\" aria-hidden=\"true\"><path d=\"M2 5h20\"></path><path d=\"M6 12h12\"></path><path d=\"M9 19h6\"></path></svg>","CornerDownRight":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-corner-down-right\" aria-hidden=\"true\"><path d=\"m15 10 5 5-5 5\"></path><path d=\"M4 4v7a4 4 0 0 0 4 4h12\"></path></svg>","MousePointerClick":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-mouse-pointer-click\" aria-hidden=\"true\"><path d=\"M14 4.1 12 6\"></path><path d=\"m5.1 8-2.9-.8\"></path><path d=\"m6 12-1.9 2\"></path><path d=\"M7.2 2.2 8 5.1\"></path><path d=\"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z\"></path></svg>","ArrowLeft":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-left\" aria-hidden=\"true\"><path d=\"m12 19-7-7 7-7\"></path><path d=\"M19 12H5\"></path></svg>","ArrowUpRight":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-up-right\" aria-hidden=\"true\"><path d=\"M7 7h10v10\"></path><path d=\"M7 17 17 7\"></path></svg>","Unplug":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-unplug\" aria-hidden=\"true\"><path d=\"m19 5 3-3\"></path><path d=\"m2 22 3-3\"></path><path d=\"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z\"></path><path d=\"M7.5 13.5 10 11\"></path><path d=\"M10.5 16.5 13 14\"></path><path d=\"m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z\"></path></svg>","Waves":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-waves\" aria-hidden=\"true\"><path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"></path><path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"></path><path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"></path></svg>","Wind":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-wind\" aria-hidden=\"true\"><path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\"></path><path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\"></path><path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\"></path></svg>","Pencil":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-pencil\" aria-hidden=\"true\"><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"></path><path d=\"m15 5 4 4\"></path></svg>","LineSquiggle":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-line-squiggle\" aria-hidden=\"true\"><path d=\"M7 3.5c5-2 7 2.5 3 4C1.5 10 2 15 5 16c5 2 9-10 14-7s.5 13.5-4 12c-5-2.5.5-11 6-2\"></path></svg>"}

const variant=+document.body.dataset.layout
const layouts=['Canvas','Sidebar','Guided']
const styles=[
 {name:'Plumbing',service:'Cold water',icon:'Droplets',color:'#087cb5',tool:'Route pipe',parts:['Inlet','Tee','Sink','Shower','Toilet'],line:'Supply pipe',desc:'Trace the water supply from an inlet through a tee to each fixture.',tip:'Add an inlet, then a tee or fixture.',note:'Pipe sizes and elevations are still open.'},
 {name:'Electrical',service:'Power & lighting',icon:'Zap',color:'#ad590c',tool:'Assign device',parts:['Panel','Outlet','Switch','Light'],line:'Panel assignment',desc:'Assign devices to a panel and choose which lights each switch controls.',tip:'Start with a panel or switch.',note:'Dashed control links do not measure wire length.'},
 {name:'HVAC',service:'Supply air',icon:'Fan',color:'#007f69',tool:'Draw duct',parts:['Air handler','Branch','Diffuser'],line:'Supply duct',desc:'Draw a supply trunk and branch out to the rooms served by each diffuser.',tip:'Start with an air handler, then add diffusers.',note:'Airflow and duct sizes are still open.'}
]
const symbols={'Air handler':'AH',Branch:'B',Diffuser:'D',Tee:'T',Inlet:'IN',Sink:'S',Shower:'SH',Toilet:'WC',Panel:'P',Light:'L',Switch:'SW',Outlet:'O'}
const partIcon={'Air handler':'Fan',Branch:'GitFork',Diffuser:'AirVent',Tee:'GitFork',Inlet:'Droplets',Sink:'Waves',Shower:'Droplets',Toilet:'Waves',Panel:'PanelTop',Light:'Lightbulb',Switch:'ToggleRight',Outlet:'Plug'}
const base=[
 {nodes:[['Inlet',835,195],['Tee',835,112],['Sink',620,42],['Toilet',985,45],['Shower',1120,45]],edges:[[0,1],[1,2],[1,3],[1,4]]},
 {nodes:[['Panel',558,184],['Outlet',786,48],['Switch',371,183],['Light',305,85],['Outlet',84,155],['Light',1020,109]],edges:[[0,1],[0,3],[2,3],[0,4],[0,5]]},
 {nodes:[['Air handler',859,46],['Branch',491,46],['Diffuser',145,46],['Diffuser',676,173]],edges:[[0,1],[1,2],[1,3]]}
]
const app=document.querySelector('main'), modal=document.querySelector('dialog')
const I=name=>icons[name]||icons.CircleDot
const trade=i=>`<span class="symbol trade" style="--accent:${styles[i].color}">${I(styles[i].icon)}</span>`
const btn=(act,text,cls='',icon='')=>`<button data-act="${act}" class="${cls}">${icon?I(icon):''}${text}</button>`
const id=(n,i)=>symbols[n[0]]+'-'+String(i+1).padStart(2,'0')
let empty=false, systems, active, selected, line, placing, source, step, shown, message
function clear(){selected=line=source=-1;placing='';message=''}
function reset(){
 if(variant===4)return resetHybrid()
 if(variant===3)return resetStudio()
 clear()
 systems=empty?[null,null,null]:structuredClone(base)
 active=empty?-1:variant
 step=variant===2?0:1
 shown=new Set()
 if(active>=0)selected=variant===0?1:0
 render()
}
function open(i){
 clear()
 active=i
 step=1
 systems[i]??={nodes:[],edges:[]}
 const d=systems[i]
 if(d.nodes.length) selected=i===0&&d.nodes.length>1?1:0
 shown.delete(i)
 render()
}
function plan(){
 const windowAt=(x,y,w)=>`<g stroke="#76929a" stroke-width="1.7"><rect fill="white" x="${x}" y="${y-7}" width="${w}" height="14"/><path d="M${x} ${y}h${w}"/></g>`
 return `<g pointer-events="none">
 <defs><pattern id="boards" width="110" height="26" patternUnits="userSpaceOnUse"><rect width="110" height="26" fill="#f9f8f4"/><path d="M0 0H110 M0 13H110 M0 0V13 M55 13V26" stroke="#eeeae0"/></pattern>
 <pattern id="tile" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#eef6f7"/><path d="M0 28V0H28" fill="none" stroke="#dae9eb" stroke-width="2"/></pattern></defs>
 <rect width="1180" height="220" fill="url(#boards)"/>
 ${empty?`<g stroke="#668995" stroke-width="2"><rect x="230" y="70" width="80" height="80" fill="#cedcde"/><rect x="870" y="70" width="80" height="80" fill="#cedcde"/><rect x="250" y="90" width="40" height="40" fill="#7996a2"/><circle cx="910" cy="110" r="20" fill="#7996a2"/><rect x="250" y="100" width="680" height="20" fill="#e1f2ed" stroke-dasharray="10 5"/></g>`:`
 <rect x="900" width="280" height="220" fill="url(#tile)"/>
 <g stroke="#a3b8bd" fill="#fff" stroke-width="2">
 <rect x="16" y="19" width="200" height="130" rx="5"/><rect x="26" y="27" width="37" height="52" rx="7"/><rect x="26" y="88" width="37" height="51" rx="7"/>
 <path d="M78 19h136v130H78z" fill="#dfeaf1"/><path d="M92 19V149"/>
 <rect x="14" y="172" width="100" height="38" fill="#ede7dc"/>
 <rect x="267" y="13" width="194" height="72" rx="13" fill="#d4e6df"/>
 <rect x="277" y="32" width="84" height="49" rx="7" fill="#e7f3ed"/><rect x="365" y="32" width="84" height="49" rx="7" fill="#e7f3ed"/>
 <rect x="508" y="12" width="72" height="65" fill="#e7edef"/>
 <rect x="580" y="12" width="309" height="65" fill="#f1e9dc"/>
 <rect x="588" y="19" width="65" height="50" rx="8"/><circle cx="620" cy="43" r="4"/>
 <path d="M662 12V77M735 12V77M834 12V77"/>
 <rect x="751" y="19" width="67" height="51" rx="3"/>
 ${[768,799].map(x=>[32,56].map(y=>`<circle cx="${x}" cy="${y}" r="10"/>`).join('')).join('')}
 <rect x="705" y="135" width="116" height="72" rx="10" fill="#eddfc9"/>
 <circle cx="738" cy="117" r="14"/><circle cx="788" cy="117" r="14"/>
 <rect x="1074" y="10" width="96" height="90" rx="3"/><path d="M1074 10l96 90M1074 100l96 -90"/>
 <ellipse cx="985" cy="50" rx="21" ry="31"/><rect x="956" y="10" width="58" height="20" rx="4"/>
 <rect x="1082" y="153" width="89" height="58" fill="#ede3d7"/><ellipse cx="1126" cy="181" rx="28" ry="17"/>
 </g>
 <path d="M900 0V115 M900 202V220" stroke="#678a94" stroke-width="9"/>
 <path d="M245 0V220M498 0V220" stroke-dasharray="4 5" stroke="#a4b9bd" stroke-width="1.6"/>
 ${windowAt(75,0,126)}${windowAt(307,0,122)}${windowAt(585,0,108)}${windowAt(1000,0,62)}${windowAt(666,220,116)}`}
 <rect width="1180" height="220" stroke="#547782" stroke-width="12" fill="none"/>
 ${!empty?`${windowAt(75,0,126)}${windowAt(307,0,122)}${windowAt(585,0,108)}${windowAt(1000,0,62)}${windowAt(666,220,116)}
 <path d="M429 220h88" stroke="white" stroke-width="14"/>
 <path d="M429 220v-88a88 88 0 0 1 88 88M900 202h-87a87 87 0 0 1 87-87" fill="none" stroke="#73929c" stroke-width="2"/>`:''}
 </g>`
}
function network(i,d,mini=false){
 const c=styles[i].color
 return `<g stroke-linejoin="round" stroke-linecap="round">${d.edges.map(([a,b],j)=>{
 const [part,x,y]=d.nodes[a],[,u,v]=d.nodes[b]
 const control=part==='Switch'||i===4
 const path=[1,3,4].includes(i)?`M${x} ${y} L${u} ${v}`:`M${x} ${y}H${u}V${v}`
 const hit=mini?'':`data-hit="edge:${i}:${j}" tabindex="0" role="button" aria-label="${part} to ${d.nodes[b][0]}"`
 const arrow=Math.abs(y-v)>32?[u,(y+v)/2,v>y?90:-90]:[(x+u)/2,y,u>x?0:180]
 return `<g ${hit} fill="none"><path d="${path}" stroke="white" stroke-width="${i===2?17:12}"/><path d="${path}" stroke="${!mini&&line===j&&active===i?'#073b4c':c}" stroke-dasharray="${control?'4 10':'none'}" stroke-width="${i===2?13:6}"/>${i===2?`<path d="${path}" stroke="white" stroke-width="5"/><path d="M11 0L-10 -12V12Z" fill="${c}" transform="translate(${arrow[0]} ${arrow[1]}) rotate(${arrow[2]})"/>`:''}<path d="${path}" stroke="transparent" stroke-width="22"/></g>`}).join('')}
 ${d.nodes.map(([part,x,y],j)=>{
 const focus=!mini&&active===i&&(selected===j||source===j)
 return `<g ${mini?'':`data-hit="node:${i}:${j}" tabindex="0" role="button" aria-label="${part} ${j+1}"`} transform="translate(${x} ${y})">${focus?`<circle r="34" fill="${c}" opacity=".18"/><circle r="32" fill="none" stroke="${c}" stroke-width="2"/>`:''}<rect class="device" width="47" height="47" x="-23.5" y="-23.5" rx="${[24,10,4,8,24,6,12,5][i]}" stroke="white" stroke-width="4" fill="${c}"/><text fill="white" y="6" font-size="${symbols[part].length===1?21:16}" font-weight="750">${symbols[part]}</text></g>`
 }).join('')}</g>`
}


function stage(){
 const notes=empty?[]:[['Sleep',124],['Living',370],['Kitchen',695],['Bath',1045]]
 return `<div class="stage ${placing?'placing':''}"><svg class="house" viewBox="-60 -130 1300 480">
 ${plan()}
 <g stroke="#89a5af" stroke-width="1.7"><path d="M0 -68H1180M0 -79V-54M1180 -79V-54M-7 -61L7 -75M1173 -61L1187 -75"/></g>
 <text x="590" y="-83" fill="#55717c" font-size="17" font-weight="600">11 800 mm</text>
 ${notes.map(([room,x])=>`<text x="${x}" y="266" font-size="20" font-weight="650" fill="#577682">${room}</text>`).join('')}
 ${[...shown].filter(i=>i!==active&&systems[i]).map(i=>`<g opacity=".43">${network(i,systems[i],variant>=3)}</g>`).join('')}
 ${active<0?'':network(active,systems[active])}</svg>
 ${active<0?`<section class="empty"><span class="symbol">${I('Layers')}</span><h2>No systems yet</h2><p class="sub">Choose what to design first. You can add the other systems later.</p>${btn('create','Create system','primary','Plus')}</section>`:''}</div>`
}
function switcher(){
 return `<div class="row">${active<0?'':trade(active)}<select aria-label="Active system" id="switch"><option disabled ${active<0?'selected':''}>Choose a system</option>${styles.map((s,i)=>`<option value="${i}" ${i===active?'selected':''}>${s.name} · ${s.service}${systems[i]?'':' (new)'}</option>`).join('')}</select></div>`
}
function tools(){
 if(active<0)return ''
 const s=styles[active]
 return s.parts.map(p=>btn('place:'+p,p,placing===p?'on':'',partIcon[p])).join('')
}
function label(d,j){return d.nodes[j][0]+ ' · '+id(d.nodes[j],j)}
function routeName(part){return part==='Switch'?'Link light':styles[active].tool}
function allowed(p){if(active>2)return styles[active].sources.includes(p);return active===0||(active===1?['Panel','Switch']:['Air handler','Branch']).includes(p)}
function valid(a,b){
 if(a===b)return false
 const d=systems[active],from=d.nodes[a][0],to=d.nodes[b][0]
 if(active>2&&!styles[active].targets[from]?.includes(to))return false
 return allowed(from)&&!d.edges.some(([l,r])=>l===a&&r===b||l===b&&r===a)&&(active===1?(from==='Switch'?to==='Light':to!=='Panel'):active===2?to!=='Air handler':true)
}
function connected(j){
 const d=systems[active]
 return d.edges.flatMap(([a,b],k)=>a!==j&&b!==j?[]:[btn('line:'+k,(a===j?'To ':'From ')+label(d,a===j?b:a),'soft list',a===j?'ArrowRight':'ArrowLeft')]).join('')
}
function details(compact=false){
 if(active<0)return '<small>Select a system to see its tools.</small>'
 const d=systems[active],s=styles[active]
 if(placing)return `<div class="info"><h3>Place ${placing.toLowerCase()}</h3><small>Click inside the plan to place your component.</small>${btn('cancel','Cancel','soft')}</div>`
 if(source>=0){
 const choices=d.nodes.map((n,i)=>valid(source,i)?btn('node:'+i,label(d,i),'soft list','ArrowRight'):'').join('')
 return `<div class="info"><h3>From ${label(d,source)}</h3><small>${choices?'Choose a destination on the plan or below.':'Add another compatible component first.'}</small>${choices}${btn('cancel','Cancel','soft')}</div>`}
 if(line>=0){
 const [a,b]=d.edges[line]
 return `<div class="info"><h3>${d.nodes[a][0]==='Switch'?'Switch control':s.line}</h3>${btn('node:'+a,'From '+label(d,a),'soft list','CircleDot')}${btn('node:'+b,'To '+label(d,b),'soft list','ArrowRight')}${btn('remove','Remove link','', 'Trash2')}</div>`}
 if(selected<0)return `<div class="info"><h3>${s.name} components</h3><small>${s.tip}</small></div>`
 const n=d.nodes[selected],links=connected(selected)
 return `<div class="info">
 <div class="row"><span class="target">${symbols[n[0]]}</span><h3>${n[0]}</h3><span class="grow"></span><span class="key">${id(n,selected)}</span></div>
 <small>${s.context||empty?(s.context||'Container'):n[1]<245?'Sleep':n[1]<500?'Living':n[1]<900?'Kitchen':'Bath'} · ${s.service}</small>
 ${allowed(n[0])?btn('connect:'+selected,routeName(n[0]),'action','Route'):''}
 </div><div class="info"><span class="caption">${s.group||['Water connections','Assignments & controls','Duct connections'][active]}</span>
 <div class="${compact?'wrap':'stack'}">${links||'<small>Unconnected</small>'}</div></div>`
}
function status(){
 return placing||source>=0||message?`<div class="notice" role="status">${I(placing?'MousePointerClick':source>=0?'Route':'CircleCheck')}${message||(placing?'Click the plan to place '+placing.toLowerCase():'Select a destination')}${btn('cancel',message?'Dismiss':'Cancel')}</div>`:''
}
function list(i){
 const s=styles[i],d=systems[i]
 return `<button style="--accent:${s.color}" class="list ${active===i?'current':''}" data-act="open:${i}">${trade(i)}<span>${s.name}<small>${d?d.nodes.length+' components':s.service}</small></span></button>`
}
function a(){
 return `<section class="board">
 <div class="wrap">${switcher()}${btn('create','Systems','soft','Layers')}<span class="grow"></span>${active>=0?`<div class="key"><i></i>${styles[active].line}</div>`:''}</div>
 ${stage()}${status()}
 ${active<0?'':`<div class="tools">${btn('cancel','Select',!placing&&source<0?'on':'','MousePointer2')}${tools()}</div>`}</section>
 <aside><div class="between row"><h2>Properties</h2>${I('PanelTop')}</div>
 ${details()}<div class="grow"></div>${active<0?'':`<div class="tile info"><span class="caption">${styles[active].name} · Draft</span><small>${styles[active].note}</small></div>`}</aside>`
}
function b(){
 return `<aside class="left"><div class="row"><h2>Systems</h2><span class="grow"></span>${I('Layers')}</div>
 <div class="stack">${systems.map((d,i)=>d?`<div class="pick">${list(i)}${i===active?I('ChevronRight'):`<button aria-label="Overlay ${styles[i].name}" aria-pressed="${shown.has(i)}" data-act="overlay:${i}">${I(shown.has(i)?'Eye':'EyeOff')}</button>`}</div>`:'').join('')||'<small>Choose plumbing, electrical or HVAC.</small>'}</div>
 ${btn('create',systems.includes(null)?'Create system':'Manage systems','primary','Plus')}
 ${active<0?'':`<span class="caption">${styles[active].name} tools</span><div class="rack">${tools()}</div><small>${styles[active].desc}</small>`}
 <div class="grow"></div><small>Use the eye icons to compare systems. Only the active one can change.</small></aside>
 <div class="work"><section class="board">
 ${active<0?'':`<div class="row wrap">${trade(active)}<h2>${styles[active].service}</h2><div class="grow"></div><span class="key"><i></i>${styles[active].line}</span>${active===1?'<span class="key"><i class="dotted"></i>Switch control</span>':''}</div>`}
 ${stage()}${status()}</section>
 <article class="tray">${details(true)}</article></div>`
}
function c(){
 if(!step||active<0)return `<section class="guide"><div class="intro"><span class="caption">01 / 03 &nbsp; · &nbsp; Choose a system</span><h1>${systems.every(d=>!d)?'No systems yet':'What do you want to work on?'}</h1><p class="sub">Choose a system to see its components and drawing tools.</p></div>
 <div class="choices">${styles.map((s,i)=>`<button class="card" data-act="open:${i}" style="--accent:${s.color}"><div class="row between">${trade(i)}<span class="tag">${systems[i]?systems[i].nodes.length+' components':'New system'}</span></div>
 <div class="mini"><svg class="house" viewBox="0 -35 1180 290"><rect x="9" y="3" width="1162" height="214" rx="5" stroke="#cbdadc" stroke-width="9" fill="#f7fafa"/><path d="M245 5V215M500 5V215M900 5V215" stroke="#cbdadc" stroke-width="6"/>${network(i,systems[i]?.nodes.length?systems[i]:base[i],true)}</svg></div>
 <h2>${s.name}</h2><p>${s.desc}</p><span class="row spread action">${systems[i]?'Continue':'Create'} ${s.service.toLowerCase()}${I('ArrowRight')}</span></button>`).join('')}</div></section>`
 const d=systems[active],s=styles[active]
 return `<section class="board"><div class="steps">${['System','Components','Connections'].map((x,i)=>`<button class="${i===step?'on':''}" data-act="step:${i}"><b>${i+1}</b>${x}</button>`).join('')}</div>
 ${stage()}${status()}<div class="wrap between">${btn('step:'+(step-1),'Back','soft','ArrowLeft')}<span class="key">${d.nodes.length} components · ${d.edges.length} links</span>${btn(step===1?'step:2':'step:0',step===1?'Connect components':'Review systems','primary','ArrowRight')}</div></section>
 <aside><div class="row">${trade(active)}<h2>${s.name}</h2></div><small>${s.desc}</small>
 ${step===1?`<div class="stack"><span class="caption">Place a component</span>${tools()}</div>`:`<div class="stack"><span class="caption">Choose a source</span>${d.nodes.map((n,i)=>allowed(n[0])?btn('node:'+i,label(d,i),selected===i?'on':'soft list'):'').join('')||'<small>Add a source in Components.</small>'}</div>`}
 ${step===1&&selected>=0&&!placing?`<div class="tile"><b>${label(d,selected)}</b><small>Selected on plan</small></div>`:details()}<small>${s.note}</small></aside>`
}


function render(){
 if(variant===4)return renderHybrid()
 if(variant===3)return renderStudio()
 app.style.setProperty('--accent',styles[active]?.color||'#087d70')
 app.innerHTML=`<header><div class="row brand"><span class="symbol">${I('House')}</span>Houseform</div>
 <select aria-label="Example house" id="house"><option value="full">Drift · 01</option><option value="empty" ${empty?'selected':''}>Posts and beam</option></select>
 <span class="caption">Systems</span><span class="grow"></span>
 <nav aria-label="Compare mockups">${layouts.map((n,i)=>`<a class="${i===variant?'on':''}" href="systems-${n.toLowerCase()}.html${empty?'?empty':''}">${'ABC'[i]} · ${n}</a>`).join('')}</nav>
 ${btn('reset','Reset','soft','RotateCcw')}</header>
 <div class="workspace">${[a,b,c][variant]()}</div>
 <footer><span><i></i>Interactive mockup · Changes reset on reload</span><span>${empty?'Posts and beam · Empty start':'Drift · 40 ft container'} &nbsp; / &nbsp; ${active<0||variant===2&&!step?'Choose a system':styles[active].service}</span></footer>`
}
function act(action){
 if(variant===4&&hybridAction(action))return
 if(variant===3&&studioAction(action))return
 const [cmd,arg]=action.split(':'),n=Number(arg),d=systems[active]
 if(cmd==='reset')return reset()
 if(cmd==='create'){
 modal.innerHTML=`<div class="stack"><div class="row between"><h2>${systems.includes(null)?'Create system':'Choose a system'}</h2>${btn('close','Close','soft','X')}</div><small>Choose a type to open its own editor.</small>${styles.map((s,i)=>list(i)).join('')}</div>`
 modal.showModal();return
 }
 if(cmd==='close')return modal.close()
 if(cmd==='open'){modal.close();return open(n)}
 if(cmd==='overlay'){if(shown.has(n))shown.delete(n);else shown.add(n)}
 if(cmd==='place'){clear();placing=arg}
 if(cmd==='step'){clear();step=n}
 if(cmd==='connect'){clear();selected=source=n}
 if(cmd==='line'){clear();line=n}
 if(cmd==='remove'){d.edges.splice(line,1);clear();message='Link removed'}
 if(cmd==='cancel'){placing='';source=-1;message=''}
 if(cmd==='node'){
   if(source>=0){
     if(!valid(source,n)){if(variant>=3){message='Choose an available destination in Properties.';render()}return}
     d.edges.push([source,n]);clear();line=d.edges.length-1
   }else{clear();selected=n}
 }
 render()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(button)return act(button.dataset.act)
 const svg=e.target.closest('.stage .house')
 if(!svg)return
 if(placing){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 if(p.x<0||p.y<0||p.x>1180||p.y>220)return
 const d=systems[active];d.nodes.push([placing,Math.round(p.x),Math.round(p.y)])
 clear();selected=d.nodes.length-1;render();return
 }
 const hit=e.target.closest('[data-hit]')
 if(!hit)return
 const [type,sys,index]=hit.dataset.hit.split(':')
 if(+sys!==active)return
 if(source>=0&&type==='edge')return
 act((type==='node'?'node:':'line:')+index)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open)act('cancel')
 if(['Enter',' '].includes(e.key)&&e.target.hasAttribute('data-hit')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
})
app.addEventListener('change',e=>{
 if(e.target.id==='house'){empty=e.target.value==='empty';reset()}
 if(e.target.id==='switch')open(Number(e.target.value))
})
empty=new URLSearchParams(location.search).has('empty')
if(variant<3)reset()

